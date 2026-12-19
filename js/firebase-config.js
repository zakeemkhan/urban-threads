// ============================================================
// Firebase setup — the ONE place the app connects to Firebase.
// Every other script imports `auth` and `db` from here.
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC7jbzY_A74heUTnC5Qz5rcDaHmdN-Cq50",
  authDomain: "urbanthreadsstore-409a4.firebaseapp.com",
  projectId: "urbanthreadsstore-409a4",
  storageBucket: "urbanthreadsstore-409a4.firebasestorage.app",
  messagingSenderId: "524563473055",
  appId: "1:524563473055:web:8e18d9d7fb9467777078aa"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
