// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBMoqlZf7K25WzfSelFVAIqYd2n5G7RBNY",
  authDomain: "pontoeletronico-bb8eb.firebaseapp.com",
  projectId: "pontoeletronico-bb8eb",
  storageBucket: "pontoeletronico-bb8eb.firebasestorage.app",
  messagingSenderId: "759604233006",
  appId: "1:759604233006:web:3e5b5387f047cb9662f0bf",
  measurementId: "G-NMYXEX7QTV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Initialize Analytics (only in browser environment)
let analytics;
if (typeof window !== "undefined") {
  analytics = getAnalytics(app);
}

export { app, auth, db, storage, analytics };