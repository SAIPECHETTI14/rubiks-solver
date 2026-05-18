import { useState, useRef, useCallback } from 'react'

export function useAnimatedCube() {
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(400) // ms per move
  const playRef = useRef(false)
  const animationRef = useRef(null)
  const applyMoveRef = useRef(null) // Will be set by Cube3D component

  const play = useCallback((moves, onComplete) => {
    if (!moves || moves.length === 0) return
    playRef.current = true
    setIsPlaying(true)

    function playNextMove(index) {
      if (!playRef.current || index >= moves.length) {
        setIsPlaying(false)
        playRef.current = false
        if (index >= moves.length && onComplete) onComplete()
        return
      }

      setCurrentMoveIndex(index)

      if (applyMoveRef.current) {
        applyMoveRef.current(moves[index], () => {
          animationRef.current = setTimeout(() => {
            playNextMove(index + 1)
          }, 50) // small gap between moves
        })
      } else {
        animationRef.current = setTimeout(() => playNextMove(index + 1), speed)
      }
    }

    playNextMove(currentMoveIndex + 1 < moves.length ? currentMoveIndex + 1 : 0)
  }, [currentMoveIndex, speed])

  const pause = useCallback(() => {
    playRef.current = false
    setIsPlaying(false)
    if (animationRef.current) clearTimeout(animationRef.current)
  }, [])

  const reset = useCallback(() => {
    pause()
    setCurrentMoveIndex(-1)
  }, [pause])

  const stepForward = useCallback((moves) => {
    if (!moves) return
    const next = Math.min(currentMoveIndex + 1, moves.length - 1)
    setCurrentMoveIndex(next)
    if (applyMoveRef.current && moves[next]) {
      applyMoveRef.current(moves[next], null)
    }
  }, [currentMoveIndex])

  const stepBack = useCallback((moves) => {
    if (!moves || currentMoveIndex < 0) return
    const prev = Math.max(currentMoveIndex - 1, -1)
    setCurrentMoveIndex(prev)
  }, [currentMoveIndex])

  const jumpToMove = useCallback((index) => {
    pause()
    setCurrentMoveIndex(index)
  }, [pause])

  return {
    currentMoveIndex,
    setCurrentMoveIndex,
    isPlaying,
    speed,
    setSpeed,
    play,
    pause,
    reset,
    stepForward,
    stepBack,
    jumpToMove,
    applyMoveRef,
  }
}
