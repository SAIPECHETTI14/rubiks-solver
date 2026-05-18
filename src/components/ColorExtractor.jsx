import React, { useState, useEffect } from 'react'
import { extractFromFile, COLOR_HEX } from '../utils/colorExtract.js'

export default function ColorExtractor({ imageSource, onExtracted, autoExtract = false }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  async function extract(source) {
    setLoading(true)
    setError(null)
    try {
      let res
      if (source instanceof File) {
        res = await extractFromFile(source)
      } else if (typeof source === 'string') {
        // data URL or URL
        const { extractFaceColors } = await import('../utils/colorExtract.js')
        res = await extractFaceColors(source)
      }
      setResult(res)
      if (onExtracted && res) onExtracted(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (autoExtract && imageSource) extract(imageSource)
  }, [imageSource, autoExtract])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-white/60 text-sm">
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        Detecting colors…
      </div>
    )
  }

  if (error) {
    return <p className="text-red-400 text-sm">{error}</p>
  }

  if (!result) return null

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-1 w-24 h-24">
        {result.colors.map((color, i) => {
          const conf = result.confidences[i]
          const confBorder = conf >= 80 ? 'border-green-400/50' : conf >= 50 ? 'border-yellow-400/50' : 'border-red-400/50'
          return (
            <div
              key={i}
              className={`rounded border ${confBorder}`}
              style={{ backgroundColor: COLOR_HEX[color] || '#334155' }}
              title={`${color} (${conf}%)`}
            />
          )
        })}
      </div>
      <p className="text-xs text-white/40">
        Avg confidence: {Math.round(result.confidences.reduce((a,b)=>a+b,0)/9)}%
      </p>
    </div>
  )
}
