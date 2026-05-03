import { motion, AnimatePresence } from 'framer-motion'
import { AGENT_CONFIG } from '../constants'

const statusConfig = {
  idle:     { label: 'Idle',     pulse: false, ring: 'border-border' },
  thinking: { label: 'Thinking', pulse: true,  ring: 'border-yellow-500' },
  speaking: { label: 'Speaking', pulse: true,  ring: '' },
}

export default function AgentStatusCards({ agentStatuses }) {
  const agents = ['commander', 'analyst', 'creative', 'critic', 'executor']

  return (
    <div className="flex gap-2 px-4 py-3 border-t border-border bg-surface overflow-x-auto">
      {agents.map((agentKey) => {
        const cfg = AGENT_CONFIG[agentKey]
        const status = agentStatuses?.[agentKey] || 'idle'
        const sc = statusConfig[status]
        const isActive = status !== 'idle'

        return (
          <motion.div
            key={agentKey}
            layout
            className="flex-1 min-w-[110px] rounded-xl border p-3 relative overflow-hidden cursor-default select-none"
            style={{
              borderColor: isActive ? cfg.color + '80' : '#1E1E35',
              background: isActive ? cfg.color + '0A' : '#0F0F1A',
            }}
            animate={{ scale: isActive ? 1.02 : 1 }}
            transition={{ duration: 0.2 }}
          >
            {/* Active glow border sweep */}
            {isActive && (
              <motion.div
                className="absolute inset-0 rounded-xl"
                style={{
                  background: `radial-gradient(ellipse at 50% 0%, ${cfg.color}20 0%, transparent 70%)`,
                }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              />
            )}

            <div className="relative z-10 flex flex-col gap-1">
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold" style={{ color: cfg.color }}>
                  {cfg.icon} {cfg.name}
                </span>
                {/* Status dot */}
                <motion.div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: isActive ? cfg.color : '#3a3a5a' }}
                  animate={isActive ? { scale: [1, 1.5, 1], opacity: [1, 0.6, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1 }}
                />
              </div>

              {/* Role */}
              <p className="text-[10px] text-textSecondary uppercase tracking-wider font-medium">{cfg.role}</p>

              {/* Status badge */}
              <div
                className="mt-1 text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded text-center"
                style={{
                  background: isActive ? cfg.color + '22' : '#ffffff08',
                  color: isActive ? cfg.color : '#555577',
                }}
              >
                {status === 'thinking' && (
                  <motion.span animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}>
                    ◉ Thinking...
                  </motion.span>
                )}
                {status === 'speaking' && (
                  <motion.span animate={{ opacity: [1, 0.6, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}>
                    ▶ Speaking
                  </motion.span>
                )}
                {status === 'idle' && <span>— Idle</span>}
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
