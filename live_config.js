// NEPAS sync configuration
// This file is loaded before script.js.
// For GitHub Pages demos, use Firebase Realtime Database REST.

window.NEPAS_SYNC_CONFIG = {
  // Modes: "auto" | "local" | "firebase" | "http" | "off"
  // - auto: local /api/state off GitHub Pages, cloud config on GitHub Pages
  mode: "auto",

  // Local server mode (node server.js)
  localApiUrl: "/api/state",

  // Firebase REST mode (recommended for GitHub Pages demo)
  firebase: {
    databaseUrl: "https://nepas-system-default-rtdb.firebaseio.com",
    // Path inside the DB where NEPAS shared state is stored
    path: "nepas-demo/state",
    // Optional for protected DB rules (left empty for public/demo rules)
    authToken: ""
  },

  // Generic custom HTTP sync endpoint mode
  http: {
    readUrl: "",
    writeUrl: "",
    writeMethod: "POST",
    headers: {}
  },

  // Firebase Web App credentials (kept for reference/future SDK use).
  firebaseWeb: {
    apiKey: "AIzaSyCzn_3mBjTE53z4tlO9ARrwReRN1nOg7Gk",
    authDomain: "nepas-system.firebaseapp.com",
    projectId: "nepas-system",
    storageBucket: "nepas-system.firebasestorage.app",
    appId: "1:84550741793:web:3877cec58aa0f0a0a61860"
  }
};

