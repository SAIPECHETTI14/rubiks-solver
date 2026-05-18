/**
 * WCA Move notation parser and helpers
 */

export const MOVE_DESCRIPTIONS = {
  U: "Top face clockwise",
  "U'": "Top face counter-clockwise",
  U2: "Top face 180°",
  D: "Bottom face clockwise",
  "D'": "Bottom face counter-clockwise",
  D2: "Bottom face 180°",
  R: "Right face clockwise",
  "R'": "Right face counter-clockwise",
  R2: "Right face 180°",
  L: "Left face clockwise",
  "L'": "Left face counter-clockwise",
  L2: "Left face 180°",
  F: "Front face clockwise",
  "F'": "Front face counter-clockwise",
  F2: "Front face 180°",
  B: "Back face clockwise",
  "B'": "Back face counter-clockwise",
  B2: "Back face 180°",
}

/**
 * Parse a solution string into array of move objects
 */
export function parseMoves(solutionString) {
  if (!solutionString) return []
  const tokens = solutionString.trim().split(/\s+/).filter(Boolean)
  return tokens.map((move, index) => ({
    notation: move,
    description: MOVE_DESCRIPTIONS[move] || move,
    index,
    face: move[0],
    direction: move.length === 1 ? 1 : move[1] === "'" ? -1 : 2,
  }))
}

/**
 * Get the inverse of a move
 */
export function invertMove(move) {
  if (move.endsWith("'")) return move.slice(0, -1)
  if (move.endsWith('2')) return move
  return move + "'"
}

/**
 * Invert an entire solution (to go backwards)
 */
export function invertSolution(moves) {
  return [...moves].reverse().map(m => ({ ...m, notation: invertMove(m.notation) }))
}

/**
 * Face to axis/direction mapping for Three.js rotations
 */
export const FACE_AXIS = {
  U: { axis: 'y', layer: 1,  sign:  1 },
  D: { axis: 'y', layer: -1, sign: -1 },
  R: { axis: 'x', layer: 1,  sign:  1 },
  L: { axis: 'x', layer: -1, sign: -1 },
  F: { axis: 'z', layer: 1,  sign:  1 },
  B: { axis: 'z', layer: -1, sign: -1 },
}
