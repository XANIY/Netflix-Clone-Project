import React, { useEffect, useState } from "react"
import { Routes, Route, Navigate } from "react-router-dom"

import Home from "./pages/Home/Home"
import Login from "./pages/Login/Login"
import Player from "./pages/Player/Player"

import { onAuthStateChanged } from "firebase/auth"
import { auth } from "./firebase"
import { ToastContainer } from "react-toastify"

const App = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return null // or a loader component
  }

  return (
    <>
      <ToastContainer theme="dark" />
      <Routes>
        {/* Protected Home */}
        <Route
          path="/"
          element={user ? <Home /> : <Navigate to="/login" replace />}
        />

        {/* Login should not be accessible if already logged in */}
        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/" replace />}
        />

        {/* Protected Player */}
        <Route
          path="/player/:id"
          element={user ? <Player /> : <Navigate to="/login" replace />}
        />
      </Routes>
    </>
  )
}

export default App
