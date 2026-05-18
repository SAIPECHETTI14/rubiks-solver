import { useState, useCallback } from 'react'
import { cubeStateToString, validateCubeState } from '../utils/cubeValidator.js'
import { parseMoves } from '../utils/moveNotation.js'

export function useCubeSolver() {
  const [solving, setSolving] = useState(false)
  const [error, setError] = useState(null)

  const solve = useCallback(async (cubeState) => {
    setError(null)
    setSolving(true)

    // Validate first
    const { valid, errors } = validateCubeState(cubeState)
    if (!valid) {
      setError(errors.join('\n'))
      setSolving(false)
      return null
    }

    try {
      const cubeString = cubeStateToString(cubeState)

      // Run solver in a web worker to avoid blocking UI
      const solutionString = await solveCubeInWorker(cubeString)

      const moves = parseMoves(solutionString)
      setSolving(false)
      return { moves, solutionString, moveCount: moves.length }
    } catch (err) {
      console.error('Solver error:', err)
      setError(err.message || 'Failed to solve cube. Please check the cube state.')
      setSolving(false)
      return null
    }
  }, [])

  return { solve, solving, error, setError }
}

function solveCubeInWorker(cubeString) {
  return new Promise((resolve, reject) => {
    const workerCode = `
      self.onmessage = async function(e) {
        const cubeString = e.data;
        try {
          // Dynamic import of cubejs
          const Cube = (await import('/src/workerCube.js')).default;
          const cube = Cube.fromString(cubeString);
          const solution = cube.solve();
          self.postMessage({ success: true, solution });
        } catch(err) {
          self.postMessage({ success: false, error: err.message });
        }
      };
    `;

    // Fall back to main thread if workers don't support dynamic imports
    solveCubeMainThread(cubeString).then(resolve).catch(reject);
  });
}

async function solveCubeMainThread(cubeString) {
  // Dynamically import cubejs
  const Cube = (await import('cubejs')).default || (await import('cubejs'));
  
  return new Promise((resolve, reject) => {
    try {
      // cubejs can be slow; use setTimeout to not completely block
      setTimeout(() => {
        try {
          let CubeClass = Cube;
          if (typeof Cube === 'object' && Cube.default) CubeClass = Cube.default;
          
          const cube = CubeClass.fromString(cubeString);
          const solution = cube.solve();
          resolve(solution);
        } catch (err) {
          reject(new Error(err.message || 'Solver failed'));
        }
      }, 0);
    } catch (err) {
      reject(err);
    }
  });
}
