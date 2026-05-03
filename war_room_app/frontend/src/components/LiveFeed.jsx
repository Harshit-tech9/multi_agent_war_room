import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AGENT_CONFIG, INTERACTION_BADGES } from '../constants'

function InteractionBadge({ type }) {
  const badge = INTERACTION_BADGES[type] || INTERACTION_BADGES.discussion
  return (
    <span
      className="badge"
      style={{ background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}
    >
      {badge.label}
    </span>
  )
}

function MessageCard({ message }) {
  const fromCfg = AGENT_CONFIG[message.from_agent]
  const toCfg = message.to_agent ? AGENT_CONFIG[message.to_agent] : null
  const isStreaming = message.streaming

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: fromCfg?.color + '30' || '#1E1E35', background: '#0F0F1A' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b"
        style={{ borderColor: fromCfg?.color + '20', background: fromCfg?.color + '08' }}
      >
        <span className="text-base">{fromCfg?.icon}</span>
        <span className="text-xs font-bold" style={{ color: fromCfg?.color }}>
          {fromCfg?.name || message.from_agent}
        </span>
        {toCfg && (
          <>
            <span className="text-textSecondary text-xs">→</span>
            <span className="text-xs font-semibold" style={{ color: toCfg.color }}>
              {toCfg.icon} {toCfg.name}
            </span>
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <InteractionBadge type={message.interaction_type} />
          {isStreaming && (
            <motion.div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: fromCfg?.color }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
            />
          )}
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <p className={`text-sm text-textPrimary leading-relaxed font-mono whitespace-pre-wrap ${isStreaming ? 'typewriter' : ''}`}>
          {message.text || ''}
        </p>
      </div>
    </motion.div>
  )
}

function SystemCard({ message }) {
  const icons = {
    session_start: '🟢',
    session_end: '🏁',
    pipeline_step: '📍',
    error: '🔴',
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-textSecondary text-xs"
      style={{ background: '#08080D' }}
    >
      <span>{icons[message.type] || 'ℹ️'}</span>
      <span className="font-mono">
        {message.type === 'session_start' && `WAR ROOM ${message.mode?.toUpperCase()} SESSION STARTED — "${message.task?.substring(0, 60)}${message.task?.length > 60 ? '…' : ''}"`}
        {message.type === 'session_end' && `SESSION COMPLETE — ${message.mode?.toUpperCase()} MODE`}
        {message.type === 'pipeline_step' && `STEP ${message.step}/${message.total} — ${message.label?.toUpperCase()}`}
        {message.type === 'error' && `ERROR: ${message.message}`}
      </span>
    </motion.div>
  )
}

export default function LiveFeed({ messages }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const agentMsgTypes = new Set(['agent_message', 'agent_message_start', 'agent_message_end'])
  const sysMsgTypes = new Set(['session_start', 'session_end', 'pipeline_step', 'error'])

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 py-2.5 border-b border-border flex items-center gap-2">
        <span className="text-xs font-bold text-textSecondary uppercase tracking-widest">Live Communication Feed</span>
        <span className="ml-auto text-[10px] text-textSecondary font-mono">{messages.length} events</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            if (sysMsgTypes.has(msg.type)) {
              return <SystemCard key={i} message={msg} />
            }
            if (msg.type === 'agent_message') {
              return <MessageCard key={i} message={msg} />
            }
            return null
          })}
        </AnimatePresence>
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-textSecondary">
            <div className="text-4xl opacity-20">⚔️</div>
            <p className="text-xs uppercase tracking-widest">Awaiting Mission Briefing...</p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
