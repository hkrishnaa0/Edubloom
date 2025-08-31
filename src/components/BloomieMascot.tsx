import React from 'react'

type Props = {
  size?: number
  className?: string
  animated?: boolean
  title?: string
}

// Icon-style Bloomie (matches lucide stroke aesthetics)
export default function BloomieIcon({ size = 24, className = '', animated = true, title = 'Bloomie' }: Props) {
  const s = size
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role="img"
      aria-label={title}
    >
      {/* shooting star */}
      <g className={animated ? 'bloomie-wiggle' : ''}>
        <path d="M12 3l1.6 3.4L17 8l-3.4 1.6L12 13l-1.6-3.4L7 8l3.4-1.6z" />
      </g>
      {/* tail at top-right */}
      <path className={animated ? 'bloomie-dash' : ''} d="M17 4c1.8 0.7 3.2 1.5 4.5 2.6" />
      <path className={animated ? 'bloomie-dash' : ''} d="M15 6c1.2 0.6 2.4 1.2 3.6 2" />
      <style>{`
        @keyframes bloomie-wiggle { 0%,100% { transform: translateY(0) rotate(0deg) } 50% { transform: translateY(-1px) rotate(-8deg) } }
        @keyframes bloomie-dash { to { stroke-dashoffset: -24 } }
        .bloomie-wiggle { animation: bloomie-wiggle 1.6s ease-in-out infinite; transform-origin: 12px 8px; }
        .bloomie-dash { stroke-dasharray: 8 6; animation: bloomie-dash 1.6s linear infinite; }
      `}</style>
    </svg>
  )
}

// Logo-style Bloomie used in the tutorial overlay (slightly richer visuals)
export function BloomieLogo({ size = 40, className = '', animated = true, title = 'Bloomie' }: Props) {
  const s = size
  return (
    <span className={`inline-block relative ${className}`} style={{ width: s, height: s }} aria-label={title} role="img">
      <svg viewBox="0 0 64 64" width={s} height={s} aria-hidden="true">
        <defs>
          <radialGradient id="bloomie-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7b2" />
            <stop offset="60%" stopColor="#ffd35a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
        </defs>
        <path d="M32 6l6.8 13.8L54 22l-10 9.7L46.8 54 32 45.8 17.2 54 20 31.7 10 22l15.2-2.2z" fill="url(#bloomie-core)"/>
        <circle cx="32" cy="30" r="5" fill="#fff8"/>
      </svg>
      {/* Tail positioned at top-right of star */}
      <span
        className="pointer-events-none absolute"
        style={{ top: -s * 0.22, right: -s * 0.08, transform: 'rotate(-35deg)', transformOrigin: 'left bottom' }}
      >
        <span
          className={`${animated ? 'animate-bloomie-tail' : ''} block rounded-full`}
          style={{
            width: s * 1.5,
            height: Math.max(3, Math.floor(s * 0.16)),
            background:
              'linear-gradient(90deg, rgba(251,191,36,0) 0%, rgba(251,191,36,0.6) 40%, rgba(249,115,22,0.7) 75%, rgba(236,72,153,0.0) 100%)',
            filter: 'blur(0.3px)'
          }}
        />
      </span>
      <style>{`
        @keyframes bloomie-tail { 0% { transform: scaleX(0.7); opacity: .8 } 50% { transform: scaleX(1.1); opacity: 1 } 100% { transform: scaleX(0.7); opacity: .8 } }
        .animate-bloomie-tail { animation: bloomie-tail 1.8s ease-in-out infinite }
      `}</style>
    </span>
  )
}
