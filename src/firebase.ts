// ChatApp/src/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot, 
  CollectionReference, 
  DocumentData 
} from "firebase/firestore";
import { 
  getAuth,
  onAuthStateChanged, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut
} from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAshso1ApDQCBU59-trzVR74YXllcDX5jU",
  authDomain: "chatapp-b5535.firebaseapp.com",
  projectId: "chatapp-b5535",
  storageBucket: "chatapp-b5535.firebasestorage.app",
  messagingSenderId: "494310857372",
  appId: "1:494310857372:web:fa3799210f75490814eb59",
  measurementId: "G-HPDSM0D55K"
};

// Initialize Firebase only if not already initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Get Auth instance (persistence warning is harmless in Expo Go)
const auth = getAuth(app);

const db = getFirestore(app);

// Inisialisasi referensi ke koleksi 'messages'
export const messagesCollection = 
  collection(db, "messages") as 
  CollectionReference<DocumentData>;

// Ekspor semua modul dan fungsi yang dibutuhkan
export { 
  auth, 
  db, 
  collection, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot, 
  onAuthStateChanged,
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,     
  updateProfile,
  signOut
};