import React, { useState, useRef, useCallback } from 'react'
import { useCamera } from '../hooks/useCamera.js'
import { extractFromVideo, extractFromFile, COLOR_HEX } from '../utils/colorExtract.js'
import FaceEditor from './FaceEditor.jsx'
import { useToast } from '../App.jsx'

const FACES = ['U', 'R', 'F', 'D', 'L', 'B']
const FACE_NAMES = { U: 'Up (White)', R: 'Right (Red)', F: 'Front (Green)', D: 'Down (Yellow)', L: 'Left (Orange)', B: 'Back (Blue)' }
const FACE_COLORS = { U: '#ffffff', R: '#ef4444', F: '#22c55e', D: '#f59e0b', L: '#f97316', B: '#3b82f6' }

export default function CubeScanner({ onFaceScanned, scannedFaces, mode = 'camera' }) {
  const { videoRef, isActive, error: cameraError, startCamera, stopCamera, captureFrame } = useCamera()
  const { addToast } = useToast()
  const [currentFaceIndex, setCurrentFaceIndex] = useState(0)
  const [capturing, setCapturing] = useState(false)
  const [editingFace, setEditingFace] = useState(null)
  const fileInputRef = useRef(null)

  const currentFace = FACES[currentFaceIndex]

  async function handleCapture() {
    setCapturing(true)
    try {
      const result = await extractFromVideo(videoRef.current)
      onFaceScanned(currentFace, result.colors, result.confidences, captureFrame())
      addToast(`Face ${FACE_NAMES[currentFace]} captured!`, 'success')
      if (currentFaceIndex < 5) {
        setCurrentFaceIndex(i => i + 1)
      }
    } catch (err) {
      addToast(`Failed to extract colors: ${err.message}`, 'error')
    } finally {
      setCapturing(false)
    }
  }

  async function handleFileUpload(face, file) {
    if (!file) return
    try {
      const result = await extractFromFile(file)
      const reader = new FileReader()
      reader.onload = e => {
        onFaceScanned(face, result.colors, result.confidences, e.target.result)
        addToast(`Face ${FACE_NAMES[face]} loaded!`, 'success')
      }
      reader.readAsDataURL(file)
    } catch (err) {
      addToast(`Failed to process image: ${err.message}`, 'error')
    }
  }

  function handleRetake(face) {
    onFaceScanned(face, null, null, null)
    if (mode === 'camera') {
      const idx = FACES.indexOf(face)
      setCurrentFaceIndex(idx)
    }
  }

  if (mode === 'camera') {
    return (
      <div className="space-y-4">
        {/* Step indicator */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white/70">
            Face {currentFaceIndex + 1} of 6: <span className="text-white">{FACE_NAMES[currentFace]}</span>
          </span>
          <div className="step-indicator">
            {FACES.map((f, i) => (
              <div
                key={f}
                className={`step-dot ${i === currentFaceIndex ? 'active' : scannedFaces[f]?.colors ? 'done' : ''}`}
              />
            ))}
          </div>
        </div>

        {/* Camera viewfinder */}
        <div className="relative bg-black rounded-xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
          {!isActive && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
                style={{ backgroundColor: FACE_COLORS[currentFace] + '33', border: `2px solid ${FACE_COLORS[currentFace]}` }}
              >
                📷
              </div>
              <p className="text-white/60 text-sm text-center px-4">
                Point camera at the <strong>{FACE_NAMES[currentFace]}</strong> face of your cube
              </p>
              <button onClick={startCamera} className="btn-primary">
                Open Camera
              </button>
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
              <div className="text-red-400 text-center">
                <div className="text-2xl mb-2">⚠️</div>
                <p className="text-sm">{cameraError}</p>
              </div>
            </div>
          )}

          <video
            ref={videoRef}
            className={`w-full h-full object-cover ${isActive ? '' : 'hidden'}`}
            playsInline
            muted
            autoPlay
          />

          {/* 3×3 grid overlay */}
          {isActive && (
            <div className="grid-overlay">
              {Array(9).fill(0).map((_, i) => (
                <div key={i} className="grid-overlay-cell" />
              ))}
            </div>
          )}

          {/* Instructions overlay */}
          {isActive && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-white/70 bg-black/50 px-3 py-1 rounded-full">
              Align cube face with the grid
            </div>
          )}
        </div>

        {/* Capture button */}
        {isActive && (
          <div className="flex gap-2">
            <button
              onClick={handleCapture}
              disabled={capturing}
              className="btn-primary flex-1"
            >
              {capturing ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Capturing…
                </>
              ) : `Capture ${FACE_NAMES[currentFace]}`}
            </button>
            <button onClick={stopCamera} className="btn-secondary">Stop</button>
          </div>
        )}

        {/* Face thumbnails */}
        <div className="grid grid-cols-3 gap-2">
          {FACES.map(face => {
            const data = scannedFaces[face]
            return (
              <div
                key={face}
                className={`glass-card p-2 flex flex-col items-center gap-1.5 ${
                  face === currentFace && isActive ? 'border-blue-500/50' : ''
                }`}
              >
                <span className="text-xs text-white/50">{face}</span>
                {data?.colors ? (
                  <>
                    {/* Mini color grid */}
                    <div className="grid grid-cols-3 gap-0.5 w-12 h-12">
                      {data.colors.map((c, i) => (
                        <div key={i} className="rounded-sm" style={{ backgroundColor: COLOR_HEX[c] || '#334155' }} />
                      ))}
                    </div>
                    <button
                      onClick={() => handleRetake(face)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                      Retake
                    </button>
                  </>
                ) : (
                  <div className="w-12 h-12 rounded bg-white/5 flex items-center justify-center">
                    <span className="text-white/20 text-xs">–</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Upload mode
  return (
    <div className="space-y-4">
      <p className="text-sm text-white/60">Upload an image for each of the 6 faces</p>
      <div className="grid grid-cols-2 gap-3">
        {FACES.map(face => {
          const data = scannedFaces[face]
          return (
            <div
              key={face}
              className="glass-card p-3 space-y-2"
              style={{ borderColor: FACE_COLORS[face] + '40' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{face}</span>
                <span className="text-xs text-white/40">{FACE_NAMES[face]}</span>
              </div>

              {data?.colors ? (
                <>
                  <div className="grid grid-cols-3 gap-0.5 w-16 h-16">
                    {data.colors.map((c, i) => (
                      <div key={i} className="rounded-sm" style={{ backgroundColor: COLOR_HEX[c] || '#334155' }} />
                    ))}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditingFace(editingFace === face ? null : face)}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Edit
                    </button>
                    <span className="text-white/20">·</span>
                    <button
                      onClick={() => handleRetake(face)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors"
                    >
                      Retake
                    </button>
                  </div>
                </>
              ) : (
                <label className="block cursor-pointer">
                  <div
                    className="border-2 border-dashed rounded-lg p-3 text-center hover:bg-white/5 transition-colors"
                    style={{ borderColor: FACE_COLORS[face] + '60' }}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => {
                      e.preventDefault()
                      const file = e.dataTransfer.files[0]
                      if (file) handleFileUpload(face, file)
                    }}
                  >
                    <div className="text-2xl mb-1" style={{ color: FACE_COLORS[face] }}>+</div>
                    <p className="text-xs text-white/40">Drop or tap</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={e => handleFileUpload(face, e.target.files[0])}
                  />
                </label>
              )}

              {editingFace === face && data?.colors && (
                <FaceEditor
                  face={face}
                  colors={data.colors}
                  confidences={data.confidences}
                  onChange={newColors => {
                    onFaceScanned(face, newColors, data.confidences, data.thumbnail)
                  }}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
