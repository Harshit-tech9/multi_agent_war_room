import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function MissionControl({ onLaunch, isRunning, pipelineStep, totalSteps, mode }) {
  const [task, setTask] = useState('')
  const progress = totalSteps > 0 ? (pipelineStep / totalSteps) * 100 : 0

  const STEP_LABELS = {
    pipeline: [
      'Strategic Briefing',
      'Research & Analysis',
      'Creative Ideation',
      'Red Team Review',
      'Strategic Synthesis',
      'Action Plan',
      'Executive Summary',
    ],
    roundtable: [
      'Roundtable Opening',
      'Round 1: Initial Positions',
      'Round 2: Direct Rebuttals',
      'Round 3: Convergence',
      'Executive Summary',
    ],
  }

  const steps = STEP_LABELS[mode] || STEP_LABELS.pipeline

  return (
    <div className="flex flex-col gap-4 p-4 border-b border-border bg-surface">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500/20 to-yellow-600/5 border border-yellow-500/30 flex items-center justify-center text-sm">
          ⚔️
        </div>
        <div>
          <h1 className="text-sm font-bold text-textPrimary tracking-wide uppercase">Mission Control</h1>
          <p className="text-[10px] text-textSecondary">Multi-Agent War Room</p>
        </div>
        {/* Live indicator */}
        {isRunning && (
          <motion.div
            className="ml-auto flex items-center gap-1.5 text-xs text-red-400 font-bold"
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
            LIVE
          </motion.div>
        )}
      </div>

      {/* Task input */}
      <div className="relative">
        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={isRunning}
          placeholder="Enter your mission briefing... e.g. 'Design a strategy to launch a new AI-powered B2B SaaS product in 90 days'"
          className="w-full h-20 rounded-xl border border-border bg-background text-textPrimary text-sm px-4 py-3 resize-none placeholder-textSecondary focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20 transition-all disabled:opacity-40 font-mono"
        />
      </div>

      {/* Launch buttons */}
      <div className="flex gap-3">
        <motion.button
          onClick={() => task.trim() && onLaunch(task.trim(), 'pipeline')}
          disabled={isRunning || !task.trim()}
          className="flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: 'linear-gradient(135deg, #FFD70022, #FFD70008)',
            border: '1px solid #FFD70060',
            color: '#FFD700',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 0 20px #FFD70040' }}
          whileTap={{ scale: 0.98 }}
        >
          🚀 Launch Pipeline
        </motion.button>
        <motion.button
          onClick={() => task.trim() && onLaunch(task.trim(), 'roundtable')}
          disabled={isRunning || !task.trim()}
          className="flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: 'linear-gradient(135deg, #00FFFF22, #00FFFF08)',
            border: '1px solid #00FFFF60',
            color: '#00FFFF',
          }}
          whileHover={{ scale: 1.02, boxShadow: '0 0 20px #00FFFF40' }}
          whileTap={{ scale: 0.98 }}
        >
          🔄 Start Roundtable
        </motion.button>
      </div>

      {/* Progress bar */}
      <AnimatePresence>
        {(isRunning || pipelineStep > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <div className="flex justify-between items-center text-[10px] text-textSecondary">
              <span className="uppercase tracking-wider">
                Step {pipelineStep} / {totalSteps}
                {steps[pipelineStep - 1] ? ` — ${steps[pipelineStep - 1]}` : ''}
              </span>
              <span className="font-mono">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-border overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: mode === 'pipeline'
                    ? 'linear-gradient(90deg, #FFD700, #FFA500)'
                    : 'linear-gradient(90deg, #00FFFF, #0088FF)',
                }}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              />
            </div>
            {/* Step dots */}
            <div className="flex gap-1.5 justify-between">
              {steps.map((label, i) => (
                <motion.div
                  key={i}
                  className="flex-1 h-0.5 rounded-full"
                  animate={{
                    backgroundColor: i < pipelineStep
                      ? (mode === 'pipeline' ? '#FFD700' : '#00FFFF')
                      : i === pipelineStep - 1 ? '#FFD70080' : '#1E1E35'
                  }}
                  title={label}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
