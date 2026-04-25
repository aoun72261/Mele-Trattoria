import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import htm from "htm";
import {
  HashRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  Clock,
  Crown,
  Flame,
  Gift,
  Heart,
  Home,
  Image as ImageIcon,
  Leaf,
  LogIn,
  Mail,
  MapPin,
  Menu as MenuIcon,
  Minus,
  Navigation,
  Phone,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Utensils,
  Volume2,
  WheatOff,
  Wine,
  X
} from "lucide-react";
import {
  bundles,
  categories,
  galleryImages,
  menuItems,
  restaurant,
  reviews,
  seasons
} from "./data.js";
import { firebaseStatus } from "./firebase.js";

const html = htm.bind(React.createElement);
const ORDER_STAGES = ["Order received", "Preparing", "Ready for pickup", "Completed"];
const TAX_RATE = 0.13;
const chartColors = ["#d9ad57", "#657247", "#7b1e28", "#fff6e5", "#b96f36"];
const API_BASE_URL = String(window.MELE_CONFIG?.API_BASE_URL || localStorage.getItem("mele-api-base-url") || "").replace(/\/$/, "");

function apiUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path}`;
}

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

async function api(path, options = {}) {
  const { authToken, ...fetchOptions } = options;
  const response = await fetch(apiUrl(path), {
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(fetchOptions.headers || {})
    },
    ...fetchOptions
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || response.statusText);
  }
  return response.json();
}

function buildClientAnalytics(orders, reservations, accounts) {
  const activeOrders = orders.filter((order) => order.status !== "Cancelled");
  const revenue = activeOrders.reduce(
    (sum, order) => sum + Number(order.checkout?.finalTotal ?? order.total ?? 0),
    0
  );
  const dishCounts = new Map();
  const categoryCounts = new Map();
  const revenueByDay = new Map();

  activeOrders.forEach((order) => {
    const date = new Date(order.createdAt);
    const day = Number.isNaN(date.getTime())
      ? "Unknown"
      : date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
    revenueByDay.set(day, (revenueByDay.get(day) || 0) + Number(order.checkout?.finalTotal ?? order.total ?? 0));
    (order.items || []).forEach((item) => {
      dishCounts.set(item.name, (dishCounts.get(item.name) || 0) + Number(item.quantity || 1));
      categoryCounts.set(item.category || "Other", (categoryCounts.get(item.category || "Other") || 0) + Number(item.quantity || 1));
    });
  });

  return {
    totalOrders: activeOrders.length,
    revenue,
    reservationCount: reservations.filter((reservation) => reservation.status !== "Cancelled").length,
    customerCount: accounts.length,
    averageOrder: activeOrders.length ? revenue / activeOrders.length : 0,
    revenueByDay: Array.from(revenueByDay, ([day, revenue]) => ({ day, revenue: Number(revenue.toFixed(2)) })),
    dishes: Array.from(dishCounts, ([name, orders]) => ({ name, orders }))
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 6),
    categories: Array.from(categoryCounts, ([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  };
}

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(email || "").trim());
}

function getPhoneValidation(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return { valid: false, reason: "Please enter a phone number." };
  if (/^(\d)\1+$/.test(digits)) return { valid: false, reason: "Please enter a real phone number." };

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

function listInputValue(value) {
  return Array.isArray(value) ? value.join(", ") : value || "";
}

function parseListInput(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateIdentity(values, options = {}) {
  const { requireName = true, requirePhone = true, requireEmail = true } = options;
  if (requireName && !String(values.name || "").trim()) return "Please enter a name.";
  if (requireEmail && !isValidEmail(values.email)) return "Please enter a valid email address.";
  if (requirePhone && !isValidPhone(values.phone)) return getPhoneValidation(values.phone).reason;
  if (!requireEmail && values.email && !isValidEmail(values.email)) return "Please enter a valid email address.";
  if (!requirePhone && values.phone && !isValidPhone(values.phone)) return getPhoneValidation(values.phone).reason;
  return "";
}

function formatPickupWindow(order) {
  if (order?.estimatedPickupTime) return order.estimatedPickupTime;
  const pickupTime = order?.checkout?.pickupTime;
  if (pickupTime && pickupTime !== "ASAP") return pickupTime;
  const createdAt = new Date(order?.createdAt || Date.now());
  if (Number.isNaN(createdAt.getTime())) return "about 25-35 minutes";
  const start = new Date(createdAt.getTime() + 25 * 60 * 1000);
  const end = new Date(createdAt.getTime() + 35 * 60 * 1000);
  const format = (date) => date.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
  return `${format(start)} - ${format(end)}`;
}

function playAdminAlertSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const audioContext = new AudioContext();
  const now = audioContext.currentTime;
  const master = audioContext.createGain();
  master.gain.setValueAtTime(0.9, now);
  master.connect(audioContext.destination);

  const playTone = ({ frequency, offset, length, type = "triangle", volume = 0.16 }) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now + offset);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.985, now + offset + length);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(volume, now + offset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + length);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(now + offset);
    oscillator.stop(now + offset + length + 0.02);
  };

  [
    { frequency: 1174.66, offset: 0, length: 0.22, volume: 0.15 },
    { frequency: 1567.98, offset: 0.11, length: 0.26, volume: 0.13 },
    { frequency: 1975.53, offset: 0.24, length: 0.34, volume: 0.1 },
    { frequency: 783.99, offset: 0.4, length: 0.28, type: "sine", volume: 0.08 }
  ].forEach(playTone);

  window.setTimeout(() => audioContext.close().catch(() => null), 1200);
}

function priceLabel(item) {
  if (item?.displayPrice) return item.displayPrice;
  return money(item?.price);
}

function isOrderable(item) {
  return Number.isFinite(Number(item?.price)) && Number(item?.price) > 0 && !item?.marketPrice;
}

function marketActionLabel(item) {
  if (item?.marketPrice || item?.displayPrice === "M/P") return "Call for today's price";
  return `Call for ${priceLabel(item)}`;
}

function tagIcon(tag) {
  if (tag === "Vegetarian") return Leaf;
  if (tag === "Gluten-free") return WheatOff;
  if (tag === "Spicy") return Flame;
  if (tag === "Chef's Special") return ChefHat;
  if (tag === "Best Seller") return Crown;
  return Sparkles;
}

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);
  return null;
}

function App() {
  const [cart, setCart] = useLocalStorage("mele-cart", []);
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [account, setAccount] = useLocalStorage("mele-account", null);
  const [favorites, setFavorites] = useLocalStorage("mele-favorites", []);
  const [adminSession, setAdminSession] = useLocalStorage("mele-admin-session", null);
  const [managedMenu, setManagedMenuState] = useState(menuItems);
  const [activeSeason, setActiveSeasonState] = useState("Winter");
  const [reviewsState, setReviewsState] = useState(reviews);
  const [accounts, setAccounts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [serverAnalytics, setServerAnalytics] = useState(null);
  const [apiStatus, setApiStatus] = useState("connecting");
  const [paymentMeta, setPaymentMeta] = useState({ paymentProvider: "stripe_pending", paymentNote: "" });
  const [cartOpen, setCartOpen] = useState(false);
  const [customizing, setCustomizing] = useState(null);
  const [introVisible, setIntroVisible] = useState(true);
  const [latestOrder, setLatestOrder] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIntroVisible(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  const refreshState = async (token = adminSession?.token) => {
    try {
      const state = await api("/api/state", { authToken: token });
      if (Array.isArray(state.orders)) setOrders(state.orders);
      if (Array.isArray(state.reservations)) setReservations(state.reservations);
      setManagedMenuState(state.menu || menuItems);
      setActiveSeasonState(state.meta?.activeSeason || "Winter");
      setPaymentMeta({
        paymentProvider: state.meta?.paymentProvider || "stripe_pending",
        paymentNote: state.meta?.paymentNote || ""
      });
      setReviewsState(state.reviews || reviews);
      if (Array.isArray(state.accounts)) setAccounts(state.accounts);
      if (Array.isArray(state.messages)) setMessages(state.messages);
      if (Array.isArray(state.notifications)) setNotifications(state.notifications);
      if (state.analytics) setServerAnalytics(state.analytics);
      if (state.admin === false && token) setAdminSession(null);
      setApiStatus("connected");
      setLatestOrder((current) => {
        if (!current?.id) return current;
        const nextOrder = (state.orders || []).find((order) => order.id === current.id);
        return nextOrder || current;
      });
    } catch (error) {
      setApiStatus("offline");
    }
  };

  useEffect(() => {
    refreshState(adminSession?.token);
    const timer = setInterval(() => refreshState(adminSession?.token), 4000);
    return () => clearInterval(timer);
  }, [adminSession?.token]);

  useEffect(() => {
    if (!latestOrder?.id || !latestOrder?.checkout?.email || adminSession?.token) return undefined;
    const syncOrder = async () => {
      try {
        const saved = await api(`/api/orders/${encodeURIComponent(latestOrder.id)}?email=${encodeURIComponent(latestOrder.checkout.email)}`);
        setLatestOrder(saved.order);
      } catch {
        // The customer tracker stays on the last known state if the network is temporarily unavailable.
      }
    };
    syncOrder();
    const timer = setInterval(syncOrder, 4000);
    return () => clearInterval(timer);
  }, [latestOrder?.id, latestOrder?.checkout?.email, adminSession?.token]);

  useEffect(() => {
    if (!adminSession?.token && account?.email && account?.phone) {
      saveAccount(account).catch(() => null);
    }
  }, [account?.email, account?.phone, adminSession?.token]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const visibleMenu = useMemo(() => {
    return managedMenu.filter((item) =>
      [activeSeason, "Regular", "All Year"].includes(item.season || "Regular")
    );
  }, [activeSeason, managedMenu]);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;
  const analytics = serverAnalytics || buildClientAnalytics(orders, reservations, accounts);

  const addToCart = (item, customization = {}, quantity = 1) => {
    if (!isOrderable(item)) {
      window.alert(`${item.name} is listed as ${priceLabel(item)}. Please call ${restaurant.phone} to order it.`);
      return;
    }
    const key = `${item.id}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setCart((items) => [
      ...items,
      {
        ...item,
        cartKey: key,
        quantity,
        customization
      }
    ]);
    setCartOpen(true);
  };

  const updateQty = (cartKey, direction) => {
    setCart((items) =>
      items
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: Math.max(0, item.quantity + direction) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((items) => items.filter((item) => item.cartKey !== cartKey));
  };

  const placeOrder = async (checkout) => {
    const order = {
      id: `MT-${Math.floor(10000 + Math.random() * 89999)}`,
      createdAt: new Date().toISOString(),
      items: cart,
      subtotal,
      tax,
      total,
      status: "Preparing",
      stage: 1,
      checkout
    };
    const saved = await api("/api/orders", {
      method: "POST",
      body: JSON.stringify(order)
    });
    let savedOrder = saved.order;
    if (checkout.payment === "Stripe card") {
      try {
        const stripe = await api("/api/stripe/checkout-session", {
          method: "POST",
          body: JSON.stringify({ orderId: saved.order.id, email: checkout.email })
        });
        savedOrder = { ...saved.order, payment: stripe.payment };
        if (stripe.url) window.location.assign(stripe.url);
      } catch (stripeError) {
        savedOrder = {
          ...saved.order,
          payment: {
            provider: "stripe",
            status: "setup_required",
            message: stripeError.message
          }
        };
      }
    }
    setOrders((items) => [savedOrder, ...items.filter((item) => item.id !== savedOrder.id)]);
    setServerAnalytics(saved.analytics || null);
    setLatestOrder(savedOrder);
    setCart([]);
    setCartOpen(false);
    return savedOrder;
  };

  const submitReservation = async (reservation) => {
    const saved = await api("/api/reservations", {
      method: "POST",
      body: JSON.stringify(reservation)
    });
    setReservations((items) => [saved.reservation, ...items.filter((item) => item.id !== saved.reservation.id)]);
    setServerAnalytics(saved.analytics || null);
    return saved.reservation;
  };

  const setManagedMenu = async (updater) => {
    const next = typeof updater === "function" ? updater(managedMenu) : updater;
    setManagedMenuState(next);
    const saved = await api("/api/menu", {
      method: "PUT",
      authToken: adminSession?.token,
      body: JSON.stringify({ items: next })
    });
    setManagedMenuState(saved.menu || next);
  };

  const setActiveSeason = async (season) => {
    setActiveSeasonState(season);
    await api("/api/settings", {
      method: "PATCH",
      authToken: adminSession?.token,
      body: JSON.stringify({ activeSeason: season })
    });
    refreshState(adminSession?.token);
  };

  const updateOrderStatus = async (orderId, status) => {
    const saved = await api(`/api/orders/${orderId}`, {
      method: "PATCH",
      authToken: adminSession?.token,
      body: JSON.stringify({ status })
    });
    setOrders(saved.orders || orders);
    setServerAnalytics(saved.analytics || null);
  };

  const updateReservationStatus = async (reservationId, status) => {
    const saved = await api(`/api/reservations/${reservationId}`, {
      method: "PATCH",
      authToken: adminSession?.token,
      body: JSON.stringify({ status })
    });
    setReservations(saved.reservations || reservations);
    setServerAnalytics(saved.analytics || null);
  };

  const submitMessage = async (message) => {
    const saved = await api("/api/messages", {
      method: "POST",
      body: JSON.stringify(message)
    });
    setMessages((items) => [saved.message, ...items.filter((item) => item.id !== saved.message.id)]);
    return saved.message;
  };

  const updateMessageStatus = async (messageId, status) => {
    const saved = await api(`/api/messages/${messageId}`, {
      method: "PATCH",
      authToken: adminSession?.token,
      body: JSON.stringify({ status })
    });
    setMessages(saved.messages || messages);
    setServerAnalytics(saved.analytics || null);
  };

  const markNotificationsRead = async () => {
    const saved = await api("/api/notifications/read", { method: "POST", authToken: adminSession?.token });
    setNotifications(saved.notifications || []);
    refreshState(adminSession?.token);
  };

  const saveAccount = async (accountInput) => {
    const saved = await api("/api/accounts", {
      method: "POST",
      body: JSON.stringify(accountInput)
    });
    setAccount(saved.account);
    setAccounts((items) => [saved.account, ...items.filter((item) => item.id !== saved.account.id)]);
    if (Array.isArray(saved.orders)) setOrders(saved.orders);
    if (Array.isArray(saved.reservations)) setReservations(saved.reservations);
    return saved.account;
  };

  const adminLogin = async (credentials) => {
    const saved = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });
    setAdminSession(saved.admin);
    await refreshState(saved.admin.token);
    return saved.admin;
  };

  const adminLogout = async () => {
    if (adminSession?.token) {
      await api("/api/admin/logout", { method: "POST", authToken: adminSession.token }).catch(() => null);
    }
    setAdminSession(null);
    setOrders([]);
    setReservations([]);
    setMessages([]);
    setNotifications([]);
    setServerAnalytics(null);
  };

  const toggleFavorite = (id) => {
    setFavorites((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id]
    );
  };

  const context = {
    account,
    addToCart,
    adminLogin,
    adminLogout,
    adminSession,
    activeSeason,
    analytics,
    apiStatus,
    accounts,
    cart,
    favorites,
    latestOrder,
    visibleMenu,
    managedMenu,
    notifications,
    orders,
    markNotificationsRead,
    messages,
    paymentMeta,
    placeOrder,
    reservations,
    reviews: reviewsState,
    saveAccount,
    submitReservation,
    setActiveSeason,
    setCartOpen,
    setCustomizing,
    setManagedMenu,
    updateOrderStatus,
    updateReservationStatus,
    submitMessage,
    updateMessageStatus,
    toggleFavorite,
    totals: { subtotal, tax, total },
    updateQty
  };

  return html`
    <${HashRouter}>
      <${ScrollToTop} />
      <${AnimatePresence}>${introVisible && html`<${IntroOverlay} />`}</${AnimatePresence}>
      <div className="site-shell">
        <${Navbar} cartCount=${cart.reduce((sum, item) => sum + item.quantity, 0)} isAdmin=${Boolean(adminSession?.token)} />
        <main>
          <${Routes}>
            <${Route} path="/" element=${html`<${HomePage} context=${context} />`} />
            <${Route} path="/menu" element=${html`<${MenuPage} context=${context} />`} />
            <${Route} path="/order" element=${html`<${OrderPage} context=${context} />`} />
            <${Route}
              path="/reservations"
              element=${html`<${ReservationsPage} context=${context} />`}
            />
            <${Route} path="/gallery" element=${html`<${GalleryPage} />`} />
            <${Route} path="/about" element=${html`<${AboutPage} />`} />
            <${Route} path="/events" element=${html`<${EventsPage} context=${context} />`} />
            <${Route} path="/reviews" element=${html`<${ReviewsPage} context=${context} />`} />
            <${Route} path="/contact" element=${html`<${ContactPage} context=${context} />`} />
            <${Route} path="/account" element=${html`<${AccountPage} context=${context} />`} />
            <${Route} path="/admin" element=${html`<${AdminPage} context=${context} />`} />
          </${Routes}>
        </main>
        <${Footer} />
        <${StickyActions} context=${context} />
        <${MobileBottomNav} cartCount=${cart.length} />
        <${CartDrawer}
          isOpen=${cartOpen}
          setOpen=${setCartOpen}
          context=${context}
          removeFromCart=${removeFromCart}
        />
        <${CustomizeModal}
          item=${customizing}
          onClose=${() => setCustomizing(null)}
          addToCart=${addToCart}
        />
      </div>
    </${HashRouter}>
  `;
}

function IntroOverlay() {
  return html`
    <${motion.div}
      className="intro-overlay"
      initial=${{ y: 0 }}
      exit=${{ y: "-105%" }}
      transition=${{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="intro-plate">
        <span></span><span></span><span></span>
      </div>
      <${motion.div}
        initial=${{ opacity: 0, y: 24 }}
        animate=${{ opacity: 1, y: 0 }}
        transition=${{ delay: 0.18, duration: 0.8 }}
        className="text-center"
      >
        <p className="eyebrow">Benvenuti</p>
        <h1 className="font-display text-6xl md:text-8xl">Mele Trattoria</h1>
        <p className="mt-3 text-crema/70">Warm plates, fine wine, downtown St. Catharines.</p>
      </${motion.div}>
    </${motion.div}>
  `;
}

function Navbar({ cartCount, isAdmin }) {
  const [open, setOpen] = useState(false);
  const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;
  const links = [
    ["Home", "/"],
    ["Menu", "/menu"],
    ["About", "/about"],
    ["Reservations", "/reservations"],
    ["Order Online", "/order"],
    ["Gallery", "/gallery"],
    ["Reviews", "/reviews"],
    ["Catering / Events", "/events"],
    ["Location", "/contact"],
    ["Login / Account", "/account"]
  ];
  const mobileLinks = links.filter(([label]) => label !== "Login / Account");

  return html`
    <header className="nav-wrap">
      <nav className="nav-inner">
        <${Link} className="brand-mark" to="/" onClick=${() => setOpen(false)}>
          <img src="./src/assets/logo.svg" alt="Mele Trattoria logo" />
          <span>
            <strong>Mele</strong>
            <em>Trattoria</em>
          </span>
        </${Link}>
        <div className="desktop-nav">
          ${links.map(([label, to]) => html`<${NavLink} key=${to} to=${to} className=${navClass}>${label}</${NavLink}>`)}
          ${isAdmin && html`<${NavLink} to="/admin" className=${navClass}>Admin</${NavLink}>`}
        </div>
        <div className="nav-actions">
          <${Link} to="/reservations" className="nav-reserve">Book a Table</${Link}>
          <${Link} to="/order" className="cart-pill" aria-label="Cart">
            <${ShoppingCart} size=${18} />
            <span>${cartCount}</span>
          </${Link}>
          <button className="icon-button mobile-menu" onClick=${() => setOpen(true)} aria-label="Open menu">
            <${MenuIcon} />
          </button>
        </div>
      </nav>
      <${AnimatePresence}>
        ${open &&
        html`
          <${motion.div}
            className="mobile-drawer"
            initial=${{ opacity: 0 }}
            animate=${{ opacity: 1 }}
            exit=${{ opacity: 0 }}
          >
            <${motion.aside}
              initial=${{ x: "100%" }}
              animate=${{ x: 0 }}
              exit=${{ x: "100%" }}
              transition=${{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <button className="icon-button ml-auto" onClick=${() => setOpen(false)}>
                <${X} />
              </button>
              ${mobileLinks.map(
                ([label, to]) =>
                  html`<${NavLink} key=${to} to=${to} className=${navClass} onClick=${() => setOpen(false)}>${label}</${NavLink}>`
              )}
              <div className="mobile-auth-actions">
                <${Link} to="/account" className="mobile-auth-card" onClick=${() => setOpen(false)}>
                  <${CircleUserRound} size=${18} />
                  <span>
                    <strong>Customer Login</strong>
                    <small>Orders, points, favourites</small>
                  </span>
                </${Link}>
                <${Link} to="/admin" className="mobile-auth-card staff" onClick=${() => setOpen(false)}>
                  <${ShieldCheck} size=${18} />
                  <span>
                    <strong>${isAdmin ? "Owner Dashboard" : "Staff Login"}</strong>
                    <small>Private restaurant controls</small>
                  </span>
                </${Link}>
              </div>
              ${isAdmin && html`<${NavLink} to="/admin" className=${navClass} onClick=${() => setOpen(false)}>Admin</${NavLink}>`}
            </${motion.aside}>
          </${motion.div}>
        `}
      </${AnimatePresence}>
    </header>
  `;
}

function HomePage({ context }) {
  const featured = context.visibleMenu.filter((item) => item.tags.includes("Best Seller")).slice(0, 4);
  return html`
      <${PageTransition}>
      <section className="hero-section" id="home">
        <div className="ambient-particles" aria-hidden="true"></div>
        <div className="hero-bg"></div>
        <div className="hero-content">
          <${motion.div}
            className="hero-copy"
            initial=${{ opacity: 0, y: 40 }}
            animate=${{ opacity: 1, y: 0 }}
            transition=${{ delay: 0.35, duration: 0.85 }}
          >
            <p className="eyebrow"><${Sparkles} size=${16} /> Italian & Mediterranean Fine Dining</p>
            <h1>Authentic Italian Dining in St. Catharines</h1>
            <p className="hero-subtitle">
              Fresh pasta, warm atmosphere, and unforgettable Mediterranean flavours.
            </p>
            <div className="hero-buttons">
              <${Link} className="lux-btn" to="/reservations">
                <${CalendarCheck} size=${19} /> Book a Table
              </${Link}>
              <${Link} className="ghost-btn" to="/menu">
                <${Utensils} size=${19} /> View Menu
              </${Link}>
              <${Link} className="wine-btn" to="/order">
                <${ShoppingCart} size=${19} /> Order Pickup
              </${Link}>
            </div>
          </${motion.div}>
          <${motion.div}
            className="hero-card glass-card tilt-card"
            initial=${{ opacity: 0, scale: 0.92, y: 30 }}
            animate=${{ opacity: 1, scale: 1, y: 0 }}
            transition=${{ delay: 0.55, duration: 0.85 }}
          >
            <div className="steam"><i></i><i></i><i></i></div>
            <img
              src="https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=85"
              alt="Fresh Italian pasta"
            />
            <div>
              <p className="eyebrow">Tonight's Pull</p>
              <h3 className="font-display">House-made pasta, poured tableside wine, candlelit room.</h3>
            </div>
          </${motion.div}>
        </div>
        <div className="quick-info">
          <${QuickInfoCard} icon=${MapPin} label="Location" value=${restaurant.address} />
          <${QuickInfoCard} icon=${Clock} label="Hours" value="Tue-Sat dining, lunch Thu-Fri" />
          <${QuickInfoCard} icon=${Star} label="Rating" value=${`${restaurant.rating} stars from locals`} />
          <${QuickInfoCard} icon=${Phone} label="Phone" value=${restaurant.phone} />
        </div>
      </section>

      <section className="section-wrap reveal-grid">
        <${SectionHeading}
          kicker="Signature plates"
          title="Built to sell the dishes people remember"
          text="A quick path from craving to checkout, with polished upsells for wine, dessert, specials, and date-night bundles."
        />
        <div className="featured-grid">
          ${featured.map((item) => html`<${FeaturedDish} key=${item.id} item=${item} context=${context} />`)}
        </div>
      </section>

      <section className="section-band">
        <div className="two-column">
          <div>
            <p className="eyebrow">Reservations first</p>
            <h2 className="section-title">Reserve your table for an unforgettable Italian dining experience.</h2>
            <p className="section-copy">
              Designed around the actions that matter: book, call, get directions, browse the menu, and start a pickup order.
            </p>
            <div className="metric-row">
              <${Metric} value="4.7/5" label="Local rating" />
              <${Metric} value="26" label="Church Street" />
              <${Metric} value="30m" label="Avg pickup prep" />
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <${Link} to="/reservations" className="lux-btn">Reserve Now</${Link}>
              <a href=${restaurant.directions} className="ghost-btn">
                <${Navigation} size=${18} /> Directions
              </a>
            </div>
          </div>
          <${ReservationMiniCard} context=${context} />
        </div>
      </section>

      <${SalesFeatures} context=${context} />
      <${LocationPreview} />
      <${AIRecommender} items=${context.visibleMenu} context=${context} />
      <${ReviewsPreview} context=${context} />
    </${PageTransition}>
  `;
}

function QuickInfoCard({ icon: Icon, label, value }) {
  return html`
    <div className="quick-card">
      <${Icon} size=${20} />
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function LocationPreview() {
  return html`
    <section className="section-wrap location-preview">
      <div className="location-card glass-card">
        <p className="eyebrow"><${MapPin} size=${16} /> Easy to find</p>
        <h2 className="section-title">Downtown St. Catharines, ready for date night.</h2>
        <p className="section-copy">
          Mele Trattoria is at ${restaurant.address}. Guests can call, open directions, or jump straight to the full
          contact page from here.
        </p>
        <div className="location-actions">
          <a className="lux-btn compact" href=${restaurant.directions}>
            <${Navigation} size=${18} /> Open Directions
          </a>
          <a className="ghost-btn compact" href=${restaurant.phoneHref}>
            <${Phone} size=${18} /> Call ${restaurant.phone}
          </a>
          <${Link} className="wine-btn compact" to="/contact">
            View Hours
          </${Link}>
        </div>
      </div>
      <div className="map-card home-map">
        <iframe title="Mele Trattoria location map" loading="lazy" src=${restaurant.maps}></iframe>
      </div>
    </section>
  `;
}

function FeaturedDish({ item, context }) {
  return html`
    <${motion.article}
      className="dish-card tilt-card"
      whileHover=${{ y: -8, rotateX: 2, rotateY: -2 }}
      transition=${{ type: "spring", stiffness: 220, damping: 18 }}
    >
      <img src=${item.image} alt=${item.name} />
      <div className="dish-card-body">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">${item.category}</p>
            <h3>${item.name}</h3>
          </div>
          <span className="price-badge">${priceLabel(item)}</span>
        </div>
        <p>${item.description}</p>
        <div className="tag-row">${item.tags.slice(0, 3).map((tag) => html`<${MenuTag} key=${tag} tag=${tag} />`)}</div>
        <div className="dish-actions">
          ${isOrderable(item)
            ? html`
                <button className="lux-btn compact" onClick=${() => context.setCustomizing(item)}>
                  Customize
                </button>
                <button className="icon-button gold" onClick=${() => context.addToCart(item)}>
                  <${Plus} />
                </button>
              `
            : html`<a className="ghost-btn compact" href=${restaurant.phoneHref}>${marketActionLabel(item)}</a>`}
        </div>
      </div>
    </${motion.article}>
  `;
}

function SectionHeading({ kicker, title, text }) {
  return html`
    <div className="section-heading">
      <p className="eyebrow">${kicker}</p>
      <h2 className="section-title">${title}</h2>
      ${text && html`<p className="section-copy">${text}</p>`}
    </div>
  `;
}

function SeasonNotice({ context }) {
  const count = context.visibleMenu.length;
  return html`
    <section className="season-notice section-wrap">
      <div className="glass-card season-card">
        <div>
          <p className="eyebrow"><${ChefHat} size=${16} /> Active Menu</p>
          <h2>${context.activeSeason} Menu</h2>
          <p>
            Customers currently see ${count} ${count === 1 ? "item" : "items"} from the active seasonal menu. 
            The restaurant updates this section as seasonal dishes change.
          </p>
        </div>
        <${Link} className="ghost-btn compact" to="/reservations">Book This Menu</${Link}>
      </div>
    </section>
  `;
}

function Metric({ value, label }) {
  return html`
    <div className="metric-card">
      <strong>${value}</strong>
      <span>${label}</span>
    </div>
  `;
}

function ReservationMiniCard({ context }) {
  const [form, setForm] = useState({
    date: "",
    time: "7:00 PM",
    guests: "2",
    name: "",
    phone: "",
    email: "",
    occasion: "Date night"
  });
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setDone(false);
    setError("");
    const validation = validateIdentity(form, { requireName: true, requirePhone: true, requireEmail: true });
    if (validation) {
      setError(validation);
      return;
    }
    try {
      await context.submitReservation(form);
      setDone(true);
    } catch (saveError) {
      setError(saveError.message || "We could not send your reservation request right now.");
    }
  };

  return html`
    <form className="reservation-card glass-card" onSubmit=${submit}>
      <p className="eyebrow">Fast booking</p>
      <h3 className="font-display text-4xl">Find your table</h3>
      <div className="form-grid">
        <${FormField} label="Date">
          <input required type="date" value=${form.date} onChange=${(e) => update("date", e.target.value)} />
        </${FormField}>
        <${FormField} label="Time">
          <select value=${form.time} onChange=${(e) => update("time", e.target.value)}>
            ${["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"].map(
              (time) => html`<option key=${time}>${time}</option>`
            )}
          </select>
        </${FormField}>
        <${FormField} label="Guests">
          <input type="number" min="1" max="14" value=${form.guests} onChange=${(e) => update("guests", e.target.value)} />
        </${FormField}>
        <${FormField} label="Occasion">
          <select value=${form.occasion} onChange=${(e) => update("occasion", e.target.value)}>
            ${["Date night", "Birthday", "Family dinner", "Anniversary", "Business dinner"].map(
              (item) => html`<option key=${item}>${item}</option>`
            )}
          </select>
        </${FormField}>
      </div>
      <${FormField} label="Name">
        <input required value=${form.name} onChange=${(e) => update("name", e.target.value)} placeholder="Your name" />
      </${FormField}>
      <${FormField} label="Phone">
        <input required value=${form.phone} onChange=${(e) => update("phone", e.target.value)} placeholder="905..." />
      </${FormField}>
      <${FormField} label="Email">
        <input required type="email" value=${form.email} onChange=${(e) => update("email", e.target.value)} placeholder="you@example.com" />
      </${FormField}>
      <button className="lux-btn w-full justify-center" type="submit">Confirm Reservation</button>
      ${done &&
      html`<p className="success-note"><${CheckCircle2} size=${18} /> Thanks - we received your table request and will confirm it soon.</p>`}
      ${error && html`<p className="success-note error-note">${error}</p>`}
    </form>
  `;
}

function SalesFeatures({ context }) {
  return html`
    <section className="section-wrap">
      <${SectionHeading}
        kicker="Smart selling"
        title="Upsells that feel helpful, not pushy"
        text="The site nudges guests toward wine pairings, desserts, bundles, and chef recommendations at the right moment."
      />
      <div className="upsell-grid">
        ${bundles.map(
          (bundle) => html`
            <div className="upsell-card" key=${bundle.name}>
              <${Gift} />
              <span>${bundle.name}</span>
              <h3>${money(bundle.price)}</h3>
              <p>${bundle.detail}</p>
              <button
                className="ghost-btn compact"
                onClick=${() =>
                  context.addToCart({
                    id: bundle.name,
                    name: bundle.name,
                    category: "Specials",
                    description: bundle.detail,
                    price: bundle.price,
                    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
                    tags: ["Chef's Special"],
                    ingredients: ["bundle"],
                    allergens: [],
                    pairing: "Ask for the sommelier pairing"
                  })}
              >
                Add Bundle
              </button>
            </div>
          `
        )}
      </div>
    </section>
  `;
}

function AIRecommender({ items, context }) {
  const [quiz, setQuiz] = useState({
    hunger: "Hungry",
    spicy: "No",
    diet: "Any",
    craving: "Primi",
    budget: "35",
    mood: "Romantic dinner"
  });

  const recommendation = useMemo(() => {
    const budget = Number(quiz.budget);
    let pool = items.filter((item) => isOrderable(item) && item.price <= budget);
    if (quiz.diet === "Vegetarian") pool = pool.filter((item) => item.tags.includes("Vegetarian"));
    if (quiz.diet === "Gluten-free") pool = pool.filter((item) => item.tags.includes("Gluten-free"));
    if (quiz.spicy === "Yes") pool = pool.filter((item) => item.tags.includes("Spicy"));
    if (quiz.craving !== "Anything") pool = pool.filter((item) => item.category === quiz.craving);
    if (!pool.length) pool = items.filter((item) => item.tags.includes("Chef's Special"));
    return pool.sort((a, b) => b.price - a.price)[0] || items.find(isOrderable) || items[0];
  }, [items, quiz]);

  const update = (key, value) => setQuiz((current) => ({ ...current, [key]: value }));

  if (!items.length) {
    return html`
      <section className="section-band ai-band">
        <div className="empty-season">
          <${Sparkles} />
          <h3>Recommendations will appear when the ${context.activeSeason} menu has dishes.</h3>
          <p>
            ${context.adminSession?.token
              ? "Add seasonal dishes from the private dashboard or publish a menu that already has items."
              : "Please check back soon for this season's recommendations."}
          </p>
        </div>
      </section>
    `;
  }

  return html`
    <section className="section-band ai-band">
      <div className="two-column">
        <div>
          <p className="eyebrow"><${Sparkles} size=${16} /> AI Dish Recommender</p>
          <h2 className="section-title">What are you craving?</h2>
          <p className="section-copy">
            Guests answer a few quick questions and the menu recommends a profitable, relevant dish with a pairing.
          </p>
          <div className="quiz-grid">
            <${Segmented} label="Mood" value=${quiz.mood} options=${["Romantic dinner", "Quick lunch", "Comfort food", "Light meal", "Dessert craving", "Family dinner"]} onChange=${(v) => update("mood", v)} />
            <${Segmented} label="Appetite" value=${quiz.hunger} options=${["Hungry", "Light"]} onChange=${(v) => update("hunger", v)} />
            <${Segmented} label="Spicy" value=${quiz.spicy} options=${["No", "Yes"]} onChange=${(v) => update("spicy", v)} />
            <${Segmented} label="Diet" value=${quiz.diet} options=${["Any", "Vegetarian", "Gluten-free"]} onChange=${(v) => update("diet", v)} />
            <${Segmented} label="Craving" value=${quiz.craving} options=${["Antipasti", "Insalate", "Primi", "Secondi", "Desserts", "Anything"]} onChange=${(v) => update("craving", v)} />
            <${FormField} label=${`Budget up to ${money(quiz.budget)}`}>
              <input type="range" min="12" max="80" value=${quiz.budget} onChange=${(e) => update("budget", e.target.value)} />
            </${FormField}>
          </div>
        </div>
        <div className="recommend-card">
          <img src=${recommendation.image} alt=${recommendation.name} />
          <div>
            <p className="eyebrow">${quiz.mood}</p>
            <h3>${recommendation.name}</h3>
            <p>${recommendation.description}</p>
            <p className="pairing"><${Wine} size=${17} /> ${recommendation.pairing}</p>
            <div className="flex flex-wrap gap-3">
              <button className="lux-btn compact" onClick=${() => context.setCustomizing(recommendation)}>
                Customize
              </button>
              ${isOrderable(recommendation) &&
              html`
                <button className="ghost-btn compact" onClick=${() => context.addToCart(recommendation)}>
                  Add to Cart
                </button>
              `}
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function Segmented({ label, value, options, onChange }) {
  return html`
    <div className="segmented-wrap">
      <span>${label}</span>
      <div className="segmented">
        ${options.map(
          (option) => html`
            <button
              key=${option}
              type="button"
              className=${value === option ? "selected" : ""}
              onClick=${() => onChange(option)}
            >
              ${option}
            </button>
          `
        )}
      </div>
    </div>
  `;
}

function ReviewsPreview({ context }) {
  const reviewList = context?.reviews || reviews;
  return html`
    <section className="section-wrap">
      <div className="review-head">
        <${SectionHeading}
          kicker="Loved by locals in St. Catharines"
          title="Trust signals where guests expect them"
          text="Google-style cards show food, service, and atmosphere ratings with direct review actions."
        />
        <a href=${restaurant.reviewUrl} className="ghost-btn"><${Star} size=${18} /> Leave a Review</a>
      </div>
      <div className="review-grid">
        ${reviewList.slice(0, 3).map((review) => html`<${ReviewCard} key=${review.name} review=${review} />`)}
      </div>
    </section>
  `;
}

function ReviewCard({ review }) {
  const average = ((review.food + review.service + review.atmosphere) / 3).toFixed(1);
  return html`
    <article className="review-card glass-card">
      <div className="stars">${Array.from({ length: 5 }, (_, index) => html`<${Star} key=${index} size=${17} fill="currentColor" />`)}</div>
      <p>"${review.text}"</p>
      <div className="review-foot">
        <strong>${review.name}</strong>
        <span>${review.sourceName || `${average}/5 overall`}</span>
      </div>
      ${review.date && html`<p className="review-source">${review.date} - ${average}/5 overall</p>`}
      ${review.sourceLink &&
      html`<a className="source-link" href=${review.sourceLink} target="_blank" rel="noreferrer">View source</a>`}
      <div className="rating-bars">
        <span>Food ${review.food}/5</span>
        <span>Service ${review.service}/5</span>
        <span>Atmosphere ${review.atmosphere}/5</span>
      </div>
    </article>
  `;
}

function MenuPage({ context }) {
  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Digital Menu"
        title="Browse, filter, customize, and order pickup"
        text="Search fresh pasta, Mediterranean mains, wine, desserts, specials, and customer favourites."
        image="https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1400&q=85"
      />
      <${SeasonNotice} context=${context} />
      <${InteractiveMenu} context=${context} />
    </${PageTransition}>
  `;
}

function InteractiveMenu({ context }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [filters, setFilters] = useState({ vegetarian: false, gluten: false, spicy: false });
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    let list = context.visibleMenu.filter((item) => {
      const text = `${item.name} ${item.description} ${item.ingredients.join(" ")}`.toLowerCase();
      const matchesSearch = text.includes(query.toLowerCase());
      const matchesCategory = category === "All" || item.category === category;
      const matchesVeg = !filters.vegetarian || item.tags.includes("Vegetarian");
      const matchesGluten = !filters.gluten || item.tags.includes("Gluten-free");
      const matchesSpicy = !filters.spicy || item.tags.includes("Spicy");
      return matchesSearch && matchesCategory && matchesVeg && matchesGluten && matchesSpicy;
    });

    if (sort === "low") list = [...list].sort((a, b) => Number(a.price || 9999) - Number(b.price || 9999));
    if (sort === "high") list = [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    if (sort === "best") list = [...list].sort((a, b) => Number(b.tags.includes("Best Seller")) - Number(a.tags.includes("Best Seller")));
    return list;
  }, [category, context.visibleMenu, filters, query, sort]);

  return html`
    <section className="section-wrap menu-section">
      <div className="menu-toolbar glass-card">
        <label className="search-box">
          <${Search} size=${19} />
          <input value=${query} onChange=${(event) => setQuery(event.target.value)} placeholder="Search pasta, wine, seafood..." />
        </label>
        <div className="filter-buttons">
          <button className=${filters.vegetarian ? "filter active" : "filter"} onClick=${() => setFilters((f) => ({ ...f, vegetarian: !f.vegetarian }))}>
            <${Leaf} size=${16} /> Vegetarian
          </button>
          <button className=${filters.gluten ? "filter active" : "filter"} onClick=${() => setFilters((f) => ({ ...f, gluten: !f.gluten }))}>
            <${WheatOff} size=${16} /> Gluten-free
          </button>
          <button className=${filters.spicy ? "filter active" : "filter"} onClick=${() => setFilters((f) => ({ ...f, spicy: !f.spicy }))}>
            <${Flame} size=${16} /> Spicy
          </button>
        </div>
        <label className="sort-box">
          <${SlidersHorizontal} size=${18} />
          <select value=${sort} onChange=${(event) => setSort(event.target.value)}>
            <option value="featured">Featured first</option>
            <option value="best">Best sellers</option>
            <option value="low">Price low to high</option>
            <option value="high">Price high to low</option>
          </select>
        </label>
      </div>
      <div className="category-scroll">
        ${categories.map(
          (item) => html`
            <button key=${item} className=${category === item ? "cat-pill active" : "cat-pill"} onClick=${() => setCategory(item)}>
              ${item}
            </button>
          `
        )}
      </div>
      <div className="daily-special glass-card">
        <div>
          <p className="eyebrow">Daily Special</p>
          <h3>Chef's handmade pasta tasting with optional wine pairing</h3>
          <p>Limited seats each evening. Perfect for birthdays, anniversaries, and date nights.</p>
        </div>
        <${Link} className="lux-btn compact" to="/reservations">Book Special</${Link}>
      </div>
      <div className="menu-grid">
        ${filtered.map((item) => html`<${MenuItemCard} key=${item.id} item=${item} context=${context} />`)}
      </div>
      ${!filtered.length &&
      html`
        <div className="empty-season glass-card">
          <${ChefHat} />
          <h3>No ${context.activeSeason} menu items yet</h3>
          <p>
            Please check back soon, or call the restaurant for the latest seasonal features.
          </p>
          <a className="ghost-btn compact" href=${restaurant.phoneHref}>Call for Today's Menu</a>
        </div>
      `}
    </section>
  `;
}

function MenuItemCard({ item, context }) {
  const isFavorite = context.favorites.includes(item.id);
  return html`
    <article className="menu-item-card">
      <div className="menu-image">
        <img src=${item.image} alt=${item.name} />
        <button className=${isFavorite ? "favorite active" : "favorite"} onClick=${() => context.toggleFavorite(item.id)}>
          <${Heart} fill=${isFavorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="menu-item-body">
        <div className="menu-title-row">
          <h3>${item.name}</h3>
          <span>${priceLabel(item)}</span>
        </div>
        <p>${item.description}</p>
        <div className="tag-row">${item.tags.map((tag) => html`<${MenuTag} key=${tag} tag=${tag} />`)}</div>
        <details>
          <summary>Ingredients, allergens, pairing</summary>
          <p><strong>Ingredients:</strong> ${item.ingredients.join(", ")}</p>
          <p><strong>Allergens:</strong> ${item.allergens.length ? item.allergens.join(", ") : "Ask server for details"}</p>
          <p><strong>Wine pairing:</strong> ${item.pairing}</p>
        </details>
        <div className="menu-actions">
          ${isOrderable(item)
            ? html`
                <button className="ghost-btn compact" onClick=${() => context.setCustomizing(item)}>Customize</button>
                <button className="lux-btn compact" onClick=${() => context.addToCart(item)}>
                  <${ShoppingCart} size=${17} /> Add to Cart
                </button>
              `
            : html`
                <a className="ghost-btn compact" href=${restaurant.phoneHref}>${marketActionLabel(item)}</a>
              `}
        </div>
      </div>
    </article>
  `;
}

function MenuTag({ tag }) {
  const Icon = tagIcon(tag);
  return html`<span className="menu-tag"><${Icon} size=${13} /> ${tag}</span>`;
}

function OrderPage({ context }) {
  const [checkout, setCheckout] = useState({
    method: "Pickup",
    name: context.account?.name || "",
    phone: context.account?.phone || "",
    email: context.account?.email || "",
    pickupTime: "ASAP",
    address: "",
    instructions: "",
    promo: "",
    payment: "Pay at pickup"
  });
  const [confirmed, setConfirmed] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const update = (key, value) => setCheckout((current) => ({ ...current, [key]: value }));
  const discount = checkout.promo.toLowerCase() === "CIAO10" ? context.totals.subtotal * 0.1 : 0;
  const finalTotal = context.totals.total - discount;
  const phoneCheck = getPhoneValidation(checkout.phone);
  const stripeConnected = context.paymentMeta?.paymentProvider === "stripe";

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!context.cart.length) {
      navigate("/menu");
      return;
    }
    const validation = validateIdentity(checkout, { requireName: true, requirePhone: true, requireEmail: true });
    if (validation) {
      setError(validation);
      return;
    }
    try {
      const order = await context.placeOrder({ ...checkout, discount, finalTotal });
      setConfirmed(order);
    } catch (error) {
      setError(error.message);
    }
  };

  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Online Ordering"
        title="Premium pickup ordering built for speed"
        text="Mele Trattoria is presented as pickup-focused. Delivery is shown as unavailable so customers are not misled."
        image="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap checkout-grid">
        <div className="checkout-panel glass-card">
          <p className="eyebrow">Your Order</p>
          <h2 className="font-display text-4xl">Pickup Cart</h2>
          ${context.cart.length
            ? context.cart.map((item) => html`<${CartLine} key=${item.cartKey} item=${item} context=${context} />`)
            : html`<div className="empty-state"><${ShoppingCart} /><p>Your cart is empty.</p><${Link} to="/menu" className="lux-btn compact">Browse Menu</${Link}></div>`}
          <${OrderTotals} totals=${context.totals} discount=${discount} finalTotal=${finalTotal} />
        </div>
        <form className="checkout-panel glass-card" onSubmit=${submit}>
          <p className="eyebrow">Checkout</p>
          <h2 className="font-display text-4xl">Details</h2>
          <div className="option-grid">
            <button type="button" className="option-card active" onClick=${() => update("method", "Pickup")}>
              <${CheckCircle2} /> Pickup
              <span>Estimated 25-35 minutes</span>
            </button>
            <button type="button" className="option-card disabled" title="Delivery is not offered by this restaurant">
              Delivery unavailable
              <span>Pickup only at 26 Church St</span>
            </button>
          </div>
          <div className="form-grid">
            <${FormField} label="Name">
              <input required value=${checkout.name} onChange=${(e) => update("name", e.target.value)} />
            </${FormField}>
            <${FormField} label="Phone">
              <input required inputMode="tel" value=${checkout.phone} onChange=${(e) => update("phone", e.target.value)} placeholder="905-555-1234" />
              ${checkout.phone &&
              html`<small className=${phoneCheck.valid ? "field-hint valid" : "field-hint error"}>
                ${phoneCheck.valid ? `Looks valid: ${phoneCheck.display}` : phoneCheck.reason}
              </small>`}
            </${FormField}>
            <${FormField} label="Email">
              <input required type="email" value=${checkout.email} onChange=${(e) => update("email", e.target.value)} placeholder="you@example.com" />
            </${FormField}>
            <${FormField} label="Pickup time">
              <select value=${checkout.pickupTime} onChange=${(e) => update("pickupTime", e.target.value)}>
                ${["ASAP", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM"].map(
                  (time) => html`<option key=${time}>${time}</option>`
                )}
              </select>
            </${FormField}>
          </div>
          <${FormField} label="Special instructions">
            <textarea value=${checkout.instructions} onChange=${(e) => update("instructions", e.target.value)} placeholder="Allergies, packaging notes, celebration details..." />
          </${FormField}>
          <div className="form-grid">
            <${FormField} label="Promo code">
              <input value=${checkout.promo} onChange=${(e) => update("promo", e.target.value)} placeholder="Try CIAO10" />
            </${FormField}>
            <${FormField} label="Payment">
              <select value=${checkout.payment} onChange=${(e) => update("payment", e.target.value)}>
                <option>Pay at pickup</option>
                <option disabled=${!stripeConnected}>Stripe card${stripeConnected ? "" : " - connect merchant keys first"}</option>
                <option disabled>Gift card not connected yet</option>
              </select>
            </${FormField}>
          </div>
          <p className="payment-note">
            ${stripeConnected
              ? "Stripe Checkout is connected. Card payments will open in Stripe's secure hosted checkout."
              : "Stripe Checkout is wired in the backend. Add the restaurant's Stripe keys later to turn on live card payments. Until then, orders are saved for pickup payment."}
          </p>
          <button className="lux-btn w-full justify-center" type="submit">Place Pickup Order ${money(finalTotal)}</button>
          ${error && html`<p className="success-note error-note">${error}</p>`}
          ${confirmed && html`<${OrderConfirmation} order=${confirmed} />`}
        </form>
      </section>
      ${context.latestOrder && html`<section className="section-wrap"><${OrderTracker} order=${context.latestOrder} /></section>`}
    </${PageTransition}>
  `;
}

function CartLine({ item, context }) {
  return html`
    <div className="cart-line">
      <img src=${item.image} alt=${item.name} />
      <div>
        <strong>${item.name}</strong>
        ${item.customization?.pasta && html`<span>${item.customization.pasta}, ${item.customization.sauce}, ${item.customization.spice}</span>`}
        <small>${money(item.price)} each</small>
      </div>
      <div className="qty-control">
        <button onClick=${() => context.updateQty(item.cartKey, -1)}><${Minus} size=${15} /></button>
        <span>${item.quantity}</span>
        <button onClick=${() => context.updateQty(item.cartKey, 1)}><${Plus} size=${15} /></button>
      </div>
    </div>
  `;
}

function OrderTotals({ totals, discount = 0, finalTotal = totals.total }) {
  return html`
    <div className="totals-box">
      <div><span>Subtotal</span><strong>${money(totals.subtotal)}</strong></div>
      <div><span>HST</span><strong>${money(totals.tax)}</strong></div>
      ${discount > 0 && html`<div className="discount"><span>Promo discount</span><strong>-${money(discount)}</strong></div>`}
      <div className="grand-total"><span>Total</span><strong>${money(finalTotal)}</strong></div>
    </div>
  `;
}

function OrderConfirmation({ order }) {
  return html`
    <div className="confirmation-card">
      <${CheckCircle2} />
      <div>
        <strong>Thanks - order ${order.id} is in.</strong>
        <span className="pickup-code">Pickup code: ${order.pickupCode || "shown at pickup"}</span>
        <span>Pickup time: ${formatPickupWindow(order)} at 26 Church St.</span>
        ${order.payment?.status === "setup_required" &&
        html`<small>${order.payment.message || "Stripe is not connected yet, so this order is saved for payment at pickup."}</small>`}
      </div>
    </div>
  `;
}

function OrderTracker({ order }) {
  const currentStage = Number.isFinite(order.stage)
    ? order.stage
    : Math.max(0, ORDER_STAGES.indexOf(order.status || "Preparing"));
  return html`
    <div className="tracker-card glass-card">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="eyebrow">Order status</p>
          <h3 className="font-display text-4xl">${order.id}</h3>
          <p className="pickup-code tracker-code">Pickup code: ${order.pickupCode || "shown at pickup"}</p>
          <p className="section-copy">Current status: ${order.status || ORDER_STAGES[currentStage] || "Preparing"}</p>
          <p className="section-copy">Pickup time: ${formatPickupWindow(order)} at 26 Church St.</p>
        </div>
        <span className="prep-pill">Pickup focused: no delivery</span>
      </div>
      <div className="tracker-steps">
        ${ORDER_STAGES.map(
          (stage, index) => html`
            <div key=${stage} className=${index <= currentStage ? "tracker-step active" : "tracker-step"}>
              <span>${index + 1}</span>
              <strong>${stage}</strong>
            </div>
          `
        )}
      </div>
    </div>
  `;
}

function ReservationsPage({ context }) {
  const [form, setForm] = useState({
    date: "",
    time: "7:00 PM",
    guests: "2",
    name: "",
    phone: "",
    email: "",
    occasion: "Romantic dinner",
    seating: "Indoor",
    requests: ""
  });
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const phoneCheck = getPhoneValidation(form.phone);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const validation = validateIdentity(form, { requireName: true, requirePhone: true, requireEmail: true });
    if (validation) {
      setError(validation);
      return;
    }
    try {
      await context.submitReservation(form);
      setDone(true);
    } catch (error) {
      setError(error.message);
    }
  };

  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Reservations"
        title="Reserve your table for an unforgettable Italian dining experience."
        text="Make birthdays, date nights, anniversaries, and family dinners feel seamless before guests even arrive."
        image="https://images.unsplash.com/photo-1556761223-4c4282c73f77?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap reservation-layout">
        <form className="lux-form glass-card" onSubmit=${submit}>
          <div className="form-grid">
            <${FormField} label="Date"><input required type="date" value=${form.date} onChange=${(e) => update("date", e.target.value)} /></${FormField}>
            <${FormField} label="Time">
              <select value=${form.time} onChange=${(e) => update("time", e.target.value)}>
                ${["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"].map((time) => html`<option key=${time}>${time}</option>`)}
              </select>
            </${FormField}>
            <${FormField} label="Guests"><input type="number" min="1" max="18" value=${form.guests} onChange=${(e) => update("guests", e.target.value)} /></${FormField}>
            <${FormField} label="Seating">
              <select value=${form.seating} onChange=${(e) => update("seating", e.target.value)}>
                <option>Indoor</option>
                <option>Outdoor if available</option>
                <option>Quiet corner</option>
                <option>Window table if available</option>
              </select>
            </${FormField}>
            <${FormField} label="Name"><input required value=${form.name} onChange=${(e) => update("name", e.target.value)} /></${FormField}>
            <${FormField} label="Phone">
              <input required inputMode="tel" value=${form.phone} onChange=${(e) => update("phone", e.target.value)} placeholder="905-555-1234" />
              ${form.phone &&
              html`<small className=${phoneCheck.valid ? "field-hint valid" : "field-hint error"}>
                ${phoneCheck.valid ? `Looks valid: ${phoneCheck.display}` : phoneCheck.reason}
              </small>`}
            </${FormField}>
            <${FormField} label="Email"><input required type="email" value=${form.email} onChange=${(e) => update("email", e.target.value)} placeholder="you@example.com" /></${FormField}>
            <${FormField} label="Special occasion">
              <select value=${form.occasion} onChange=${(e) => update("occasion", e.target.value)}>
                ${["Romantic dinner", "Birthday", "Anniversary", "Family dinner", "Corporate dinner", "No occasion"].map((item) => html`<option key=${item}>${item}</option>`)}
              </select>
            </${FormField}>
          </div>
          <${FormField} label="Special requests"><textarea value=${form.requests} onChange=${(e) => update("requests", e.target.value)} /></${FormField}>
          <button className="lux-btn w-full justify-center" type="submit">Request Reservation</button>
          ${done && html`<p className="success-note"><${CheckCircle2} size=${18} /> Thanks - your table request is in. We will confirm your reservation soon.</p>`}
          ${error && html`<p className="success-note error-note">${error}</p>`}
        </form>
        <div className="reservation-side">
          <div className="glass-card">
            <p className="eyebrow">Perfect for</p>
            ${["Couples", "Family dinners", "Birthdays", "Date nights", "Corporate dinners", "Special occasions"].map(
              (item) => html`<span className="occasion-chip" key=${item}>${item}</span>`
            )}
          </div>
          <div className="glass-card">
            <p className="eyebrow">Private booking care</p>
            <h3 className="font-display text-3xl">Your reservation details stay with the restaurant.</h3>
            <p className="section-copy">
              Requests are sent privately to staff so they can confirm your table, note allergies, and prepare for special occasions.
            </p>
          </div>
        </div>
      </section>
    </${PageTransition}>
  `;
}

function GalleryPage() {
  const [lightbox, setLightbox] = useState(null);
  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Gallery"
        title="An Instagram-style look at the Mele mood"
        text="Food close-ups, candlelight, wine, chef details, desserts, and the warm feeling of a downtown trattoria."
        image="https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap">
        <div className="gallery-grid">
          ${galleryImages.map(
            (image, index) => html`
              <button className="gallery-tile" key=${image.src} onClick=${() => setLightbox(index)}>
                <img src=${image.src} alt=${image.title} />
                <span>${image.title}</span>
              </button>
            `
          )}
        </div>
      </section>
      <${AnimatePresence}>
        ${lightbox !== null &&
        html`
          <${motion.div} className="lightbox" initial=${{ opacity: 0 }} animate=${{ opacity: 1 }} exit=${{ opacity: 0 }}>
            <button className="icon-button" onClick=${() => setLightbox(null)}><${X} /></button>
            <img src=${galleryImages[lightbox].src} alt=${galleryImages[lightbox].title} />
            <strong>${galleryImages[lightbox].title}</strong>
          </${motion.div}>
        `}
      </${AnimatePresence}>
    </${PageTransition}>
  `;
}

function AboutPage() {
  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="About"
        title="Cozy Italian dining with Mediterranean warmth"
        text="A restaurant story built around freshness, hospitality, authentic flavour, and quality ingredients."
        image="https://images.unsplash.com/photo-1528712306091-ed0763094c98?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap about-layout">
        <div>
          <p className="eyebrow">The Story</p>
          <h2 className="section-title">Homemade pasta, warm service, and a room made for lingering.</h2>
          <p className="section-copy">
            Mele Trattoria is presented as a premium but welcoming Italian and Mediterranean dining room in downtown
            St. Catharines. The website leans into the experience customers look for: handmade pasta, fresh sauces,
            thoughtful wine, desserts, and the intimacy of a memorable dinner.
          </p>
          <p className="section-copy">
            Every section is written to build trust quickly, move customers toward reservations, and keep ordering simple
            for pickup.
          </p>
        </div>
        <div className="values-grid">
          ${[
            ["Freshness", "Seasonal ingredients and made-from-scratch dishes."],
            ["Hospitality", "A warm, personal dining room for every occasion."],
            ["Authentic flavour", "Italian foundations with Mediterranean brightness."],
            ["Quality ingredients", "Good olive oil, careful sauces, fresh herbs, and wine."]
          ].map(
            ([title, text]) => html`
              <div className="value-card" key=${title}>
                <${ShieldCheck} />
                <h3>${title}</h3>
                <p>${text}</p>
              </div>
            `
          )}
        </div>
      </section>
      <section className="section-band">
        <div className="chef-card">
          <img src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=900&q=80" alt="Chef preparing pasta" />
          <div>
            <p className="eyebrow">Chef / Founder</p>
            <h2 className="section-title">A kitchen centered on care and simple luxury.</h2>
            <p className="section-copy">Use this section for the founder's real story, chef portrait, awards, and family tradition once the restaurant provides final copy.</p>
          </div>
        </div>
      </section>
    </${PageTransition}>
  `;
}

function EventsPage({ context }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    eventType: "Birthday dinner",
    date: "",
    guests: "12",
    budget: "600",
    name: "",
    phone: "",
    email: "",
    message: ""
  });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const validation = validateIdentity(form, { requireName: true, requirePhone: true, requireEmail: true });
    if (validation) {
      setError(validation);
      return;
    }
    try {
      await context.submitMessage({ ...form, type: "event" });
      setSent(true);
    } catch (saveError) {
      setError(saveError.message || "Could not save event inquiry right now.");
    }
  };

  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Events & Catering"
        title="Private dinners, group menus, and celebration-ready hospitality"
        text="Birthday dinners, corporate tables, family gatherings, holiday parties, romantic dinners, and custom group menus."
        image="https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap event-layout">
        <div className="event-grid">
          ${["Birthday dinners", "Private events", "Corporate dinners", "Family gatherings", "Catering orders", "Holiday parties", "Romantic dinners", "Custom group menus"].map(
            (item) => html`<div className="event-chip" key=${item}><${Sparkles} size=${16} /> ${item}</div>`
          )}
        </div>
        <form
          className="lux-form glass-card"
          onSubmit=${submit}
        >
          <div className="form-grid">
            <${FormField} label="Event type">
              <select value=${form.eventType} onChange=${(e) => update("eventType", e.target.value)}>
                ${["Birthday dinner", "Private event", "Corporate dinner", "Family gathering", "Catering order", "Holiday party", "Romantic dinner"].map((item) => html`<option key=${item}>${item}</option>`)}
              </select>
            </${FormField}>
            <${FormField} label="Date"><input type="date" value=${form.date} onChange=${(e) => update("date", e.target.value)} /></${FormField}>
            <${FormField} label="Guest count"><input type="number" value=${form.guests} onChange=${(e) => update("guests", e.target.value)} /></${FormField}>
            <${FormField} label="Budget"><input value=${form.budget} onChange=${(e) => update("budget", e.target.value)} /></${FormField}>
            <${FormField} label="Name"><input required value=${form.name} onChange=${(e) => update("name", e.target.value)} /></${FormField}>
            <${FormField} label="Phone"><input required inputMode="tel" value=${form.phone} onChange=${(e) => update("phone", e.target.value)} placeholder="905-555-1234" /></${FormField}>
            <${FormField} label="Email"><input required type="email" value=${form.email} onChange=${(e) => update("email", e.target.value)} placeholder="you@example.com" /></${FormField}>
          </div>
          <${FormField} label="Message"><textarea value=${form.message} onChange=${(e) => update("message", e.target.value)} /></${FormField}>
          <button className="lux-btn w-full justify-center">Request Event Menu</button>
          ${sent && html`<p className="success-note"><${CheckCircle2} size=${18} /> Thanks - we received your event request and will be in touch with menu options.</p>`}
          ${error && html`<p className="success-note error-note">${error}</p>`}
        </form>
      </section>
    </${PageTransition}>
  `;
}

function ReviewsPage({ context }) {
  const reviewList = context?.reviews || reviews;
  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Reviews"
        title="Loved by locals in St. Catharines"
        text="Trust-rich review cards with food, service, and atmosphere scores."
        image="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap">
        <div className="review-grid">
          ${reviewList.map(
            (review, index) => html`<${ReviewCard} key=${`${review.name}-${index}`} review=${review} />`
          )}
        </div>
        <div className="center-cta">
          <a className="lux-btn" href=${restaurant.reviewUrl}>
            <${Star} size=${18} /> Leave a Review
          </a>
        </div>
      </section>
    </${PageTransition}>
  `;
}

function ContactPage({ context }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const validation = validateIdentity(form, { requireName: true, requirePhone: false, requireEmail: true });
    if (validation) {
      setError(validation);
      return;
    }
    try {
      await context.submitMessage({ ...form, type: "contact" });
      setSent(true);
    } catch (saveError) {
      setError(saveError.message || "Could not send message right now.");
    }
  };
  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Location & Contact"
        title="Find Mele Trattoria in downtown St. Catharines"
        text="Clear directions, one-tap call, opening hours, contact form, parking notes, and social links."
        image="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap contact-layout">
        <div className="contact-info glass-card">
          <h2 className="font-display text-4xl">${restaurant.name}</h2>
          <p><${MapPin} size=${18} /> ${restaurant.address}</p>
          <p><${Phone} size=${18} /> <a href=${restaurant.phoneHref}>${restaurant.phone}</a></p>
          <p><${Mail} size=${18} /> ${restaurant.email}</p>
          <p><${Navigation} size=${18} /> Downtown parking nearby. Add final verified parking details here.</p>
          <div className="hours-list">
            ${restaurant.hours.map(([day, hours]) => html`<div key=${day}><span>${day}</span><strong>${hours}</strong></div>`)}
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <a className="lux-btn compact" href=${restaurant.phoneHref}>Call Now</a>
            <a className="ghost-btn compact" href=${restaurant.directions}>Directions</a>
          </div>
        </div>
        <div className="map-card">
          <iframe title="Mele Trattoria map" loading="lazy" src=${restaurant.maps}></iframe>
        </div>
        <form
          className="lux-form glass-card"
          onSubmit=${submit}
        >
          <p className="eyebrow">Contact</p>
          <div className="form-grid">
            <${FormField} label="Name"><input required value=${form.name} onChange=${(e) => update("name", e.target.value)} /></${FormField}>
            <${FormField} label="Email"><input required type="email" value=${form.email} onChange=${(e) => update("email", e.target.value)} /></${FormField}>
            <${FormField} label="Phone"><input inputMode="tel" value=${form.phone} onChange=${(e) => update("phone", e.target.value)} placeholder="Optional" /></${FormField}>
          </div>
          <${FormField} label="Message"><textarea required value=${form.message} onChange=${(e) => update("message", e.target.value)} placeholder="Reservations, private events, menu questions..." /></${FormField}>
          <button className="lux-btn w-full justify-center"><${Send} size=${18} /> Send Message</button>
          ${sent && html`<p className="success-note"><${CheckCircle2} size=${18} /> Thanks - your message is in. We will get back to you soon.</p>`}
          ${error && html`<p className="success-note error-note">${error}</p>`}
        </form>
      </section>
    </${PageTransition}>
  `;
}

function AccountPage({ context }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    name: context.account?.name || "",
    email: context.account?.email || "",
    phone: context.account?.phone || "",
    address: context.account?.address || ""
  });
  const favouriteItems = context.managedMenu.filter((item) => context.favorites.includes(item.id));
  const customerOrders = context.account?.email
    ? context.orders.filter((order) => order.checkout?.email?.toLowerCase() === context.account.email.toLowerCase())
    : [];
  const customerReservations = context.account?.email
    ? context.reservations.filter((reservation) => reservation.email?.toLowerCase() === context.account.email.toLowerCase())
    : [];
  const points = context.account?.points || Math.round(customerOrders.reduce((sum, order) => sum + Number(order.checkout?.finalTotal ?? order.total ?? 0), 0));
  const nextReward = 500;
  const rewardProgress = Math.min(100, Math.round((points / nextReward) * 100));
  const phoneCheck = getPhoneValidation(form.phone);
  const login = (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    const validation = validateIdentity(form, { requireName: mode === "signup", requirePhone: true, requireEmail: true });
    if (validation) {
      setError(validation);
      return;
    }
    context
      .saveAccount({
        name: form.name || context.account?.name || "Mele Guest",
        email: form.email,
        phone: form.phone,
        address: form.address
      })
      .then(() =>
        setNotice(
          mode === "signup"
            ? "Welcome to Mele. Your account is ready, and future orders will stay connected to this email and phone."
            : "Welcome back. Your orders, reservations, favourites, and points are ready."
        )
      )
      .catch((error) => setError(error.message));
  };

  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Account & Loyalty"
        title="Reorder, save favourites, and earn rewards"
        text="A customer account system with order history, saved dishes, saved address, loyalty points, and reservation history."
        image="https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap account-layout">
        <form className="lux-form glass-card" onSubmit=${login}>
          <div className="auth-tabs">
            <button type="button" className=${mode === "login" ? "active" : ""} onClick=${() => setMode("login")}>Login</button>
            <button type="button" className=${mode === "signup" ? "active" : ""} onClick=${() => setMode("signup")}>Sign up</button>
          </div>
          <p className="firebase-note">${firebaseStatus}</p>
          <${FormField} label="Name"><input value=${form.name} onChange=${(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></${FormField}>
          <${FormField} label="Email"><input required type="email" value=${form.email} onChange=${(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" /></${FormField}>
          <${FormField} label="Phone">
            <input required inputMode="tel" value=${form.phone} onChange=${(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="905-555-1234" />
            ${form.phone &&
            html`<small className=${phoneCheck.valid ? "field-hint valid" : "field-hint error"}>
              ${phoneCheck.valid ? `Looks valid: ${phoneCheck.display}` : phoneCheck.reason}
            </small>`}
          </${FormField}>
          <${FormField} label="Saved address"><input value=${form.address} onChange=${(e) => setForm((f) => ({ ...f, address: e.target.value }))} /></${FormField}>
          <button className="lux-btn w-full justify-center"><${LogIn} size=${18} /> ${mode === "login" ? "Login" : "Create Account"}</button>
          <p className="staff-login-strip">
            <${ShieldCheck} size=${16} />
            Restaurant staff?
            <${Link} to="/admin">Use staff login</${Link}>
          </p>
          ${notice && html`<p className="success-note"><${CheckCircle2} size=${18} /> ${notice}</p>`}
          ${error && html`<p className="success-note error-note">${error}</p>`}
        </form>
        <div className="dashboard-cards">
          <div className="profile-card glass-card">
            <${CircleUserRound} />
            <h2>${context.account?.name || "Guest Account"}</h2>
            <p>${context.account?.email || "Login to personalize your Mele experience."}</p>
            <strong>${context.account ? context.account.points || points : points} loyalty points</strong>
            <div className="reward-meter">
              <span style=${{ width: `${rewardProgress}%` }}></span>
            </div>
            <small>${Math.max(0, nextReward - points)} points until a free dessert reward</small>
          </div>
          <div className="glass-card">
            <p className="eyebrow">Rewards</p>
            <div className="loyalty-list">
              <span>Earn points with every order</span>
              <span>Birthday discount</span>
              <span>Free dessert after 500 points</span>
              <span>Exclusive wine and dinner offers</span>
              <span>Returning customer rewards</span>
            </div>
          </div>
          <div className="glass-card">
            <p className="eyebrow">Order history</p>
            ${customerOrders.slice(0, 4).map((order) => html`<div className="mini-row" key=${order.id}><strong>${order.id}</strong><span>${money(order.checkout?.finalTotal ?? order.total)} - ${order.status || ORDER_STAGES[order.stage]} - pickup ${formatPickupWindow(order)}</span></div>`)}
            ${!customerOrders.length && html`<p className="section-copy">Orders tied to this account email will appear here.</p>`}
          </div>
          <div className="glass-card">
            <p className="eyebrow">Reservation history</p>
            ${customerReservations.slice(0, 4).map((reservation) => html`<div className="mini-row" key=${reservation.id}><strong>${reservation.date || "Date"}</strong><span>${reservation.time} - ${reservation.status}</span></div>`)}
            ${!customerReservations.length && html`<p className="section-copy">Reservations tied to this account email will appear here.</p>`}
          </div>
          <div className="glass-card">
            <p className="eyebrow">Favourite dishes</p>
            ${favouriteItems.slice(0, 4).map((item) => html`<div className="mini-row" key=${item.id}><strong>${item.name}</strong><span>${priceLabel(item)}</span></div>`)}
            ${!favouriteItems.length && html`<p className="section-copy">Tap the heart on menu items to save favourites.</p>`}
          </div>
        </div>
      </section>
    </${PageTransition}>
  `;
}

function AdminLogin({ context }) {
  const [form, setForm] = useState({ email: "", passcode: "" });
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!isValidEmail(form.email)) {
      setError("Enter the owner admin email.");
      return;
    }
    try {
      await context.adminLogin(form);
    } catch (loginError) {
      setError(loginError.message || "Admin login failed.");
    }
  };

  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Private Staff Access"
        title="Owner dashboard is locked"
        text="Customers cannot see or use the dashboard. Staff must sign in before changing menus, viewing orders, or managing reservations."
        image="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap auth-center">
        <form className="lux-form glass-card admin-auth-card" onSubmit=${submit}>
          <p className="eyebrow"><${ShieldCheck} size=${16} /> Admin only</p>
          <h2 className="font-display text-4xl">Sign in to manage Mele</h2>
          <${FormField} label="Admin email">
            <input required type="email" value=${form.email} onChange=${(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </${FormField}>
          <${FormField} label="Passcode">
            <input required type="password" value=${form.passcode} onChange=${(e) => setForm((f) => ({ ...f, passcode: e.target.value }))} />
          </${FormField}>
          <button className="lux-btn w-full justify-center" type="submit"><${ShieldCheck} size=${18} /> Unlock Dashboard</button>
          ${error && html`<p className="success-note error-note">${error}</p>`}
        </form>
      </section>
    </${PageTransition}>
  `;
}

function AdminPage({ context }) {
  return context.adminSession?.token
    ? html`<${AdminDashboard} context=${context} />`
    : html`<${AdminLogin} context=${context} />`;
}

function AdminDashboard({ context }) {
  const [selected, setSelected] = useState(context.managedMenu[0]);
  const [form, setForm] = useState(selected || {});
  const [soundAlertsEnabled, setSoundAlertsEnabled] = useLocalStorage("mele-admin-sound-alerts", false);
  const [lastAlertedOrderId, setLastAlertedOrderId] = useState(() => context.orders[0]?.id || "");
  useEffect(() => setForm(selected || {}), [selected]);
  const analyticsData = context.analytics;
  const revenueChart = analyticsData.revenueByDay?.length
    ? analyticsData.revenueByDay
    : [{ day: "No orders", revenue: 0 }];
  const dishChart = analyticsData.dishes?.length ? analyticsData.dishes : [{ name: "No orders", orders: 0 }];
  const categoryChart = analyticsData.categories?.length
    ? analyticsData.categories
    : [{ name: "No orders", value: 1 }];
  const unreadCount = context.notifications.filter((notification) => !notification.read).length;
  const unreadOrderCount = context.orders.filter((order) => order.unread).length;

  useEffect(() => {
    const newestOrder = context.orders[0];
    if (!newestOrder?.id) return;
    if (!soundAlertsEnabled) {
      setLastAlertedOrderId(newestOrder.id);
      return;
    }
    if (newestOrder.id !== lastAlertedOrderId && newestOrder.unread) {
      playAdminAlertSound();
      setLastAlertedOrderId(newestOrder.id);
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("New Mele Trattoria order", {
          body: `${newestOrder.checkout?.name || "Guest"} - pickup ${formatPickupWindow(newestOrder)}`
        });
      }
    }
  }, [context.orders, soundAlertsEnabled, lastAlertedOrderId]);

  const enableSoundAlerts = () => {
    setSoundAlertsEnabled(true);
    playAdminAlertSound();
    if ("Notification" in window) Notification.requestPermission();
  };

  const save = () => {
    const parsedPrice = Number.parseFloat(form.price);
    context.setManagedMenu((items) =>
      items.map((item) =>
        item.id === form.id
          ? {
              ...item,
              ...form,
              price: Number.isFinite(parsedPrice) ? parsedPrice : null,
              displayPrice: Number.isFinite(parsedPrice) ? "" : form.displayPrice || "M/P",
              marketPrice: !Number.isFinite(parsedPrice),
              ingredients: parseListInput(form.ingredients),
              allergens: parseListInput(form.allergens),
              tags: parseListInput(form.tags),
              pairing: form.pairing || "Ask for wine pairing",
              prep: form.prep || "20 min"
            }
          : item
      )
    ).catch((error) => window.alert(error.message));
  };
  const addItem = () => {
    const item = {
      id: Date.now(),
      name: "New seasonal dish",
      category: "Specials",
      season: context.activeSeason,
      description: "Describe the new special here.",
      price: 28,
      image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
      ingredients: ["seasonal ingredients"],
      allergens: [],
      tags: ["Chef's Special"],
      pairing: "Sommelier recommendation",
      prep: "20 min"
    };
    context.setManagedMenu((items) => [item, ...items]).catch((error) => window.alert(error.message));
    setSelected(item);
  };
  const remove = (id) => {
    context.setManagedMenu((items) => items.filter((item) => item.id !== id)).catch((error) => window.alert(error.message));
    setSelected(context.managedMenu.find((item) => item.id !== id) || null);
  };

  return html`
    <${PageTransition}>
      <${PageHero}
        kicker="Admin Dashboard"
        title="Manage real orders, reservations, menu seasons, and sales"
        text="This dashboard now reads from the site backend, so new orders, reservations, accounts, and revenue update from real website activity."
        image="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=85"
      />
      <section className="section-wrap admin-layout">
        <div className="admin-live glass-card">
          <div>
            <p className="eyebrow"><${CheckCircle2} size=${16} /> Live Website Backend</p>
            <h2 className="font-display text-4xl">${context.apiStatus === "connected" ? "Connected" : "Offline fallback"}</h2>
            <p>
              New website orders and reservation requests are saved to the backend database and appear here automatically.
              ${unreadCount ? `${unreadCount} unread alert${unreadCount === 1 ? "" : "s"} waiting.` : "No unread alerts right now."}
              ${unreadOrderCount ? ` ${unreadOrderCount} new order${unreadOrderCount === 1 ? "" : "s"} need attention.` : ""}
            </p>
            <span className=${soundAlertsEnabled ? "sound-status on" : "sound-status"}>
              <${Volume2} size=${15} /> New order sound ${soundAlertsEnabled ? "on" : "off"}
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="ghost-btn compact" onClick=${context.markNotificationsRead}>Mark Alerts Read</button>
            <button className="ghost-btn compact danger" onClick=${context.adminLogout}>Sign Out</button>
            <button
              className="lux-btn compact"
              onClick=${enableSoundAlerts}
            >
              <${Volume2} size=${17} /> Enable Sound Alerts
            </button>
          </div>
        </div>
        <div className="admin-metrics">
          <${AdminMetric} icon=${ShoppingCart} label="Total orders" value=${analyticsData.totalOrders} />
          <${AdminMetric} icon=${BarChart3} label="Revenue" value=${money(analyticsData.revenue)} />
          <${AdminMetric} icon=${CalendarCheck} label="Reservations" value=${analyticsData.reservationCount} />
          <${AdminMetric} icon=${CircleUserRound} label="Customers" value=${analyticsData.customerCount} />
        </div>
        <${SeasonManager} context=${context} />
        <div className="analytics-grid">
          <div className="chart-card glass-card">
            <p className="eyebrow">Revenue</p>
            <${ResponsiveContainer} width="100%" height=${230}>
              <${AreaChart} data=${revenueChart}>
                <defs>
                  <linearGradient id="revenue" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#d9ad57" stopOpacity=${0.8} />
                    <stop offset="100%" stopColor="#d9ad57" stopOpacity=${0.05} />
                  </linearGradient>
                </defs>
                <${XAxis} dataKey="day" stroke="#fff6e5" />
                <${YAxis} stroke="#fff6e5" />
                <${Tooltip} />
                <${Area} type="monotone" dataKey="revenue" stroke="#d9ad57" fill="url(#revenue)" />
              </${AreaChart}>
            </${ResponsiveContainer}>
          </div>
          <div className="chart-card glass-card">
            <p className="eyebrow">Most ordered dishes</p>
            <${ResponsiveContainer} width="100%" height=${230}>
              <${BarChart} data=${dishChart}>
                <${XAxis} dataKey="name" stroke="#fff6e5" />
                <${YAxis} stroke="#fff6e5" />
                <${Tooltip} />
                <${Bar} dataKey="orders" fill="#657247" radius=${[8, 8, 0, 0]} />
              </${BarChart}>
            </${ResponsiveContainer}>
          </div>
          <div className="chart-card glass-card">
            <p className="eyebrow">Popular categories</p>
            <${ResponsiveContainer} width="100%" height=${230}>
              <${PieChart}>
                <${Pie} data=${categoryChart} dataKey="value" nameKey="name" innerRadius=${52} outerRadius=${86} paddingAngle=${4}>
                  ${categoryChart.map((entry, index) => html`<${Cell} key=${entry.name} fill=${chartColors[index % chartColors.length]} />`)}
                </${Pie}>
                <${Tooltip} />
              </${PieChart}>
            </${ResponsiveContainer}>
          </div>
        </div>
        <div className="admin-editor glass-card">
          <div className="admin-list">
            <button className="lux-btn compact" onClick=${addItem}><${Plus} size=${17} /> Add Menu Item</button>
            ${context.managedMenu.map(
              (item) => html`
                <button key=${item.id} className=${selected?.id === item.id ? "admin-item active" : "admin-item"} onClick=${() => setSelected(item)}>
                  <img src=${item.image} alt="" />
                  <span>${item.name}</span>
                  <small>${priceLabel(item)}</small>
                </button>
              `
            )}
          </div>
          ${form?.id &&
          html`
            <div className="admin-form">
              <p className="eyebrow">Edit menu item</p>
              <${FormField} label="Food name"><input value=${form.name} onChange=${(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></${FormField}>
              <${FormField} label="Category">
                <select value=${form.category} onChange=${(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  ${categories.filter((item) => item !== "All").map((item) => html`<option key=${item}>${item}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Season">
                <select value=${form.season || "Regular"} onChange=${(e) => setForm((f) => ({ ...f, season: e.target.value }))}>
                  ${seasons.concat("All Year").map((item) => html`<option key=${item}>${item}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Price">
                <input type="text" value=${form.price ?? ""} placeholder="32 or leave blank for M/P" onChange=${(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
              </${FormField}>
              <${FormField} label="Display price">
                <input value=${form.displayPrice || ""} placeholder="Optional, e.g. M/P" onChange=${(e) => setForm((f) => ({ ...f, displayPrice: e.target.value }))} />
              </${FormField}>
              <${FormField} label="Image URL / upload placeholder"><input value=${form.image} onChange=${(e) => setForm((f) => ({ ...f, image: e.target.value }))} /></${FormField}>
              <${FormField} label="Description"><textarea value=${form.description} onChange=${(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></${FormField}>
              <${FormField} label="Ingredients">
                <textarea value=${listInputValue(form.ingredients)} placeholder="tomato, basil, mozzarella" onChange=${(e) => setForm((f) => ({ ...f, ingredients: e.target.value }))} />
              </${FormField}>
              <${FormField} label="Allergens">
                <input value=${listInputValue(form.allergens)} placeholder="gluten, dairy, shellfish" onChange=${(e) => setForm((f) => ({ ...f, allergens: e.target.value }))} />
              </${FormField}>
              <${FormField} label="Tags">
                <input value=${listInputValue(form.tags)} placeholder="Best Seller, Chef's Special, Vegetarian" onChange=${(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
              </${FormField}>
              <${FormField} label="Wine pairing">
                <input value=${form.pairing || ""} placeholder="Chianti, Pinot Grigio, ask server..." onChange=${(e) => setForm((f) => ({ ...f, pairing: e.target.value }))} />
              </${FormField}>
              <${FormField} label="Prep / kitchen note">
                <input value=${form.prep || ""} placeholder="20 min, Daily, Market price..." onChange=${(e) => setForm((f) => ({ ...f, prep: e.target.value }))} />
              </${FormField}>
              <div className="flex flex-wrap gap-3">
                <button className="lux-btn compact" onClick=${save}>Save Changes</button>
                <button className="ghost-btn compact danger" onClick=${() => remove(form.id)}>Delete Item</button>
              </div>
            </div>
          `}
        </div>
        <div className="admin-columns">
          <${OrderQueue} context=${context} />
          <${ReservationQueue} context=${context} />
          <${MessageQueue} context=${context} />
          <${AdminList}
            title="Alerts"
            icon=${Mail}
            items=${context.notifications.map((notice) => `${notice.title} - ${notice.body}`)}
            fallback=${["No alerts yet. New orders and reservations will appear here."]}
          />
        </div>
        <${FullOrderBoard} context=${context} />
      </section>
    </${PageTransition}>
  `;
}

function AdminMetric({ icon: Icon, label, value }) {
  return html`
    <div className="admin-metric glass-card">
      <${Icon} />
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function SeasonManager({ context }) {
  const counts = seasons.map((season) => ({
    season,
    count: context.managedMenu.filter((item) => (item.season || "Regular") === season).length
  }));
  const activeCount = context.visibleMenu.length;

  return html`
    <div className="season-manager glass-card">
      <div>
        <p className="eyebrow"><${Settings} size=${16} /> Owner Menu Control</p>
        <h2 className="font-display text-4xl">Publish a seasonal menu</h2>
        <p>
          Choose which menu customers see on the public site. Add Spring/Summer/Fall/Winter dishes in the editor,
          set their season, then publish that season here.
        </p>
      </div>
      <div className="season-buttons">
        ${counts.map(
          ({ season, count }) => html`
            <button
              key=${season}
              className=${context.activeSeason === season ? "season-button active" : "season-button"}
              onClick=${() => context.setActiveSeason(season)}
            >
              <span>${season}</span>
              <strong>${count} items</strong>
            </button>
          `
        )}
      </div>
      <div className="season-live">
        <${CheckCircle2} />
        <span>${context.activeSeason} is live with ${activeCount} public menu items.</span>
      </div>
    </div>
  `;
}

function OrderQueue({ context }) {
  return html`
    <div className="admin-list-card glass-card">
      <p className="eyebrow"><${ClipboardList} size=${16} /> Live Orders</p>
      ${context.orders.length
        ? context.orders.map(
            (order) => html`
              <div className=${order.unread ? "admin-record unread" : "admin-record"} key=${order.id}>
                <div className="record-head">
                  <strong>${order.id}</strong>
                  <span>${money(order.checkout?.finalTotal ?? order.total)}</span>
                </div>
                <p className="pickup-code admin-code">Pickup code: ${order.pickupCode || "missing"}</p>
                <p>${order.checkout?.name || "Guest"} - ${order.checkout?.phone || "No phone"} - ${order.checkout?.email || "No email"}</p>
                <p>Pickup time: ${formatPickupWindow(order)} - ${order.checkout?.payment || "Pay at pickup"}</p>
                <p>${(order.items || []).map((item) => `${item.quantity}x ${item.name}`).join(", ")}</p>
                ${order.checkout?.instructions && html`<p>Note: ${order.checkout.instructions}</p>`}
                <select value=${order.status || ORDER_STAGES[order.stage] || "Order received"} onChange=${(e) => context.updateOrderStatus(order.id, e.target.value)}>
                  ${ORDER_STAGES.map((stage) => html`<option key=${stage}>${stage}</option>`)}
                  <option>Cancelled</option>
                </select>
              </div>
            `
          )
        : html`<p className="section-copy">No website orders yet. When a customer places an order, it appears here with contact details.</p>`}
    </div>
  `;
}

function FullOrderBoard({ context }) {
  return html`
    <div className="full-order-board glass-card">
      <div className="record-head">
        <div>
          <p className="eyebrow"><${ClipboardList} size=${16} /> Full Order Details</p>
          <h2 className="font-display text-4xl">Kitchen pickup board</h2>
        </div>
        <span>${context.orders.length} total order${context.orders.length === 1 ? "" : "s"}</span>
      </div>
      <div className="order-board-scroll">
        ${context.orders.length
          ? context.orders.map(
              (order) => html`
                <article className=${order.unread ? "order-detail-card unread" : "order-detail-card"} key=${`detail-${order.id}`}>
                  <div className="order-detail-top">
                    <div>
                      <strong>${order.id}</strong>
                      <span className="pickup-code">Pickup code: ${order.pickupCode || "missing"}</span>
                    </div>
                    <div>
                      <span>${money(order.checkout?.finalTotal ?? order.total)}</span>
                      <small>${order.status || ORDER_STAGES[order.stage] || "Preparing"}</small>
                    </div>
                  </div>
                  <div className="order-detail-grid">
                    <p><strong>Customer</strong>${order.checkout?.name || "Guest"}</p>
                    <p><strong>Phone</strong>${order.checkout?.phone || "No phone"}</p>
                    <p><strong>Email</strong>${order.checkout?.email || "No email"}</p>
                    <p><strong>Pickup</strong>${formatPickupWindow(order)}</p>
                    <p><strong>Payment</strong>${order.checkout?.payment || "Pay at pickup"}</p>
                    <p><strong>Placed</strong>${new Date(order.createdAt).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                  <div className="order-items-list">
                    ${(order.items || []).map(
                      (item) => html`
                        <div key=${`${order.id}-${item.cartKey || item.id}`}>
                          <strong>${item.quantity || 1}x ${item.name}</strong>
                          <span>${item.customization?.instructions || item.customization?.sauce || item.pairing || "Standard preparation"}</span>
                        </div>
                      `
                    )}
                  </div>
                  ${order.checkout?.instructions && html`<p className="order-note">Guest note: ${order.checkout.instructions}</p>`}
                  <select value=${order.status || ORDER_STAGES[order.stage] || "Order received"} onChange=${(e) => context.updateOrderStatus(order.id, e.target.value)}>
                    ${ORDER_STAGES.map((stage) => html`<option key=${stage}>${stage}</option>`)}
                    <option>Cancelled</option>
                  </select>
                </article>
              `
            )
          : html`<p className="section-copy">No detailed orders yet. Orders placed from the website will stay here for staff review.</p>`}
      </div>
    </div>
  `;
}

function ReservationQueue({ context }) {
  return html`
    <div className="admin-list-card glass-card">
      <p className="eyebrow"><${CalendarCheck} size=${16} /> Reservation Requests</p>
      ${context.reservations.length
        ? context.reservations.map(
            (reservation) => html`
              <div className=${reservation.unread ? "admin-record unread" : "admin-record"} key=${reservation.id}>
                <div className="record-head">
                  <strong>${reservation.name || "Guest"}</strong>
                  <span>${reservation.status || "New"}</span>
                </div>
                <p>${reservation.date || "No date"} - ${reservation.time || "No time"} - ${reservation.guests || "?"} guests</p>
                <p>${reservation.phone || "No phone"} - ${reservation.email || "No email"}</p>
                <p>${reservation.occasion || "No occasion"} - ${reservation.seating || "Any seating"}</p>
                ${reservation.requests && html`<p>Request: ${reservation.requests}</p>`}
                <select value=${reservation.status || "New"} onChange=${(e) => context.updateReservationStatus(reservation.id, e.target.value)}>
                  ${["New", "Confirmed", "Called guest", "Seated", "Completed", "Cancelled"].map(
                    (status) => html`<option key=${status}>${status}</option>`
                  )}
                </select>
              </div>
            `
          )
        : html`<p className="section-copy">No reservation requests yet. New booking requests appear here with guest contact details.</p>`}
    </div>
  `;
}

function AdminList({ title, icon: Icon, items, fallback }) {
  const rows = items.length ? items : fallback;
  return html`
    <div className="admin-list-card glass-card">
      <p className="eyebrow"><${Icon} size=${16} /> ${title}</p>
      ${rows.map((item) => html`<div className="mini-row" key=${item}><strong>${item}</strong><span>Manage</span></div>`)}
    </div>
  `;
}

function MessageQueue({ context }) {
  return html`
    <div className="admin-list-card glass-card">
      <p className="eyebrow"><${Mail} size=${16} /> Messages & Events</p>
      ${context.messages.length
        ? context.messages.map(
            (message) => html`
              <div className=${message.unread ? "admin-record unread" : "admin-record"} key=${message.id}>
                <div className="record-head">
                  <strong>${message.name || "Guest"}</strong>
                  <span>${message.type === "event" ? "Event" : "Contact"}</span>
                </div>
                <p>${message.phone || "No phone"} - ${message.email || "No email"}</p>
                ${message.type === "event" &&
                html`<p>${message.eventType || "Event"} - ${message.date || "No date"} - ${message.guests || "?"} guests - budget ${message.budget || "not set"}</p>`}
                <p>${message.message || "No message provided."}</p>
                <select value=${message.status || "New"} onChange=${(e) => context.updateMessageStatus(message.id, e.target.value)}>
                  ${["New", "Followed up", "Quoted", "Booked", "Closed"].map((status) => html`<option key=${status}>${status}</option>`)}
                </select>
              </div>
            `
          )
        : html`<p className="section-copy">No messages yet. Contact and event inquiries appear here with customer details.</p>`}
    </div>
  `;
}

function CartDrawer({ isOpen, setOpen, context, removeFromCart }) {
  return html`
    <${AnimatePresence}>
      ${isOpen &&
      html`
        <${motion.div} className="cart-backdrop" initial=${{ opacity: 0 }} animate=${{ opacity: 1 }} exit=${{ opacity: 0 }}>
          <${motion.aside}
            className="cart-drawer"
            initial=${{ x: "100%" }}
            animate=${{ x: 0 }}
            exit=${{ x: "100%" }}
            transition=${{ type: "spring", stiffness: 260, damping: 28 }}
          >
            <div className="drawer-head">
              <div>
                <p className="eyebrow">Pickup Cart</p>
                <h2 className="font-display text-4xl">Your Order</h2>
              </div>
              <button className="icon-button" onClick=${() => setOpen(false)}><${X} /></button>
            </div>
            <div className="drawer-items">
              ${context.cart.length
                ? context.cart.map(
                    (item) => html`
                      <div className="cart-line drawer-line" key=${item.cartKey}>
                        <img src=${item.image} alt=${item.name} />
                        <div>
                          <strong>${item.name}</strong>
                          <small>${item.customization?.instructions || item.pairing}</small>
                        </div>
                        <div className="qty-control">
                          <button onClick=${() => context.updateQty(item.cartKey, -1)}><${Minus} size=${15} /></button>
                          <span>${item.quantity}</span>
                          <button onClick=${() => context.updateQty(item.cartKey, 1)}><${Plus} size=${15} /></button>
                        </div>
                        <button className="remove-btn" onClick=${() => removeFromCart(item.cartKey)}>Remove</button>
                      </div>
                    `
                  )
                : html`<div className="empty-state"><${ShoppingCart} /><p>No items yet.</p></div>`}
            </div>
            <div className="drawer-bottom">
              <${OrderTotals} totals=${context.totals} />
              <${Link} to="/order" className="lux-btn w-full justify-center" onClick=${() => setOpen(false)}>Checkout</${Link}>
              <${Link} to="/menu" className="ghost-btn w-full justify-center" onClick=${() => setOpen(false)}>Keep Browsing</${Link}>
            </div>
          </${motion.aside}>
        </${motion.div}>
      `}
    </${AnimatePresence}>
  `;
}

function CustomizeModal({ item, onClose, addToCart }) {
  const [custom, setCustom] = useState({
    pasta: "Tagliatelle",
    sauce: "Tomato basil",
    spice: "Mild",
    protein: "None",
    cheese: false,
    extraSauce: false,
    side: "No side",
    drink: "Sparkling water",
    dessert: "No dessert",
    instructions: ""
  });
  useEffect(() => {
    setCustom({
      pasta: "Tagliatelle",
      sauce: "Tomato basil",
      spice: "Mild",
      protein: "None",
      cheese: false,
      extraSauce: false,
      side: "No side",
      drink: "Sparkling water",
      dessert: "No dessert",
      instructions: ""
    });
  }, [item]);
  if (!item) return null;

  const update = (key, value) => setCustom((current) => ({ ...current, [key]: value }));
  const extras =
    (custom.protein === "Chicken" ? 7 : 0) +
    (custom.protein === "Shrimp" ? 9 : 0) +
    (custom.protein === "Seafood" ? 12 : 0) +
    (custom.cheese ? 3 : 0) +
    (custom.extraSauce ? 2 : 0) +
    (custom.side !== "No side" ? 8 : 0) +
    (custom.dessert !== "No dessert" ? 10 : 0);

  return html`
    <${AnimatePresence}>
      <${motion.div} className="modal-backdrop" initial=${{ opacity: 0 }} animate=${{ opacity: 1 }} exit=${{ opacity: 0 }}>
        <${motion.div} className="customize-modal" initial=${{ scale: 0.94, y: 20 }} animate=${{ scale: 1, y: 0 }} exit=${{ scale: 0.94, y: 20 }}>
          <button className="icon-button close-modal" onClick=${onClose}><${X} /></button>
          <img src=${item.image} alt=${item.name} />
          <div className="customize-body">
            <p className="eyebrow">Customize meal</p>
            <h2 className="font-display text-4xl">${item.name}</h2>
            <p className="section-copy">${item.description}</p>
            <div className="form-grid">
              <${FormField} label="Pasta type">
                <select value=${custom.pasta} onChange=${(e) => update("pasta", e.target.value)}>
                  ${["Tagliatelle", "Penne", "Linguine", "Gnocchi", "Gluten-free pasta"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Sauce type">
                <select value=${custom.sauce} onChange=${(e) => update("sauce", e.target.value)}>
                  ${["Tomato basil", "Creamy rose", "Garlic white wine", "Pesto", "Arrabbiata"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Spice level">
                <select value=${custom.spice} onChange=${(e) => update("spice", e.target.value)}>
                  ${["Mild", "Medium", "Hot"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Add protein">
                <select value=${custom.protein} onChange=${(e) => update("protein", e.target.value)}>
                  ${["None", "Chicken", "Shrimp", "Seafood"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Side dish">
                <select value=${custom.side} onChange=${(e) => update("side", e.target.value)}>
                  ${["No side", "Inverno salad", "Roasted vegetables", "Garlic focaccia"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Drink pairing">
                <select value=${custom.drink} onChange=${(e) => update("drink", e.target.value)}>
                  ${["Sparkling water", "Aperol spritz", "Pinot Grigio", "Chianti", "Zero-proof spritz"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
              <${FormField} label="Dessert add-on">
                <select value=${custom.dessert} onChange=${(e) => update("dessert", e.target.value)}>
                  ${["No dessert", "Tiramisu", "Panna cotta"].map((option) => html`<option key=${option}>${option}</option>`)}
                </select>
              </${FormField}>
            </div>
            <div className="checkbox-row">
              <label><input type="checkbox" checked=${custom.cheese} onChange=${(e) => update("cheese", e.target.checked)} /> Extra cheese</label>
              <label><input type="checkbox" checked=${custom.extraSauce} onChange=${(e) => update("extraSauce", e.target.checked)} /> Extra sauce</label>
            </div>
            <${FormField} label="Special instructions">
              <textarea value=${custom.instructions} onChange=${(e) => update("instructions", e.target.value)} />
            </${FormField}>
            <div className="upsell-strip">
              <span>Add wine pairing?</span>
              <span>Add dessert for only $10?</span>
              <span>Make it a dinner combo</span>
            </div>
            <button
              className="lux-btn w-full justify-center"
              onClick=${() => {
                addToCart({ ...item, price: Number(item.price) + extras }, custom);
                onClose();
              }}
            >
              Add Custom Meal ${money(Number(item.price) + extras)}
            </button>
          </div>
        </${motion.div}>
      </${motion.div}>
    </${AnimatePresence}>
  `;
}

function StickyActions({ context }) {
  return html`
    <div className="sticky-actions">
      <${Link} to="/reservations" className="sticky-action book"><${CalendarCheck} size=${18} /> Book Now</${Link}>
      <${Link} to="/order" className="sticky-action order"><${ShoppingCart} size=${18} /> Order Now</${Link}>
      <a href=${restaurant.directions} className="sticky-action directions"><${Navigation} size=${18} /> Directions</a>
      <button className="sticky-action cart" onClick=${() => context.setCartOpen(true)}><${ShoppingCart} size=${18} /> Cart</button>
    </div>
  `;
}

function MobileBottomNav({ cartCount }) {
  return html`
    <nav className="mobile-bottom-nav">
      <${NavLink} to="/"><${Home} size=${19} /><span>Home</span></${NavLink}>
      <${NavLink} to="/menu"><${Utensils} size=${19} /><span>Menu</span></${NavLink}>
      <${NavLink} to="/reservations"><${CalendarCheck} size=${19} /><span>Book</span></${NavLink}>
      <${NavLink} to="/order"><${ShoppingCart} size=${19} /><span>Order ${cartCount ? `(${cartCount})` : ""}</span></${NavLink}>
      <${NavLink} to="/contact"><${MapPin} size=${19} /><span>Map</span></${NavLink}>
    </nav>
  `;
}

function Footer() {
  return html`
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <${Link} className="brand-mark footer-brand" to="/">
            <img src="./src/assets/logo.svg" alt="" />
            <span><strong>Mele</strong><em>Trattoria</em></span>
          </${Link}>
          <p>Elegant Italian and Mediterranean dining in downtown St. Catharines. Fresh pasta, wine, desserts, and warm hospitality.</p>
          <div className="social-row">
            <a href="https://www.instagram.com/explore/search/keyword/?q=mele%20trattoria" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/search/top?q=mele%20trattoria" target="_blank" rel="noreferrer">Facebook</a>
          </div>
        </div>
        <div>
          <h3>Visit</h3>
          <p>${restaurant.address}</p>
          <p><a href=${restaurant.phoneHref}>${restaurant.phone}</a></p>
          <p>${restaurant.email}</p>
        </div>
        <div>
          <h3>Quick Links</h3>
          ${[
            ["Menu", "/menu"],
            ["Reservations", "/reservations"],
            ["Order Online", "/order"],
            ["Events", "/events"],
            ["Location", "/contact"]
          ].map(([label, to]) => html`<${Link} key=${to} to=${to}>${label}</${Link}>`)}
        </div>
        <div>
          <h3>Newsletter</h3>
          <p>Seasonal specials, wine nights, and chef menu updates.</p>
          <form className="newsletter" onSubmit=${(e) => e.preventDefault()}>
            <input placeholder="Email address" />
            <button><${ChevronRight} /></button>
          </form>
        </div>
      </div>
      <div className="footer-bottom">(c) 2026 Mele Trattoria. Premium restaurant website.</div>
    </footer>
  `;
}

function PageHero({ kicker, title, text, image }) {
  return html`
    <section className="page-hero">
      <img src=${image} alt="" />
      <div>
        <p className="eyebrow">${kicker}</p>
        <h1>${title}</h1>
        <p>${text}</p>
      </div>
    </section>
  `;
}

function PageTransition({ children }) {
  return html`
    <${motion.div}
      initial=${{ opacity: 0, y: 20 }}
      animate=${{ opacity: 1, y: 0 }}
      exit=${{ opacity: 0, y: -20 }}
      transition=${{ duration: 0.45 }}
    >
      ${children}
    </${motion.div}>
  `;
}

function FormField({ label, children }) {
  return html`
    <label className="form-field">
      <span>${label}</span>
      ${children}
    </label>
  `;
}

createRoot(document.getElementById("root")).render(html`<${App} />`);
