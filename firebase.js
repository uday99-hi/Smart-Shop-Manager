
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDFoqnruS-I6HwSJ5_S3Girh_AvojwNoBE",
  authDomain: "smart-shop-manager-3d2c7.firebaseapp.com",
  projectId: "smart-shop-manager-3d2c7",
  storageBucket: "smart-shop-manager-3d2c7.firebasestorage.app",
  messagingSenderId: "293416359146",
  appId: "1:293416359146:web:6585888afffb078f06f393"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

console.log("Firebase connected successfully!");
