import React, { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react'
import * as THREE from 'three'

const COLOR_MAP = {
  white:   0xffffff,
  yellow:  0xf59e0b,
  red:     0xef4444,
  orange:  0xf97316,
  blue:    0x3b82f6,
  green:   0x22c55e,
  black:   0x111827,
}

// Face indices in Three.js BoxGeometry: right(+x), left(-x), top(+y), bottom(-y), front(+z), back(-z)
const BOX_FACE_ORDER = ['right', 'left', 'top', 'bottom', 'front', 'back']

// Map cube face → which box faces get colored
// For a cubie at position (x,y,z):
// U face (top, y=1)   → top of cubie
// D face (bottom,y=-1)→ bottom
// R face (right, x=1) → right
// L face (left, x=-1) → left
// F face (front, z=1) → front
// B face (back, z=-1) → back

function createCubieMaterials(colors) {
  // colors: { right, left, top, bottom, front, back } each a color name or null
  return BOX_FACE_ORDER.map(face => {
    const color = colors[face] || 'black'
    return new THREE.MeshPhongMaterial({
      color: COLOR_MAP[color] || COLOR_MAP.black,
      shininess: color === 'black' ? 5 : 60,
    })
  })
}

// Build initial cubie color assignment from cube state
// cubeState: { U:[9], R:[9], F:[9], D:[9], L:[9], B:[9] }
function buildCubieColors(cubeState) {
  // Position: x in [-1,0,1], y in [-1,0,1], z in [-1,0,1]
  // y=1 → U face (stickers index: row=0 top, col left-to-right)
  // y=-1 → D face
  // x=1 → R face
  // x=-1 → L face
  // z=1 → F face
  // z=-1 → B face

  const cubies = {}

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const key = `${x},${y},${z}`
        cubies[key] = { right: 'black', left: 'black', top: 'black', bottom: 'black', front: 'black', back: 'black' }

        // U face (y=1): stickers laid out as viewed from top
        // Row 0 = back (z=-1), Row 2 = front (z=1); Col 0 = left (x=-1), Col 2 = right (x=1)
        if (y === 1 && cubeState.U) {
          const row = 1 - z // z=1→row0 but cube top viewed: row0=back... let me use standard:
          // Standard: U sticker layout when looking down from top
          // [0,1,2] = back row (z=-1 to 0 to 1 in some orientations)
          // Actually: row 0 top = z=-1(back), row 2 = z=1(front); col 0=x=-1(left), col 2=x=1(right)
          const r = 1 - z  // z: -1→r=2, 0→r=1, 1→r=0
          const c = x + 1  // x: -1→c=0, 0→c=1, 1→c=2
          const idx = r * 3 + c
          cubies[key].top = cubeState.U[idx] || 'white'
        }

        // D face (y=-1): viewed from below, mirrored
        if (y === -1 && cubeState.D) {
          const r = z + 1  // z: -1→r=0, 0→r=1, 1→r=2
          const c = x + 1
          const idx = r * 3 + c
          cubies[key].bottom = cubeState.D[idx] || 'yellow'
        }

        // R face (x=1): viewed from right
        // Row 0 = top (y=1), Row 2 = bottom (y=-1); Col 0 = front (z=1), Col 2 = back (z=-1)
        if (x === 1 && cubeState.R) {
          const r = 1 - y  // y: 1→r=0, 0→r=1, -1→r=2
          const c = 1 - z  // z: 1→c=0, 0→c=1, -1→c=2
          const idx = r * 3 + c
          cubies[key].right = cubeState.R[idx] || 'red'
        }

        // L face (x=-1): viewed from left
        if (x === -1 && cubeState.L) {
          const r = 1 - y
          const c = z + 1  // z: -1→c=0, 0→c=1, 1→c=2
          const idx = r * 3 + c
          cubies[key].left = cubeState.L[idx] || 'orange'
        }

        // F face (z=1): viewed from front
        if (z === 1 && cubeState.F) {
          const r = 1 - y
          const c = x + 1
          const idx = r * 3 + c
          cubies[key].front = cubeState.F[idx] || 'green'
        }

        // B face (z=-1): viewed from back
        if (z === -1 && cubeState.B) {
          const r = 1 - y
          const c = 1 - x  // mirrored
          const idx = r * 3 + c
          cubies[key].back = cubeState.B[idx] || 'blue'
        }
      }
    }
  }

  return cubies
}

const Cube3D = forwardRef(function Cube3D({ cubeState, speed = 400 }, ref) {
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const cameraRef = useRef(null)
  const cubiesRef = useRef({}) // key → { mesh, colors }
  const animatingRef = useRef(false)
  const frameRef = useRef(null)

  // Mouse / touch orbit state
  const orbitRef = useRef({ active: false, lastX: 0, lastY: 0, rotX: 0.3, rotY: 0.5 })
  const groupRef = useRef(null)

  useEffect(() => {
    if (!mountRef.current) return
    const mount = mountRef.current
    const w = mount.clientWidth
    const h = mount.clientHeight

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0f172a)
    sceneRef.current = scene

    // Camera
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100)
    camera.position.set(5, 4, 5)
    camera.lookAt(0, 0, 0)
    cameraRef.current = camera

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambient)
    const dir = new THREE.DirectionalLight(0xffffff, 0.8)
    dir.position.set(5, 8, 5)
    scene.add(dir)
    const dir2 = new THREE.DirectionalLight(0xffffff, 0.3)
    dir2.position.set(-5, -3, -5)
    scene.add(dir2)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(w, h)
    mount.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Cube group (for orbit rotation)
    const cubeGroup = new THREE.Group()
    scene.add(cubeGroup)
    groupRef.current = cubeGroup

    // Build 27 cubies
    buildCubies(cubeGroup, cubeState)

    // Animation loop
    function animate() {
      frameRef.current = requestAnimationFrame(animate)
      renderer.render(scene, camera)
    }
    animate()

    // Resize observer
    const ro = new ResizeObserver(() => {
      const newW = mount.clientWidth
      const newH = mount.clientHeight
      if (newW === 0 || newH === 0) return
      camera.aspect = newW / newH
      camera.updateProjectionMatrix()
      renderer.setSize(newW, newH)
    })
    ro.observe(mount)

    return () => {
      ro.disconnect()
      cancelAnimationFrame(frameRef.current)
      renderer.dispose()
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, []) // Only mount once

  // Update colors when cubeState changes
  useEffect(() => {
    if (!groupRef.current) return
    updateCubieColors(cubeState)
  }, [cubeState])

  function buildCubies(group, state) {
    // Remove old cubies
    while (group.children.length) group.remove(group.children[0])
    cubiesRef.current = {}

    const cubieColors = buildCubieColors(state || {})
    const geo = new THREE.BoxGeometry(0.95, 0.95, 0.95)

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const key = `${x},${y},${z}`
          const colors = cubieColors[key] || {}
          const materials = createCubieMaterials(colors)
          const mesh = new THREE.Mesh(geo, materials)
          mesh.position.set(x, y, z)
          mesh.userData.gridPos = { x, y, z }
          group.add(mesh)
          cubiesRef.current[key] = { mesh, colors: { ...colors } }
        }
      }
    }
  }

  function updateCubieColors(state) {
    if (!state) return
    const cubieColors = buildCubieColors(state)
    for (const [key, data] of Object.entries(cubiesRef.current)) {
      const newColors = cubieColors[key]
      if (!newColors) continue
      data.colors = { ...newColors }
      const materials = createCubieMaterials(newColors)
      data.mesh.material = materials
    }
  }

  // Apply a single move with animation
  const applyMove = useCallback((move, onComplete) => {
    if (!groupRef.current || animatingRef.current) {
      if (onComplete) onComplete()
      return
    }

    const notation = move.notation
    const face = notation[0]
    const mod = notation.length === 1 ? 1 : notation[1] === "'" ? -1 : 2

    // Determine which axis and layer
    const axisMap = {
      U: { axis: 'y', layer: 1  },
      D: { axis: 'y', layer: -1 },
      R: { axis: 'x', layer: 1  },
      L: { axis: 'x', layer: -1 },
      F: { axis: 'z', layer: 1  },
      B: { axis: 'z', layer: -1 },
    }
    const { axis, layer } = axisMap[face] || {}
    if (!axis) { if (onComplete) onComplete(); return }

    // Find affected cubies
    const affected = Object.values(cubiesRef.current).filter(({ mesh }) => {
      return Math.round(mesh.position[axis]) === layer
    })

    if (affected.length === 0) { if (onComplete) onComplete(); return }

    // Create a temporary pivot group for rotation
    const pivot = new THREE.Group()
    groupRef.current.add(pivot)
    affected.forEach(({ mesh }) => {
      groupRef.current.remove(mesh)
      pivot.add(mesh)
    })

    // Target angle: 90° * direction (or 180° for mod 2)
    const angle = (Math.PI / 2) * (mod === 2 ? 2 : 1) * (face === 'D' || face === 'L' || face === 'B' ? 1 : -1) * (mod === -1 ? -1 : 1)
    const startAngle = 0
    const duration = mod === 2 ? speed * 1.5 : speed
    const startTime = performance.now()

    animatingRef.current = true

    function animFrame() {
      const elapsed = performance.now() - startTime
      const t = Math.min(elapsed / duration, 1)
      const eased = t < 0.5 ? 2*t*t : -1+(4-2*t)*t // ease-in-out

      const currentAngle = startAngle + angle * eased
      pivot.rotation[axis] = currentAngle

      if (t < 1) {
        requestAnimationFrame(animFrame)
      } else {
        pivot.rotation[axis] = angle

        // Apply final rotation and re-parent
        pivot.updateMatrixWorld()
        affected.forEach(({ mesh }) => {
          mesh.applyMatrix4(pivot.matrixWorld)
          pivot.remove(mesh)
          groupRef.current.add(mesh)

          // Round position to avoid float errors
          mesh.position.x = Math.round(mesh.position.x)
          mesh.position.y = Math.round(mesh.position.y)
          mesh.position.z = Math.round(mesh.position.z)

          // Update grid position tracking
          const gp = mesh.position
          mesh.userData.gridPos = { x: gp.x, y: gp.y, z: gp.z }
        })

        groupRef.current.remove(pivot)
        animatingRef.current = false

        // Rebuild key mapping
        const newCubies = {}
        for (const data of Object.values(cubiesRef.current)) {
          const gp = data.mesh.userData.gridPos || data.mesh.position
          const key = `${Math.round(gp.x)},${Math.round(gp.y)},${Math.round(gp.z)}`
          newCubies[key] = data
        }
        cubiesRef.current = newCubies

        if (onComplete) onComplete()
      }
    }

    requestAnimationFrame(animFrame)
  }, [speed])

  // Expose applyMove and reset to parent
  useImperativeHandle(ref, () => ({
    applyMove,
    resetColors: (state) => {
      if (groupRef.current) {
        buildCubies(groupRef.current, state)
      }
    }
  }), [applyMove])

  // Orbit controls — mouse
  function handleMouseDown(e) {
    orbitRef.current.active = true
    orbitRef.current.lastX = e.clientX
    orbitRef.current.lastY = e.clientY
  }

  function handleMouseMove(e) {
    if (!orbitRef.current.active || !groupRef.current) return
    const dx = e.clientX - orbitRef.current.lastX
    const dy = e.clientY - orbitRef.current.lastY
    orbitRef.current.rotY += dx * 0.01
    orbitRef.current.rotX += dy * 0.01
    orbitRef.current.rotX = Math.max(-Math.PI/2, Math.min(Math.PI/2, orbitRef.current.rotX))
    groupRef.current.rotation.y = orbitRef.current.rotY
    groupRef.current.rotation.x = orbitRef.current.rotX
    orbitRef.current.lastX = e.clientX
    orbitRef.current.lastY = e.clientY
  }

  function handleMouseUp() {
    orbitRef.current.active = false
  }

  // Orbit controls — touch
  function handleTouchStart(e) {
    if (e.touches.length === 1) {
      orbitRef.current.active = true
      orbitRef.current.lastX = e.touches[0].clientX
      orbitRef.current.lastY = e.touches[0].clientY
    }
  }

  function handleTouchMove(e) {
    e.preventDefault()
    if (e.touches.length === 1 && orbitRef.current.active && groupRef.current) {
      const dx = e.touches[0].clientX - orbitRef.current.lastX
      const dy = e.touches[0].clientY - orbitRef.current.lastY
      orbitRef.current.rotY += dx * 0.01
      orbitRef.current.rotX += dy * 0.01
      orbitRef.current.rotX = Math.max(-Math.PI/2, Math.min(Math.PI/2, orbitRef.current.rotX))
      groupRef.current.rotation.y = orbitRef.current.rotY
      groupRef.current.rotation.x = orbitRef.current.rotX
      orbitRef.current.lastX = e.touches[0].clientX
      orbitRef.current.lastY = e.touches[0].clientY
    }
  }

  function handleTouchEnd() {
    orbitRef.current.active = false
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    />
  )
})

export default Cube3D
