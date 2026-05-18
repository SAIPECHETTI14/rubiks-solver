/**
 * Color Extraction Engine
 * Uses OpenCV.js for HSV-based color classification
 * Falls back to canvas-based analysis if OpenCV not available
 */

// HSV color ranges for cube sticker detection
const COLOR_RANGES = {
  white:  { hMin: 0,   hMax: 180, sMin: 0,   sMax: 40,  vMin: 200, vMax: 255 },
  yellow: { hMin: 20,  hMax: 35,  sMin: 100,  sMax: 255, vMin: 100, vMax: 255 },
  red1:   { hMin: 0,   hMax: 10,  sMin: 100,  sMax: 255, vMin: 80,  vMax: 255 },
  red2:   { hMin: 160, hMax: 180, sMin: 100,  sMax: 255, vMin: 80,  vMax: 255 },
  orange: { hMin: 10,  hMax: 20,  sMin: 100,  sMax: 255, vMin: 100, vMax: 255 },
  blue:   { hMin: 100, hMax: 130, sMin: 80,   sMax: 255, vMin: 50,  vMax: 255 },
  green:  { hMin: 35,  hMax: 85,  sMin: 60,   sMax: 255, vMin: 50,  vMax: 255 },
}

// Convert RGB to HSV
function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const d = max - min
  let h = 0, s = max === 0 ? 0 : d / max, v = max

  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h = Math.round(h * 60)
    if (h < 0) h += 360
  }
  // OpenCV uses H: 0-180, S: 0-255, V: 0-255
  return { h: h / 2, s: s * 255, v: v * 255 }
}

function classifyHSV(h, s, v) {
  if (s < 40 && v > 200) return 'white'
  if (h >= 20 && h <= 35 && s >= 100 && v >= 100) return 'yellow'
  if (((h >= 0 && h <= 10) || (h >= 160 && h <= 180)) && s >= 100 && v >= 80) return 'red'
  if (h >= 10 && h <= 20 && s >= 100 && v >= 100) return 'orange'
  if (h >= 100 && h <= 130 && s >= 80 && v >= 50) return 'blue'
  if (h >= 35 && h <= 85 && s >= 60 && v >= 50) return 'green'
  return null
}

// Normalize brightness: stretch histogram so mean brightness ~ 128
function normalizeBrightness(pixels) {
  let totalV = 0, count = 0
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i], g = pixels[i+1], b = pixels[i+2]
    totalV += Math.max(r, g, b)
    count++
  }
  const meanV = totalV / count
  const factor = meanV > 0 ? 128 / meanV : 1

  const out = new Uint8ClampedArray(pixels.length)
  for (let i = 0; i < pixels.length; i += 4) {
    out[i]   = Math.min(255, pixels[i]   * factor)
    out[i+1] = Math.min(255, pixels[i+1] * factor)
    out[i+2] = Math.min(255, pixels[i+2] * factor)
    out[i+3] = pixels[i+3]
  }
  return out
}

/**
 * Extract colors from an image element or canvas for one face.
 * Returns { colors: string[9], confidences: number[9] }
 */
export async function extractFaceColors(imageSource) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  let img
  if (imageSource instanceof HTMLImageElement) {
    img = imageSource
  } else if (imageSource instanceof HTMLCanvasElement) {
    img = imageSource
  } else if (typeof imageSource === 'string') {
    img = await loadImage(imageSource)
  } else {
    throw new Error('Unsupported image source')
  }

  const size = Math.min(img.width || img.videoWidth, img.height || img.videoHeight)
  canvas.width = size
  canvas.height = size
  const srcW = img.width || img.videoWidth
  const srcH = img.height || img.videoHeight
  const offsetX = (srcW - size) / 2
  const offsetY = (srcH - size) / 2

  ctx.drawImage(img, offsetX, offsetY, size, size, 0, 0, size, size)

  const colors = []
  const confidences = []

  // Grid: center 80% of the image, divided into 3×3
  const margin = size * 0.10
  const gridSize = size - margin * 2
  const cellSize = gridSize / 3

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cellX = margin + col * cellSize
      const cellY = margin + row * cellSize

      // Sample center 40% of each cell
      const sampleMargin = cellSize * 0.30
      const sampleX = Math.floor(cellX + sampleMargin)
      const sampleY = Math.floor(cellY + sampleMargin)
      const sampleW = Math.floor(cellSize - sampleMargin * 2)
      const sampleH = Math.floor(cellSize - sampleMargin * 2)

      const imageData = ctx.getImageData(sampleX, sampleY, sampleW, sampleH)
      const normalized = normalizeBrightness(imageData.data)

      const votes = { white: 0, yellow: 0, red: 0, orange: 0, blue: 0, green: 0 }
      let total = 0

      for (let i = 0; i < normalized.length; i += 4) {
        const r = normalized[i], g = normalized[i+1], b = normalized[i+2]
        const { h, s, v } = rgbToHsv(r, g, b)
        const color = classifyHSV(h, s, v)
        if (color) {
          votes[color]++
        }
        total++
      }

      let bestColor = 'white'
      let bestVotes = 0
      for (const [color, count] of Object.entries(votes)) {
        if (count > bestVotes) {
          bestVotes = count
          bestColor = color
        }
      }

      const confidence = total > 0 ? bestVotes / total : 0
      colors.push(bestColor)
      confidences.push(Math.round(confidence * 100))
    }
  }

  return { colors, confidences }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * Capture a video frame and extract colors
 */
export async function extractFromVideo(videoEl) {
  const canvas = document.createElement('canvas')
  canvas.width = videoEl.videoWidth
  canvas.height = videoEl.videoHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(videoEl, 0, 0)
  return extractFaceColors(canvas)
}

/**
 * Extract from a File/Blob
 */
export async function extractFromFile(file) {
  const url = URL.createObjectURL(file)
  try {
    const result = await extractFaceColors(url)
    return result
  } finally {
    URL.revokeObjectURL(url)
  }
}

export const COLOR_HEX = {
  white: '#ffffff',
  yellow: '#f59e0b',
  red: '#ef4444',
  orange: '#f97316',
  blue: '#3b82f6',
  green: '#22c55e',
  unknown: '#334155',
}

export const COLOR_NAMES = ['white', 'yellow', 'red', 'orange', 'blue', 'green']

export const FACE_NAMES = ['U', 'R', 'F', 'D', 'L', 'B']
export const FACE_LABELS = {
  U: 'Up (White)',
  R: 'Right (Red)',
  F: 'Front (Green)',
  D: 'Down (Yellow)',
  L: 'Left (Orange)',
  B: 'Back (Blue)',
}
