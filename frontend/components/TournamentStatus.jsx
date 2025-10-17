import React, { useEffect, useState } from 'react'
import { rtdb } from '../services/firebaseClient'
import { onValue, ref } from 'firebase/database'

export default function TournamentStatus() {
  const [state, setState] = useState(null)
  const [groups, setGroups] = useState({})

  useEffect(() => {
    const stateRef = ref(rtdb, 'tournament/state')
    const unsub1 = onValue(stateRef, (snap) => setState(snap.val()))
    const groupsRef = ref(rtdb, 'tournament/groups')
    const unsub2 = onValue(groupsRef, (snap) => setGroups(snap.val() || {}))
    return () => { unsub1(); unsub2() }
  }, [])

  return (
    <div id="bracket">
      <h3>Bracket / Groups</h3>
      <pre style={{ background: '#f5f5f5', padding: 12 }}>
        {JSON.stringify({ state, groups }, null, 2)}
      </pre>
    </div>
  )
}
