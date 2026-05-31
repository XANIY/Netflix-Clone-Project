import { initializeApp } from "firebase/app"
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"

const firebaseConfig = {
  apiKey: "AIzaSyDsDAg0ArFKDLV-kSrRJebH-kaQw7-Wolw",
  authDomain: "netflix-clone-a5437.firebaseapp.com",
  projectId: "netflix-clone-a5437",
  storageBucket: "netflix-clone-a5437.firebasestorage.app",
  messagingSenderId: "711893555165",
  appId: "1:711893555165:web:1e1e69578ef42c3a838834"
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)

const saveUserProfile = async ({ uid, name, email }) => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      uid,
      name,
      email,
      authProvider: "firebase"
    })
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || "Could not save user profile")
  }

  return data
}

const signup = async (name, email, password) => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password)

  await saveUserProfile({
    uid: user.uid,
    name,
    email: user.email || email
  })

  return user
}

const login = async (email, password) => {
  const { user } = await signInWithEmailAndPassword(auth, email, password)
  return user
}

const logout = () => signOut(auth)

const verifyPassword = async (password) => {
  const user = auth.currentUser

  if (!user?.email) {
    throw new Error("Please sign in again to continue.")
  }

  const credential = EmailAuthProvider.credential(user.email, password)
  await reauthenticateWithCredential(user, credential)
}

export { auth, login, logout, signup, verifyPassword }
