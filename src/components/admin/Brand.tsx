import React from 'react'

const Mark = ({ size = 28 }: { size?: number }) => (
  <svg viewBox="0 0 44 44" width={size} height={size} aria-hidden="true">
    <g fill="currentColor">
      <rect x="15.5" y="1" width="13" height="13" rx="3" />
      <rect x="1" y="15.5" width="13" height="13" rx="3" />
      <rect x="30" y="15.5" width="13" height="13" rx="3" />
      <rect x="15.5" y="30" width="13" height="13" rx="3" />
    </g>
    <rect x="15.5" y="15.5" width="13" height="13" rx="3" fill="#FF7A1A" />
  </svg>
)

export const Icon = () => <Mark size={26} />

export const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 26, letterSpacing: '.02em', textTransform: 'uppercase' }}>
    <Mark size={34} />
    <span>IA en santé</span>
  </div>
)
