export const firebaseConfig = {
  apiKey: "ADD_FIREBASE_API_KEY",
  authDomain: "mele-trattoria.firebaseapp.com",
  projectId: "mele-trattoria",
  storageBucket: "mele-trattoria.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:mele-trattoria"
};

export const firebaseStatus =
  firebaseConfig.apiKey === "ADD_FIREBASE_API_KEY"
    ? "Use the same email and phone each time so your orders, reservations, favourites, and points stay connected."
    : "Secure sign-in is connected.";
