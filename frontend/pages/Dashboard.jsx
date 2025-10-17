import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { auth } from '../services/firebaseClient'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import Leaderboard from '../components/Leaderboard'
import TournamentStatus from '../components/TournamentStatus'
import { rtdb } from '../services/firebaseClient'
import { ref, set } from 'firebase/database'

export default function Dashboard() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return () => unsub()
  }, [])

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <h2>Dashboard</h2>
      {user ? (
        <>
          <p>Logged in as <b>{user.email || user.displayName}</b></p>
          <button onClick={() => signOut(auth)}>Logout</button>
          <div style={{ marginTop: 16 }}>
            <h3>Games</h3>
            <button onClick={async () => {
              await set(ref(rtdb, `tournament/players/${user.uid}`), {
                displayName: user.displayName || user.email || user.uid,
                joinedAt: Date.now()
              })
              alert('Joined tournament queue!')
            }}>Join Tournament</button>
            <ul>
              <li><Link to="/play/game1">Play Game 1 (Block Puzzle)</Link></li>
              <li><Link to="/play/game2">Play Game 2 (Stack Tower)</Link></li>
            </ul>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 16 }}>
            <Leaderboard />
            <TournamentStatus />
          </div>
        </>
      ) : (
        <p>Please <Link to="/login">login</Link>.</p>
      )}
    </div>
  )
}
