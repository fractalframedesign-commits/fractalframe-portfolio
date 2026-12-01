import type { ReactNode } from 'react'
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'

import { OVERLAP } from '../timeline'

/**
 * Wraps a scene: it fades and settles in during the shared frames at its start,
 * and drifts forward and fades out during the shared frames at its end.
 */
export function Scene({ length, children, first, last }: {
  length: number
  children: ReactNode
  first?: boolean
  last?: boolean
}) {
  const frame = useCurrentFrame()
  const enter = first ? 1 : interpolate(frame, [0, OVERLAP], [0, 1], { extrapolateRight: 'clamp' })
  const exit = last ? 0 : interpolate(frame, [length - OVERLAP, length], [0, 1], { extrapolateLeft: 'clamp' })
  return (
    <AbsoluteFill
      style={{
        opacity: enter * (1 - exit),
        transform: `scale(${interpolate(enter, [0, 1], [0.97, 1]) * interpolate(exit, [0, 1], [1, 1.04])})`,
        filter: exit > 0 ? `blur(${exit * 10}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  )
}

/** Two states of the same widget stacked in one cell; `t` fades from the first to the second */
export function Crossfade({ t, from, to }: { t: number; from: ReactNode; to: ReactNode }) {
  return (
    <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
      <div style={{ opacity: 1 - t }}>{from}</div>
      <div style={{ opacity: t }}>{to}</div>
    </div>
  )
}
