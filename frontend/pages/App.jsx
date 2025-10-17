import React from 'react'
import { Link } from 'react-router-dom'

export default function App() {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <h1>Tournament MVP</h1>
      <p>Welcome! Please login to participate.</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <Link to="/login">Login</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/admin">Admin</Link>
      </div>
    </div>
  )
}
