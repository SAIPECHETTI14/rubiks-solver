import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App.jsx'
import { PRESETS } from '../utils/cubeValidator.js'

const STEPS = [
  { icon: '📷', label: 'Scan', desc: 'Capture or upload each of the 6 cube faces' },
  { icon: '🎨', label: 'Detect', desc: 'AI color detection identifies each sticker automatically' },
  { icon: '✏️', label: 'Correct', desc: 'Fix any misdetected colors with the face editor' },
  { icon: '🎯', label: 'Solve', desc: 'Get an optimal solution with step-by-step 3D animation' },
]

export default function HomePage() {
  const { loadPreset } = useApp()
  const canvasRef = useRef(null)

  // Simple animated cube preview using canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let angle = 0
    let frame

    const COLORS = ['#ef4444','#f59e0b','#3b82f6','#22c55e','#ffffff','#f97316']
    const SIZE = 60

    function drawFace(cx, cy, colors, rotX, rotY) {
      const cell = SIZE / 3
      ctx.save()
      ctx.translate(cx, cy)
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillStyle = colors[r*3+c]
          ctx.strokeStyle = '#0f172a'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.roundRect(c*cell - SIZE/2, r*cell - SIZE/2, cell-1, cell-1, 2)
          ctx.fill()
          ctx.stroke()
        }
      }
      ctx.restore()
    }

    function draw() {
      const w = canvas.width, h = canvas.height
      ctx.clearRect(0, 0, w, h)

      // Rotating color pattern
      const t = Date.now() / 3000
      const faceColors = [
        Array(9).fill(null).map((_,i) => COLORS[(i + Math.floor(t*2)) % 6]),
        Array(9).fill(null).map((_,i) => COLORS[(i + Math.floor(t*2) + 1) % 6]),
        Array(9).fill(null).map((_,i) => COLORS[(i + Math.floor(t*2) + 2) % 6]),
      ]

      // Draw 3 offset faces for isometric feel
      drawFace(w/2-40, h/2-20, faceColors[0])
      drawFace(w/2+20, h/2-20, faceColors[1])
      drawFace(w/2-10, h/2+40, faceColors[2])

      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24 sm:pb-8 space-y-12 animate-fade-in">
      {/* Hero */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-sm text-blue-400 font-medium">
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          100% Client-Side · No Data Sent
        </div>

        <h1 className="font-display font-bold text-4xl sm:text-6xl leading-tight">
          Solve Any<br />
          <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            Rubik's Cube
          </span>
        </h1>
        <p className="text-white/50 text-lg max-w-md mx-auto leading-relaxed">
          Scan your cube, detect colors automatically, and get an optimal solution with step-by-step 3D animation.
        </p>

        {/* Animated canvas preview */}
        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={200}
            height={180}
            className="animate-float"
          />
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/scan" className="btn-primary text-base px-8 py-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Scan with Camera
          </Link>
          <Link to="/scan?mode=upload" className="btn-secondary text-base px-8 py-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Upload Images
          </Link>
        </div>

        {/* Presets for testing */}
        <div className="flex flex-col sm:flex-row gap-2 justify-center items-center">
          <span className="text-sm text-white/30">Try a preset:</span>
          <div className="flex gap-2">
            <button
              onClick={() => loadPreset(PRESETS.scrambled1)}
              className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-2"
            >
              Scramble #1
            </button>
            <span className="text-white/20">·</span>
            <button
              onClick={() => loadPreset(PRESETS.scrambled2)}
              className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-2"
            >
              Scramble #2
            </button>
            <span className="text-white/20">·</span>
            <Link to="/solve" className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-2">
              Go to Solver →
            </Link>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="space-y-4">
        <h2 className="font-display font-bold text-xl text-center text-white/80">How It Works</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {STEPS.map((step, i) => (
            <div key={i} className="glass-card p-4 text-center space-y-2 hover:border-blue-500/30 transition-colors">
              <div className="text-2xl">{step.icon}</div>
              <div className="flex items-center justify-center gap-2">
                <span className="text-xs text-blue-400 font-mono bg-blue-400/10 px-1.5 rounded">{i+1}</span>
                <span className="font-semibold text-sm">{step.label}</span>
              </div>
              <p className="text-xs text-white/40 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="glass-card p-6 space-y-4">
        <h2 className="font-display font-bold text-lg">Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {[
            '📱 Camera scanning with live grid overlay',
            '🖼️ Gallery image upload for each face',
            '🎨 AI color detection with HSV analysis',
            '✏️ Manual color correction editor',
            '🧩 Kociemba two-phase optimal solver',
            '🎬 Animated 3D solution playback',
            '⌨️ Keyboard shortcuts for power users',
            '🔒 100% offline — your cube stays private',
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-2 text-white/60">
              <span>{feature}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
