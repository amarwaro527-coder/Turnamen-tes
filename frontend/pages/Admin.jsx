import React, { useEffect, useState } from 'react'
import { adminAction } from '../services/apiClient'
import { rtdb } from '../services/firebaseClient'
import { ref, set, onValue } from 'firebase/database'

export default function Admin() {
  const [state, setState] = useState(null)

  useEffect(() => {
    const unsub = onValue(ref(rtdb, 'tournament/state'), (snap) => setState(snap.val()))
    return () => unsub()
  }, [])

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <h2>Admin</h2>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => adminAction('start')}>Start Tournament</button>
        <button onClick={() => adminAction('reset')}>Reset</button>
        <button onClick={async () => {
          await set(ref(rtdb, 'tournament/state'), { status: 'idle', round: 1, updatedAt: Date.now() })
        }}>Set Idle</button>
      </div>
      <pre style={{ background: '#f5f5f5', padding: 12, marginTop: 16 }}>
        {JSON.stringify(state, null, 2)}
      </pre>
    </div>
  )
}
