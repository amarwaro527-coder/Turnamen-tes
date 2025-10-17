import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { auth, googleProvider } from '../services/firebaseClient'
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate('/dashboard')
      }
    })
    return () => unsub()
  }, [navigate])

  const loginEmail = async () => {
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (e) {
      setError(e.message)
    }
  }
  const signupEmail = async () => {
    setError('')
    try {
      await createUserWithEmailAndPassword(auth, email, password)
    } catch (e) {
      setError(e.message)
    }
  }
  const loginGoogle = async () => {
    setError('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 24, maxWidth: 420 }}>
      <h2>Login</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" />
        <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Password" />
        <button onClick={loginEmail}>Login</button>
        <button onClick={signupEmail}>Sign up</button>
        <button onClick={loginGoogle}>Continue with Google</button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <Link to="/">Back</Link>
      </div>
    </div>
  )
}
