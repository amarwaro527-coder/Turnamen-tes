import React, { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { submitScore } from '../services/apiClient'
import createGame1 from '@games/game1/main.js'
import createGame2 from '@games/game2/main.js'

export default function Play() {
  const { gameId } = useParams()

  useEffect(() => {
    let game
    const container = document.getElementById('phaser')
    if (gameId === 'game1') game = createGame1(container, async (score) => {
      await submitScore('game1', score)
      alert('Score submitted: ' + score)
    })
    if (gameId === 'game2') game = createGame2(container, async (score) => {
      await submitScore('game2', score)
      alert('Score submitted: ' + score)
    })
    return () => { if (game) game.destroy(true) }
  }, [gameId])

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 24 }}>
      <h2>Play {gameId}</h2>
      <div id="phaser" />
    </div>
  )
}
