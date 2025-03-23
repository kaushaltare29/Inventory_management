
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAMJZ-TfJHnvGpZBZPXwLphOSy4Vf_TDa8",
  authDomain: "inventory-management-d9a8f.firebaseapp.com",
  projectId: "inventory-management-d9a8f",
  storageBucket: "inventory-management-d9a8f.appspot.com", // Fixed the storage bucket
  messagingSenderId: "821290465286",
  appId: "1:821290465286:web:ea150487a5713081b46b87"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage };
