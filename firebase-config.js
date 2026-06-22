import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-storage.js";
import { getFunctions } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-functions.js";

const firebaseConfig = {
  apiKey: "AIzaSyBiPINC6eWACCivfai5WeS9p7FyL_tJkJA",
  authDomain: "wallet-c7223.firebaseapp.com",
  projectId: "wallet-c7223",
  storageBucket: "wallet-c7223.firebasestorage.app",
  messagingSenderId: "183921768469",
  appId: "1:183921768469:web:0c915f08a3888d4cfeb61c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);
