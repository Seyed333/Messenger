import React from 'react'

function hashToHue(seed: string): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return h % 360
}

export function Avatar({
  name,
  seed,
  size = 36,
}: {
  name: string
  seed: string
  size?: number
}) {
  const hue = hashToHue(seed)
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('')

  return (
    <div
      className="grid place-items-center rounded-full text-white font-semibold select-none"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 50) % 360} 70% 50%))`,
      }}
      aria-label={name}
      title={name}
    >
      <span style={{ fontSize: Math.max(12, Math.floor(size * 0.38)) }}>{initials || '🙂'}</span>
    </div>
  )
}
