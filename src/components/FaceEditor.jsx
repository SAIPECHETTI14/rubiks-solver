import React, { useState } from 'react'
import { COLOR_HEX, COLOR_NAMES } from '../utils/colorExtract.js'

const FACE_LABELS = {
  U: 'Up', R: 'Right', F: 'Front', D: 'Down', L: 'Left', B: 'Back'
}

export default function FaceEditor({ face, colors, onChange, confidences = [] }) {
  const [selectedCell, setSelectedCell] = useState(null)

  function handleCellClick(index) {
    setSelectedCell(index === selectedCell ? null : index)
  }

  function handleColorPick(color) {
    if (selectedCell === null) return
    const newColors = [...colors]
    newColors[selectedCell] = color
    onChange(newColors)
    setSelectedCell(null)
  }

  function getConfidenceColor(conf) {
    if (conf === undefined) return ''
    if (conf >= 80) return 'ring-green-400'
    if (conf >= 50) return 'ring-yellow-400'
    return 'ring-red-400'
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/70">{FACE_LABELS[face] || face} Face</h3>
        {selectedCell !== null && (
          <span className="text-xs text-blue-400">Click a color below</span>
        )}
      </div>

      {/* 3×3 grid */}
      <div className="grid grid-cols-3 gap-1.5 w-full max-w-[180px]">
        {colors.map((color, i) => {
          const conf = confidences[i]
          const confRing = getConfidenceColor(conf)
          const isSelected = selectedCell === i
          return (
            <button
              key={i}
              onClick={() => handleCellClick(i)}
              className={`face-cell w-full aspect-square rounded-md border-2 transition-all duration-150
                ${isSelected ? 'border-white scale-110 shadow-lg shadow-white/20' : 'border-black/30'}
                ${conf !== undefined && conf < 50 ? `ring-2 ${confRing} ring-offset-1 ring-offset-navy-800` : ''}
              `}
              style={{ backgroundColor: COLOR_HEX[color] || '#334155' }}
              title={`Cell ${i+1}: ${color}${conf !== undefined ? ` (${conf}% confidence)` : ''}`}
              aria-label={`Cell ${i+1}: ${color}`}
            />
          )
        })}
      </div>

      {/* Color picker */}
      {selectedCell !== null && (
        <div className="glass-card p-2 animate-fade-in">
          <p className="text-xs text-white/50 mb-2">Select color for cell {selectedCell + 1}:</p>
          <div className="flex flex-wrap gap-1.5">
            {COLOR_NAMES.map(color => (
              <button
                key={color}
                onClick={() => handleColorPick(color)}
                className={`w-8 h-8 rounded-md border-2 transition-all hover:scale-110 active:scale-95
                  ${colors[selectedCell] === color ? 'border-white shadow-lg' : 'border-black/30'}
                `}
                style={{ backgroundColor: COLOR_HEX[color] }}
                title={color}
                aria-label={color}
              />
            ))}
          </div>
        </div>
      )}

      {/* Confidence indicators */}
      {confidences.length > 0 && (
        <div className="flex items-center gap-1 text-xs text-white/40">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span>&gt;80%</span>
          <div className="w-2 h-2 rounded-full bg-yellow-400 ml-2" />
          <span>50–80%</span>
          <div className="w-2 h-2 rounded-full bg-red-400 ml-2" />
          <span>&lt;50%</span>
        </div>
      )}
    </div>
  )
}
