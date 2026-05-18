import React, { useRef, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import Cube3D from '../components/Cube3D.jsx'
import SolvePanel from '../components/SolvePanel.jsx'
import FaceEditor from '../components/FaceEditor.jsx'
import { useApp, useToast } from '../App.jsx'
import { useCubeSolver } from '../hooks/useCubeSolver.js'
import { useAnimatedCube } from '../hooks/useAnimatedCube.js'
import { validateCubeState } from '../utils/cubeValidator.js'
import { PRESETS } from '../utils/cubeValidator.js'

const FACE_LABELS = { U: 'Up', R: 'Right', F: 'Front', D: 'Down', L: 'Left', B: 'Back' }
const FACES = ['U', 'R', 'F', 'D', 'L', 'B']

export default function SolvePage() {
  const { cubeState, setCubeState, updateFace, solution, setSolution, resetCube, loadPreset } = useApp()
  const { addToast } = useToast()
  const cube3DRef = useRef(null)
  const [activeCubeState, setActiveCubeState] = useState(cubeState)
  const [editingFace, setEditingFace] = useState(null)
  const [showEditor, setShowEditor] = useState(false)

  const { solve, solving, error: solverError, setError: setSolverError } = useCubeSolver()
  const {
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
  } = useAnimatedCube()

  // Keep activeCubeState in sync with cubeState (before solving)
  useEffect(() => {
    if (!solution) {
      setActiveCubeState(cubeState)
    }
  }, [cubeState, solution])

  // Wire applyMove from Cube3D
  useEffect(() => {
    applyMoveRef.current = (move, onComplete) => {
      if (cube3DRef.current) {
        cube3DRef.current.applyMove(move, onComplete)
      } else {
        if (onComplete) onComplete()
      }
    }
  }, [applyMoveRef])

  async function handleSolve() {
    setSolverError(null)
    const result = await solve(cubeState)
    if (result) {
      setSolution(result)
      setCurrentMoveIndex(-1)
      // Reset 3D cube to initial state
      if (cube3DRef.current) {
        cube3DRef.current.resetColors(cubeState)
      }
      addToast(`Solution found: ${result.moveCount} moves`, 'success')
    }
  }

  function handlePlay() {
    if (!solution) return
    play(solution.moves, () => addToast('Solution complete! 🎉', 'success'))
  }

  function handleReset() {
    reset()
    if (cube3DRef.current) {
      cube3DRef.current.resetColors(cubeState)
    }
  }

  function handleStepForward() {
    if (!solution) return
    stepForward(solution.moves)
  }

  function handleStepBack() {
    if (!solution) return
    stepBack(solution.moves)
  }

  function handleJumpTo(index) {
    if (!solution) return
    pause()
    // Reset cube and replay from scratch to that index
    if (cube3DRef.current) {
      cube3DRef.current.resetColors(cubeState)
    }
    setCurrentMoveIndex(-1)
    // Apply moves up to index sequentially
    let i = 0
    function applyNext() {
      if (i > index) {
        setCurrentMoveIndex(index)
        return
      }
      if (cube3DRef.current) {
        cube3DRef.current.applyMove(solution.moves[i], () => {
          i++
          setTimeout(applyNext, 30)
        })
      } else {
        i++
        setTimeout(applyNext, 10)
      }
    }
    applyNext()
  }

  function handleLoadPreset(key) {
    const preset = PRESETS[key]
    if (!preset) return
    loadPreset(preset)
    setSolution(null)
    reset()
    if (cube3DRef.current) cube3DRef.current.resetColors(preset)
    addToast(`Loaded ${key} preset`, 'info')
  }

  const { valid, errors: validationErrors } = validateCubeState(cubeState)

  return (
    <div className="h-[calc(100vh-56px)] pb-16 sm:pb-0 flex flex-col md:flex-row overflow-hidden animate-fade-in">

      {/* Left panel: controls + editor */}
      <div className="md:w-72 lg:w-80 shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-white/10 overflow-y-auto">
        <div className="p-4 space-y-4">

          {/* Solve button */}
          <div className="space-y-2">
            <button
              onClick={handleSolve}
              disabled={solving || !valid}
              className="btn-primary w-full"
            >
              {solving ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Solving…
                </>
              ) : '⚡ Solve Cube'}
            </button>

            {solverError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-xs text-red-400 whitespace-pre-wrap">{solverError}</p>
              </div>
            )}

            {!valid && validationErrors.length > 0 && (
              <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg space-y-1">
                {validationErrors.slice(0,3).map((e,i) => (
                  <p key={i} className="text-xs text-yellow-400">{e}</p>
                ))}
              </div>
            )}
          </div>

          {/* Presets */}
          <div className="space-y-2">
            <p className="text-xs text-white/40 font-medium uppercase tracking-wider">Test Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(PRESETS).filter(k => k !== 'easy').map(key => (
                <button
                  key={key}
                  onClick={() => handleLoadPreset(key)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-white/70"
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          {/* Face editor toggle */}
          <div className="space-y-2">
            <button
              onClick={() => setShowEditor(!showEditor)}
              className="btn-secondary w-full text-sm"
            >
              {showEditor ? '▾' : '▸'} Face Editor
            </button>

            {showEditor && (
              <div className="space-y-2 animate-slide-up">
                <div className="flex flex-wrap gap-1">
                  {FACES.map(face => (
                    <button
                      key={face}
                      onClick={() => setEditingFace(editingFace === face ? null : face)}
                      className={`px-2 py-1 rounded text-xs font-medium transition-all ${
                        editingFace === face
                          ? 'bg-blue-500/30 text-blue-400 border border-blue-500/50'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {FACE_LABELS[face]}
                    </button>
                  ))}
                </div>

                {editingFace && (
                  <FaceEditor
                    face={editingFace}
                    colors={cubeState[editingFace] || Array(9).fill('white')}
                    onChange={newColors => {
                      updateFace(editingFace, newColors)
                      setSolution(null)
                      reset()
                      if (cube3DRef.current) cube3DRef.current.resetColors({ ...cubeState, [editingFace]: newColors })
                    }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <Link to="/scan" className="btn-secondary w-full text-sm">
            ← Back to Scanner
          </Link>
        </div>
      </div>

      {/* Center: 3D Cube */}
      <div className="flex-1 flex flex-col min-h-[300px] md:min-h-0 relative">
        <div className="absolute inset-0">
          <Cube3D
            ref={cube3DRef}
            cubeState={cubeState}
            speed={speed}
          />
        </div>

        {/* Overlay hint */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none">
          <p className="text-xs text-white/20 bg-black/40 backdrop-blur-sm px-3 py-1 rounded-full">
            Drag to rotate
          </p>
        </div>
      </div>

      {/* Right panel: solve controls */}
      <div className="md:w-72 lg:w-80 shrink-0 border-t md:border-t-0 md:border-l border-white/10 overflow-y-auto">
        <div className="p-4 h-full">
          <SolvePanel
            moves={solution?.moves}
            currentMoveIndex={currentMoveIndex}
            isPlaying={isPlaying}
            speed={speed}
            onPlay={handlePlay}
            onPause={pause}
            onStepForward={handleStepForward}
            onStepBack={handleStepBack}
            onReset={handleReset}
            onSpeedChange={setSpeed}
            onJumpTo={handleJumpTo}
          />
        </div>
      </div>
    </div>
  )
}
