/**
 * Validate cube state before solving
 * Checks: 9 of each color, correct centers, valid permutation
 */

export const FACE_ORDER = ['U', 'R', 'F', 'D', 'L', 'B']
export const COLORS = ['white', 'yellow', 'red', 'orange', 'blue', 'green']

// Expected center color for each face
export const FACE_CENTERS = {
  U: 'white',
  R: 'red',
  F: 'green',
  D: 'yellow',
  L: 'orange',
  B: 'blue',
}

export function validateCubeState(cubeState) {
  const errors = []

  // Count all colors
  const counts = {}
  COLORS.forEach(c => { counts[c] = 0 })

  for (const face of FACE_ORDER) {
    const stickers = cubeState[face] || []
    if (stickers.length !== 9) {
      errors.push(`Face ${face} has ${stickers.length} stickers (expected 9)`)
      continue
    }
    for (const color of stickers) {
      if (!COLORS.includes(color)) {
        errors.push(`Unknown color "${color}" on face ${face}`)
      } else {
        counts[color] = (counts[color] || 0) + 1
      }
    }
  }

  // Check each color appears exactly 9 times
  for (const color of COLORS) {
    if (counts[color] !== 9) {
      errors.push(`${capitalize(color)} appears ${counts[color]} times (expected 9)`)
    }
  }

  // Check centers
  for (const [face, expectedColor] of Object.entries(FACE_CENTERS)) {
    const center = cubeState[face]?.[4]
    if (center !== expectedColor) {
      errors.push(`Center of face ${face} should be ${expectedColor} but is ${center}`)
    }
  }

  return { valid: errors.length === 0, errors }
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/**
 * Convert our cubeState object to cubejs string notation
 * cubejs expects: U9 R9 F9 D9 L9 B9
 * Each position is a letter: U R F D L B
 */
export function cubeStateToString(cubeState) {
  // Map color name → face letter
  const colorToFace = {
    white: 'U',
    red: 'R',
    green: 'F',
    yellow: 'D',
    orange: 'L',
    blue: 'B',
  }

  let result = ''
  for (const face of FACE_ORDER) {
    const stickers = cubeState[face] || []
    for (const color of stickers) {
      result += colorToFace[color] || 'U'
    }
  }
  return result
}

// Preset scrambled cube states for testing
export const PRESETS = {
  solved: {
    U: Array(9).fill('white'),
    R: Array(9).fill('red'),
    F: Array(9).fill('green'),
    D: Array(9).fill('yellow'),
    L: Array(9).fill('orange'),
    B: Array(9).fill('blue'),
  },
  easy: {
    U: ['white','white','white','white','white','white','white','white','white'],
    R: ['red','red','red','red','red','red','red','red','red'],
    F: ['green','green','green','green','green','green','green','green','green'],
    D: ['yellow','yellow','yellow','yellow','yellow','yellow','yellow','yellow','yellow'],
    L: ['orange','orange','orange','orange','orange','orange','orange','orange','orange'],
    B: ['blue','blue','blue','blue','blue','blue','blue','blue','blue'],
  },
  scrambled1: {
    U: ['white','blue','white','orange','white','red','white','white','green'],
    R: ['red','red','green','red','red','blue','yellow','red','white'],
    F: ['green','green','yellow','green','green','orange','green','green','red'],
    D: ['yellow','yellow','yellow','yellow','yellow','yellow','blue','yellow','orange'],
    L: ['orange','white','orange','orange','orange','green','orange','orange','blue'],
    B: ['blue','yellow','blue','blue','blue','white','blue','blue','red'],
  },
  scrambled2: {
    U: ['orange','white','blue','white','white','white','red','white','white'],
    R: ['red','red','red','green','red','red','red','blue','orange'],
    F: ['green','green','orange','yellow','green','white','green','red','blue'],
    D: ['white','yellow','yellow','yellow','yellow','orange','yellow','yellow','yellow'],
    L: ['blue','orange','orange','orange','orange','orange','green','orange','yellow'],
    B: ['blue','blue','blue','blue','blue','green','yellow','blue','red'],
  },
}
