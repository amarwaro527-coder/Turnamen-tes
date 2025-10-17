import React, { useEffect, useState } from 'react'
import { getLeaderboard } from '../services/apiClient'

export default function Leaderboard() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    const tick = async () => setRows(await getLeaderboard())
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [])

  return (
    <div id="leaderboard">
      <h3>Leaderboard</h3>
      <ol>
        {rows.map((r) => (
          <li key={r.uid}>
            <b>{r.uid.slice(0,6)}</b>: total {r.total ?? 0} (latest {r.latest ?? 0})
          </li>
        ))}
      </ol>
    </div>
  )
}
