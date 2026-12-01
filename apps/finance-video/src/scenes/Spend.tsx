import { useRef } from 'react'
import { interpolate, useCurrentFrame } from 'remotion'

import { SpendLimitCard } from '@/components/project-demos/finance-dashboard/SpendLimitCard'

import { along, ease, glide, mix, settle } from '../lib/motion'
import { useTarget } from '../lib/useTarget'
import { Caption } from '../parts/Caption'
import { Cursor } from '../parts/Cursor'

const MAX = 500_000
const FROM = 250_000
const TO = 138_000
const GRAB = 86
const DROP = 186
const THUMB = 28

/** Pulling the limit down pushes the spend bar past 80%, and it turns amber */
export function Spend({ length }: { length: number }) {
  const frame = useCurrentFrame()
  const card = useRef<HTMLDivElement>(null)
  const track = useTarget(card, 'input[aria-label="Limit"]')

  const drag = ease(frame, GRAB + 4, DROP - 6)
  const limit = Math.round(mix(FROM, TO, drag) / 1000) * 1000
  const thumbAt = (value: number) =>
    track ? { x: track.x + THUMB / 2 + (track.w - THUMB) * (value / MAX), y: track.y + track.h / 2 } : { x: 0, y: 0 }
  const start = thumbAt(FROM)
  const end = thumbAt(TO)
  const pointer =
    frame < GRAB
      ? along(frame, [[40, start.x + 200, start.y + 220], [GRAB - 8, start.x, start.y]])
      : frame <= DROP
        ? thumbAt(limit)
        : along(frame, [[DROP, end.x, end.y], [DROP + 40, end.x + 160, end.y + 180]])
  const held = interpolate(frame, [GRAB - 4, GRAB, DROP, DROP + 6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const enter = settle(frame, 0, 20)

  return (
    <>
      <Caption kicker="04 · Limits" line="Tighten the limit. The bar warns you." out={length - 40} className="top-[360px] left-[140px] w-[700px]" />
      <div
        className="absolute top-1/2 left-[1340px]"
        style={{
          transform: `translate(-50%, -50%) ${enter < 0.995 ? `perspective(1600px) rotateY(${(1 - enter) * -22}deg) ` : ''}scale(${interpolate(enter, [0, 1], [1.4, 1.7])})`,
          opacity: glide(frame, 0, 18),
        }}
      >
        <div ref={card} className="relative w-[480px]">
          <SpendLimitCard key={limit} defaultLimit={limit} />
          <Cursor
            x={pointer.x}
            y={pointer.y}
            press={held}
            opacity={interpolate(frame, [40, 56, DROP + 26, DROP + 40], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
            size={18}
          />
        </div>
      </div>
    </>
  )
}
