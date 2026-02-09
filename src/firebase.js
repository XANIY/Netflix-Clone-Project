// Firebase core
import { initializeApp } from "firebase/app"

// Firebase Auth
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth"

// Firestore
import {
  getFirestore,
  collection,
  addDoc
} from "firebase/firestore"

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDsDAg0ArFKDLV-kSrRJebH-kaQw7-Wolw",
  authDomain: "netflix-clone-a5437.firebaseapp.com",
  projectId: "netflix-clone-a5437",
  storageBucket: "netflix-clone-a5437.firebasestorage.app",
  messagingSenderId: "711893555165",
  appId: "1:711893555165:web:1e1e69578ef42c3a838834"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

// SIGN UP
const signup = async (name, email, password) => {
  try {
    const res = await createUserWithEmailAndPassword(auth, email, password)
    const user = res.user

    await addDoc(collection(db, "users"), {
      uid: user.uid,
      name,
      authProvider: "local",
      email
    })

  } catch (error) {
    console.error(error)
    alert(error.message)
  }
}

// LOGIN
const login = async (email, password) => {
  try {
    await signInWithEmailAndPassword(auth, email, password)
  } catch (error) {
    console.error(error)
    alert(error.message)
  }
}

// LOGOUT
const logout = async () => {
  try {
    await signOut(auth)
  } catch (error) {
    console.error(error)
  }
}

export { auth, db, signup, login, logout }
