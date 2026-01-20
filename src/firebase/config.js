import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBGK7fq7mijSDxrF2sswjSy-1hnKMU0vqU",
  authDomain: "ecom-edbbc.firebaseapp.com",
  projectId: "ecom-edbbc",
  storageBucket: "ecom-edbbc.firebasestorage.app",
  messagingSenderId: "971672256243",
  appId: "1:971672256243:web:063bba13cc62b2a821c186"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;