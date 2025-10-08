// Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"

// Your Firebase configuration
// Replace these values with your actual Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyBaXGpuWNMljzpWTLGvpd1WleKge2IBcX8",
  authDomain: "varphi-club-app.firebaseapp.com",
  databaseURL: "https://varphi-club-app-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "varphi-club-app",
  storageBucket: "varphi-club-app.firebasestorage.app",
  messagingSenderId: "801280688843",
  appId: "1:801280688843:web:f305ca1178a20400c9114e",
  measurementId: "G-PWZ9815PC9",
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const auth = getAuth(app)

export { db, auth }
