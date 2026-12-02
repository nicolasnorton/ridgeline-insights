import { useEffect, useRef } from 'react'

interface MossTuft {
  x: number
  y: number
  age: number
  maxAge: number
  scale: number
  angle: number
  palette: number
  hasBloom: boolean
}

const PALETTES = [
  ['rgba(68, 79, 52, 0.75)', 'rgba(92, 102, 69, 0.8)', 'rgba(122, 134, 89, 0.75)'],
  ['rgba(58, 70, 47, 0.75)', 'rgba(84, 96, 65, 0.8)', 'rgba(135, 145, 98, 0.75)'],
  ['rgba(86, 82, 58, 0.75)', 'rgba(110, 106, 76, 0.8)', 'rgba(158, 149, 102, 0.75)'],
]

export function TarnMossCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let disposed = false
    let rafId = 0
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tufts: MossTuft[] = []
    let lastSpawn = 0

    function resize() {
      const parent = canvas!.parentElement
      const w = parent ? parent.clientWidth : window.innerWidth
      const h = parent ? parent.clientHeight : window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas!.width = Math.round(w * dpr)
      canvas!.height = Math.round(h * dpr)
      canvas!.style.width = `${w}px`
      canvas!.style.height = `${h}px`
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function isOverBoulderZone(nx: number, ny: number) {
      const onLeftRock = nx < 0.34 && ny > 0.72
      const onRightRock = nx > 0.66 && ny > 0.7
      const onBottomEdge = ny > 0.84
      return onLeftRock || onRightRock || onBottomEdge
    }

    function spawnTuft(px: number, py: number, spread = 16) {
      if (tufts.length > 140) {
        tufts.shift()
      }
      const jitterX = (Math.random() - 0.5) * spread
      const jitterY = (Math.random() - 0.5) * spread * 0.55
      tufts.push({
        x: px + jitterX,
        y: py + jitterY,
        age: 0,
        maxAge: 300 + Math.random() * 140,
        scale: 0.5 + Math.random() * 0.55,
        angle: (Math.random() - 0.5) * 0.45,
        palette: Math.floor(Math.random() * PALETTES.length),
        hasBloom: Math.random() > 0.7,
      })
    }

    function seedAmbientTufts() {
      const w = canvas!.clientWidth
      const h = canvas!.clientHeight
      if (!w || !h) return
      const anchors = [
        [0.12, 0.81],
        [0.18, 0.86],
        [0.08, 0.88],
        [0.78, 0.82],
        [0.85, 0.78],
        [0.91, 0.86],
      ]
      for (const [ax, ay] of anchors) {
        spawnTuft(ax * w, ay * h, 18)
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (prefersReduced) return
      const rect = canvas!.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return

      const now = performance.now()
      if (now - lastSpawn < 24) return
      lastSpawn = now

      const nx = x / rect.width
      const ny = y / rect.height
      if (isOverBoulderZone(nx, ny)) {
        spawnTuft(x, y, 18)
      }
    }

    function drawTuft(tuft: MossTuft) {
      const growth = Math.min(1, tuft.age / 26)
      const fadeOut = tuft.age > tuft.maxAge - 45 ? Math.max(0, (tuft.maxAge - tuft.age) / 45) : 1
      const alpha = growth * fadeOut
      if (alpha <= 0.01) return

      const colors = PALETTES[tuft.palette]
      ctx!.save()
      ctx!.translate(tuft.x, tuft.y)
      ctx!.rotate(tuft.angle)
      ctx!.globalAlpha = alpha * 0.88

      const s = tuft.scale * (0.45 + 0.55 * growth)

      // Soft organic lichen & moss cluster dots
      ctx!.fillStyle = colors[0]
      ctx!.beginPath()
      ctx!.ellipse(0, 1, 9 * s, 3.6 * s, 0, 0, Math.PI * 2)
      ctx!.fill()

      ctx!.fillStyle = colors[1]
      ctx!.beginPath()
      ctx!.ellipse(-3.5 * s, -0.5 * s, 5 * s, 2.8 * s, -0.2, 0, Math.PI * 2)
      ctx!.ellipse(3.5 * s, -0.2 * s, 4.5 * s, 2.5 * s, 0.2, 0, Math.PI * 2)
      ctx!.fill()

      // Fine soft alpine grass wisps
      for (let b = -2; b <= 2; b++) {
        const bx = b * 2.2 * s
        const bh = (5 + (2 - Math.abs(b)) * 1.8) * s
        ctx!.strokeStyle = colors[2]
        ctx!.lineWidth = 1.05 * s
        ctx!.lineCap = 'round'
        ctx!.beginPath()
        ctx!.moveTo(bx, 0)
        ctx!.quadraticCurveTo(bx + b * 0.6 * s, -bh * 0.55, bx + b * 1.0 * s, -bh)
        ctx!.stroke()
      }

      if (tuft.hasBloom && growth > 0.6) {
        ctx!.fillStyle = tuft.palette === 2 ? '#d6852c' : '#f4e6c4'
        ctx!.beginPath()
        ctx!.arc(1.8 * s, -6.5 * s, 1.5 * s, 0, Math.PI * 2)
        ctx!.fill()
      }

      ctx!.restore()
    }

    function tick() {
      if (disposed) return
      const w = canvas!.clientWidth
      const h = canvas!.clientHeight
      ctx!.clearRect(0, 0, w, h)

      for (let i = tufts.length - 1; i >= 0; i--) {
        const tuft = tufts[i]
        tuft.age += 1
        drawTuft(tuft)
        if (tuft.age >= tuft.maxAge) {
          tufts.splice(i, 1)
        }
      }

      if (tufts.length < 10 && Math.random() > 0.96 && w > 0 && h > 0) {
        const leftSide = Math.random() > 0.5
        const rx = leftSide ? (0.06 + Math.random() * 0.24) * w : (0.7 + Math.random() * 0.24) * w
        const ry = (0.76 + Math.random() * 0.18) * h
        spawnTuft(rx, ry, 16)
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick)
      }
    }

    resize()
    seedAmbientTufts()
    if (prefersReduced) {
      for (const tuft of tufts) {
        tuft.age = 40
        drawTuft(tuft)
      }
    } else {
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[6]"
    />
  )
}
