import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useApp } from '../App.jsx'

export default function Navbar() {
  const { theme, setTheme } = useApp()
  const location = useLocation()

  const links = [
    { to: '/', label: 'Home' },
    { to: '/scan', label: 'Scan' },
    { to: '/solve', label: 'Solve' },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 grid grid-cols-3 grid-rows-3 gap-0.5 group-hover:scale-110 transition-transform duration-300">
            {['red','white','blue','green','yellow','red','blue','green','white'].map((c,i) => (
              <div key={i} className="rounded-sm" style={{ background: colorHex(c) }} />
            ))}
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            Cube<span className="text-blue-400">Solver</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <div className="hidden sm:flex items-center gap-1 mr-2">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === link.to
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="btn-icon"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M18.364 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-navy-900/95 backdrop-blur-md border-t border-white/10 z-50">
        <div className="flex">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex-1 flex flex-col items-center py-2 text-xs font-medium transition-colors ${
                location.pathname === link.to ? 'text-blue-400' : 'text-white/50 hover:text-white'
              }`}
            >
              <span className="text-lg mb-0.5">
                {link.to === '/' ? '🏠' : link.to === '/scan' ? '📷' : '🎯'}
              </span>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}

function colorHex(name) {
  const map = { white: '#ffffff', yellow: '#f59e0b', red: '#ef4444', orange: '#f97316', blue: '#3b82f6', green: '#22c55e' }
  return map[name] || '#334155'
}
