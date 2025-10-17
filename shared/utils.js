export function chunkIntoGroups(array, size) {
  const groups = []
  for (let i = 0; i < array.length; i += size) {
    groups.push(array.slice(i, i + size))
  }
  return groups
}

export function pickTopN(scoresMap, n) {
  const entries = Object.entries(scoresMap || {})
  entries.sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
  return entries.slice(0, n).map(([playerId]) => playerId)
}
