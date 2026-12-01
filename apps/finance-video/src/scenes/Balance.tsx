import { useRef } from 'react'
import { interpolate, useCurrentFrame } from 'remotion'

import { BalanceCard } from '@/components/project-demos/finance-dashboard/BalanceCard'

import { along, ease, glide, settle } from '../lib/motion'
import { useTarget } from '../lib/useTarget'
import { Caption } from '../parts/Caption'
import { Cursor } from '../parts/Cursor'
import { Crossfade } from '../parts/Scene'

const MAIN = { name: 'Main', last4: '42', change: 0.98, week: 23834, trend: [4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 10] }
const SAVINGS = { name: 'Savings', last4: '07', balance: 6380400, change: 0.41, week: 26000, trend: [5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9] }

const CLICK = 186

/** The balance counts up, then a tap on the account name switches it to Savings */
export function Balance({ length }: { length: number }) {
  const frame = useCurrentFrame()
  const card = useRef<HTMLDivElement>(null)
  const target = useTarget(card, 'button:has(.lucide-chevron-down)')

  const enter = settle(frame, 0, 20)
  const count = ease(frame, 18, 120, (t) => 1 - (1 - t) ** 4)
  const accounts = [{ ...MAIN, balance: Math.round(count * 2461562) }, SAVINGS]
  const swap = ease(frame, CLICK, CLICK + 12)

  const aim = target ? { x: target.x + target.w * 0.55, y: target.y + target.h * 0.6 } : { x: 0, y: 0 }
  const cursor = along(frame, [
    [140, 520, 330],
    [178, aim.x, aim.y],
    [214, aim.x, aim.y],
    [250, aim.x + 140, aim.y + 260],
  ])
  const press = interpolate(frame, [CLICK - 6, CLICK, CLICK + 8], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

  return (
    <>
      <Caption kicker="01 · Balance" line="Your money, counted in." out={length - 40} className="top-[380px] left-[140px] w-[640px]" />
      <div
        className="absolute top-1/2 left-[1330px]"
        style={{
          transform: `translate(-50%, -50%) ${enter < 0.995 ? `perspective(1600px) rotateX(${(1 - enter) * 24}deg) ` : ''}scale(${interpolate(enter, [0, 1], [1.5, 1.85])})`,
          opacity: glide(frame, 0, 18),
        }}
      >
        <div ref={card} className="relative w-[460px]">
          <Crossfade
            t={swap}
            from={<BalanceCard accounts={accounts} defaultIndex={0} />}
            to={<BalanceCard key="savings" accounts={accounts} defaultIndex={1} />}
          />
          <Cursor
            x={cursor.x}
            y={cursor.y}
            press={press}
            ring={ease(frame, CLICK, CLICK + 22)}
            opacity={interpolate(frame, [140, 156, 236, 252], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
            size={20}
          />
        </div>
      </div>
    </>
  )
}
