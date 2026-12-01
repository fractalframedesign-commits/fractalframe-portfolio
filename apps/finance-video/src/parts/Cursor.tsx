import { interpolate } from 'remotion'

/**
 * A pointer arrow. `press` is 0 at rest and 1 fully pressed; a ring blooms
 * from the tip on each press so the click reads at video speed.
 */
export function Cursor({ x, y, press = 0, ring = 0, opacity = 1, size = 30 }: {
  x: number
  y: number
  press?: number
  ring?: number
  opacity?: number
  size?: number
}) {
  const scale = 1 - press * 0.14
  return (
    <div className="pointer-events-none absolute top-0 left-0 z-50" style={{ transform: `translate(${x}px, ${y}px)`, opacity }}>
      {ring > 0 && ring < 1 && (
        <span
          className="absolute rounded-full border-2 border-foreground/40"
          style={{
            width: size * 2,
            height: size * 2,
            left: -size,
            top: -size,
            transform: `scale(${interpolate(ring, [0, 1], [0.3, 1.4])})`,
            opacity: interpolate(ring, [0, 1], [0.9, 0]),
          }}
        />
      )}
      <svg
        width={size}
        height={size * 1.3}
        viewBox="0 0 20 26"
        style={{ transform: `scale(${scale})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 4px 6px oklch(0 0 0 / 0.25))' }}
      >
        <path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.5 22.6 L10.2 15.3 L17 15.3 Z" fill="white" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  )
}
