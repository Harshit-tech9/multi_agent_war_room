import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import MissionControl from './components/MissionControl'
import NetworkTopology from './components/NetworkTopology'
import LiveFeed from './components/LiveFeed'
import AgentStatusCards from './components/AgentStatusCards'
import { WS_URL } from './constants'

const INITIAL_STATUSES = {
  commander: 'idle',
  analyst: 'idle',
  creative: 'idle',
  critic: 'idle',
  executor: 'idle',
}

export default function App() {
  const [messages, setMessages] = useState([])
  const [agentStatuses, setAgentStatuses] = useState(INITIAL_STATUSES)
  const [activeEdge, setActiveEdge] = useState(null)
  const [isRunning, setIsRunning] = useState(false)
  const [pipelineStep, setPipelineStep] = useState(0)
  const [totalSteps, setTotalSteps] = useState(7)
  const [mode, setMode] = useState('pipeline')
  const [wsStatus, setWsStatus] = useState('disconnected') // 'connected' | 'disconnected' | 'error'

  const wsRef = useRef(null)
  const activeEdgeTimerRef = useRef(null)
  // Track the ID of the currently-streaming message in the messages array
  const streamingMsgIdRef = useRef(null)

  const clearActiveEdge = useCallback(() => {
    if (activeEdgeTimerRef.current) clearTimeout(activeEdgeTimerRef.current)
    activeEdgeTimerRef.current = setTimeout(() => setActiveEdge(null), 2500)
  }, [])

  const handleMessage = useCallback((raw) => {
    let data
    try { data = JSON.parse(raw) } catch { return }

    switch (data.type) {
      case 'agent_status': {
        setAgentStatuses(prev => ({ ...prev, [data.agent]: data.status }))
        break
      }
      case 'agent_message_start': {
        // Begin a new streaming message slot
        const id = Date.now() + Math.random()
        streamingMsgIdRef.current = id
        setMessages(prev => [...prev, {
          _id: id,
          type: 'agent_message',
          from_agent: data.from_agent,
          to_agent: data.to_agent,
          interaction_type: data.interaction_type,
          text: '',
          streaming: true,
        }])
        if (data.from_agent && data.to_agent) {
          setActiveEdge({ from: data.from_agent, to: data.to_agent })
          clearActiveEdge()
        }
        break
      }
      case 'agent_message_token': {
        // Append token to the streaming message
        const id = streamingMsgIdRef.current
        if (id == null) break
        setMessages(prev => prev.map(m =>
          m._id === id ? { ...m, text: m.text + data.token } : m
        ))
        break
      }
      case 'agent_message_end': {
        const id = streamingMsgIdRef.current
        streamingMsgIdRef.current = null
        setMessages(prev => prev.map(m =>
          m._id === id ? { ...m, text: data.text, streaming: false } : m
        ))
        break
      }
      case 'pipeline_step': {
        setPipelineStep(data.step)
        setTotalSteps(data.total)
        setMessages(prev => [...prev, data])
        break
      }
      case 'session_start': {
        setIsRunning(true)
        setPipelineStep(0)
        setMode(data.mode)
        setTotalSteps(data.mode === 'roundtable' ? 5 : 7)
        setMessages([data])
        setAgentStatuses(INITIAL_STATUSES)
        streamingMsgIdRef.current = null
        break
      }
      case 'session_end': {
        setIsRunning(false)
        setActiveEdge(null)
        setAgentStatuses(INITIAL_STATUSES)
        setMessages(prev => [...prev, data])
        break
      }
      case 'error': {
        setIsRunning(false)
        setMessages(prev => [...prev, data])
        break
      }
      default:
        break
    }
  }, [clearActiveEdge])

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState < 2) return

    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onopen = () => setWsStatus('connected')
    ws.onclose = () => {
      setWsStatus('disconnected')
      // Auto-reconnect after 3s
      setTimeout(connect, 3000)
    }
    ws.onerror = () => setWsStatus('error')
    ws.onmessage = (e) => handleMessage(e.data)
  }, [handleMessage])

  useEffect(() => {
    connect()
    return () => wsRef.current?.close()
  }, [connect])

  const handleLaunch = useCallback((task, launchMode) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      alert('Not connected to the War Room backend. Please ensure the backend server is running.')
      return
    }
    wsRef.current.send(JSON.stringify({ task, mode: launchMode }))
  }, [])

  return (
    <div className="h-screen flex flex-col bg-background grid-overlay scanlines relative overflow-hidden">

      {/* Top header bar */}
      <header className="flex items-center justify-between px-5 py-2.5 border-b border-border bg-surface/80 backdrop-blur-sm z-10 shrink-0">
        <div className="flex items-center gap-3">
          <motion.div
            className="text-xl"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            ⚔️
          </motion.div>
          <div>
            <h1 className="text-sm font-extrabold tracking-widest uppercase text-textPrimary">
              Multi-Agent <span className="text-yellow-400">War Room</span>
            </h1>
            <p className="text-[10px] text-textSecondary tracking-wider">Autonomous AI Command Center</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* WS status */}
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider">
            <motion.div
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: wsStatus === 'connected' ? '#00FF88' : wsStatus === 'error' ? '#FF4444' : '#888899'
              }}
              animate={wsStatus === 'connected' ? { opacity: [1, 0.4, 1] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            <span className="text-textSecondary">
              {wsStatus === 'connected' ? 'Connected' : wsStatus === 'error' ? 'Error' : 'Reconnecting...'}
            </span>
          </div>
          {/* Mode badge */}
          {isRunning && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{
                background: mode === 'pipeline' ? '#FFD70015' : '#00FFFF15',
                border: `1px solid ${mode === 'pipeline' ? '#FFD70050' : '#00FFFF50'}`,
                color: mode === 'pipeline' ? '#FFD700' : '#00FFFF',
              }}
            >
              {mode === 'pipeline' ? '⚡ Pipeline' : '🔄 Roundtable'}
            </motion.div>
          )}
        </div>
      </header>

      {/* Main layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* Left panel: Mission Control + Network */}
        <div className="w-[380px] shrink-0 flex flex-col border-r border-border">
          {/* Mission Control */}
          <MissionControl
            onLaunch={handleLaunch}
            isRunning={isRunning}
            pipelineStep={pipelineStep}
            totalSteps={totalSteps}
            mode={mode}
          />

          {/* Network Topology */}
          <div className="flex-1 relative overflow-hidden">
            <div className="absolute top-2 left-0 right-0 flex justify-center">
              <span className="text-[10px] text-textSecondary uppercase tracking-widest">Network Topology</span>
            </div>
            <NetworkTopology
              agentStatuses={agentStatuses}
              activeEdge={activeEdge}
            />
          </div>
        </div>

        {/* Right panel: Live Feed */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <LiveFeed messages={messages} />
        </div>
      </div>

      {/* Bottom: Agent Status Cards */}
      <AgentStatusCards agentStatuses={agentStatuses} />
    </div>
  )
}
