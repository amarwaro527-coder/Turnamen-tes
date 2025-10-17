import { auth } from './firebaseClient'

const API_BASE = window.location.origin.replace(':5173', ':3001')

async function withAuthHeaders() {
  const user = auth.currentUser
  const token = user ? await user.getIdToken() : null
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

export async function submitScore(gameId, score) {
  const headers = await withAuthHeaders()
  const res = await fetch(`${API_BASE}/api/score`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ gameId, score })
  })
  if (!res.ok) throw new Error('Failed to submit score')
  return res.json()
}

export async function getLeaderboard() {
  const res = await fetch(`${API_BASE}/api/leaderboard`)
  return res.json()
}

export async function adminAction(action) {
  const headers = await withAuthHeaders()
  const res = await fetch(`${API_BASE}/api/admin`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ action })
  })
  return res.json()
}
