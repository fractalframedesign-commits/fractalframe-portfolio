import { useRef } from 'react'
import { interpolate, useCurrentFrame } from 'remotion'

import { TaxSummaryCard } from '@/components/project-demos/finance-dashboard/TaxSummaryCard'

import { along, ease, glide, settle } from '../lib/motion'
import { useTarget } from '../lib/useTarget'
import { Caption } from '../parts/Caption'
import { Cursor } from '../parts/Cursor'
import { Crossfade } from '../parts/Scene'

const CLICK = 122

/** One tap on Itemized and the brackets re-balance, the refund grows */
export function Tax({ length }: { length: number }) {
  const frame = useCurrentFrame()
  const card = useRef<HTMLDivElement>(null)
  const button = useTarget(card, '[role="radio"]:nth-child(2)')

  const aim = button ? { x: button.x + button.w * 0.5, y: button.y + button.h * 0.6 } : { x: 0, y: 0 }
  const pointer = along(frame, [
    [60, aim.x - 260, aim.y + 320],
    [CLICK - 8, aim.x, aim.y],
    [CLICK + 30, aim.x, aim.y],
    [CLICK + 70, aim.x + 60, aim.y + 260],
  ])
  const press = interpolate(frame, [CLICK - 6, CLICK, CLICK + 8], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const enter = settle(frame, 0, 20)

  return (
    <>
      <Caption kicker="05 · Tax" line="Itemize, and watch the refund grow." out={length - 40} className="top-[360px] left-[1080px] w-[700px]" />
      <div
        className="absolute top-1/2 left-[560px]"
        style={{
          transform: `translate(-50%, -50%) ${enter < 0.995 ? `perspective(1600px) rotateY(${(1 - enter) * 22}deg) ` : ''}scale(${interpolate(enter, [0, 1], [1.1, 1.3])})`,
          opacity: glide(frame, 0, 18),
        }}
      >
        <div ref={card} className="relative w-[500px]">
          <Crossfade
            t={ease(frame, CLICK, CLICK + 14)}
            from={<TaxSummaryCard defaultMethod="basic" />}
            to={<TaxSummaryCard key="itemized" defaultMethod="itemized" />}
          />
          <Cursor
            x={pointer.x}
            y={pointer.y}
            press={press}
            ring={ease(frame, CLICK, CLICK + 22)}
            opacity={interpolate(frame, [60, 76, CLICK + 56, CLICK + 70], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
            size={20}
          />
        </div>
      </div>
    </>
  )
}
