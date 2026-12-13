import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { usePortfolio } from '../context/portfolioStore'
import './GlobalParticleBackground.css'

const formations = [
  'drift',
  'network',
  'cube',
  'hexagon',
  'triangles',
  'polygon',
  'sphere',
  'dna',
  'torus',
  'abstract',
  'explosion',
  'gather',
  'symbols',
]

const formationDurations = {
  drift: [5200, 7600],
  network: [4700, 6800],
  cube: [4200, 5900],
  hexagon: [4200, 5700],
  triangles: [4300, 6000],
  polygon: [4400, 6100],
  sphere: [4800, 6800],
  dna: [4300, 5900],
  torus: [4600, 6500],
  abstract: [4300, 6200],
  explosion: [1300, 2200],
  gather: [2600, 3900],
  symbols: [3000, 4600],
}

const glyphs = ['✦', '⚡', '⬡', '◈', '△', '◇', '✧']
const particlePalette = [
  { dark: [74, 139, 255], light: [31, 91, 174] },
  { dark: [47, 229, 255], light: [12, 129, 158] },
  { dark: [155, 94, 255], light: [105, 61, 180] },
  { dark: [122, 91, 255], light: [77, 65, 172] },
  { dark: [239, 74, 227], light: [166, 42, 155] },
  { dark: [255, 91, 167], light: [184, 46, 103] },
  { dark: [255, 83, 91], light: [183, 41, 52] },
  { dark: [255, 142, 70], light: [186, 87, 30] },
  { dark: [255, 198, 71], light: [170, 123, 27] },
  { dark: [255, 225, 125], light: [156, 123, 44] },
  { dark: [255, 174, 76], light: [177, 101, 34] },
  { dark: [58, 231, 155], light: [24, 132, 82] },
  { dark: [245, 249, 255], light: [54, 68, 87] },
]
const edgeNames = ['top', 'right', 'bottom', 'left']
const randomColorIndex = () => Math.floor(Math.random() * particlePalette.length)
const cubeVertices = [
  [-0.62, -0.62, -0.62],
  [0.62, -0.62, -0.62],
  [0.62, 0.62, -0.62],
  [-0.62, 0.62, -0.62],
  [-0.62, -0.62, 0.62],
  [0.62, -0.62, 0.62],
  [0.62, 0.62, 0.62],
  [-0.62, 0.62, 0.62],
]
const cubeEdges = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
]
const randomBetween = (minimum, maximum) => minimum + Math.random() * (maximum - minimum)

function createParticle() {
  const colorIndex = randomColorIndex()
  const color = [...particlePalette[colorIndex].dark]
  return {
    x: randomBetween(-1.35, 1.35),
    y: randomBetween(-1.35, 1.35),
    z: randomBetween(-1, 1),
    vx: 0,
    vy: 0,
    vz: 0,
    radius: randomBetween(0.65, 1.8),
    alpha: randomBetween(0.25, 0.82),
    phase: Math.random() * Math.PI * 2,
    speed: randomBetween(0.35, 1.1),
    color,
    colorIndex,
    targetColorIndex: colorIndex,
    glow: Math.random() < 0.13,
    attract: Math.random() < 0.28,
    glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
    flash: 0,
    flashColorIndex: colorIndex,
    reactionToken: 0,
    waveToken: 0,
  }
}

function shuffle(items) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function createSymbolTargets(count, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.min(900, Math.max(420, Math.floor(width)))
  canvas.height = Math.min(480, Math.max(250, Math.floor(height * 0.65)))
  const context = canvas.getContext('2d')
  if (!context) return null

  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = `${Math.max(48, Math.min(132, canvas.height * 0.36))}px "Segoe UI Symbol", "Apple Symbols", sans-serif`
  glyphs.slice(0, 5).forEach((glyph, index) => {
    context.fillText(glyph, canvas.width * (0.12 + index * 0.19), canvas.height * 0.5)
  })

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  const points = []
  for (let y = 0; y < canvas.height; y += 5) {
    for (let x = 0; x < canvas.width; x += 5) {
      if (data[(y * canvas.width + x) * 4 + 3] > 100) points.push([x, y])
    }
  }
  if (!points.length) return null

  return Array.from({ length: count }, (_, index) => {
    const [x, y] = points[Math.floor(index * points.length / count)]
    return {
      x: (x / canvas.width - 0.5) * 1.9,
      y: (y / canvas.height - 0.5) * 1.25,
      z: randomBetween(-0.15, 0.15),
    }
  })
}

function createNameTargets(count, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(260, Math.floor(Math.min(width * 0.88, 1100)))
  const fontSize = Math.min(88, canvas.width / 8.9)
  canvas.height = Math.ceil(fontSize * 1.5)
  const context = canvas.getContext('2d')
  if (!context) return null

  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = `600 ${fontSize}px "Space Grotesk", Arial, sans-serif`
  context.fillText('Prabhat Kumar Rana', canvas.width / 2, canvas.height / 2, canvas.width - 12)

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  const points = []
  for (let y = 0; y < canvas.height; y += 3) {
    for (let x = 0; x < canvas.width; x += 3) {
      if (data[(y * canvas.width + x) * 4 + 3] > 80) points.push([x, y])
    }
  }
  if (!points.length) return null

  const verticalScale = fontSize / Math.max(height * 0.42, 1)
  return Array.from({ length: count }, (_, index) => {
    const [x, y] = points[Math.floor(index * points.length / count)]
    return {
      x: (x / canvas.width - 0.5) * 1.8,
      y: (y / canvas.height - 0.5) * verticalScale,
      z: randomBetween(-0.04, 0.04),
    }
  })
}

function createTargets(formation, particles, width, height) {
  const count = particles.length
  if (formation === 'symbols') {
    const targets = createSymbolTargets(count, width, height)
    if (targets) return targets
  }

  const columns = Math.max(8, Math.ceil(Math.sqrt(count * Math.max(width / height, 0.65))))
  const rows = Math.ceil(count / columns)
  const hexVertices = Array.from({ length: 12 }, (_, index) => {
    const layer = index < 6 ? -0.38 : 0.38
    const angle = (index % 6) * Math.PI / 3
    return [Math.cos(angle) * 0.62, Math.sin(angle) * 0.62, layer]
  })
  const hexEdges = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
    [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 6],
    [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11],
  ]

  return particles.map((particle, index) => {
    let x = randomBetween(-1.2, 1.2)
    let y = randomBetween(-1.2, 1.2)
    let z = randomBetween(-1, 1)

    if (formation === 'network') {
      const column = index % columns
      const row = Math.floor(index / columns)
      x = (column / Math.max(columns - 1, 1) - 0.5) * 1.9 + randomBetween(-0.04, 0.04)
      y = (row / Math.max(rows - 1, 1) - 0.5) * 1.3 + randomBetween(-0.04, 0.04)
      z = randomBetween(-0.35, 0.35)
    } else if (formation === 'cube' || formation === 'hexagon') {
      const edges = formation === 'cube' ? cubeEdges : hexEdges
      const vertices = formation === 'cube' ? cubeVertices : hexVertices
      const edgeProgress = (index / count) * edges.length
      const edge = edges[Math.floor(edgeProgress) % edges.length]
      const amount = edgeProgress - Math.floor(edgeProgress)
      ;[x, y, z] = vertices[edge[0]].map((start, axis) => start + (vertices[edge[1]][axis] - start) * amount)
    } else if (formation === 'triangles') {
      let a = Math.sqrt((index + 0.5) / count)
      let b = ((index * 0.61803398875) % 1) * a
      if (a + b > 1) {
        a = 1 - a
        b = 1 - b
      }
      x = (a - b) * 1.12
      y = (a + b) * 0.86 - 0.72
      z = randomBetween(-0.22, 0.22)
    } else if (formation === 'polygon') {
      const ring = index % 5
      const pointsPerRing = Math.ceil(count / 5)
      const progress = (Math.floor(index / 5) / pointsPerRing) * 9
      const side = Math.floor(progress) % 9
      const amount = progress - Math.floor(progress)
      const radius = 0.27 + ring * 0.13
      const firstAngle = side * Math.PI * 2 / 9
      const secondAngle = (side + 1) * Math.PI * 2 / 9
      x = (Math.cos(firstAngle) + (Math.cos(secondAngle) - Math.cos(firstAngle)) * amount) * radius
      y = (Math.sin(firstAngle) + (Math.sin(secondAngle) - Math.sin(firstAngle)) * amount) * radius
      z = (ring - 2) * 0.15
    } else if (formation === 'sphere') {
      const vertical = 1 - 2 * (index + 0.5) / count
      const radius = Math.sqrt(1 - vertical * vertical)
      const angle = index * Math.PI * (3 - Math.sqrt(5))
      x = Math.cos(angle) * radius * 0.78
      y = vertical * 0.78
      z = Math.sin(angle) * radius * 0.78
    } else if (formation === 'dna') {
      const strand = index % 2
      const strandIndex = Math.floor(index / 2)
      const strandCount = Math.ceil(count / 2)
      const progress = strandIndex / Math.max(strandCount - 1, 1)
      const angle = progress * Math.PI * 8 + strand * Math.PI
      x = Math.cos(angle) * 0.55
      y = progress * 1.65 - 0.82
      z = Math.sin(angle) * 0.55
      if (index % 20 === 0) {
        x *= 0.25
        z *= 0.25
      }
    } else if (formation === 'torus') {
      const around = (index / count) * Math.PI * 2 * 5
      const tube = index * 2.399963229728653
      const radius = 0.49 + Math.cos(tube) * 0.2
      x = Math.cos(around) * radius
      y = Math.sin(around) * radius
      z = Math.sin(tube) * 0.2
    } else if (formation === 'abstract') {
      const angle = (index / count) * Math.PI * 6
      x = (Math.sin(angle) + 2 * Math.sin(angle * 2)) * 0.27
      y = (Math.cos(angle) - 2 * Math.cos(angle * 2)) * 0.23
      z = Math.sin(angle * 3) * 0.42
    } else if (formation === 'gather') {
      const angle = index * 2.399963229728653
      const radius = 0.1 + (index / count) * 0.22
      x = Math.cos(angle) * radius
      y = Math.sin(angle) * radius
      z = randomBetween(-0.18, 0.18)
    } else if (formation === 'explosion') {
      const angle = Math.random() * Math.PI * 2
      const radius = randomBetween(0.7, 1.9)
      x = particle.x + Math.cos(angle) * radius
      y = particle.y + Math.sin(angle) * radius
      z = particle.z + randomBetween(-0.8, 0.8)
    }

    return { x, y, z }
  })
}

function GlobalParticleBackground({ introActive = false, active = true }) {
  const canvasRef = useRef(null)
  const edgeCanvasRef = useRef(null)
  const introActiveRef = useRef(introActive)
  const reducedMotion = useReducedMotion()
  const { theme } = usePortfolio()

  useEffect(() => {
    introActiveRef.current = introActive
  }, [introActive])

  useEffect(() => {
    if (!active) return undefined
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    const edgeCanvas = edgeCanvasRef.current
    const edgeContext = edgeCanvas?.getContext('2d', { alpha: true })
    if (!canvas || !context) return undefined

    const pointer = { x: 0, y: 0, active: false, touching: false }
    let width = 0
    let height = 0
    let particles = []
    let targets = []
    let networkGrid = []
    let introTargets = []
    let introWasActive = introActiveRef.current && !reducedMotion
    let animationFrame = 0
    let resizeTimer = 0
    let lastFrameTime = 0
    let elapsed = 0
    let formationStartedAt = 0
    let nextFormationAt = 0
    let currentFormation = reducedMotion ? 'network' : 'drift'
    let formationQueue = shuffle(formations.filter(name => name !== currentFormation))
    let burst = null
    let activeWaves = []
    let pendingReactions = []
    let sparkBursts = []
    let edgeStreams = []
    let perimeterStreams = []
    let edgeTwinkles = []
    let currentConnections = []
    let nextChainAt = 0
    let nextWaveAt = 0
    let nextSparkAt = 0
    let eventSequence = 0
    let slowFrames = 0

    const particleCount = () => {
      const mobile = window.matchMedia('(max-width: 680px), (pointer: coarse)').matches
      const hardwareThreads = navigator.hardwareConcurrency || 6
      const maximum = mobile ? 100 : hardwareThreads <= 2 ? 120 : hardwareThreads <= 4 ? 170 : 220
      const minimum = mobile ? 64 : 96
      const density = mobile ? 5600 : 6200
      return Math.max(minimum, Math.min(maximum, Math.round(width * height / density)))
    }

    const durationFor = formation => {
      const [minimum, maximum] = formationDurations[formation]
      return randomBetween(minimum, maximum)
    }

    const setFormation = (formation, now) => {
      currentFormation = formation
      formationStartedAt = now
      targets = createTargets(formation, particles, width, height)
      const paletteOffset = randomColorIndex()
      const paletteDirection = Math.random() < 0.5 ? 1 : -1
      particles.forEach((particle, index) => {
        const step = Math.floor(index / particles.length * particlePalette.length)
        particle.targetColorIndex = (paletteOffset + paletteDirection * step + particlePalette.length) % particlePalette.length
      })
      nextFormationAt = now + durationFor(formation)
      canvas.dataset.formation = formation
    }

    const nextFormation = () => {
      if (currentFormation === 'explosion') {
        formationQueue = formationQueue.filter(name => name !== 'gather')
        return 'gather'
      }
      if (!formationQueue.length) formationQueue = shuffle(formations.filter(name => name !== currentFormation))
      let next = formationQueue.pop()
      while (next === currentFormation && formationQueue.length) next = formationQueue.pop()
      return next || 'network'
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const mobile = window.matchMedia('(max-width: 680px), (pointer: coarse)').matches
      const hardwareThreads = navigator.hardwareConcurrency || 6
      const ratio = Math.min(window.devicePixelRatio || 1, mobile || hardwareThreads <= 4 ? 1 : 1.25)
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      if (edgeCanvas && edgeContext) {
        edgeCanvas.width = Math.max(1, Math.round(width * ratio))
        edgeCanvas.height = Math.max(1, Math.round(height * ratio))
        edgeCanvas.style.width = `${width}px`
        edgeCanvas.style.height = `${height}px`
        edgeContext.setTransform(ratio, 0, 0, ratio, 0, 0)
        edgeContext.clearRect(0, 0, width, height)
      }
      const floorColumns = Math.max(14, Math.min(34, Math.ceil(width / 46)))
      const floorRows = Math.max(9, Math.min(15, Math.ceil(height / 72)))
      const horizon = height * 0.39
      networkGrid = Array.from({ length: floorRows + 1 }, (_, row) => {
        const depth = row / floorRows
        const spread = 0.58 + depth * 1.18
        const y = horizon + Math.pow(depth, 1.65) * height * 0.68
        return Array.from({ length: floorColumns + 1 }, (_, column) => {
          const lane = column / floorColumns * 2 - 1
          return {
            x: width * (0.5 + lane * spread),
            y,
            depth,
            phase: (row * 17 + column * 23) * 0.71,
          }
        })
      })
      particles = Array.from({ length: particleCount() }, createParticle)
      targets = createTargets(currentFormation, particles, width, height)
      if (introWasActive) {
        introTargets = createNameTargets(particles.length, width, height) || targets
        particles.forEach((particle, index) => {
          particle.targetColorIndex = index % 7 === 0 ? 5 : 1
          particle.color = [...particlePalette[particle.targetColorIndex][theme === 'light' ? 'light' : 'dark']]
        })
      }
      if (!nextFormationAt && !reducedMotion) nextFormationAt = performance.now() + randomBetween(3000, 4800)
      if (reducedMotion) {
        particles.forEach((particle, index) => Object.assign(particle, targets[index]))
      }
      canvas.dataset.particles = String(particles.length)
      canvas.dataset.formation = currentFormation
      lastFrameTime = 0
    }

    const project = (particle, rotation) => {
      let { x, y, z } = particle
      const cosine = Math.cos(rotation)
      const sine = Math.sin(rotation)
      const rotatedX = x * cosine - z * sine
      z = x * sine + z * cosine
      x = rotatedX
      const tilt = Math.sin(rotation * 0.65) * 0.12
      const rotatedY = y * Math.cos(tilt) - z * Math.sin(tilt)
      z = y * Math.sin(tilt) + z * Math.cos(tilt)
      y = rotatedY
      const depth = Math.max(0, Math.min(1, (z + 1) / 2))
      const scale = 0.72 + depth * 0.68
      const parallaxX = pointer.active ? (pointer.x / width - 0.5) * 0.08 * depth : 0
      const parallaxY = pointer.active ? (pointer.y / height - 0.5) * 0.06 * depth : 0
      return {
        x: width / 2 + (x + parallaxX) * width * 0.42 * scale,
        y: height / 2 + (y + parallaxY) * height * 0.42 * scale,
        scale,
        depth,
      }
    }

    const drawConnections = points => {
      const connectionDistance = ['network', 'cube', 'hexagon', 'triangles', 'polygon', 'sphere', 'dna', 'torus'].includes(currentFormation) ? 118 : 82
      const cellSize = connectionDistance
      const cells = new Map()
      const paths = Array.from({ length: particlePalette.length * 4 }, () => [])
      const connections = Array.from({ length: points.length }, () => [])
      points.forEach((point, index) => {
        const cellX = Math.floor(point.x / cellSize)
        const cellY = Math.floor(point.y / cellSize)
        const key = `${cellX}:${cellY}`
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(index)
      })

      points.forEach((point, index) => {
        const cellX = Math.floor(point.x / cellSize)
        const cellY = Math.floor(point.y / cellSize)
        for (let x = cellX - 1; x <= cellX + 1; x += 1) {
          for (let y = cellY - 1; y <= cellY + 1; y += 1) {
            const neighbors = cells.get(`${x}:${y}`)
            if (!neighbors) continue
            neighbors.forEach(neighborIndex => {
              if (neighborIndex <= index) return
              const neighbor = points[neighborIndex]
              const dx = point.x - neighbor.x
              const dy = point.y - neighbor.y
              const distance = Math.sqrt(dx * dx + dy * dy)
              if (distance >= connectionDistance) return
              const depthAlpha = 0.3 + Math.min(point.depth, neighbor.depth) * 0.7
              const alpha = (1 - distance / connectionDistance) * 0.16 * depthAlpha
              const brightness = Math.min(3, Math.floor(alpha / 0.04))
              const colorIndex = particles[index].targetColorIndex
              paths[colorIndex * 4 + brightness].push(point.x, point.y, neighbor.x, neighbor.y)
              if (connections[index].length < 8 && connections[neighborIndex].length < 8) {
                connections[index].push(neighborIndex)
                connections[neighborIndex].push(index)
              }
            })
          }
        }
      })
      paths.forEach((lines, brightness) => {
        if (!lines.length) return
        const colorIndex = Math.floor(brightness / 4)
        const lightPalette = theme === 'light' ? particlePalette[colorIndex].light : particlePalette[colorIndex].dark
        const rgb = lightPalette.join(', ')
        context.beginPath()
        for (let index = 0; index < lines.length; index += 4) {
          context.moveTo(lines[index], lines[index + 1])
          context.lineTo(lines[index + 2], lines[index + 3])
        }
        context.strokeStyle = `rgba(${rgb}, ${(brightness % 4 + 1) * 0.035})`
        context.lineWidth = 0.7 + (brightness % 4) * 0.12
        context.stroke()
      })
      return connections
    }

    const drawNetworkFloor = () => {
      if (networkGrid.length < 2) return
      const rows = networkGrid.length - 1
      const columns = networkGrid[0].length - 1
      const points = networkGrid.map(row => row.map(point => ({
        ...point,
        x: point.x + Math.sin(elapsed * 0.32 + point.phase) * point.depth * 2.4,
        y: point.y + Math.cos(elapsed * 0.27 + point.phase) * point.depth * 1.5,
      })))

      for (let row = 0; row <= rows; row += 1) {
        const depth = row / rows
        const colorIndex = row < rows * 0.22 ? 5 : row % 5 === 0 ? 0 : 1
        const rgb = (theme === 'light' ? particlePalette[colorIndex].light : particlePalette[colorIndex].dark).join(', ')
        context.beginPath()
        for (let column = 0; column <= columns; column += 1) {
          const point = points[row][column]
          if (column === 0) context.moveTo(point.x, point.y)
          else context.lineTo(point.x, point.y)
        }
        context.strokeStyle = `rgba(${rgb}, ${0.055 + depth * 0.12})`
        context.lineWidth = 0.55 + depth * 0.65
        context.stroke()
      }

      for (let row = 0; row < rows; row += 1) {
        const depth = (row + 0.5) / rows
        const colorIndex = row < rows * 0.2 ? 5 : row % 6 === 0 ? 0 : 1
        const rgb = (theme === 'light' ? particlePalette[colorIndex].light : particlePalette[colorIndex].dark).join(', ')
        context.beginPath()
        for (let column = 0; column <= columns; column += 1) {
          const start = points[row][column]
          const end = points[row + 1][column]
          context.moveTo(start.x, start.y)
          context.lineTo(end.x, end.y)
          if (column < columns) {
            const diagonalStart = (row + column) % 2 === 0 ? start : points[row][column + 1]
            const diagonalEnd = (row + column) % 2 === 0 ? points[row + 1][column + 1] : end
            context.moveTo(diagonalStart.x, diagonalStart.y)
            context.lineTo(diagonalEnd.x, diagonalEnd.y)
          }
        }
        context.strokeStyle = `rgba(${rgb}, ${0.035 + depth * 0.075})`
        context.lineWidth = 0.5 + depth * 0.55
        context.stroke()
      }

      points.forEach((row, rowIndex) => {
        row.forEach((point, columnIndex) => {
          const accent = (rowIndex * 7 + columnIndex * 13) % 11 === 0
          const colorIndex = accent || rowIndex < rows * 0.22 ? 5 : 1
          const palette = theme === 'light' ? particlePalette[colorIndex].light : particlePalette[colorIndex].dark
          const pulse = 0.5 + Math.sin(elapsed * 1.35 + point.phase) * 0.5
          const radius = (0.55 + point.depth * 1.25) * (accent ? 1.25 : 1)
          context.beginPath()
          context.arc(point.x, point.y, radius, 0, Math.PI * 2)
          context.fillStyle = `rgba(${palette.join(', ')}, ${(0.2 + point.depth * 0.32) * (0.55 + pulse * 0.45)})`
          if (accent || (rowIndex + columnIndex) % 5 === 0) {
            context.shadowColor = `rgba(${palette.join(', ')}, ${0.45 + pulse * 0.4})`
            context.shadowBlur = 3 + point.depth * 5
          } else {
            context.shadowBlur = 0
          }
          context.fill()
        })
      })
      context.shadowBlur = 0
    }

    const scheduleReaction = (particleIndex, colorIndex, at, token, depth = 0) => {
      const particle = particles[particleIndex]
      if (!particle || particle.reactionToken === token) return
      particle.reactionToken = token
      pendingReactions.push({ particleIndex, colorIndex, at, token, depth })
    }

    const createWave = (now, center) => {
      const modes = ['line', 'line', 'circle']
      const kind = center ? 'circle' : modes[Math.floor(Math.random() * modes.length)]
      const angles = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]
      activeWaves.push({
        id: ++eventSequence,
        kind,
        x: center?.x ?? randomBetween(0, width),
        y: center?.y ?? randomBetween(0, height),
        angle: angles[Math.floor(Math.random() * angles.length)],
        direction: Math.random() < 0.5 ? -1 : 1,
        colorIndex: randomColorIndex(),
        startedAt: now,
        duration: randomBetween(2400, 4200),
        band: randomBetween(0.045, 0.075),
      })
      if (activeWaves.length > 5) activeWaves.shift()
    }

    const drawWaves = (points, now) => {
      activeWaves = activeWaves.filter(wave => now - wave.startedAt < wave.duration + 650)
      activeWaves.forEach(wave => {
        const progress = Math.max(0, Math.min(1.25, (now - wave.startedAt) / wave.duration))
        const span = wave.kind === 'circle' ? 1.05 : Math.abs(Math.cos(wave.angle)) + Math.abs(Math.sin(wave.angle))
        const front = progress * span
        points.forEach((point, index) => {
          const x = point.x / width - 0.5
          const y = point.y / height - 0.5
          const distance = wave.kind === 'circle'
            ? Math.hypot((point.x - wave.x) / width, (point.y - wave.y) / height)
            : span / 2 + wave.direction * (x * Math.cos(wave.angle) + y * Math.sin(wave.angle))
          const distanceFromFront = Math.abs(distance - front)
          if (distanceFromFront > wave.band * 2.4) return
          const intensity = Math.exp(-((distanceFromFront / wave.band) ** 2) * 1.6) * 0.8
          const particle = particles[index]
          particle.flash = Math.max(particle.flash, intensity)
          particle.flashColorIndex = wave.colorIndex
          if (intensity > 0.42 && particle.waveToken !== wave.id) {
            particle.waveToken = wave.id
            particle.targetColorIndex = wave.colorIndex
            scheduleReaction(index, wave.colorIndex, now + randomBetween(25, 115), wave.id)
          }
        })
      })
    }

    const processReactions = (connections, now) => {
      for (let index = 0; index < pendingReactions.length;) {
        const reaction = pendingReactions[index]
        if (reaction.at > now) {
          index += 1
          continue
        }
        pendingReactions.splice(index, 1)
        const particle = particles[reaction.particleIndex]
        if (!particle) continue
        particle.flash = Math.max(particle.flash, randomBetween(0.72, 1))
        particle.flashColorIndex = reaction.colorIndex
        particle.targetColorIndex = reaction.colorIndex
        if (reaction.depth >= 6) continue

        const neighbors = shuffle(connections[reaction.particleIndex] || []).slice(0, Math.floor(randomBetween(1, 4)))
        neighbors.forEach((neighborIndex, neighborNumber) => {
          const colorIndex = Math.random() < 0.24 ? randomColorIndex() : reaction.colorIndex
          scheduleReaction(
            neighborIndex,
            colorIndex,
            now + randomBetween(75, 235) * (neighborNumber + 1),
            reaction.token,
            reaction.depth + 1,
          )
        })
      }
    }

    const edgePosition = (edge, progress) => {
      if (edge === 'top') return { x: progress * width, y: 1.5 }
      if (edge === 'right') return { x: width - 1.5, y: progress * height }
      if (edge === 'bottom') return { x: (1 - progress) * width, y: height - 1.5 }
      return { x: 1.5, y: (1 - progress) * height }
    }

    const drawEdgeLighting = (edgeContext, now) => {
      edgeContext.clearRect(0, 0, width, height)
      edgeContext.save()
      edgeContext.globalAlpha = 1
      edgeContext.shadowBlur = 0
      edgeContext.lineWidth = 0.7
      edgeContext.strokeStyle = theme === 'light' ? 'rgba(42, 75, 104, .16)' : 'rgba(205, 230, 255, .17)'
      edgeContext.strokeRect(0.5, 0.5, Math.max(0, width - 1), Math.max(0, height - 1))

      edgeStreams.forEach(stream => {
        const horizontal = stream.edge === 'top' || stream.edge === 'bottom'
        const edgeLength = horizontal ? width : height
        const progress = ((stream.offset + now / 1000 * stream.speed * stream.direction / edgeLength) % 1 + 1) % 1
        const center = progress * edgeLength
        const halfLength = Math.min(edgeLength * 0.12, stream.length / 2)
        const start = Math.max(0, center - halfLength)
        const end = Math.min(edgeLength, center + halfLength)
        if (end <= start) return
        const point = edgePosition(stream.edge, center / edgeLength)
        const rgb = (theme === 'light' ? particlePalette[stream.colorIndex].light : particlePalette[stream.colorIndex].dark).join(', ')
        const gradient = horizontal
          ? edgeContext.createLinearGradient(start, point.y, end, point.y)
          : edgeContext.createLinearGradient(point.x, start, point.x, end)
        const peak = Math.min(0.98, Math.max(0.02, (center - start) / (end - start)))
        gradient.addColorStop(0, `rgba(${rgb}, 0)`)
        gradient.addColorStop(peak, `rgba(${rgb}, ${stream.alpha})`)
        gradient.addColorStop(1, `rgba(${rgb}, 0)`)
        edgeContext.beginPath()
        if (horizontal) {
          edgeContext.moveTo(start, point.y)
          edgeContext.lineTo(end, point.y)
        } else {
          edgeContext.moveTo(point.x, start)
          edgeContext.lineTo(point.x, end)
        }
        edgeContext.strokeStyle = gradient
        edgeContext.lineWidth = 4
        edgeContext.shadowColor = `rgba(${rgb}, ${stream.alpha})`
        edgeContext.shadowBlur = 10
        edgeContext.stroke()
        edgeContext.lineWidth = 1.1
        edgeContext.stroke()
        edgeContext.shadowBlur = 0
      })

      const perimeter = width * 2 + height * 2
      perimeterStreams.forEach(stream => {
        const distance = ((stream.offset * perimeter + now / 1000 * stream.speed * stream.direction) % perimeter + perimeter) % perimeter
        let x
        let y
        if (distance < width) {
          x = distance
          y = 1.5
        } else if (distance < width + height) {
          x = width - 1.5
          y = distance - width
        } else if (distance < width * 2 + height) {
          x = width - (distance - width - height)
          y = height - 1.5
        } else {
          x = 1.5
          y = height - (distance - width * 2 - height)
        }
        const rgb = (theme === 'light' ? particlePalette[stream.colorIndex].light : particlePalette[stream.colorIndex].dark).join(', ')
        edgeContext.beginPath()
        edgeContext.arc(x, y, stream.radius, 0, Math.PI * 2)
        edgeContext.fillStyle = `rgba(${rgb}, ${stream.alpha})`
        edgeContext.shadowColor = `rgba(${rgb}, .95)`
        edgeContext.shadowBlur = 12
        edgeContext.fill()
        edgeContext.shadowBlur = 0
      })

      edgeTwinkles.forEach(twinkle => {
        if (now >= twinkle.nextAt) {
          twinkle.edge = edgeNames[Math.floor(Math.random() * edgeNames.length)]
          twinkle.progress = Math.random()
          twinkle.colorIndex = randomColorIndex()
          twinkle.phase = Math.random() * Math.PI * 2
          twinkle.nextAt = now + randomBetween(420, 1600)
        }
        const intensity = Math.max(0, Math.sin(now / twinkle.period + twinkle.phase)) ** 7
        if (intensity < 0.12) return
        const point = edgePosition(twinkle.edge, twinkle.progress)
        const rgb = (theme === 'light' ? particlePalette[twinkle.colorIndex].light : particlePalette[twinkle.colorIndex].dark).join(', ')
        edgeContext.beginPath()
        edgeContext.arc(point.x, point.y, twinkle.radius, 0, Math.PI * 2)
        edgeContext.fillStyle = `rgba(${rgb}, ${intensity * 0.9})`
        edgeContext.shadowColor = `rgba(${rgb}, ${intensity})`
        edgeContext.shadowBlur = 9
        edgeContext.fill()
        edgeContext.shadowBlur = 0
      })
      edgeContext.restore()
    }

    const drawSparkBursts = now => {
      sparkBursts = sparkBursts.filter(spark => now - spark.startedAt < spark.duration)
      sparkBursts.forEach(spark => {
        const progress = Math.max(0, Math.min(1, (now - spark.startedAt) / spark.duration))
        const fade = Math.sin(Math.PI * progress)
        const rgb = (theme === 'light' ? particlePalette[spark.colorIndex].light : particlePalette[spark.colorIndex].dark).join(', ')
        context.save()
        context.strokeStyle = `rgba(${rgb}, ${fade * 0.65})`
        context.fillStyle = `rgba(${rgb}, ${fade})`
        context.shadowColor = `rgba(${rgb}, ${fade})`
        context.shadowBlur = 12
        context.lineWidth = 1
        for (let ray = 0; ray < spark.rays; ray += 1) {
          const angle = spark.phase + ray * Math.PI * 2 / spark.rays
          const inner = 3 + progress * 5
          const outer = inner + (5 + spark.radius * progress) * (0.65 + Math.sin(ray * 2.1) * 0.2)
          context.beginPath()
          context.moveTo(spark.x + Math.cos(angle) * inner, spark.y + Math.sin(angle) * inner)
          context.lineTo(spark.x + Math.cos(angle) * outer, spark.y + Math.sin(angle) * outer)
          context.stroke()
        }
        context.beginPath()
        context.arc(spark.x, spark.y, Math.max(0.7, 2.2 * fade), 0, Math.PI * 2)
        context.fill()
        context.restore()
      })
    }

    const draw = now => {
      if (document.hidden) {
        animationFrame = 0
        return
      }
      if (lastFrameTime && now - lastFrameTime < 1000 / 30) {
        animationFrame = window.requestAnimationFrame(draw)
        return
      }
      const delta = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.04) : 1 / 60
      lastFrameTime = now
      elapsed += delta

      const showingIntro = introActiveRef.current && !reducedMotion
      if (introWasActive && !showingIntro) {
        introWasActive = false
        targets = createTargets(currentFormation, particles, width, height)
        nextChainAt = now + randomBetween(700, 1600)
        nextWaveAt = now + randomBetween(1200, 2500)
        nextSparkAt = now + randomBetween(500, 1400)
      }
      if (!showingIntro && !reducedMotion && now >= nextFormationAt) setFormation(nextFormation(), now)

      context.globalCompositeOperation = 'destination-out'
      context.fillStyle = 'rgba(0, 0, 0, 0.19)'
      context.fillRect(0, 0, width, height)
      context.globalCompositeOperation = 'source-over'
      drawNetworkFloor()

      const formationElapsed = (now - formationStartedAt) / 1000
      const rotation = ['drift', 'network', 'gather', 'symbols', 'explosion'].includes(currentFormation) ? 0 : formationElapsed * 0.18
      const screenPoints = new Array(particles.length)
      particles.forEach((particle, index) => {
        const target = (showingIntro ? introTargets : targets)[index] || particle
        const targetColor = particlePalette[particle.targetColorIndex][theme === 'light' ? 'light' : 'dark']
        const colorBlend = 1 - Math.exp(-delta * (particle.flash > 0.1 ? 5 : 1.45))
        particle.color = particle.color.map((channel, colorChannel) => channel + (targetColor[colorChannel] - channel) * colorBlend)
        particle.flash *= Math.exp(-delta * 2.5)
        const stiffness = 15 * particle.speed
        particle.vx += (target.x - particle.x) * stiffness * delta
        particle.vy += (target.y - particle.y) * stiffness * delta
        particle.vz += (target.z - particle.z) * stiffness * delta
        const damping = Math.exp(-4.6 * delta)
        particle.vx *= damping
        particle.vy *= damping
        particle.vz *= damping
        if (!reducedMotion) {
          const drift = showingIntro ? 0 : currentFormation === 'drift' ? 0.045 : 0.012
          particle.vx += Math.sin(elapsed * 0.55 + particle.phase) * drift * delta
          particle.vy += Math.cos(elapsed * 0.44 + particle.phase * 1.3) * drift * delta
          particle.x += particle.vx * delta
          particle.y += particle.vy * delta
          particle.z += particle.vz * delta
        }

        const point = project(particle, rotation)
        if (!reducedMotion && pointer.active) {
          const dx = point.x - pointer.x
          const dy = point.y - pointer.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance > 0 && distance < 170) {
            const force = (1 - distance / 170) * (particle.attract ? -0.18 : 0.32) * delta
            particle.vx += dx / distance * force / Math.max(point.scale * width * 0.42, 1)
            particle.vy += dy / distance * force / Math.max(point.scale * height * 0.42, 1)
          }
        }
        screenPoints[index] = point
      })

      currentConnections = drawConnections(screenPoints)
      if (!reducedMotion && !showingIntro) {
        if (now >= nextChainAt) {
          const token = ++eventSequence
          scheduleReaction(Math.floor(Math.random() * particles.length), randomColorIndex(), now, token)
          nextChainAt = now + randomBetween(1900, 3600)
        }
        if (now >= nextWaveAt) {
          createWave(now)
          nextWaveAt = now + randomBetween(3200, 6200)
        }
        if (now >= nextSparkAt) {
          const colorIndex = randomColorIndex()
          sparkBursts.push({
            x: randomBetween(width * 0.08, width * 0.92),
            y: randomBetween(height * 0.08, height * 0.92),
            startedAt: now,
            duration: randomBetween(460, 850),
            rays: Math.floor(randomBetween(5, 10)),
            radius: randomBetween(8, 20),
            phase: randomBetween(0, Math.PI * 2),
            colorIndex,
          })
          nextSparkAt = now + randomBetween(1250, 2700)
        }
        drawWaves(screenPoints, now)
        processReactions(currentConnections, now)
      }

      particles.forEach((particle, index) => {
        const point = screenPoints[index]
        const flashColor = particlePalette[particle.flashColorIndex][theme === 'light' ? 'light' : 'dark']
        const flashMix = particle.flash * 0.74
        const rgb = particle.color
          .map((channel, colorChannel) => Math.round(channel * (1 - flashMix) + flashColor[colorChannel] * flashMix))
          .join(', ')
        const pulse = 1 + Math.sin(elapsed * particle.speed + particle.phase) * 0.2
        const radius = Math.max(0.35, particle.radius * (0.45 + point.depth * 0.75) * pulse)
        context.beginPath()
        context.arc(point.x, point.y, radius, 0, Math.PI * 2)
        context.fillStyle = `rgba(${rgb}, ${Math.min(1, particle.alpha * (0.4 + point.depth * 0.6) + particle.flash * 0.28)})`
        context.shadowColor = `rgba(${rgb}, ${Math.max(particle.glow ? 0.85 : 0.18, particle.flash)})`
        context.shadowBlur = (particle.glow ? 8 : 0) * point.scale + particle.flash * 13 * point.scale
        if (currentFormation === 'symbols' && index % 13 === 0) {
          context.font = `${Math.max(9, radius * 7)}px "Segoe UI Symbol", "Apple Symbols", sans-serif`
          context.textAlign = 'center'
          context.textBaseline = 'middle'
          context.fillText(particle.glyph, point.x, point.y)
        } else {
          context.fill()
        }
      })
      context.shadowBlur = 0

      if (burst && now < burst.until) {
        const progress = Math.max(0, Math.min(1, 1 - (burst.until - now) / 720))
        const rgb = (theme === 'light' ? particlePalette[burst.colorIndex].light : particlePalette[burst.colorIndex].dark).join(', ')
        context.beginPath()
        context.arc(burst.x, burst.y, progress * 230, 0, Math.PI * 2)
        context.strokeStyle = `rgba(${rgb}, ${(1 - progress) * 0.32})`
        context.lineWidth = 1
        context.stroke()
      } else {
        burst = null
      }
      drawSparkBursts(now)
      if (edgeContext) drawEdgeLighting(edgeContext, now)

      if (delta > 0.035) slowFrames += 1
      else slowFrames = Math.max(0, slowFrames - 1)
      if (slowFrames > 90 && particles.length > 150) {
        particles.splice(0, Math.max(1, Math.floor(particles.length * 0.18)))
        targets = createTargets(currentFormation, particles, width, height)
        canvas.dataset.particles = String(particles.length)
        slowFrames = 0
      }

      if (!reducedMotion) animationFrame = window.requestAnimationFrame(draw)
    }

    const onPointerMove = event => {
      if (event.pointerType === 'touch' && !pointer.touching) return
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
    }
    const onPointerDown = event => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
      pointer.touching = event.pointerType === 'touch'
      if (reducedMotion || introActiveRef.current) return
      const now = performance.now()
      const colorIndex = randomColorIndex()
      burst = { x: event.clientX, y: event.clientY, until: now + 720, colorIndex }
      createWave(now, { x: event.clientX, y: event.clientY })
      sparkBursts.push({
        x: event.clientX,
        y: event.clientY,
        startedAt: now,
        duration: 720,
        rays: 10,
        radius: 24,
        phase: randomBetween(0, Math.PI * 2),
        colorIndex,
      })
      particles.forEach(particle => {
        const point = project(particle, 0)
        const dx = point.x - event.clientX
        const dy = point.y - event.clientY
        const distance = Math.sqrt(dx * dx + dy * dy)
        if (distance > 0 && distance < 260) {
          const impulse = (1 - distance / 260) * randomBetween(0.25, 0.65)
          particle.vx += dx / distance * impulse / Math.max(width * 0.42, 1)
          particle.vy += dy / distance * impulse / Math.max(height * 0.42, 1)
        }
      })
    }
    const onPointerUp = event => {
      if (event.pointerType === 'touch') {
        pointer.touching = false
        pointer.active = false
      }
    }
    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
      const now = performance.now()
      edgeStreams = edgeNames.flatMap(edge => [0, 1].map(() => ({
        edge,
        offset: Math.random(),
        direction: Math.random() < 0.5 ? -1 : 1,
        speed: randomBetween(70, 165),
        length: randomBetween(130, 260),
        alpha: randomBetween(0.35, 0.7),
        colorIndex: randomColorIndex(),
      })))
      perimeterStreams = Array.from({ length: 3 }, () => ({
        offset: Math.random(),
        direction: Math.random() < 0.5 ? -1 : 1,
        speed: randomBetween(85, 180),
        radius: randomBetween(1.1, 2.2),
        alpha: randomBetween(0.5, 0.9),
        colorIndex: randomColorIndex(),
      }))
      edgeTwinkles = Array.from({ length: 16 }, () => ({
        edge: edgeNames[Math.floor(Math.random() * edgeNames.length)],
        progress: Math.random(),
        radius: randomBetween(0.8, 1.8),
        period: randomBetween(180, 480),
        phase: randomBetween(0, Math.PI * 2),
        nextAt: now + randomBetween(300, 1800),
        colorIndex: randomColorIndex(),
      }))
      nextChainAt = now + randomBetween(700, 1600)
      nextWaveAt = now + randomBetween(1200, 2500)
      nextSparkAt = now + randomBetween(500, 1400)
      resize()
      if (reducedMotion) draw(performance.now())
      }, 100)
    }
    const clearPointer = event => {
      if (event.relatedTarget === null) pointer.active = false
    }
    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(animationFrame)
        animationFrame = 0
        return
      }
      lastFrameTime = 0
      if (reducedMotion) draw(performance.now())
      else if (!animationFrame) animationFrame = window.requestAnimationFrame(draw)
    }

    resize()
    if (reducedMotion) draw(performance.now())
    else animationFrame = window.requestAnimationFrame(draw)
    window.addEventListener('resize', onResize)
    window.visualViewport?.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerUp, { passive: true })
    window.addEventListener('pointerout', clearPointer)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      window.visualViewport?.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('pointerout', clearPointer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [active, reducedMotion, theme])

  if (!active) return null

  return (
    <>
      <div className={`global-particle-background${introActive ? ' global-particle-intro' : ''}`} aria-hidden="true">
        <canvas ref={canvasRef} className="global-particle-canvas" />
      </div>
      <canvas ref={edgeCanvasRef} className="global-particle-edges" aria-hidden="true" />
    </>
  )
}

export default GlobalParticleBackground
