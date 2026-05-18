# CubeSolver — Setup & Run Instructions

## Prerequisites
- Node.js v18 or higher (download from nodejs.org)
- npm v9 or higher (comes with Node.js)
- A modern browser (Chrome, Firefox, Safari, Edge)

## Installation

1. Clone or download this project folder
2. Open terminal in the project root (`rubiks-solver/`)
3. Install dependencies:
   ```
   npm install
   ```
4. *(Optional)* Download OpenCV.js for enhanced color detection:
   - Go to https://docs.opencv.org/4.8.0/opencv.js
   - Save the file as `public/opencv.js`
   - The app works without it using the built-in canvas-based detection
5. Start the dev server:
   ```
   npm run dev
   ```
6. Open your browser to: **http://localhost:5173**

## Production Build (deploy publicly)

1. Build:
   ```
   npm run build
   ```
2. Output is in the `dist/` folder
3. Deploy `dist/` to any static host:

   **Netlify** (easiest):
   - Go to netlify.com/drop
   - Drag the `dist/` folder into the browser window
   - Done! Your app is live with HTTPS

   **Vercel**:
   ```
   npx vercel
   ```

   **GitHub Pages**:
   ```
   npm install -D gh-pages
   npx gh-pages -d dist
   ```

   **Any web server** — just serve the `dist/` folder's files statically.

## Mobile Testing (same WiFi network)

```bash
npm run dev -- --host 0.0.0.0
```

Then:
- Windows: run `ipconfig` → find your IPv4 address
- Mac/Linux: run `ifconfig` or `ip addr` → find your local IP
- On your phone (same WiFi): go to `http://YOUR_IP:5173`

Camera permission will be requested automatically when you open the Scanner.

## Using the App

### Scanning Your Cube

**Camera Mode (recommended on mobile):**
1. Go to Scan page → Camera tab
2. Tap "Open Camera" — allow camera permission
3. Hold each face of your cube up to the camera, aligning with the grid overlay
4. Tap "Capture Face" for each of the 6 faces
5. Use "Retake" if a face was captured incorrectly

**Upload Mode (recommended on desktop):**
1. Go to Scan page → Upload tab
2. Drag & drop or click to upload an image of each face
3. Colors are automatically detected from the image

### Manual Correction
- After scanning, click any face in the "Manual Correction" section
- Click a cell in the 3×3 grid to select it
- Click a color from the color picker to change it
- Confidence indicators show color detection certainty (green=good, red=uncertain)

### Solving
1. After scanning all 6 faces, click "Solve Cube"
2. The Kociemba two-phase algorithm finds an optimal solution (usually under 25 moves)
3. Use the controls to animate the solution:
   - **Play** — animate all moves
   - **Pause** — stop animation
   - **◀ ▶** — step backward/forward one move
   - **Reset** — return to initial scrambled state
4. Click any move in the list to jump to that position

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `←` | Previous move |
| `→` | Next move |
| `R` | Reset to start |

### Test Presets
On the Solve page, use the preset buttons (scrambled1, scrambled2) to test the solver without a physical cube.

## Troubleshooting

**Camera not working?**
- Camera requires HTTPS in production — use Netlify or Vercel for free HTTPS
- On iOS Safari, ensure "Camera" is allowed in Settings > Safari > Camera
- The app requests environment (rear) camera first, then falls back to front camera

**Solver says "Invalid cube state"?**
- All 6 colors must appear exactly 9 times
- Each face center must be its designated color (White=Up, Red=Right, Green=Front, Yellow=Down, Orange=Left, Blue=Back)
- Use the Face Editor to correct any mistakes

**OpenCV not loading?**
- The file is ~8MB — allow 10–30 seconds on slow connections
- The app works without OpenCV using its built-in canvas color detection
- Without OpenCV, color detection may be slightly less accurate in unusual lighting

**3D cube animation is choppy?**
- Reduce the speed slider (drag toward "Slow")
- Close other browser tabs to free GPU resources
- Try Chrome or Firefox for best WebGL performance

**Colors detected incorrectly?**
- Use bright, even lighting — avoid shadows across the face
- Hold the cube face-on to the camera (not at an angle)
- Use the Manual Correction editor to fix any wrong cells

## Technical Notes

- **100% client-side** — no data ever leaves your device
- **Kociemba two-phase algorithm** via the `cubejs` npm package — finds optimal solutions
- **Three.js** for 3D rendering with smooth move animations
- **Canvas API** for color extraction (HSV-based classification)
- Designed for Lighthouse mobile score ≥ 80
