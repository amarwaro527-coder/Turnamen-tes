import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { authAdmin, rtdb } from '../firebase.config.js'
import { startTournament, submitScore, tickTournament } from '../tournamentManager.js'
import { TOURNAMENT_UPDATE_MS } from '../../shared/constants.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!token) return next()
  authAdmin.verifyIdToken(token).then((decoded) => {
    req.user = decoded
    next()
  }).catch(() => next())
}

app.use(authMiddleware)

app.get('/api/leaderboard', async (req, res) => {
  const snap = await rtdb.ref('tournament/leaderboard').once('value')
  const data = snap.val() || {}
  const arr = Object.entries(data).map(([uid, v]) => ({ uid, ...v }))
  arr.sort((a,b) => (b.total||0)-(a.total||0))
  res.json(arr)
})

app.post('/api/score', async (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' })
  const { gameId, score } = req.body || {}
  if (typeof score !== 'number' || !gameId) return res.status(400).json({ error: 'Invalid payload' })
  await submitScore({ uid: req.user.uid, gameId, score })
  res.json({ ok: true })
})

app.post('/api/admin', async (req, res) => {
  const { action } = req.body || {}
  if (action === 'start') {
    await startTournament()
    return res.json({ ok: true })
  }
  if (action === 'reset') {
    await rtdb.ref('tournament').remove()
    return res.json({ ok: true })
  }
  res.status(400).json({ error: 'Unknown action' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`API listening on :${PORT}`))

// Periodic tournament tick for timeouts/advancement
setInterval(() => {
  tickTournament().catch(() => {})
}, TOURNAMENT_UPDATE_MS)
