import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA79BDh45U_kdc4W_CS68qLaoK92RSx6Jw",
  authDomain: "techstoremobile.firebaseapp.com",
  projectId: "techstoremobile",
  storageBucket: "techstoremobile.firebasestorage.app",
  messagingSenderId: "956606460902",
  appId: "1:956606460902:web:9851b942e53cff9d3bdc27",
  measurementId: "G-B7RKM80KZE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { app, db, auth, googleProvider };
