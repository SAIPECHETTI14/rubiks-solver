import React, { useState, useEffect, createContext, useContext } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Toast from './components/Toast.jsx'
import HomePage from './pages/HomePage.jsx'
import ScanPage from './pages/ScanPage.jsx'
import SolvePage from './pages/SolvePage.jsx'

// Global state contexts
export const AppContext = createContext(null)
export const ToastContext = createContext(null)

export function useApp() { return useContext(AppContext) }
export function useToast() { return useContext(ToastContext) }

// Default blank cube state — 6 faces, each 9 stickers
const BLANK_CUBE = {
  U: Array(9).fill('white'),
  R: Array(9).fill('red'),
  F: Array(9).fill('green'),
  D: Array(9).fill('yellow'),
  L: Array(9).fill('orange'),
  B: Array(9).fill('blue'),
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark')
  const [cubeState, setCubeState] = useState(BLANK_CUBE)
  const [solution, setSolution] = useState(null)
  const [toasts, setToasts] = useState([])
  const location = useLocation()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  function addToast(message, type = 'info', duration = 4000) {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => removeToast(id), duration)
    return id
  }

  function removeToast(id) {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  function updateFace(face, colors) {
    setCubeState(prev => ({ ...prev, [face]: colors }))
  }

  function resetCube() {
    setCubeState(BLANK_CUBE)
    setSolution(null)
  }

  function loadPreset(preset) {
    setCubeState(preset)
    setSolution(null)
  }

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      <AppContext.Provider value={{ cubeState, setCubeState, updateFace, solution, setSolution, resetCube, loadPreset, theme, setTheme }}>
        <div className="min-h-screen bg-navy-900 text-white flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/scan" element={<ScanPage />} />
              <Route path="/solve" element={<SolvePage />} />
            </Routes>
          </main>
          <Toast toasts={toasts} removeToast={removeToast} />
        </div>
      </AppContext.Provider>
    </ToastContext.Provider>
  )
}
