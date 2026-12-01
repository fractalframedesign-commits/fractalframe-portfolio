import { useRef } from 'react'
import { interpolate, useCurrentFrame } from 'remotion'

import { LoanCalculatorCard } from '@/components/project-demos/finance-dashboard/LoanCalculatorCard'

import { along, ease, glide, mix, settle } from '../lib/motion'
import { useTarget } from '../lib/useTarget'
import { Caption } from '../parts/Caption'
import { Cursor } from '../parts/Cursor'

const MIN = 5_000_000
const MAX = 80_000_000
const FROM = 32_000_000
const TO = 62_000_000
const GRAB = 96
const DROP = 196
const THUMB = 40

/** The cursor drags the loan amount; the payment, split and balance bars follow every frame */
export function Loan({ length }: { length: number }) {
  const frame = useCurrentFrame()
  const card = useRef<HTMLDivElement>(null)
  const track = useTarget(card, 'input[aria-label="Loan amount"]')

  const drag = ease(frame, GRAB + 4, DROP - 6)
  const principal = Math.round(mix(FROM, TO, drag) / 100_000) * 100_000
  const thumbAt = (value: number) =>
    track ? { x: track.x + THUMB / 2 + (track.w - THUMB) * ((value - MIN) / (MAX - MIN)), y: track.y + track.h / 2 } : { x: 0, y: 0 }
  const start = thumbAt(FROM)
  const pointer =
    frame < GRAB
      ? along(frame, [[50, start.x + 260, start.y + 300], [GRAB - 8, start.x, start.y]])
      : frame <= DROP
        ? thumbAt(principal)
        : along(frame, [[DROP, thumbAt(TO).x, thumbAt(TO).y], [DROP + 40, thumbAt(TO).x + 120, thumbAt(TO).y + 220]])
  const held = interpolate(frame, [GRAB - 4, GRAB, DROP, DROP + 6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const enter = settle(frame, 0, 20)

  return (
    <>
      <Caption kicker="03 · Live controls" line="Drag the amount. The payment follows." out={length - 40} className="top-[80px] left-[140px] w-[1400px]" />
      <div
        className="absolute top-[640px] left-1/2"
        style={{
          transform: `translate(-50%, -50%) ${enter < 0.995 ? `perspective(1800px) rotateX(${(1 - enter) * 20}deg) ` : ''}scale(${interpolate(enter, [0, 1], [1.1, 1.32])})`,
          opacity: glide(frame, 0, 18),
        }}
      >
        <div ref={card} className="relative w-[980px]">
          <LoanCalculatorCard key={principal} defaultPrincipal={principal} />
          <Cursor
            x={pointer.x}
            y={pointer.y}
            press={held}
            opacity={interpolate(frame, [50, 66, DROP + 26, DROP + 40], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
            size={22}
          />
        </div>
      </div>
    </>
  )
}
