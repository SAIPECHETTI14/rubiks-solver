import { useState, useCallback } from 'react'
import { cubeStateToString, validateCubeState } from '../utils/cubeValidator.js'
import { parseMoves } from '../utils/moveNotation.js'

export function useCubeSolver() {
  const [solving, setSolving] = useState(false)
  const [error, setError] = useState(null)

  const solve = useCallback(async (cubeState) => {
    setError(null)
    setSolving(true)

    const { valid, errors } = validateCubeState(cubeState)
    if (!valid) {
      setError(errors.join('\n'))
      setSolving(false)
      return null
    }

    try {
      const cubeString = cubeStateToString(cubeState)

      const solutionString = await new Promise((resolve, reject) => {
        const worker = new Worker('/solver.worker.js')

        worker.onmessage = function (e) {
          worker.terminate()
          if (e.data.ok) {
            resolve(e.data.solution)
          } else {
            reject(new Error(e.data.error))
          }
        }

        worker.onerror = function (e) {
          worker.terminate()
          reject(new Error('Worker failed: ' + e.message))
        }

        worker.postMessage(cubeString)
      })

      const moves = parseMoves(solutionString)
      setSolving(false)
      return { moves, solutionString, moveCount: moves.length }

    } catch (err) {
      console.error('Solver error:', err)
      setError(err.message || 'Failed to solve. Check your cube state.')
      setSolving(false)
      return null
    }
  }, [])

  return { solve, solving, error, setError }
}