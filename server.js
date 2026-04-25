import http from "node:http";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync
} from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { menuItems, restaurant, reviews, seasons } from "./src/data.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const dbPath = join(root, "data", "restaurant-db.json");
const port = Number(process.env.PORT || 5173);
const host = process.env.HOST || "0.0.0.0";

const ORDER_STAGES = ["Order received", "Preparing", "Ready for pickup", "Completed"];
const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || "owner@meletrattoria.ca";
const DEFAULT_ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "mele-owner-2026";
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "";
const STRIPE_CONNECTED_ACCOUNT_ID = process.env.STRIPE_CONNECTED_ACCOUNT_ID || "";
const STRIPE_CURRENCY = (process.env.STRIPE_CURRENCY || "cad").toLowerCase();
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);
const MONGODB_URI = process.env.MONGODB_URI || "";
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "mele_trattoria";
const MONGODB_COLLECTION = process.env.MONGODB_COLLECTION || "site_state";
const MONGODB_DOCUMENT_ID = process.env.MONGODB_DOCUMENT_ID || "mele-trattoria-production";
let mongoClientPromise;

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function seedDb() {
  return {
    meta: {
      activeSeason: "Winter",
      seasons,
      restaurantEmail: restaurant.email,
      adminEmail: DEFAULT_ADMIN_EMAIL,
      adminToken: "",
      adminTokenExpiresAt: "",
      paymentProvider: STRIPE_SECRET_KEY ? "stripe" : "stripe_pending",
      paymentNote: STRIPE_SECRET_KEY
        ? "Stripe Checkout is connected for online card payments."
        : "Stripe Checkout is wired but disabled until the restaurant Stripe keys are added."
    },
    menu: menuItems,
    reviews,
    orders: [],
    reservations: [],
    accounts: [],
    messages: [],
    notifications: []
  };
}

function mergeSeedMenu(existing = []) {
  const existingIds = new Set(existing.map((item) => item.id));
  return [...existing, ...menuItems.filter((item) => !existingIds.has(item.id))];
}

function mergeDb(db = {}) {
  const merged = {
    ...seedDb(),
    ...db,
    meta: { ...seedDb().meta, ...(db.meta || {}) }
  };
  merged.menu = mergeSeedMenu(Array.isArray(db.menu) ? db.menu : menuItems);
  merged.meta.paymentProvider = STRIPE_SECRET_KEY ? "stripe" : "stripe_pending";
  merged.meta.paymentNote = STRIPE_SECRET_KEY
    ? "Stripe Checkout is connected for online card payments."
    : "Stripe Checkout is wired but disabled until the restaurant Stripe keys are added.";
  return merged;
}

async function getMongoCollection() {
  if (!MONGODB_URI) return null;
  const { MongoClient } = await import("mongodb");
  if (!mongoClientPromise) {
    const client = new MongoClient(MONGODB_URI);
    mongoClientPromise = client.connect();
  }
  const client = await mongoClientPromise;
  return client.db(MONGODB_DB_NAME).collection(MONGODB_COLLECTION);
}

async function ensureDb() {
  const collection = await getMongoCollection();
  if (collection) {
    const existing = await collection.findOne({ _id: MONGODB_DOCUMENT_ID });
    if (!existing) {
      await collection.insertOne({
        _id: MONGODB_DOCUMENT_ID,
        data: seedDb(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    return;
  }
  if (!existsSync(dbPath)) {
    mkdirSync(dirname(dbPath), { recursive: true });
    writeFileSync(dbPath, JSON.stringify(seedDb(), null, 2));
  }
}

async function readDb() {
  const collection = await getMongoCollection();
  if (collection) {
    const doc = await collection.findOne({ _id: MONGODB_DOCUMENT_ID });
    if (!doc) {
      const seeded = seedDb();
      await collection.insertOne({
        _id: MONGODB_DOCUMENT_ID,
        data: seeded,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      return seeded;
    }
    return mergeDb(doc.data || {});
  }
  await ensureDb();
  try {
    const db = JSON.parse(readFileSync(dbPath, "utf8"));
    return mergeDb(db);
  } catch {
    return seedDb();
  }
}

async function writeDb(db) {
  const collection = await getMongoCollection();
  if (collection) {
    await collection.updateOne(
      { _id: MONGODB_DOCUMENT_ID },
      {
        $set: {
          data: db,
          updatedAt: new Date().toISOString()
        },
        $setOnInsert: {
          createdAt: new Date().toISOString()
        }
      },
      { upsert: true }
    );
    return;
  }
  mkdirSync(dirname(dbPath), { recursive: true });
  writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  const normalized = origin.replace(/\/$/, "");
  if (ALLOWED_ORIGINS.length) return ALLOWED_ORIGINS.includes(normalized);
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized);
}

function applyCors(request, response) {
  const origin = request.headers.origin;
  if (isAllowedOrigin(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}

function isPublicAssetPath(rawPath) {
  return (
    rawPath === "/" ||
    rawPath === "/index.html" ||
    rawPath.startsWith("/src/") ||
    rawPath.startsWith("/mele-menu-") ||
    rawPath.startsWith("/preview-")
  );
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function makeId(prefix) {
  return `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
}

function makePickupCode(db) {
  const activeCodes = new Set(
    (db.orders || [])
      .filter((order) => !["Completed", "Cancelled"].includes(order.status))
      .map((order) => String(order.pickupCode || ""))
      .filter(Boolean)
  );
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = String(Math.floor(1000 + Math.random() * 90000)).padStart(4, "0");
    if (!activeCodes.has(code)) return code;
  }
  return String(Date.now()).slice(-5);
}

function moneyValue(value) {
  return Number(Number(value || 0).toFixed(2));
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function normalizePhone(phone) {
  return getPhoneValidation(phone).normalized || "";
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(email || "").trim());
}

function getPhoneValidation(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return { valid: false, reason: "A phone number is required." };
  if (/^(\d)\1+$/.test(digits)) return { valid: false, reason: "Phone number must be real." };

  const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (national.length === 10) {
    const area = national.slice(0, 3);
    const exchange = national.slice(3, 6);
    if (/^[01]/.test(area) || /^[01]/.test(exchange)) {
      return { valid: false, reason: "Phone number area code or prefix is not valid." };
    }
    return {
      valid: true,
      normalized: `+1${national}`,
      display: `(${area}) ${national.slice(3, 6)}-${national.slice(6)}`
    };
  }

  if (String(phone || "").trim().startsWith("+") && digits.length >= 8 && digits.length <= 15) {
    return { valid: true, normalized: `+${digits}`, display: `+${digits}` };
  }

  return { valid: false, reason: "Use a valid Canadian/US number, like 905-555-1234." };
}

function isValidPhone(phone) {
  return getPhoneValidation(phone).valid;
}

function validateCustomer(payload, options = {}) {
  const { requireName = true, requirePhone = true, requireEmail = true } = options;
  const errors = [];
  if (requireName && !String(payload.name || "").trim()) errors.push("Name is required.");
  if (requireEmail && !isValidEmail(payload.email)) errors.push("A valid email address is required.");
  if (requirePhone && !isValidPhone(payload.phone)) errors.push(getPhoneValidation(payload.phone).reason);
  if (!requireEmail && payload.email && !isValidEmail(payload.email)) errors.push("Email address is invalid.");
  if (!requirePhone && payload.phone && !isValidPhone(payload.phone)) errors.push(getPhoneValidation(payload.phone).reason);
  return errors;
}

function normalizeCustomer(payload) {
  return {
    ...payload,
    email: normalizeEmail(payload.email),
    phone: String(payload.phone || "").trim(),
    phoneNormalized: normalizePhone(payload.phone)
  };
}

function upsertCustomerAccount(db, input, now, additions = {}) {
  const customer = normalizeCustomer(input);
  if (!customer.email || !customer.phoneNormalized) return null;
  const existing = (db.accounts || []).find((account) => account.email === customer.email);
  const pointsToAdd = Number(additions.points || 0);
  const account = existing
    ? {
        ...existing,
        name: customer.name || existing.name,
        phone: customer.phone || existing.phone,
        phoneNormalized: customer.phoneNormalized || existing.phoneNormalized,
        address: customer.address || existing.address,
        points: Number(existing.points || 0) + pointsToAdd,
        orderHistory: additions.orderId ? [additions.orderId, ...(existing.orderHistory || [])] : existing.orderHistory || [],
        reservationHistory: additions.reservationId
          ? [additions.reservationId, ...(existing.reservationHistory || [])]
          : existing.reservationHistory || [],
        updatedAt: now
      }
    : {
        id: makeId("CUS"),
        createdAt: now,
        updatedAt: now,
        points: pointsToAdd,
        favorites: [],
        reservationHistory: additions.reservationId ? [additions.reservationId] : [],
        orderHistory: additions.orderId ? [additions.orderId] : [],
        name: customer.name || "Mele Guest",
        email: customer.email,
        phone: customer.phone,
        phoneNormalized: customer.phoneNormalized,
        address: customer.address || ""
      };
  db.accounts = existing
    ? db.accounts.map((item) => (item.email === customer.email ? account : item))
    : [account, ...(db.accounts || [])];
  return account;
}

function hasAccountPhoneConflict(db, input) {
  const customer = normalizeCustomer(input);
  const existing = (db.accounts || []).find((account) => account.email === customer.email);
  return Boolean(existing?.phoneNormalized && customer.phoneNormalized && existing.phoneNormalized !== customer.phoneNormalized);
}

function getCustomerRecords(db, email) {
  const normalizedEmail = normalizeEmail(email);
  return {
    orders: (db.orders || []).filter((order) => normalizeEmail(order.checkout?.email) === normalizedEmail),
    reservations: (db.reservations || []).filter((reservation) => normalizeEmail(reservation.email) === normalizedEmail)
  };
}

function getAuthToken(request) {
  const header = request.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

function isAdminRequest(request, db) {
  const token = getAuthToken(request);
  const expires = Date.parse(db.meta?.adminTokenExpiresAt || "");
  return Boolean(token && db.meta?.adminToken === token && expires > Date.now());
}

function formatPickupTime(date) {
  return date.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
}

function estimatePickupTime(checkout, createdAt) {
  if (checkout?.pickupTime && checkout.pickupTime !== "ASAP") return checkout.pickupTime;
  const placedAt = new Date(createdAt);
  if (Number.isNaN(placedAt.getTime())) return "about 25-35 minutes";
  const start = new Date(placedAt.getTime() + 25 * 60 * 1000);
  const end = new Date(placedAt.getTime() + 35 * 60 * 1000);
  return `${formatPickupTime(start)} - ${formatPickupTime(end)}`;
}

function getRequestOrigin(request) {
  if (process.env.PUBLIC_SITE_URL) return process.env.PUBLIC_SITE_URL.replace(/\/$/, "");
  const host = request.headers.host || `localhost:${port}`;
  const protocol = request.headers["x-forwarded-proto"] || "http";
  return `${protocol}://${host}`;
}

async function createStripeCheckoutSession(order, request) {
  if (!STRIPE_SECRET_KEY) {
    return {
      setupRequired: true,
      message: "Stripe is not connected yet. Add STRIPE_SECRET_KEY before accepting online card payments."
    };
  }
  if (typeof fetch !== "function") {
    throw new Error("This Node runtime cannot call Stripe because fetch is unavailable.");
  }

  const origin = getRequestOrigin(request);
  const amount = Math.max(50, Math.round(Number(order.checkout?.finalTotal ?? order.total ?? 0) * 100));
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${origin}/#/account?payment=success&order=${encodeURIComponent(order.id)}`);
  params.set("cancel_url", `${origin}/#/order?payment=cancelled&order=${encodeURIComponent(order.id)}`);
  params.set("client_reference_id", order.id);
  params.set("customer_email", order.checkout?.email || "");
  params.set("metadata[orderId]", order.id);
  params.set("metadata[pickupTime]", order.estimatedPickupTime || estimatePickupTime(order.checkout, order.createdAt));
  params.set("line_items[0][price_data][currency]", STRIPE_CURRENCY);
  params.set("line_items[0][price_data][unit_amount]", String(amount));
  params.set("line_items[0][price_data][product_data][name]", `Mele Trattoria pickup order ${order.id}`);
  params.set("line_items[0][price_data][product_data][description]", "Pickup order total including HST.");
  params.set("line_items[0][quantity]", "1");
  if (STRIPE_CONNECTED_ACCOUNT_ID) {
    params.set("payment_intent_data[transfer_data][destination]", STRIPE_CONNECTED_ACCOUNT_ID);
  }

  const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params
  });
  const session = await stripeResponse.json();
  if (!stripeResponse.ok) {
    throw new Error(session.error?.message || "Stripe Checkout session could not be created.");
  }
  return session;
}

function sendPublicState(response, db) {
  sendJson(response, 200, {
    meta: {
      activeSeason: db.meta.activeSeason,
      seasons: db.meta.seasons,
      paymentProvider: db.meta.paymentProvider,
      paymentNote: db.meta.paymentNote,
      stripeConnected: Boolean(STRIPE_SECRET_KEY)
    },
    menu: db.menu,
    reviews: db.reviews,
    orderStages: ORDER_STAGES,
    admin: false
  });
}

function publicOrder(order) {
  return {
    id: order.id,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    status: order.status,
    stage: order.stage,
    source: order.source,
    pickupCode: order.pickupCode,
    estimatedPickupTime: order.estimatedPickupTime,
    payment: order.payment,
    subtotal: order.subtotal,
    tax: order.tax,
    total: order.total,
    checkout: {
      name: order.checkout?.name,
      email: order.checkout?.email,
      phone: order.checkout?.phone,
      method: order.checkout?.method,
      pickupTime: order.checkout?.pickupTime,
      finalTotal: order.checkout?.finalTotal
    },
    items: (order.items || []).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      price: item.price,
      customization: item.customization
    }))
  };
}

function computeAnalytics(db) {
  const orders = db.orders || [];
  const completedOrActive = orders.filter((order) => order.status !== "Cancelled");
  const revenue = moneyValue(
    completedOrActive.reduce((sum, order) => sum + Number(order.checkout?.finalTotal ?? order.total ?? 0), 0)
  );
  const totalOrders = completedOrActive.length;
  const reservations = (db.reservations || []).filter((reservation) => reservation.status !== "Cancelled");
  const accounts = db.accounts || [];
  const dishCounts = new Map();
  const categoryCounts = new Map();
  const hourCounts = new Map();
  const revenueByDay = new Map();

  for (const order of completedOrActive) {
    const date = new Date(order.createdAt);
    const day = Number.isNaN(date.getTime())
      ? "Unknown"
      : date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
    revenueByDay.set(day, moneyValue((revenueByDay.get(day) || 0) + Number(order.checkout?.finalTotal ?? order.total ?? 0)));
    if (!Number.isNaN(date.getTime())) {
      const hour = `${date.getHours().toString().padStart(2, "0")}:00`;
      hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
    }
    for (const item of order.items || []) {
      dishCounts.set(item.name, (dishCounts.get(item.name) || 0) + Number(item.quantity || 1));
      categoryCounts.set(item.category || "Other", (categoryCounts.get(item.category || "Other") || 0) + Number(item.quantity || 1));
    }
  }

  return {
    totalOrders,
    revenue,
    reservationCount: reservations.length,
    customerCount: accounts.length,
    averageOrder: totalOrders ? moneyValue(revenue / totalOrders) : 0,
    revenueByDay: Array.from(revenueByDay, ([day, revenue]) => ({ day, revenue })),
    dishes: Array.from(dishCounts, ([name, orders]) => ({ name, orders }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 6),
    categories: Array.from(categoryCounts, ([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6),
    peakTimes: Array.from(hourCounts, ([hour, orders]) => ({ hour, orders }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 5)
  };
}

async function handleApi(request, response, rawPath) {
  const db = await readDb();
  const adminRequest = isAdminRequest(request, db);

  if (request.method === "GET" && rawPath === "/api/state") {
    if (!adminRequest) {
      sendPublicState(response, db);
    } else {
      sendJson(response, 200, {
        ...db,
        analytics: computeAnalytics(db),
        orderStages: ORDER_STAGES,
        admin: true
      });
    }
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/admin/login") {
    const payload = await readBody(request);
    const email = normalizeEmail(payload.email);
    if (email !== normalizeEmail(db.meta.adminEmail) || String(payload.passcode || "") !== DEFAULT_ADMIN_PASSCODE) {
      sendJson(response, 401, { error: "Admin email or passcode is incorrect." });
      return true;
    }
    const now = new Date();
    const token = makeId("ADMIN") + Math.random().toString(16).slice(2);
    db.meta.adminToken = token;
    db.meta.adminTokenExpiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 12).toISOString();
    await writeDb(db);
    sendJson(response, 200, {
      admin: {
        email,
        token,
        expiresAt: db.meta.adminTokenExpiresAt
      }
    });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/admin/logout") {
    if (adminRequest) {
      db.meta.adminToken = "";
      db.meta.adminTokenExpiresAt = "";
      await writeDb(db);
    }
    sendJson(response, 200, { ok: true });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/orders") {
    const payload = await readBody(request);
    const checkoutErrors = validateCustomer(payload.checkout || {}, { requireName: true, requirePhone: true, requireEmail: true });
    if (checkoutErrors.length) {
      sendJson(response, 400, { error: checkoutErrors.join(" ") });
      return true;
    }
    const now = new Date().toISOString();
    const checkout = normalizeCustomer(payload.checkout || {});
    if (hasAccountPhoneConflict(db, checkout)) {
      sendJson(response, 409, { error: "This email is already tied to a different phone number. Please login with the saved phone or contact the restaurant." });
      return true;
    }
    const estimatedPickupTime = estimatePickupTime(checkout, now);
    const requestedPayment = checkout.payment || "Pay at pickup";
    const order = {
      ...payload,
      id: payload.id || makeId("MT"),
      createdAt: now,
      updatedAt: now,
      status: "Preparing",
      stage: 1,
      source: "website",
      unread: true,
      pickupCode: makePickupCode(db),
      estimatedPickupTime,
      payment: {
        provider: requestedPayment === "Stripe card" ? "stripe" : "pickup",
        status: requestedPayment === "Stripe card" && STRIPE_SECRET_KEY ? "pending_checkout" : "pay_at_pickup",
        message:
          requestedPayment === "Stripe card" && !STRIPE_SECRET_KEY
            ? "Stripe is not connected yet, so payment will be collected at pickup."
            : ""
      },
      checkout: {
        ...checkout,
        pickupTime: checkout.pickupTime || "ASAP",
        payment: requestedPayment === "Stripe card" && !STRIPE_SECRET_KEY ? "Pay at pickup" : requestedPayment
      }
    };
    db.orders = [order, ...(db.orders || [])];
    upsertCustomerAccount(db, checkout, now, {
      points: Math.round(Number(order.checkout?.finalTotal ?? order.total ?? 0)),
      orderId: order.id
    });
    db.notifications = [
      {
        id: makeId("NOTIFY"),
        type: "order",
        createdAt: now,
        read: false,
        title: `New order ${order.id}`,
        body: `${order.checkout?.name || "Guest"} placed a ${order.checkout?.method || "pickup"} order for ${moneyValue(
          order.checkout?.finalTotal ?? order.total
        ).toFixed(2)}. Pickup ${order.estimatedPickupTime}.`
      },
      ...(db.notifications || [])
    ];
    await writeDb(db);
    sendJson(response, 201, { order, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "GET" && rawPath.startsWith("/api/orders/")) {
    const id = rawPath.split("/").pop();
    const url = new URL(request.url || "/", "http://localhost");
    const email = normalizeEmail(url.searchParams.get("email"));
    const order = (db.orders || []).find((item) => item.id === id);
    if (!order || !email || normalizeEmail(order.checkout?.email) !== email) {
      sendJson(response, 404, { error: "Order status was not found for this email." });
      return true;
    }
    sendJson(response, 200, { order: publicOrder(order), orderStages: ORDER_STAGES });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/stripe/checkout-session") {
    const payload = await readBody(request);
    const order = (db.orders || []).find((item) => item.id === payload.orderId);
    const email = normalizeEmail(payload.email);
    if (!order || !email || normalizeEmail(order.checkout?.email) !== email) {
      sendJson(response, 404, { error: "Order was not found for Stripe checkout." });
      return true;
    }

    const stripeSession = await createStripeCheckoutSession(order, request);
    const now = new Date().toISOString();
    if (stripeSession.setupRequired) {
      const payment = {
        provider: "stripe",
        status: "setup_required",
        message: stripeSession.message
      };
      db.orders = (db.orders || []).map((item) =>
        item.id === order.id ? { ...item, payment, updatedAt: now } : item
      );
      await writeDb(db);
      sendJson(response, 503, { payment, error: stripeSession.message });
      return true;
    }

    const payment = {
      provider: "stripe",
      status: "checkout_created",
      sessionId: stripeSession.id,
      checkoutUrl: stripeSession.url
    };
    db.orders = (db.orders || []).map((item) =>
      item.id === order.id ? { ...item, payment, updatedAt: now } : item
    );
    await writeDb(db);
    sendJson(response, 200, { url: stripeSession.url, sessionId: stripeSession.id, payment });
    return true;
  }

  if (request.method === "PATCH" && rawPath.startsWith("/api/orders/")) {
    if (!adminRequest) {
      sendJson(response, 403, { error: "Admin access is required." });
      return true;
    }
    const id = rawPath.split("/").pop();
    const payload = await readBody(request);
    const nextStatus = payload.status || ORDER_STAGES[payload.stage];
    const nextStage = ORDER_STAGES.indexOf(nextStatus);
    db.orders = (db.orders || []).map((order) =>
      order.id === id
        ? {
            ...order,
            status: nextStatus || order.status,
            stage: nextStage >= 0 ? nextStage : order.stage,
            unread: false,
            updatedAt: new Date().toISOString()
          }
        : order
    );
    await writeDb(db);
    sendJson(response, 200, { orders: db.orders, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/reservations") {
    const payload = await readBody(request);
    const reservationErrors = validateCustomer(payload, { requireName: true, requirePhone: true, requireEmail: true });
    if (reservationErrors.length) {
      sendJson(response, 400, { error: reservationErrors.join(" ") });
      return true;
    }
    const now = new Date().toISOString();
    const customer = normalizeCustomer(payload);
    if (hasAccountPhoneConflict(db, customer)) {
      sendJson(response, 409, { error: "This email is already tied to a different phone number. Please use the saved phone or contact the restaurant." });
      return true;
    }
    const reservation = {
      id: makeId("RSV"),
      createdAt: now,
      updatedAt: now,
      status: "New",
      unread: true,
      source: "website",
      ...payload,
      ...customer
    };
    db.reservations = [reservation, ...(db.reservations || [])];
    upsertCustomerAccount(db, reservation, now, { reservationId: reservation.id });
    db.notifications = [
      {
        id: makeId("NOTIFY"),
        type: "reservation",
        createdAt: now,
        read: false,
        title: `New reservation ${reservation.id}`,
        body: `${reservation.name || "Guest"} requested ${reservation.guests || "?"} guests on ${reservation.date || "a date"} at ${
          reservation.time || "a time"
        }.`
      },
      ...(db.notifications || [])
    ];
    await writeDb(db);
    sendJson(response, 201, { reservation, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "PATCH" && rawPath.startsWith("/api/reservations/")) {
    if (!adminRequest) {
      sendJson(response, 403, { error: "Admin access is required." });
      return true;
    }
    const id = rawPath.split("/").pop();
    const payload = await readBody(request);
    db.reservations = (db.reservations || []).map((reservation) =>
      reservation.id === id
        ? { ...reservation, ...payload, unread: false, updatedAt: new Date().toISOString() }
        : reservation
    );
    await writeDb(db);
    sendJson(response, 200, { reservations: db.reservations, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/messages") {
    const payload = await readBody(request);
    const messageErrors = validateCustomer(payload, {
      requireName: true,
      requirePhone: payload.type === "event",
      requireEmail: true
    });
    if (messageErrors.length) {
      sendJson(response, 400, { error: messageErrors.join(" ") });
      return true;
    }
    const now = new Date().toISOString();
    const customer = normalizeCustomer(payload);
    const message = {
      id: makeId("MSG"),
      createdAt: now,
      updatedAt: now,
      status: "New",
      unread: true,
      source: "website",
      type: payload.type || "contact",
      ...payload,
      ...customer
    };
    db.messages = [message, ...(db.messages || [])];
    db.notifications = [
      {
        id: makeId("NOTIFY"),
        type: message.type === "event" ? "event" : "message",
        createdAt: now,
        read: false,
        title: message.type === "event" ? `New event inquiry ${message.id}` : `New message ${message.id}`,
        body: `${message.name || "Guest"} sent ${message.type === "event" ? "an event inquiry" : "a message"}${
          message.phone ? ` at ${message.phone}` : ""
        }.`
      },
      ...(db.notifications || [])
    ];
    await writeDb(db);
    sendJson(response, 201, { message, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "PATCH" && rawPath.startsWith("/api/messages/")) {
    if (!adminRequest) {
      sendJson(response, 403, { error: "Admin access is required." });
      return true;
    }
    const id = rawPath.split("/").pop();
    const payload = await readBody(request);
    db.messages = (db.messages || []).map((message) =>
      message.id === id
        ? { ...message, ...payload, unread: false, updatedAt: new Date().toISOString() }
        : message
    );
    await writeDb(db);
    sendJson(response, 200, { messages: db.messages, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/accounts") {
    const payload = await readBody(request);
    const accountErrors = validateCustomer(payload, { requireName: false, requirePhone: true, requireEmail: true });
    if (accountErrors.length) {
      sendJson(response, 400, { error: accountErrors.join(" ") });
      return true;
    }
    const normalized = normalizeCustomer(payload);
    const email = normalized.email;
    const existing = (db.accounts || []).find((account) => account.email === email);
    if (existing?.phoneNormalized && existing.phoneNormalized !== normalized.phoneNormalized) {
      sendJson(response, 409, { error: "This email is already tied to a different phone number. Please contact the restaurant." });
      return true;
    }
    const now = new Date().toISOString();
    const account = existing
      ? { ...existing, ...normalized, email, updatedAt: now }
      : {
          id: makeId("CUS"),
          createdAt: now,
          updatedAt: now,
          points: 0,
          favorites: [],
          reservationHistory: [],
          orderHistory: [],
          ...normalized,
          email
        };
    db.accounts = existing
      ? db.accounts.map((item) => (item.email === email ? account : item))
      : [account, ...(db.accounts || [])];
    await writeDb(db);
    sendJson(response, 200, { account, ...getCustomerRecords(db, email) });
    return true;
  }

  if (request.method === "PUT" && rawPath === "/api/menu") {
    if (!adminRequest) {
      sendJson(response, 403, { error: "Admin access is required." });
      return true;
    }
    const payload = await readBody(request);
    db.menu = Array.isArray(payload.items) ? payload.items : db.menu;
    await writeDb(db);
    sendJson(response, 200, { menu: db.menu, analytics: computeAnalytics(db) });
    return true;
  }

  if (request.method === "PATCH" && rawPath === "/api/settings") {
    if (!adminRequest) {
      sendJson(response, 403, { error: "Admin access is required." });
      return true;
    }
    const payload = await readBody(request);
    db.meta = { ...(db.meta || {}), ...payload };
    await writeDb(db);
    sendJson(response, 200, { meta: db.meta });
    return true;
  }

  if (request.method === "POST" && rawPath === "/api/notifications/read") {
    if (!adminRequest) {
      sendJson(response, 403, { error: "Admin access is required." });
      return true;
    }
    db.notifications = (db.notifications || []).map((notification) => ({ ...notification, read: true }));
    db.orders = (db.orders || []).map((order) => ({ ...order, unread: false }));
    db.reservations = (db.reservations || []).map((reservation) => ({ ...reservation, unread: false }));
    db.messages = (db.messages || []).map((message) => ({ ...message, unread: false }));
    await writeDb(db);
    sendJson(response, 200, { notifications: db.notifications });
    return true;
  }

  sendJson(response, 404, { error: "API route not found" });
  return true;
}

const server = http.createServer(async (request, response) => {
  try {
    applyCors(request, response);
    if (request.method === "OPTIONS") {
      response.writeHead(204);
      response.end();
      return;
    }
    const rawPath = decodeURIComponent((request.url || "/").split("?")[0]);

    if (rawPath.startsWith("/api/")) {
      await handleApi(request, response, rawPath);
      return;
    }

    if (!isPublicAssetPath(rawPath)) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
      response.end("Not found");
      return;
    }

    const safePath = normalize(rawPath).replace(/^(\.\.[/\\])+/, "");
    let filePath = join(root, safePath === "/" ? "index.html" : safePath);

    if (!existsSync(filePath) || rawPath.includes("..") || statSync(filePath).isDirectory()) {
      filePath = join(root, "index.html");
    }

    response.writeHead(200, {
      "Content-Type": types[extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    createReadStream(filePath).pipe(response);
  } catch (error) {
    sendJson(response, 500, { error: error.message || "Server error" });
  }
});

server.listen(port, host, () => {
  ensureDb()
    .then(() => {
      console.log(`Mele Trattoria website running at http://localhost:${port}`);
    })
    .catch((error) => {
      console.error(`Database startup warning: ${error.message}`);
    });
});
