import React, { useState, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import CubeScanner from '../components/CubeScanner.jsx'
import FaceEditor from '../components/FaceEditor.jsx'
import { useApp, useToast } from '../App.jsx'
import { validateCubeState } from '../utils/cubeValidator.js'
import { COLOR_HEX } from '../utils/colorExtract.js'

const FACES = ['U', 'R', 'F', 'D', 'L', 'B']
const FACE_LABELS = { U: 'Up', R: 'Right', F: 'Front', D: 'Down', L: 'Left', B: 'Back' }

export default function ScanPage() {
  const [searchParams] = useSearchParams()
  const mode = searchParams.get('mode') || 'camera'
  const { cubeState, updateFace, setCubeState } = useApp()
  const { addToast } = useToast()
  const navigate = useNavigate()

  // Store scan data: { [face]: { colors, confidences, thumbnail } }
  const [scannedFaces, setScannedFaces] = useState(() => {
    // Pre-populate from existing cube state
    const init = {}
    FACES.forEach(f => {
      if (cubeState[f] && cubeState[f].some(c => c !== 'white' && c !== getDefaultColor(f))) {
        init[f] = { colors: cubeState[f], confidences: Array(9).fill(100), thumbnail: null }
      }
    })
    return init
  })

  const [editingFace, setEditingFace] = useState(null)
  const [activeTab, setActiveTab] = useState(mode)

  function getDefaultColor(face) {
    const defaults = { U: 'white', R: 'red', F: 'green', D: 'yellow', L: 'orange', B: 'blue' }
    return defaults[face]
  }

  const handleFaceScanned = useCallback((face, colors, confidences, thumbnail) => {
    if (colors === null) {
      setScannedFaces(prev => {
        const next = { ...prev }
        delete next[face]
        return next
      })
    } else {
      setScannedFaces(prev => ({
        ...prev,
        [face]: { colors, confidences: confidences || Array(9).fill(100), thumbnail }
      }))
      updateFace(face, colors)
    }
  }, [updateFace])

  function handleFaceEdit(face, newColors) {
    setScannedFaces(prev => ({
      ...prev,
      [face]: { ...prev[face], colors: newColors }
    }))
    updateFace(face, newColors)
  }

  const scannedCount = FACES.filter(f => scannedFaces[f]?.colors).length
  const allScanned = scannedCount === 6

  function handleProceedToSolve() {
    // Build cube state from scanned faces
    const state = {}
    FACES.forEach(f => {
      state[f] = scannedFaces[f]?.colors || Array(9).fill(getDefaultColor(f))
    })

    const { valid, errors } = validateCubeState(state)
    if (!valid) {
      addToast(`Validation errors:\n${errors.slice(0,2).join('\n')}`, 'error', 6000)
      return
    }

    setCubeState(state)
    addToast('Cube state saved! Solving…', 'success')
    navigate('/solve')
  }

  const { errors: validationErrors } = allScanned
    ? validateCubeState(Object.fromEntries(FACES.map(f => [f, scannedFaces[f]?.colors || []])))
    : { errors: [] }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-24 sm:pb-8 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Scan Cube</h1>
          <p className="text-white/40 text-sm">{scannedCount}/6 faces scanned</p>
        </div>
        <div className="flex items-center gap-2">
          {allScanned && (
            <button
              onClick={handleProceedToSolve}
              className="btn-primary"
              disabled={validationErrors.length > 0}
            >
              Solve →
            </button>
          )}
        </div>
      </div>

      {/* Mode tabs */}
      <div className="flex gap-1 glass-card p-1 w-fit">
        <button
          onClick={() => setActiveTab('camera')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'camera' ? 'bg-blue-500 text-white' : 'text-white/50 hover:text-white'
          }`}
        >
          📷 Camera
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'upload' ? 'bg-blue-500 text-white' : 'text-white/50 hover:text-white'
          }`}
        >
          🖼️ Upload
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Scanner */}
        <div className="glass-card p-4">
          <CubeScanner
            mode={activeTab}
            scannedFaces={scannedFaces}
            onFaceScanned={handleFaceScanned}
          />
        </div>

        {/* Right panel: face editor + overview */}
        <div className="space-y-4">
          {/* Face editor */}
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">Manual Correction</h3>
              <span className="text-xs text-white/40">Click a cell to change its color</span>
            </div>

            {/* Face selector */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {FACES.map(face => {
                const data = scannedFaces[face]
                const hasData = !!data?.colors
                return (
                  <button
                    key={face}
                    onClick={() => setEditingFace(editingFace === face ? null : face)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      editingFace === face ? 'bg-blue-500/30 border border-blue-500/50 text-blue-400' :
                      hasData ? 'bg-white/10 text-white border border-white/10' :
                      'bg-white/5 text-white/30 border border-white/5'
                    }`}
                  >
                    {FACE_LABELS[face]}
                  </button>
                )
              })}
            </div>

            {editingFace && scannedFaces[editingFace]?.colors ? (
              <FaceEditor
                face={editingFace}
                colors={scannedFaces[editingFace].colors}
                confidences={scannedFaces[editingFace].confidences}
                onChange={newColors => handleFaceEdit(editingFace, newColors)}
              />
            ) : (
              <p className="text-xs text-white/30 text-center py-4">
                Select a scanned face above to edit colors
              </p>
            )}
          </div>

          {/* Overview grid */}
          <div className="glass-card p-4">
            <h3 className="font-semibold text-sm mb-3">Cube Overview</h3>
            <div className="grid grid-cols-3 gap-2">
              {FACES.map(face => {
                const data = scannedFaces[face]
                return (
                  <div key={face} className="text-center space-y-1">
                    <span className="text-xs text-white/40">{FACE_LABELS[face]}</span>
                    {data?.colors ? (
                      <div className="grid grid-cols-3 gap-0.5 mx-auto w-14 h-14">
                        {data.colors.map((c, i) => (
                          <div
                            key={i}
                            className="rounded-sm"
                            style={{ backgroundColor: COLOR_HEX[c] || '#334155' }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-white/5 flex items-center justify-center mx-auto">
                        <span className="text-white/20 text-xl">?</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Validation errors */}
            {validationErrors.length > 0 && allScanned && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg space-y-1">
                {validationErrors.slice(0,4).map((err, i) => (
                  <p key={i} className="text-xs text-red-400">{err}</p>
                ))}
              </div>
            )}

            {allScanned && validationErrors.length === 0 && (
              <div className="mt-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <p className="text-xs text-green-400 text-center">✓ Cube state is valid!</p>
              </div>
            )}
          </div>

          {/* Proceed button */}
          {allScanned && validationErrors.length === 0 && (
            <button onClick={handleProceedToSolve} className="btn-primary w-full">
              Get Solution →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
