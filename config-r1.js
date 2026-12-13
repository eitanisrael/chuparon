export const firebaseConfig = {
  apiKey: "AIzaSyAjTsRdQun-qE11I0Kwu2MHfOdqhS7odOQ",
  authDomain: "thetshuparon.firebaseapp.com",
  projectId: "thetshuparon",
  storageBucket: "thetshuparon.firebasestorage.app",
  messagingSenderId: "104666670205",
  appId: "1:104666670205:web:f419a5486df7b40e183d14"
};
export const ADMIN_EMAIL = "eitanisrael461@gmail.com";
export const ADMIN_UID = "GsQrIcei4qhAp76xeILB6WoMLM13";
export const SITE_NAME = "הצ'ופרון למדריך";
// Realtime Database: content authority for Design R
export const RTDB_URL = "https://thetshuparon-default-rtdb.europe-west1.firebasedatabase.app";
// monthly download budget for the admin estimate widget (Spark: 10 GB)
export const USAGE_BUDGET_BYTES = 10_000_000_000;
// fixed protocol + TLS allowance added to every measured response (Firebase billing doc: ~3.5KB handshake)
export const USAGE_OVERHEAD_BYTES = 3600;
// warn threshold for the admin widget (estimated share of the budget)
export const USAGE_WARN_FRACTION = 0.85;
export const USAGE_CONSOLE_URL = "https://console.firebase.google.com/project/thetshuparon/database/thetshuparon-default-rtdb/usage";
