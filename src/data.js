export const restaurant = {
  name: "Mele Trattoria",
  address: "26 Church St, St. Catharines, ON L2R 3B6",
  phone: "905-685-6353",
  phoneHref: "tel:+19056856353",
  email: "ciao@meletrattoria.ca",
  rating: "4.7",
  reviewCount: "100+",
  city: "St. Catharines, Ontario",
  hours: [
    ["Monday", "Closed"],
    ["Tuesday", "5:00 PM - 8:00 PM"],
    ["Wednesday", "5:00 PM - 8:00 PM"],
    ["Thursday", "12:00 PM - 2:30 PM, 5:00 PM - 8:00 PM"],
    ["Friday", "12:00 PM - 2:30 PM, 5:00 PM - 8:00 PM"],
    ["Saturday", "5:00 PM - 8:00 PM"],
    ["Sunday", "Closed"]
  ],
  maps:
    "https://www.google.com/maps?q=26%20Church%20St%2C%20St.%20Catharines%2C%20ON%20L2R%203B6&output=embed",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=Mele%20Trattoria%2C%2026%20Church%20St%2C%20St.%20Catharines%2C%20ON%20L2R%203B6",
  googlePlaceUrl: "https://www.google.com/maps?cid=12870948886968155055",
  reviewUrl:
    "https://www.google.com/search?q=Mele+Trattoria+St.+Catharines#lrd=0x89d351b25db97315:0xb29ecbd1c9f23baf,3,,,"
};

export const categories = [
  "All",
  "Antipasti",
  "Insalate",
  "Contorni",
  "Primi",
  "Secondi",
  "Desserts",
  "Drinks",
  "Wine",
  "Specials"
];

export const seasons = ["Spring", "Summer", "Fall", "Winter", "Regular"];

export const menuItems = [
  {
    id: 1,
    name: "Eggplant",
    category: "Antipasti",
    season: "Winter",
    description: "Battered eggplant with scamorza, tomato sauce, and fresh basil.",
    price: 15,
    image:
      "https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?auto=format&fit=crop&w=900&q=80",
    ingredients: ["battered eggplant", "scamorza", "tomato sauce", "fresh basil"],
    allergens: ["dairy", "gluten"],
    tags: ["Vegetarian"],
    pairing: "Pinot Grigio or Vermentino",
    prep: "14 min"
  },
  {
    id: 2,
    name: "Arancini",
    category: "Antipasti",
    season: "Winter",
    description: "Arborio rice with mozzarella, pesto, tomato sauce, and pancetta.",
    price: 16,
    image:
      "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80",
    ingredients: ["arborio rice", "mozzarella", "pesto", "tomato sauce", "pancetta"],
    allergens: ["dairy"],
    tags: ["Best Seller", "Chef's Special"],
    pairing: "Chianti Classico",
    prep: "12 min"
  },
  {
    id: 3,
    name: "Beans & Greens Soup",
    category: "Antipasti",
    season: "Winter",
    description: "Tuscan soup with romano beans, black kale, yukon gold potato, chicken broth, and crispy pancetta.",
    price: 12,
    image:
      "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80",
    ingredients: ["romano beans", "black kale", "yukon gold potato", "chicken broth", "crispy pancetta"],
    allergens: [],
    tags: ["Chef's Special"],
    pairing: "Unoaked Chardonnay",
    prep: "10 min"
  },
  {
    id: 4,
    name: "Shrimp",
    category: "Antipasti",
    season: "Winter",
    description: "Black tiger shrimp with grilled polenta and puttanesca sauce.",
    price: 26,
    image:
      "https://images.unsplash.com/photo-1559742811-822873691df8?auto=format&fit=crop&w=900&q=80",
    ingredients: ["black tiger shrimp", "grilled polenta", "puttanesca sauce"],
    allergens: ["shellfish"],
    tags: ["Gluten-free"],
    pairing: "Sauvignon Blanc",
    prep: "15 min"
  },
  {
    id: 5,
    name: "Pear & Prosciutto",
    category: "Antipasti",
    season: "Winter",
    description: "Grilled pear with prosciutto di parma, gorgonzola, and balsamic.",
    price: 18,
    image:
      "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80",
    ingredients: ["grilled pear", "prosciutto di parma", "gorgonzola", "balsamic"],
    allergens: ["gluten", "dairy"],
    tags: ["Chef's Special"],
    pairing: "Prosecco",
    prep: "10 min"
  },
  {
    id: 6,
    name: "Salumi",
    category: "Antipasti",
    season: "Winter",
    description: "Artisanal meats, pickled condiments, Italian cheeses, and grilled ciabatta.",
    price: 35,
    image:
      "https://images.unsplash.com/photo-1625944525803-473f1a3d54e7?auto=format&fit=crop&w=900&q=80",
    ingredients: ["artisanal meats", "pickled condiments", "Italian cheeses", "grilled ciabatta"],
    allergens: ["dairy", "gluten"],
    tags: ["Chef's Special", "Best Seller"],
    pairing: "Barbera or Chianti",
    prep: "12 min"
  },
  {
    id: 7,
    name: "Romana",
    category: "Insalate",
    season: "Winter",
    description: "Romaine with pancetta, egg, grilled lemon, crostini, and housemade dressing.",
    price: 16,
    image:
      "https://images.unsplash.com/photo-1512852939750-1305098529bf?auto=format&fit=crop&w=900&q=80",
    ingredients: ["romaine", "pancetta", "egg", "grilled lemon", "crostini", "housemade dressing"],
    allergens: ["egg", "gluten"],
    tags: ["Best Seller"],
    pairing: "Pinot Grigio",
    prep: "8 min"
  },
  {
    id: 8,
    name: "Beet Salad",
    category: "Insalate",
    season: "Winter",
    description: "Heirloom beets with feta, honeycrisp apple, candied walnuts, and balsamic.",
    price: 16,
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80",
    ingredients: ["heirloom beets", "feta", "honeycrisp apple", "candied walnuts", "balsamic"],
    allergens: ["dairy", "tree nuts"],
    tags: ["Vegetarian", "Gluten-free"],
    pairing: "Rosato",
    prep: "8 min"
  },
  {
    id: 9,
    name: "Inverno",
    category: "Insalate",
    season: "Winter",
    description: "Bitter winter greens, romaine, purple cabbage, radish, radicchio, and honey-dijon vinaigrette.",
    price: 16,
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
    ingredients: ["bitter winter greens", "romaine", "purple cabbage", "radish", "radicchio", "honey-dijon vinaigrette"],
    allergens: [],
    tags: ["Vegetarian", "Gluten-free"],
    pairing: "Vermentino",
    prep: "8 min"
  },
  {
    id: 10,
    name: "Housemade Meatballs",
    category: "Contorni",
    season: "Winter",
    description: "Housemade meatballs served as a side plate.",
    price: 12,
    image:
      "https://images.unsplash.com/photo-1572449043416-55f4685c9bb7?auto=format&fit=crop&w=900&q=80",
    ingredients: ["housemade meatballs"],
    allergens: ["gluten", "egg", "dairy"],
    tags: ["Best Seller"],
    pairing: "Chianti",
    prep: "10 min"
  },
  {
    id: 11,
    name: "Sauteed Rapini",
    category: "Contorni",
    season: "Winter",
    description: "Sauteed rapini.",
    price: 12,
    image:
      "https://images.unsplash.com/photo-1625944525826-63bf7ca1414d?auto=format&fit=crop&w=900&q=80",
    ingredients: ["rapini"],
    allergens: [],
    tags: ["Vegetarian", "Gluten-free"],
    pairing: "Sauvignon Blanc",
    prep: "8 min"
  },
  {
    id: 12,
    name: "Grilled Sausage & Peppers",
    category: "Contorni",
    season: "Winter",
    description: "Grilled sausage and peppers.",
    price: 15,
    image:
      "https://images.unsplash.com/photo-1598514982901-ae62764ae75e?auto=format&fit=crop&w=900&q=80",
    ingredients: ["grilled sausage", "peppers"],
    allergens: [],
    tags: ["Chef's Special"],
    pairing: "Montepulciano",
    prep: "10 min"
  },
  {
    id: 13,
    name: "Warm Olives",
    category: "Contorni",
    season: "Winter",
    description: "Warm olives.",
    price: 8,
    image:
      "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80",
    ingredients: ["olives"],
    allergens: [],
    tags: ["Gluten-free", "Vegetarian"],
    pairing: "Prosecco",
    prep: "5 min"
  },
  {
    id: 14,
    name: "Housemade Lasagna",
    category: "Primi",
    season: "Winter",
    description: "Handmade pasta sheets with bolognese, bechamel, ricotta, mozzarella, parmigiano-reggiano, and tomato sauce.",
    price: 28,
    image:
      "https://images.unsplash.com/photo-1619894991209-ade1a3052f07?auto=format&fit=crop&w=900&q=80",
    ingredients: ["handmade pasta sheets", "bolognese", "bechamel", "ricotta", "mozzarella", "parmigiano-reggiano", "tomato sauce"],
    allergens: ["gluten", "dairy", "egg"],
    tags: ["Best Seller"],
    pairing: "Sangiovese",
    prep: "22 min"
  },
  {
    id: 15,
    name: "Ravioli",
    category: "Primi",
    season: "Winter",
    description: "Porcini filled ravioli with wild mushroom, leeks, spinach, cream sauce, and parmigiano-reggiano.",
    price: 32,
    image:
      "https://images.unsplash.com/photo-1574747599175-9101ad7e7825?auto=format&fit=crop&w=900&q=80",
    ingredients: ["porcini filled ravioli", "wild mushroom", "leeks", "spinach", "cream sauce", "parmigiano-reggiano"],
    allergens: ["gluten", "dairy", "egg"],
    tags: ["Chef's Special", "Vegetarian"],
    pairing: "Barbera",
    prep: "20 min"
  },
  {
    id: 16,
    name: "Salsiccia",
    category: "Primi",
    season: "Winter",
    description: "Orecchiette with mild Italian sausage, rapini, chilies, olive oil and garlic, and grana padano.",
    price: 28,
    image:
      "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80",
    ingredients: ["orecchiette", "mild Italian sausage", "rapini", "chilies", "olive oil", "garlic", "grana padano"],
    allergens: ["gluten", "dairy"],
    tags: ["Spicy"],
    pairing: "Montepulciano d'Abruzzo",
    prep: "20 min"
  },
  {
    id: 17,
    name: "Housemade Gnocchi",
    category: "Primi",
    season: "Winter",
    description: "Handmade potato gnocchi with gorgonzola, cream, and crispy pancetta.",
    price: 30,
    image:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80",
    ingredients: ["handmade potato gnocchi", "gorgonzola", "cream", "crispy pancetta"],
    allergens: ["gluten", "dairy"],
    tags: ["Best Seller", "Chef's Special"],
    pairing: "Valpolicella Ripasso",
    prep: "20 min"
  },
  {
    id: 18,
    name: "Shrimp Fra Diavolo",
    category: "Primi",
    season: "Winter",
    description: "Black tiger shrimp with fresh linguine, tomato sauce, calabrian chili, garlic, and fresh parsley.",
    price: 34,
    image:
      "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
    ingredients: ["black tiger shrimp", "fresh linguine", "tomato sauce", "calabrian chili", "garlic", "fresh parsley"],
    allergens: ["shellfish", "gluten"],
    tags: ["Spicy", "Chef's Special"],
    pairing: "Vermentino",
    prep: "22 min"
  },
  {
    id: 19,
    name: "Pollo Porri",
    category: "Primi",
    season: "Winter",
    description: "Fettuccine with chicken, sausage, cremini, leeks, spinach, tomato cream, and parmigiano-reggiano.",
    price: 30,
    image:
      "https://images.unsplash.com/photo-1608756687911-aa1599ab3bd9?auto=format&fit=crop&w=900&q=80",
    ingredients: ["fettuccine", "chicken", "sausage", "cremini", "leeks", "spinach", "tomato cream", "parmigiano-reggiano"],
    allergens: ["gluten", "dairy"],
    tags: ["Best Seller"],
    pairing: "Chianti",
    prep: "22 min"
  },
  {
    id: 20,
    name: "Veal Parmigiana",
    category: "Secondi",
    season: "Winter",
    description: "Provimi veal with mozzarella, housemade gnocchi, and tomato sauce.",
    price: 40,
    image:
      "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?auto=format&fit=crop&w=900&q=80",
    ingredients: ["provimi veal", "mozzarella", "housemade gnocchi", "tomato sauce"],
    allergens: ["gluten", "dairy", "egg"],
    tags: ["Chef's Special"],
    pairing: "Barolo or Sangiovese",
    prep: "28 min"
  },
  {
    id: 21,
    name: "Osso Buco",
    category: "Secondi",
    season: "Winter",
    description: "Braised veal shank with roasted potatoes, winter vegetables, veal demi-glace, and gremolata.",
    price: 42,
    image:
      "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80",
    ingredients: ["braised veal shank", "roasted potatoes", "winter vegetables", "veal demi-glace", "gremolata"],
    allergens: ["dairy"],
    tags: ["Chef's Special"],
    pairing: "Barolo",
    prep: "30 min"
  },
  {
    id: 22,
    name: "Chicken Parmigiana",
    category: "Secondi",
    season: "Winter",
    description: "Chicken breast with spicy breadcrumbs, sauteed mushroom and hot peppers, rigatoni, and tomato cream.",
    price: 36,
    image:
      "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?auto=format&fit=crop&w=900&q=80",
    ingredients: ["chicken breast", "spicy breadcrumbs", "sauteed mushroom", "hot peppers", "rigatoni", "tomato cream"],
    allergens: ["gluten", "dairy", "egg"],
    tags: ["Spicy", "Best Seller"],
    pairing: "Sangiovese",
    prep: "26 min"
  },
  {
    id: 23,
    name: "Salmon",
    category: "Secondi",
    season: "Winter",
    description: "Pan seared salmon with vegetable risotto and pea shoots.",
    price: null,
    displayPrice: "M/P",
    marketPrice: true,
    image:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80",
    ingredients: ["pan seared salmon", "vegetable risotto", "pea shoots"],
    allergens: ["fish", "dairy"],
    tags: ["Gluten-free"],
    pairing: "Gavi di Gavi",
    prep: "Market price"
  },
  {
    id: 24,
    name: "Feature of the Day",
    category: "Specials",
    season: "Winter",
    description: "Daily feature selected by the kitchen.",
    price: null,
    displayPrice: "M/P",
    marketPrice: true,
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
    ingredients: ["daily feature"],
    allergens: ["ask server"],
    tags: ["Chef's Special", "Best Seller"],
    pairing: "Ask for today's wine pairing",
    prep: "Daily"
  },
  {
    id: 25,
    name: "Feature Dessert",
    category: "Desserts",
    season: "Winter",
    description: "Daily feature dessert selected by the kitchen.",
    price: null,
    displayPrice: "M/P",
    marketPrice: true,
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80",
    ingredients: ["daily dessert"],
    allergens: ["ask server"],
    tags: ["Chef's Special"],
    pairing: "Espresso or dessert wine",
    prep: "Daily"
  }
];

const seasonalImages = {
  Antipasti: "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80",
  Insalate: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  Contorni: "https://images.unsplash.com/photo-1625944525826-63bf7ca1414d?auto=format&fit=crop&w=900&q=80",
  Primi: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
  Secondi: "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80",
  Specials: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
  Desserts: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80"
};

const dishImages = {
  Eggplant: "https://images.unsplash.com/photo-1625944230945-1b7dd3b949ab?auto=format&fit=crop&w=900&q=80",
  Arancini: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80",
  "Beans & Greens Soup": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80",
  Shrimp: "https://images.unsplash.com/photo-1559742811-822873691df8?auto=format&fit=crop&w=900&q=80",
  "Pear & Prosciutto": "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80",
  Salumi: "https://images.unsplash.com/photo-1625944525803-473f1a3d54e7?auto=format&fit=crop&w=900&q=80",
  Romana: "https://images.unsplash.com/photo-1512852939750-1305098529bf?auto=format&fit=crop&w=900&q=80",
  "Beet Salad": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80",
  Inverno: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  "Housemade Meatballs": "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=900&q=80",
  "Sauteed Rapini": "https://images.unsplash.com/photo-1625944525826-63bf7ca1414d?auto=format&fit=crop&w=900&q=80",
  "Grilled Sausage & Peppers": "https://images.unsplash.com/photo-1598514982901-ae62764ae75e?auto=format&fit=crop&w=900&q=80",
  "Warm Olives": "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80",
  "Housemade Lasagna": "https://images.unsplash.com/photo-1619894991209-ade1a3052f07?auto=format&fit=crop&w=900&q=80",
  Ravioli: "https://images.unsplash.com/photo-1574747599175-9101ad7e7825?auto=format&fit=crop&w=900&q=80",
  Salsiccia: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80",
  "Housemade Gnocchi": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80",
  "House Made Gnocchi": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80",
  "Shrimp Fra Diavolo": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
  "Shrimp Puttanesca": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
  "Pollo Porri": "https://images.unsplash.com/photo-1608756687911-aa1599ab3bd9?auto=format&fit=crop&w=900&q=80",
  "Veal Parmigiana": "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?auto=format&fit=crop&w=900&q=80",
  "Chicken Parmigiana": "https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?auto=format&fit=crop&w=900&q=80",
  "Osso Buco": "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=900&q=80",
  Salmon: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80",
  "Feature of the Day": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
  "Feature Dessert": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=80",
  "Calamari / Shrimp": "https://images.unsplash.com/photo-1559847844-d721426d6edc?auto=format&fit=crop&w=900&q=80",
  Calamari: "https://images.unsplash.com/photo-1559847844-d721426d6edc?auto=format&fit=crop&w=900&q=80",
  Stracciatella: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80",
  "Stuffed Pepper": "https://images.unsplash.com/photo-1598514982901-ae62764ae75e?auto=format&fit=crop&w=900&q=80",
  Pomodoro: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=900&q=80",
  "Grilled Asparagus, Bocconcini & Prosciutto":
    "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=900&q=80",
  "Housemade Cannelloni": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80",
  "Pollo Primavera": "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?auto=format&fit=crop&w=900&q=80",
  "Chicken Marsala": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
  Bruschetta: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80",
  "Prosciutto & Melon": "https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=900&q=80",
  Panzanella: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=80",
  Fagioli: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=900&q=80",
  "Pasta Alla Norma": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80",
  Agnello: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
  "Chicken Caprese": "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=900&q=80",
  "Fish of the Day": "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=80",
  "Butternut Squash Soup": "https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=900&q=80",
  Flatbread: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80",
  "House Salad": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
  Affumicato: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?auto=format&fit=crop&w=900&q=80",
  "Housemade Manicotti": "https://images.unsplash.com/photo-1611270629569-8b357cb88da9?auto=format&fit=crop&w=900&q=80",
  "Chicken Milanese": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80"
};

const fallbackFoodImages = [
  "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80"
];

function imageForDish(item) {
  return (
    dishImages[`${item.season}:${item.name}`] ||
    dishImages[item.name] ||
    seasonalImages[item.category] ||
    fallbackFoodImages[Number(item.id || 0) % fallbackFoodImages.length]
  );
}

function seasonalMenuItem(item) {
  return {
    image: imageForDish(item),
    allergens: item.allergens || [],
    tags: item.tags || [],
    pairing: item.pairing || "Ask for wine pairing",
    prep: item.prep || "20 min",
    marketPrice: item.price == null,
    displayPrice: item.price == null ? item.displayPrice || "M/P" : "",
    ...item
  };
}

menuItems.push(
  ...[
    {
      id: 101,
      season: "Spring",
      category: "Antipasti",
      name: "Shrimp",
      description: "Shrimp wrapped with prosciutto, roasted garlic cream, and green onion.",
      price: 26,
      ingredients: ["shrimp", "prosciutto", "roasted garlic cream", "green onion"],
      allergens: ["shellfish", "dairy"],
      tags: ["Chef's Special"]
    },
    {
      id: 102,
      season: "Spring",
      category: "Antipasti",
      name: "Eggplant",
      description: "Battered eggplant with mozzarella, tomato sauce, and fresh basil.",
      price: 15,
      ingredients: ["battered eggplant", "mozzarella", "tomato sauce", "fresh basil"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 103,
      season: "Spring",
      category: "Antipasti",
      name: "Calamari / Shrimp",
      description: "Deep fried breaded calamari and black tiger shrimp with calabrian chili aioli and grilled lemon.",
      price: 25,
      ingredients: ["calamari", "black tiger shrimp", "calabrian chili aioli", "grilled lemon"],
      allergens: ["shellfish", "gluten"],
      tags: ["Spicy"]
    },
    {
      id: 104,
      season: "Spring",
      category: "Antipasti",
      name: "Stracciatella",
      description: "Roman egg drop soup with chicken brodo, egg, and spinach.",
      price: 12,
      ingredients: ["chicken brodo", "egg", "spinach"],
      allergens: ["egg"]
    },
    {
      id: 105,
      season: "Spring",
      category: "Antipasti",
      name: "Stuffed Pepper",
      description: "Spicy Italian sausage, ground pork, smoked mozzarella, and pancetta.",
      price: 18,
      ingredients: ["spicy Italian sausage", "ground pork", "smoked mozzarella", "pancetta"],
      allergens: ["dairy"],
      tags: ["Spicy"]
    },
    {
      id: 106,
      season: "Spring",
      category: "Antipasti",
      name: "Salumi",
      description: "Artisanal meats, pickled condiments, cheese, and grilled ciabatta.",
      price: 35,
      ingredients: ["artisanal meats", "pickled condiments", "cheese", "grilled ciabatta"],
      allergens: ["dairy", "gluten"],
      tags: ["Best Seller"]
    },
    {
      id: 107,
      season: "Spring",
      category: "Insalate",
      name: "Romana",
      description: "Romaine with pancetta, egg, grilled lemon, housemade dressing, and crostini.",
      price: 16,
      ingredients: ["romaine", "pancetta", "egg", "grilled lemon", "housemade dressing", "crostini"],
      allergens: ["egg", "gluten"],
      tags: ["Best Seller"]
    },
    {
      id: 108,
      season: "Spring",
      category: "Insalate",
      name: "Beet Salad",
      description: "Heirloom beets with feta, fennel, honey crisp apple, candied walnuts, and balsamic.",
      price: 16,
      ingredients: ["heirloom beets", "feta", "fennel", "honey crisp apple", "candied walnuts", "balsamic"],
      allergens: ["dairy", "tree nuts"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 109,
      season: "Spring",
      category: "Insalate",
      name: "Pomodoro",
      description: "Heirloom tomato, cucumber, red onion, olives, bocconcini, extra virgin olive oil, and dried oregano.",
      price: 18,
      ingredients: ["heirloom tomato", "cucumber", "red onion", "olives", "bocconcini", "extra virgin olive oil", "dried oregano"],
      allergens: ["dairy"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 110,
      season: "Spring",
      category: "Contorni",
      name: "Housemade Meatballs",
      description: "Housemade meatballs served as a side plate.",
      price: 12,
      ingredients: ["housemade meatballs"],
      allergens: ["gluten", "egg", "dairy"]
    },
    {
      id: 111,
      season: "Spring",
      category: "Contorni",
      name: "Sauteed Rapini",
      description: "Sauteed rapini.",
      price: 12,
      ingredients: ["rapini"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 112,
      season: "Spring",
      category: "Contorni",
      name: "Grilled Sausage & Peppers",
      description: "Grilled sausage and peppers.",
      price: 15,
      ingredients: ["grilled sausage", "peppers"]
    },
    {
      id: 113,
      season: "Spring",
      category: "Contorni",
      name: "Warm Olives",
      description: "Warm olives.",
      price: 8,
      ingredients: ["olives"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 114,
      season: "Spring",
      category: "Contorni",
      name: "Grilled Asparagus, Bocconcini & Prosciutto",
      description: "Grilled asparagus with bocconcini and prosciutto.",
      price: 22,
      ingredients: ["grilled asparagus", "bocconcini", "prosciutto"],
      allergens: ["dairy"]
    },
    {
      id: 116,
      season: "Spring",
      category: "Primi",
      name: "Housemade Cannelloni",
      description: "Three meat blend with spinach, ricotta, mozzarella, and tomato sauce.",
      price: 28,
      ingredients: ["three meat blend", "spinach", "ricotta", "mozzarella", "tomato sauce"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 117,
      season: "Spring",
      category: "Primi",
      name: "Salsiccia",
      description: "Orecchiette with mild Italian sausage, rapini, olive oil and garlic, and chilies.",
      price: 28,
      ingredients: ["orecchiette", "mild Italian sausage", "rapini", "olive oil", "garlic", "chilies"],
      allergens: ["gluten"],
      tags: ["Spicy"]
    },
    {
      id: 118,
      season: "Spring",
      category: "Primi",
      name: "Housemade Gnocchi",
      description: "Potato gnocchi with gorgonzola, cremini, cream, and crispy pancetta.",
      price: 30,
      ingredients: ["potato gnocchi", "gorgonzola", "cremini", "cream", "crispy pancetta"],
      allergens: ["dairy", "gluten"],
      tags: ["Best Seller"]
    },
    {
      id: 119,
      season: "Spring",
      category: "Primi",
      name: "Shrimp Puttanesca",
      description: "Fresh linguine with black tiger shrimp, tomato sauce, olives, capers, garlic, anchovies, and parsley.",
      price: 34,
      ingredients: ["fresh linguine", "black tiger shrimp", "tomato sauce", "olives", "capers", "garlic", "anchovies", "parsley"],
      allergens: ["shellfish", "gluten", "fish"]
    },
    {
      id: 120,
      season: "Spring",
      category: "Primi",
      name: "Pollo Primavera",
      description: "Fettuccine with chicken, mushrooms, leeks, spinach, and sun-dried tomato cream.",
      price: 30,
      ingredients: ["fettuccine", "chicken", "mushrooms", "leeks", "spinach", "sun-dried tomato cream"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 121,
      season: "Spring",
      category: "Secondi",
      name: "Veal Parmigiana",
      description: "Provimi veal with mozzarella, housemade gnocchi, and tomato sauce.",
      price: 38,
      ingredients: ["provimi veal", "mozzarella", "housemade gnocchi", "tomato sauce"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 122,
      season: "Spring",
      category: "Secondi",
      name: "Chicken Parmigiana",
      description: "Chicken breast with mozzarella, rigatoni, and tomato cream.",
      price: 35,
      ingredients: ["chicken breast", "mozzarella", "rigatoni", "tomato cream"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 123,
      season: "Spring",
      category: "Secondi",
      name: "Salmon",
      description: "Pan seared salmon with spring vegetables, pea shoots, and cauliflower cream.",
      price: null,
      displayPrice: "M/P",
      ingredients: ["salmon", "spring vegetables", "pea shoots", "cauliflower cream"],
      allergens: ["fish", "dairy"]
    },
    {
      id: 124,
      season: "Spring",
      category: "Secondi",
      name: "Chicken Marsala",
      description: "Chicken with wild mushrooms, asparagus, and marsala demi.",
      price: 36,
      ingredients: ["chicken", "wild mushrooms", "asparagus", "marsala demi"]
    },
    {
      id: 125,
      season: "Spring",
      category: "Specials",
      name: "Feature of the Day",
      description: "Daily feature selected by the kitchen.",
      price: null,
      displayPrice: "M/P",
      ingredients: ["daily feature"],
      tags: ["Chef's Special"]
    },
    {
      id: 126,
      season: "Spring",
      category: "Desserts",
      name: "Feature Dessert",
      description: "Daily feature dessert selected by the kitchen.",
      price: null,
      displayPrice: "M/P",
      ingredients: ["daily dessert"],
      tags: ["Chef's Special"]
    },
    {
      id: 201,
      season: "Summer",
      category: "Antipasti",
      name: "Bruschetta",
      description: "Grilled ciabatta with heirloom tomatoes, basil, balsamic, and parmigiano.",
      price: 15,
      ingredients: ["grilled ciabatta", "heirloom tomatoes", "basil", "balsamic", "parmigiano"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 202,
      season: "Summer",
      category: "Antipasti",
      name: "Eggplant",
      description: "Battered eggplant with mozzarella, tomato sauce, and basil.",
      price: 15,
      ingredients: ["battered eggplant", "mozzarella", "tomato sauce", "basil"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 203,
      season: "Summer",
      category: "Antipasti",
      name: "Calamari",
      description: "Grilled calamari with cherry tomatoes, Sicilian olives, salsa verde, and grilled lemon.",
      price: 24,
      ingredients: ["calamari", "cherry tomatoes", "Sicilian olives", "salsa verde", "grilled lemon"],
      allergens: ["shellfish"]
    },
    {
      id: 204,
      season: "Summer",
      category: "Antipasti",
      name: "Prosciutto & Melon",
      description: "Prosciutto di parma with summer melon, feta, and balsamic.",
      price: 17,
      ingredients: ["prosciutto di parma", "summer melon", "feta", "balsamic"],
      allergens: ["dairy"]
    },
    {
      id: 205,
      season: "Summer",
      category: "Antipasti",
      name: "Stuffed Pepper",
      description: "Hot Italian sausage with smoked mozzarella, pancetta, and tomato sauce.",
      price: 12,
      ingredients: ["hot Italian sausage", "smoked mozzarella", "pancetta", "tomato sauce"],
      allergens: ["dairy"],
      tags: ["Spicy"]
    },
    {
      id: 206,
      season: "Summer",
      category: "Antipasti",
      name: "Salumi",
      description: "Artisanal meats with pickled condiments and Italian cheese.",
      price: 35,
      ingredients: ["artisanal meats", "pickled condiments", "Italian cheese"],
      allergens: ["dairy"]
    },
    {
      id: 207,
      season: "Summer",
      category: "Insalate",
      name: "Romana",
      description: "Romaine with pancetta, egg, grilled lemon, housemade dressing, and crostini.",
      price: 16,
      ingredients: ["romaine", "pancetta", "egg", "grilled lemon", "housemade dressing", "crostini"],
      allergens: ["egg", "gluten"]
    },
    {
      id: 208,
      season: "Summer",
      category: "Insalate",
      name: "Panzanella",
      description: "Tuscan salad with heirloom tomatoes, red onion, cucumber, fennel, ciabatta, and extra virgin olive oil.",
      price: 18,
      ingredients: ["heirloom tomatoes", "red onion", "cucumber", "fennel", "ciabatta", "extra virgin olive oil"],
      allergens: ["gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 209,
      season: "Summer",
      category: "Insalate",
      name: "Fagioli",
      description: "Green beans with heirloom potatoes, cherry tomatoes, romano beans, red onion, and dijon vinaigrette.",
      price: 16,
      ingredients: ["green beans", "heirloom potatoes", "cherry tomatoes", "romano beans", "red onion", "dijon vinaigrette"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 210,
      season: "Summer",
      category: "Contorni",
      name: "Housemade Meatballs",
      description: "Housemade meatballs served as a side plate.",
      price: 10,
      ingredients: ["housemade meatballs"],
      allergens: ["gluten", "egg", "dairy"]
    },
    {
      id: 211,
      season: "Summer",
      category: "Contorni",
      name: "Sauteed Rapini",
      description: "Sauteed rapini.",
      price: 12,
      ingredients: ["rapini"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 212,
      season: "Summer",
      category: "Contorni",
      name: "Grilled Sausage & Peppers",
      description: "Grilled sausage and peppers.",
      price: 12,
      ingredients: ["grilled sausage", "peppers"]
    },
    {
      id: 213,
      season: "Summer",
      category: "Contorni",
      name: "Warm Olives",
      description: "Warm olives.",
      price: 7,
      ingredients: ["olives"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 214,
      season: "Summer",
      category: "Primi",
      name: "House Made Gnocchi",
      description: "Handmade gnocchi with fresh mozzarella, tomato sauce, and basil.",
      price: 25,
      ingredients: ["handmade gnocchi", "fresh mozzarella", "tomato sauce", "basil"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 215,
      season: "Summer",
      category: "Primi",
      name: "Salsiccia",
      description: "Orecchiette with mild Italian sausage, rapini, chilies, olive oil and garlic, and parmigiano reggiano.",
      price: 27,
      ingredients: ["orecchiette", "mild Italian sausage", "rapini", "chilies", "olive oil", "garlic", "parmigiano reggiano"],
      allergens: ["dairy", "gluten"],
      tags: ["Spicy"]
    },
    {
      id: 216,
      season: "Summer",
      category: "Primi",
      name: "Pasta Alla Norma",
      description: "Rigatoni with sauteed eggplant, olives, pesto, ricotta salata, tomato sauce, and basil.",
      price: 25,
      ingredients: ["rigatoni", "sauteed eggplant", "olives", "pesto", "ricotta salata", "tomato sauce", "basil"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 217,
      season: "Summer",
      category: "Primi",
      name: "Agnello",
      description: "Strozzapreti with braised lamb shoulder, sauteed peppers, portobello, and crispy pancetta.",
      price: 30,
      ingredients: ["strozzapreti", "braised lamb shoulder", "sauteed peppers", "portobello", "crispy pancetta"],
      allergens: ["gluten"],
      tags: ["Chef's Special"]
    },
    {
      id: 218,
      season: "Summer",
      category: "Primi",
      name: "Shrimp Fra Diavolo",
      description: "Fettuccine with black tiger shrimp, tomato sauce, sun-dried tomato puree, arugula, calabrian chili, and garlic.",
      price: 30,
      ingredients: ["fettuccine", "black tiger shrimp", "tomato sauce", "sun-dried tomato puree", "arugula", "calabrian chili", "garlic"],
      allergens: ["shellfish", "gluten"],
      tags: ["Spicy"]
    },
    {
      id: 219,
      season: "Summer",
      category: "Primi",
      name: "Pollo Porri",
      description: "Gemelli with chicken, mushroom, spinach, leeks, and roasted red pepper cream.",
      price: 28,
      ingredients: ["gemelli", "chicken", "mushroom", "spinach", "leeks", "roasted red pepper cream"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 220,
      season: "Summer",
      category: "Secondi",
      name: "Veal Parmigiana",
      description: "Provimi veal with mozzarella, housemade gnocchi, and tomato sauce.",
      price: 36,
      ingredients: ["provimi veal", "mozzarella", "housemade gnocchi", "tomato sauce"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 221,
      season: "Summer",
      category: "Secondi",
      name: "Chicken Caprese",
      description: "Pan seared chicken breast with fior di latte, roasted cherry tomatoes, and summer vegetable risotto.",
      price: 32,
      ingredients: ["chicken breast", "fior di latte", "roasted cherry tomatoes", "summer vegetable risotto"],
      allergens: ["dairy"]
    },
    {
      id: 222,
      season: "Summer",
      category: "Secondi",
      name: "Fish of the Day",
      description: "Daily fish feature.",
      price: null,
      displayPrice: "M/P",
      ingredients: ["fish of the day"],
      allergens: ["fish"]
    },
    {
      id: 301,
      season: "Fall",
      category: "Antipasti",
      name: "Eggplant",
      description: "Battered eggplant with mozzarella, tomato sauce, and fresh basil.",
      price: 15,
      ingredients: ["battered eggplant", "mozzarella", "tomato sauce", "fresh basil"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 302,
      season: "Fall",
      category: "Antipasti",
      name: "Stuffed Pepper",
      description: "Spicy Italian sausage with ground pork, smoked mozzarella, and pancetta.",
      price: 18,
      ingredients: ["spicy Italian sausage", "ground pork", "smoked mozzarella", "pancetta"],
      allergens: ["dairy"],
      tags: ["Spicy"]
    },
    {
      id: 303,
      season: "Fall",
      category: "Antipasti",
      name: "Butternut Squash Soup",
      description: "Roasted butternut squash with chicken broth, apples, and cream.",
      price: 12,
      ingredients: ["roasted butternut squash", "chicken broth", "apples", "cream"],
      allergens: ["dairy"]
    },
    {
      id: 304,
      season: "Fall",
      category: "Antipasti",
      name: "Shrimp",
      description: "Black tiger shrimp with black sambuca, cream, feta, and shallots.",
      price: 26,
      ingredients: ["black tiger shrimp", "black sambuca", "cream", "feta", "shallots"],
      allergens: ["shellfish", "dairy"]
    },
    {
      id: 305,
      season: "Fall",
      category: "Antipasti",
      name: "Flatbread",
      description: "Grilled flatbread with prosciutto di parma, fig jam, and gorgonzola.",
      price: 14,
      ingredients: ["grilled flatbread", "prosciutto di parma", "fig jam", "gorgonzola"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 306,
      season: "Fall",
      category: "Antipasti",
      name: "Salumi",
      description: "Artisanal meats, pickled condiments, cheese, and grilled ciabatta.",
      price: 35,
      ingredients: ["artisanal meats", "pickled condiments", "cheese", "grilled ciabatta"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 307,
      season: "Fall",
      category: "Insalate",
      name: "Romana",
      description: "Romaine with pancetta, egg, grilled lemon, housemade dressing, and crostini.",
      price: 16,
      ingredients: ["romaine", "pancetta", "egg", "grilled lemon", "housemade dressing", "crostini"],
      allergens: ["egg", "gluten"]
    },
    {
      id: 308,
      season: "Fall",
      category: "Insalate",
      name: "Beet Salad",
      description: "Heirloom beets with feta, honeycrisp apple, candied walnuts, and balsamic.",
      price: 16,
      ingredients: ["heirloom beets", "feta", "honeycrisp apple", "candied walnuts", "balsamic"],
      allergens: ["dairy", "tree nuts"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 309,
      season: "Fall",
      category: "Insalate",
      name: "House Salad",
      description: "Autumn greens, tuscan kale, gorgonzola, purple cabbage, dried cranberries, pumpkin seeds, and honey-balsamic vinaigrette.",
      price: 18,
      ingredients: ["autumn greens", "tuscan kale", "gorgonzola", "purple cabbage", "dried cranberries", "pumpkin seeds", "honey-balsamic vinaigrette"],
      allergens: ["dairy"],
      tags: ["Vegetarian"]
    },
    {
      id: 310,
      season: "Fall",
      category: "Contorni",
      name: "Housemade Meatballs",
      description: "Housemade meatballs served as a side plate.",
      price: 12,
      ingredients: ["housemade meatballs"],
      allergens: ["gluten", "egg", "dairy"]
    },
    {
      id: 311,
      season: "Fall",
      category: "Contorni",
      name: "Sauteed Rapini",
      description: "Sauteed rapini.",
      price: 12,
      ingredients: ["rapini"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 312,
      season: "Fall",
      category: "Contorni",
      name: "Grilled Sausage & Peppers",
      description: "Grilled sausage and peppers.",
      price: 15,
      ingredients: ["grilled sausage", "peppers"]
    },
    {
      id: 313,
      season: "Fall",
      category: "Contorni",
      name: "Warm Olives",
      description: "Warm olives.",
      price: 8,
      ingredients: ["olives"],
      tags: ["Vegetarian", "Gluten-free"]
    },
    {
      id: 314,
      season: "Fall",
      category: "Primi",
      name: "Housemade Gnocchi",
      description: "Handmade sweet potato gnocchi with brown butter, sage, and parmigiano reggiano.",
      price: 26,
      ingredients: ["sweet potato gnocchi", "brown butter", "sage", "parmigiano reggiano"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian", "Chef's Special"]
    },
    {
      id: 315,
      season: "Fall",
      category: "Primi",
      name: "Affumicato",
      description: "Fettuccine with smoked chicken, cremini, spinach, leeks, pancetta, and roasted pepper cream.",
      price: 30,
      ingredients: ["fettuccine", "smoked chicken", "cremini", "spinach", "leeks", "pancetta", "roasted pepper cream"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 316,
      season: "Fall",
      category: "Primi",
      name: "Salsiccia",
      description: "Orecchiette with mild Italian sausage, rapini, olive oil and garlic, chilies, and grana padano.",
      price: 28,
      ingredients: ["orecchiette", "mild Italian sausage", "rapini", "olive oil", "garlic", "chilies", "grana padano"],
      allergens: ["dairy", "gluten"],
      tags: ["Spicy"]
    },
    {
      id: 317,
      season: "Fall",
      category: "Primi",
      name: "Shrimp Puttanesca",
      description: "Fresh linguine with black tiger shrimp, olives, anchovies, capers, garlic, parsley, and tomato sauce.",
      price: 34,
      ingredients: ["fresh linguine", "black tiger shrimp", "olives", "anchovies", "capers", "garlic", "parsley", "tomato sauce"],
      allergens: ["shellfish", "fish", "gluten"]
    },
    {
      id: 318,
      season: "Fall",
      category: "Primi",
      name: "Housemade Manicotti",
      description: "Hand rolled butternut squash manicotti with ricotta, mozzarella, parmigiano reggiano, spinach, and tomato cream.",
      price: 28,
      ingredients: ["butternut squash manicotti", "ricotta", "mozzarella", "parmigiano reggiano", "spinach", "tomato cream"],
      allergens: ["dairy", "gluten"],
      tags: ["Vegetarian"]
    },
    {
      id: 319,
      season: "Fall",
      category: "Primi",
      name: "Ravioli",
      description: "Porcini mushroom ravioli with sauteed mushrooms, crispy pancetta, cream, and gorgonzola.",
      price: 32,
      ingredients: ["porcini mushroom ravioli", "sauteed mushrooms", "crispy pancetta", "cream", "gorgonzola"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 320,
      season: "Fall",
      category: "Secondi",
      name: "Veal Parmigiana",
      description: "Provimi veal with mozzarella, housemade gnocchi, and tomato sauce.",
      price: 40,
      ingredients: ["provimi veal", "mozzarella", "housemade gnocchi", "tomato sauce"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 321,
      season: "Fall",
      category: "Secondi",
      name: "Chicken Milanese",
      description: "Breaded chicken breast with tomato sauce, sauteed wild mushrooms and peppers, and pancetta.",
      price: 38,
      ingredients: ["breaded chicken breast", "tomato sauce", "wild mushrooms", "peppers", "pancetta"],
      allergens: ["gluten", "egg"]
    },
    {
      id: 322,
      season: "Fall",
      category: "Secondi",
      name: "Chicken Parmigiana",
      description: "Chicken breast with mozzarella, rigatoni, and tomato cream.",
      price: 35,
      ingredients: ["chicken breast", "mozzarella", "rigatoni", "tomato cream"],
      allergens: ["dairy", "gluten"]
    },
    {
      id: 323,
      season: "Fall",
      category: "Specials",
      name: "Feature of the Day",
      description: "Daily feature selected by the kitchen.",
      price: null,
      displayPrice: "M/P",
      ingredients: ["daily feature"],
      tags: ["Chef's Special"]
    },
    {
      id: 324,
      season: "Fall",
      category: "Desserts",
      name: "Feature Dessert",
      description: "Daily feature dessert selected by the kitchen.",
      price: null,
      displayPrice: "M/P",
      ingredients: ["daily dessert"],
      tags: ["Chef's Special"]
    }
  ].map(seasonalMenuItem)
);

menuItems.forEach((item) => {
  item.image = imageForDish(item);
});

export const galleryImages = [
  {
    src: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=80",
    title: "Fresh pasta"
  },
  {
    src: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80",
    title: "Warm dining room"
  },
  {
    src: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80",
    title: "Italian wine"
  },
  {
    src: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1200&q=80",
    title: "Tiramisu"
  },
  {
    src: "https://images.unsplash.com/photo-1528712306091-ed0763094c98?auto=format&fit=crop&w=1200&q=80",
    title: "Chef details"
  },
  {
    src: "https://images.unsplash.com/photo-1556761223-4c4282c73f77?auto=format&fit=crop&w=1200&q=80",
    title: "Date night"
  },
  {
    src: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1200&q=80",
    title: "Dining experience"
  },
  {
    src: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80",
    title: "Signature drinks"
  }
];

export const reviews = [
  {
    name: "Carolyn V",
    text: "A Google reviewer called the room intimate and beautiful, saying the food was AMAZING.",
    food: 5,
    service: 5,
    atmosphere: 5,
    date: "Aug 2, 2024",
    sourceName: "Google review via Wanderlog",
    sourceLink: "https://wanderlog.com/place/details/2938581/mele-trattoria"
  },
  {
    name: "Kate F",
    text: "A Google reviewer highlighted the freshest pasta and an incredible pasta sauce.",
    food: 5,
    service: 5,
    atmosphere: 5,
    date: "Mar 3, 2024",
    sourceName: "Google review via Wanderlog",
    sourceLink: "https://wanderlog.com/place/details/2938581/mele-trattoria"
  },
  {
    name: "Brian W",
    text: "A Google reviewer praised the gnocchi, cannelloni, chicken Parmesan, penne special, decor, and staff.",
    food: 5,
    service: 5,
    atmosphere: 5,
    date: "May 30, 2025",
    sourceName: "Google review via Wanderlog",
    sourceLink: "https://wanderlog.com/place/details/2938581/mele-trattoria"
  },
  {
    name: "S M",
    text: "A Google reviewer described the food as authentic Italian with visible care in every dish.",
    food: 5,
    service: 5,
    atmosphere: 5,
    date: "Aug 21, 2025",
    sourceName: "Google review via Wanderlog",
    sourceLink: "https://wanderlog.com/place/details/2938581/mele-trattoria"
  },
  {
    name: "Karen S",
    text: "A Google reviewer called it a hidden Niagara gem with freshly made pasta and a great date-night atmosphere.",
    food: 5,
    service: 5,
    atmosphere: 5,
    date: "2 months ago",
    sourceName: "Google review via Restaurant Guru",
    sourceLink: "https://restaurantguru.com/Mele-Trattoria-Saint-Catharines"
  },
  {
    name: "Bluestone Financial",
    text: "A Google reviewer said Mele is always a wonderful evening, with five-star food, service, and atmosphere.",
    food: 5,
    service: 5,
    atmosphere: 5,
    date: "3 months ago",
    sourceName: "Google review via Restaurant Guru",
    sourceLink: "https://restaurantguru.com/Mele-Trattoria-Saint-Catharines"
  }
];

export const bundles = [
  {
    name: "Date Night Combo",
    price: 72,
    detail: "Shared antipasto, two pastas, tiramisu, and zero-proof spritzes."
  },
  {
    name: "Family Table Bundle",
    price: 118,
    detail: "Meatballs, salad, two pastas, chicken parmigiana, and dessert."
  },
  {
    name: "Weekend Chef Menu",
    price: 49,
    detail: "Seasonal starter, chef pasta, dessert, and wine pairing suggestion."
  }
];

export const analytics = {
  revenue: [
    { day: "Tue", revenue: 1850, orders: 28 },
    { day: "Wed", revenue: 2120, orders: 34 },
    { day: "Thu", revenue: 3160, orders: 51 },
    { day: "Fri", revenue: 4890, orders: 76 },
    { day: "Sat", revenue: 5380, orders: 84 }
  ],
  dishes: [
    { name: "Gnocchi", orders: 86 },
    { name: "Di Mare", orders: 71 },
    { name: "Tiramisu", orders: 64 },
    { name: "Parmigiana", orders: 58 },
    { name: "Meatballs", orders: 53 }
  ],
  categories: [
    { name: "Pasta", value: 44 },
    { name: "Mains", value: 22 },
    { name: "Desserts", value: 14 },
    { name: "Wine", value: 12 },
    { name: "Antipasti", value: 8 }
  ]
};
