import { interpolate, useCurrentFrame } from 'remotion'

import { AddExpenseCard } from '@/components/project-demos/finance-dashboard/AddExpenseCard'
import { BudgetUsedCard } from '@/components/project-demos/finance-dashboard/BudgetUsedCard'
import { EarningsRingCard } from '@/components/project-demos/finance-dashboard/EarningsRingCard'
import { GroceriesSpendingCard } from '@/components/project-demos/finance-dashboard/GroceriesSpendingCard'
import { LatestTransactionCard } from '@/components/project-demos/finance-dashboard/LatestTransactionCard'
import { RecentPurchasesCard } from '@/components/project-demos/finance-dashboard/RecentPurchasesCard'
import { SavingsOverviewCard } from '@/components/project-demos/finance-dashboard/SavingsOverviewCard'
import { ScanReceiptCard } from '@/components/project-demos/finance-dashboard/ScanReceiptCard'
import { SendReceiveCard } from '@/components/project-demos/finance-dashboard/SendReceiveCard'
import { SharePayCard } from '@/components/project-demos/finance-dashboard/SharePayCard'
import { ShoppingBudgetCard } from '@/components/project-demos/finance-dashboard/ShoppingBudgetCard'
import { SpendingBreakdownCard } from '@/components/project-demos/finance-dashboard/SpendingBreakdownCard'
import { WeeklySpendingCard } from '@/components/project-demos/finance-dashboard/WeeklySpendingCard'
import { YesterdayEarningCard } from '@/components/project-demos/finance-dashboard/YesterdayEarningCard'

import { ease, random, settle } from '../lib/motion'
import { Caption } from '../parts/Caption'

/** The fourteen bento tiles in the dashboard's own order; `wide` spans two columns */
const TILES = [
  { Card: SavingsOverviewCard, wide: true },
  { Card: ShoppingBudgetCard },
  { Card: BudgetUsedCard },
  { Card: SpendingBreakdownCard },
  { Card: AddExpenseCard },
  { Card: RecentPurchasesCard },
  { Card: WeeklySpendingCard },
  { Card: LatestTransactionCard },
  { Card: SharePayCard },
  { Card: EarningsRingCard, wide: true },
  { Card: YesterdayEarningCard },
  { Card: ScanReceiptCard },
  { Card: GroceriesSpendingCard },
  { Card: SendReceiveCard },
]

/** Tiles fly in from a scattered pile and click into the grid, then the camera eases back */
export function Assemble({ length }: { length: number }) {
  const frame = useCurrentFrame()
  const camera = ease(frame, 20, length - 30)
  return (
    <>
      <div
        className="absolute top-1/2 left-1/2 w-[1152px]"
        style={{
          transform: `translate(-50%, -50%) ${camera < 0.995 ? `perspective(2200px) rotateX(${interpolate(camera, [0, 1], [14, 0])}deg) ` : ''}rotateZ(${interpolate(camera, [0, 1], [-4, 0])}deg) scale(${interpolate(camera, [0, 1], [1.2, 0.86])}) translateY(${interpolate(camera, [0, 1], [40, 70])}px)`,
        }}
      >
        <div className="grid grid-cols-4 items-stretch gap-4">
          {TILES.map(({ Card, wide }, i) => {
            const t = settle(frame, 6 + i * 4.5, 16, 0.8)
            const dx = (random(i + 1) - 0.5) * 1400
            const dy = (random(i + 31) - 0.5) * 900 + 300
            const spin = (random(i + 77) - 0.5) * 40
            return (
              <div
                key={i}
                className={wide ? 'col-span-2' : ''}
                style={{
                  transform: `translate(${(1 - t) * dx}px, ${(1 - t) * dy}px) rotate(${(1 - t) * spin}deg) scale(${interpolate(t, [0, 1], [0.6, 1])})`,
                  opacity: Math.min(1, t * 1.6),
                }}
              >
                <div className="h-full [&>*]:h-full">
                  <Card />
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <Caption kicker="02 · Bento" line="Fourteen tiles. One grid." delay={110} out={length - 40} className="top-[64px] left-[140px] w-[1100px]" />
    </>
  )
}
