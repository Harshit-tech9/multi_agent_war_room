import { useRef, useEffect, useCallback } from 'react'
import { AGENT_CONFIG } from '../constants'

// Pentagon layout positions (0-4 for commander, analyst, creative, critic, executor)
const AGENTS = ['commander', 'analyst', 'creative', 'critic', 'executor']

function getPentagonPos(index, cx, cy, r) {
  const angle = (Math.PI * 2 * index) / 5 - Math.PI / 2
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  }
}

export default function NetworkTopology({ agentStatuses, activeEdge }) {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const animRef = useRef(null)
  const activeEdgeRef = useRef(activeEdge)
  const statusesRef = useRef(agentStatuses)

  useEffect(() => { activeEdgeRef.current = activeEdge }, [activeEdge])
  useEffect(() => { statusesRef.current = agentStatuses }, [agentStatuses])

  // Spawn particles when activeEdge changes
  useEffect(() => {
    if (!activeEdge) return
    const canvas = canvasRef.current
    if (!canvas) return
    const { width, height } = canvas
    const cx = width / 2
    const cy = height / 2
    const r = Math.min(width, height) * 0.35

    const fromIdx = AGENTS.indexOf(activeEdge.from)
    const toIdx = AGENTS.indexOf(activeEdge.to)
    if (fromIdx === -1 || toIdx === -1) return

    const from = getPentagonPos(fromIdx, cx, cy, r)
    const to = getPentagonPos(toIdx, cx, cy, r)

    // Spawn 8 particles along the edge
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        from, to,
        progress: i * 0.08,
        speed: 0.008 + Math.random() * 0.006,
        color: AGENT_CONFIG[activeEdge.from]?.color || '#FFFFFF',
        size: 2.5 + Math.random() * 2,
        opacity: 0.9,
      })
    }
  }, [activeEdge])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    const cx = width / 2
    const cy = height / 2
    const r = Math.min(width, height) * 0.35
    const nodeR = 30

    ctx.clearRect(0, 0, width, height)

    const positions = AGENTS.map((_, i) => getPentagonPos(i, cx, cy, r))

    // Draw edges (dim lines between all nodes)
    ctx.setLineDash([4, 6])
    for (let i = 0; i < AGENTS.length; i++) {
      for (let j = i + 1; j < AGENTS.length; j++) {
        ctx.beginPath()
        ctx.moveTo(positions[i].x, positions[i].y)
        ctx.lineTo(positions[j].x, positions[j].y)
        ctx.strokeStyle = 'rgba(255,255,255,0.04)'
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
    ctx.setLineDash([])

    // Active edge highlight
    const edge = activeEdgeRef.current
    if (edge) {
      const fi = AGENTS.indexOf(edge.from)
      const ti = AGENTS.indexOf(edge.to)
      if (fi !== -1 && ti !== -1) {
        const color = AGENT_CONFIG[edge.from]?.color || '#FFF'
        ctx.beginPath()
        ctx.moveTo(positions[fi].x, positions[fi].y)
        ctx.lineTo(positions[ti].x, positions[ti].y)
        ctx.strokeStyle = color + '60'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }

    // Update & draw particles
    particlesRef.current = particlesRef.current.filter(p => p.progress <= 1.1)
    for (const p of particlesRef.current) {
      p.progress += p.speed
      const t = Math.min(p.progress, 1)
      const x = p.from.x + (p.to.x - p.from.x) * t
      const y = p.from.y + (p.to.y - p.from.y) * t
      const alpha = t < 0.1 ? t * 10 : t > 0.85 ? (1 - t) * 6.67 : 1
      ctx.beginPath()
      ctx.arc(x, y, p.size, 0, Math.PI * 2)
      ctx.fillStyle = p.color + Math.floor(alpha * 255).toString(16).padStart(2, '0')
      ctx.fill()

      // Trail
      const tx = p.from.x + (p.to.x - p.from.x) * Math.max(0, t - 0.06)
      const ty = p.from.y + (p.to.y - p.from.y) * Math.max(0, t - 0.06)
      const grad = ctx.createLinearGradient(tx, ty, x, y)
      grad.addColorStop(0, p.color + '00')
      grad.addColorStop(1, p.color + '88')
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.lineTo(x, y)
      ctx.strokeStyle = grad
      ctx.lineWidth = p.size * 0.8
      ctx.stroke()
    }

    // Draw nodes
    AGENTS.forEach((agent, i) => {
      const pos = positions[i]
      const cfg = AGENT_CONFIG[agent]
      const status = statusesRef.current?.[agent] || 'idle'
      const isActive = status === 'thinking' || status === 'speaking'

      // Outer glow ring when active
      if (isActive) {
        const pulse = 0.6 + 0.4 * Math.sin(Date.now() * 0.004)
        const grad = ctx.createRadialGradient(pos.x, pos.y, nodeR, pos.x, pos.y, nodeR * 2.2)
        grad.addColorStop(0, cfg.color + Math.floor(pulse * 80).toString(16).padStart(2, '0'))
        grad.addColorStop(1, cfg.color + '00')
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, nodeR * 2.2, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
      }

      // Node circle
      const nodeGrad = ctx.createRadialGradient(pos.x - 6, pos.y - 6, 2, pos.x, pos.y, nodeR)
      nodeGrad.addColorStop(0, cfg.color + '33')
      nodeGrad.addColorStop(1, '#0F0F1A')
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, nodeR, 0, Math.PI * 2)
      ctx.fillStyle = nodeGrad
      ctx.fill()
      ctx.strokeStyle = cfg.color + (isActive ? 'FF' : '66')
      ctx.lineWidth = isActive ? 2 : 1.5
      ctx.stroke()

      // Icon text
      ctx.font = '18px serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(cfg.icon, pos.x, pos.y - 5)

      // Agent name label below node
      ctx.font = '600 10px Inter, sans-serif'
      ctx.fillStyle = cfg.color
      ctx.fillText(cfg.name.toUpperCase(), pos.x, pos.y + nodeR + 14)

      // Status dot
      const dotColors = { idle: '#3a3a5a', thinking: '#FFD700', speaking: cfg.color }
      ctx.beginPath()
      ctx.arc(pos.x, pos.y + nodeR + 26, 3, 0, Math.PI * 2)
      ctx.fillStyle = dotColors[status] || '#3a3a5a'
      ctx.fill()
    })

    animRef.current = requestAnimationFrame(draw)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    animRef.current = requestAnimationFrame(draw)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(animRef.current)
    }
  }, [draw])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ display: 'block' }}
    />
  )
}
