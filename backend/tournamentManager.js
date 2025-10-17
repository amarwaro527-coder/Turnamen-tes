import { rtdb } from './firebase.config.js'
import { supabase } from './supabase.config.js'
import { GROUP_SIZE, ROUND_TIMEOUT_MS, GAMES } from '../shared/constants.js'
import { chunkIntoGroups, pickTopN } from '../shared/utils.js'

// Tournament structure in RTDB:
// /tournament/state -> { status: 'idle'|'running'|'completed', round: 1|2|... }
// /tournament/players -> { [uid]: { displayName, joinedAt } }
// /tournament/groups/{round}/{groupId} -> { players: string[], scores: { [uid]: number }, startedAt, completed: bool }
// /tournament/leaderboard -> { [uid]: { total: number, latest: number } }

export async function startTournament() {
  const stateRef = rtdb.ref('tournament/state')
  const playersRef = rtdb.ref('tournament/players')
  const groupsRef = rtdb.ref('tournament/groups')
  const leaderboardRef = rtdb.ref('tournament/leaderboard')

  await stateRef.set({ status: 'running', round: 1, updatedAt: Date.now() })
  await groupsRef.remove()
  await leaderboardRef.remove()

  const snapshot = await playersRef.once('value')
  const players = Object.keys(snapshot.val() || {})
  const groups = chunkIntoGroups(players, GROUP_SIZE)

  const round = 1
  await Promise.all(groups.map((groupPlayers, idx) =>
    rtdb.ref(`tournament/groups/${round}/group_${idx}`).set({
      players: groupPlayers,
      scores: {},
      startedAt: Date.now(),
      gameId: GAMES.round1,
      completed: false
    })
  ))
}

export async function submitScore({ uid, gameId, score }) {
  // Record latest score per user, and into the active round group if present
  const stateSnap = await rtdb.ref('tournament/state').once('value')
  const state = stateSnap.val() || { round: 1 }
  const round = state.round || 1

  // Update leaderboard aggregate
  await rtdb.ref(`tournament/leaderboard/${uid}`).transaction((cur) => {
    const total = (cur?.total || 0) + score
    return { total, latest: score }
  })

  // Find user's group in the current round and write score
  const groupsSnap = await rtdb.ref(`tournament/groups/${round}`).once('value')
  const groups = groupsSnap.val() || {}
  for (const [groupId, group] of Object.entries(groups)) {
    if ((group.players || []).includes(uid)) {
      await rtdb.ref(`tournament/groups/${round}/${groupId}/scores/${uid}`).set(score)
    }
  }

  // Check for group completion or timeout
  await maybeAdvance(state)
}

async function maybeAdvance(state) {
  const round = state.round || 1
  const currentGroupsSnap = await rtdb.ref(`tournament/groups/${round}`).once('value')
  const currentGroups = currentGroupsSnap.val() || {}

  const allGroupsCompleted = Object.entries(currentGroups).every(([_, g]) => {
    const timedOut = Date.now() - (g.startedAt || 0) > ROUND_TIMEOUT_MS
    const everyoneSubmitted = Object.keys(g.scores || {}).length >= (g.players?.length || 0)
    return g.completed || timedOut || everyoneSubmitted
  })

  if (!allGroupsCompleted) return

  // Mark groups completed
  await Promise.all(Object.keys(currentGroups).map((groupId) =>
    rtdb.ref(`tournament/groups/${round}/${groupId}/completed`).set(true)
  ))

  // Compute winners advancing to next round
  const nextRound = round + 1
  const advancing = []
  for (const group of Object.values(currentGroups)) {
    const top2 = pickTopN(group.scores || {}, 2)
    advancing.push(...top2)
  }

  if (advancing.length <= 1) {
    // Winner decided
    await rtdb.ref('tournament/state').set({ status: 'completed', round, updatedAt: Date.now(), winner: advancing[0] || null })
    return
  }

  // Create next round groups with game2
  const nextGroups = chunkIntoGroups(advancing, GROUP_SIZE)
  await rtdb.ref(`tournament/groups/${nextRound}`).remove()
  await Promise.all(nextGroups.map((players, idx) =>
    rtdb.ref(`tournament/groups/${nextRound}/group_${idx}`).set({
      players,
      scores: {},
      startedAt: Date.now(),
      gameId: GAMES.round2,
      completed: false
    })
  ))

  await rtdb.ref('tournament/state').set({ status: 'running', round: nextRound, updatedAt: Date.now() })
}

// Periodic tick to advance tournaments on timeout without waiting for submissions
export async function tickTournament() {
  const stateSnap = await rtdb.ref('tournament/state').once('value')
  const state = stateSnap.val() || { status: 'idle', round: 1 }
  if (state.status === 'running') {
    await maybeAdvance(state)
  }
}

// Optional: mirror scores in Supabase for analytics (best-effort, non-blocking)
async function mirrorScoreToSupabase({ uid, gameId, score, round }) {
  try {
    if (!supabase) return
    const { error } = await supabase.from('scores').insert({ uid, game_id: gameId, score, round })
    if (error) {
      // ignore errors in MVP
    }
  } catch (e) {
    // ignore in MVP
  }
}
