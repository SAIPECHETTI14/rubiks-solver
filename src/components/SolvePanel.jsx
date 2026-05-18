import React, { useRef, useEffect } from 'react'
import { useToast } from '../App.jsx'

const MOVE_COLORS = {
  U: 'text-white bg-white/10',
  D: 'text-yellow-400 bg-yellow-400/10',
  R: 'text-red-400 bg-red-400/10',
  L: 'text-orange-400 bg-orange-400/10',
  F: 'text-green-400 bg-green-400/10',
  B: 'text-blue-400 bg-blue-400/10',
}

export default function SolvePanel({
  moves,
  currentMoveIndex,
  isPlaying,
  speed,
  onPlay,
  onPause,
  onStepForward,
  onStepBack,
  onReset,
  onSpeedChange,
  onJumpTo,
}) {
  const { addToast } = useToast()
  const listRef = useRef(null)

  // Auto-scroll to active move
  useEffect(() => {
    if (!listRef.current || currentMoveIndex < 0) return
    const activeEl = listRef.current.querySelector('.move-item.active')
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [currentMoveIndex])

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.code === 'Space') { e.preventDefault(); isPlaying ? onPause() : onPlay() }
      if (e.code === 'ArrowRight') onStepForward()
      if (e.code === 'ArrowLeft') onStepBack()
      if (e.code === 'KeyR') onReset()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isPlaying, onPlay, onPause, onStepForward, onStepBack, onReset])

  async function copyToClipboard() {
    if (!moves) return
    const text = moves.map(m => m.notation).join(' ')
    try {
      await navigator.clipboard.writeText(text)
      addToast('Solution copied to clipboard!', 'success')
    } catch {
      addToast('Failed to copy', 'error')
    }
  }

  const progress = moves ? (currentMoveIndex + 1) / moves.length : 0

  if (!moves || moves.length === 0) {
    return (
      <div className="glass-card p-4 flex flex-col items-center justify-center gap-3 text-center min-h-[200px]">
        <div className="text-4xl opacity-30">🎯</div>
        <p className="text-white/40 text-sm">No solution yet.<br/>Scan your cube and hit Solve!</p>
      </div>
    )
  }

  return (
    <div className="glass-card p-4 flex flex-col gap-3 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-white">Solution</h3>
          <p className="text-sm text-white/50">{moves.length} moves</p>
        </div>
        <button onClick={copyToClipboard} className="btn-icon" title="Copy solution">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div className="progress-bar h-full" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="text-xs text-white/40 text-right -mt-1">
        {currentMoveIndex + 1} / {moves.length}
      </p>

      {/* Move list */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto space-y-1 min-h-[120px] max-h-[280px] md:max-h-none"
        style={{ scrollbarWidth: 'thin' }}
      >
        {moves.map((move, i) => {
          const faceColor = MOVE_COLORS[move.face] || 'text-white/70 bg-white/5'
          const isActive = i === currentMoveIndex
          const isDone = i < currentMoveIndex
          return (
            <button
              key={i}
              onClick={() => onJumpTo(i)}
              className={`move-item w-full text-left ${isActive ? 'active' : isDone ? 'completed' : ''}`}
            >
              <span className="text-xs text-white/30 w-6 text-right font-mono shrink-0">{i+1}</span>
              <span className={`font-mono font-semibold text-sm px-2 py-0.5 rounded ${faceColor}`}>
                {move.notation}
              </span>
              <span className="text-xs text-white/40 truncate">{move.description}</span>
              {isActive && (
                <span className="ml-auto shrink-0">
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                </span>
              )}
              {isDone && (
                <span className="ml-auto shrink-0 text-green-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-white/40 shrink-0">Speed</span>
        <input
          type="range"
          min="150"
          max="1000"
          step="50"
          value={speed}
          onChange={e => onSpeedChange(Number(e.target.value))}
          className="flex-1 accent-blue-500"
        />
        <span className="text-xs text-white/40 w-12 text-right">
          {speed < 250 ? 'Fast' : speed < 600 ? 'Normal' : 'Slow'}
        </span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 justify-center">
        <button onClick={onReset} className="btn-icon" title="Reset (R)">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
        <button onClick={onStepBack} className="btn-icon" title="Previous (←)">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={isPlaying ? onPause : onPlay}
          className="btn-primary px-6"
          title="Play/Pause (Space)"
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <polygon points="5,3 19,12 5,21"/>
            </svg>
          )}
        </button>
        <button onClick={onStepForward} className="btn-icon" title="Next (→)">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Keyboard hint */}
      <p className="text-xs text-white/20 text-center">
        Space = play/pause · ← → = step · R = reset
      </p>
    </div>
  )
}
