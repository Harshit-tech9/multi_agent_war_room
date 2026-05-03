export const AGENT_CONFIG = {
  commander: {
    name: 'Commander',
    role: 'Strategic Lead',
    color: '#FFD700',
    colorClass: 'commander',
    icon: '⚔️',
    glowClass: 'glow-commander',
    textGlowClass: 'text-glow-commander',
  },
  analyst: {
    name: 'Analyst',
    role: 'Data & Research',
    color: '#00FFFF',
    colorClass: 'analyst',
    icon: '🔬',
    glowClass: 'glow-analyst',
    textGlowClass: 'text-glow-analyst',
  },
  creative: {
    name: 'Creative',
    role: 'Innovation',
    color: '#FF69B4',
    colorClass: 'creative',
    icon: '💡',
    glowClass: 'glow-creative',
    textGlowClass: 'text-glow-creative',
  },
  critic: {
    name: 'Critic',
    role: 'Red Team',
    color: '#FF4444',
    colorClass: 'critic',
    icon: '🎯',
    glowClass: 'glow-critic',
    textGlowClass: 'text-glow-critic',
  },
  executor: {
    name: 'Executor',
    role: 'Implementation',
    color: '#00FF88',
    colorClass: 'executor',
    icon: '⚡',
    glowClass: 'glow-executor',
    textGlowClass: 'text-glow-executor',
  },
}

export const INTERACTION_BADGES = {
  delegation: { label: 'Delegation', bg: '#1a1500', color: '#FFD700', border: '#FFD70040' },
  report:     { label: 'Report',     bg: '#001a1a', color: '#00FFFF', border: '#00FFFF40' },
  review:     { label: 'Review',     bg: '#1a0000', color: '#FF4444', border: '#FF444440' },
  handoff:    { label: 'Handoff',    bg: '#1a001a', color: '#FF69B4', border: '#FF69B440' },
  discussion: { label: 'Discussion', bg: '#001a0e', color: '#00FF88', border: '#00FF8840' },
  summary:    { label: 'Summary',    bg: '#0a0a1a', color: '#A0A0FF', border: '#A0A0FF40' },
  briefing:   { label: 'Briefing',   bg: '#1a1500', color: '#FFD700', border: '#FFD70040' },
}

export const WS_URL = 'ws://localhost:8000/ws'
