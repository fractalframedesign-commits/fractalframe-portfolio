import { useRef } from 'react'
import { interpolate, useCurrentFrame } from 'remotion'

import { ActivityCard } from '@/components/project-demos/finance-dashboard/ActivityCard'
import { AddExpenseCard } from '@/components/project-demos/finance-dashboard/AddExpenseCard'
import { BalanceCard } from '@/components/project-demos/finance-dashboard/BalanceCard'
import { BudgetUsedCard } from '@/components/project-demos/finance-dashboard/BudgetUsedCard'
import { ConvertCard } from '@/components/project-demos/finance-dashboard/ConvertCard'
import { EarningsRingCard } from '@/components/project-demos/finance-dashboard/EarningsRingCard'
import { GroceriesSpendingCard } from '@/components/project-demos/finance-dashboard/GroceriesSpendingCard'
import { InvoicesCard } from '@/components/project-demos/finance-dashboard/InvoicesCard'
import { LatestTransactionCard } from '@/components/project-demos/finance-dashboard/LatestTransactionCard'
import { PayoutsCard } from '@/components/project-demos/finance-dashboard/PayoutsCard'
import { RecentPurchasesCard } from '@/components/project-demos/finance-dashboard/RecentPurchasesCard'
import { RecurringBillsCard } from '@/components/project-demos/finance-dashboard/RecurringBillsCard'
import { SavingsOverviewCard } from '@/components/project-demos/finance-dashboard/SavingsOverviewCard'
import { ScanReceiptCard } from '@/components/project-demos/finance-dashboard/ScanReceiptCard'
import { SendReceiveCard } from '@/components/project-demos/finance-dashboard/SendReceiveCard'
import { SharePayCard } from '@/components/project-demos/finance-dashboard/SharePayCard'
import { ShoppingBudgetCard } from '@/components/project-demos/finance-dashboard/ShoppingBudgetCard'
import { SpendingBreakdownCard } from '@/components/project-demos/finance-dashboard/SpendingBreakdownCard'
import { SpendLimitCard } from '@/components/project-demos/finance-dashboard/SpendLimitCard'
import { TaxSummaryCard } from '@/components/project-demos/finance-dashboard/TaxSummaryCard'
import { TeamCardsCard } from '@/components/project-demos/finance-dashboard/TeamCardsCard'
import { WalletCardsCard } from '@/components/project-demos/finance-dashboard/WalletCardsCard'
import { WatchlistCard } from '@/components/project-demos/finance-dashboard/WatchlistCard'
import { WeeklySpendingCard } from '@/components/project-demos/finance-dashboard/WeeklySpendingCard'
import { YesterdayEarningCard } from '@/components/project-demos/finance-dashboard/YesterdayEarningCard'

import { ease } from '../lib/motion'
import { useAssetsReady } from '../lib/useAssetsReady'
import { Caption } from '../parts/Caption'

/* Big and small widgets interleaved so no column is all tiles. The loan
   calculator is left out: it is a wide, two-pane widget. */
const WIDGETS = [
  BalanceCard, BudgetUsedCard, InvoicesCard, ShoppingBudgetCard, WatchlistCard, EarningsRingCard,
  SpendLimitCard, AddExpenseCard, ActivityCard, SavingsOverviewCard, PayoutsCard, WeeklySpendingCard,
  WalletCardsCard, GroceriesSpendingCard, ConvertCard, SpendingBreakdownCard, TeamCardsCard,
  YesterdayEarningCard, RecurringBillsCard, ScanReceiptCard, TaxSummaryCard, SharePayCard,
  LatestTransactionCard, RecentPurchasesCard, SendReceiveCard,
]

const SWEEP = [120, 175, 232]
const WIPE = [262, 340]

function WallGrid({ drift }: { drift: number }) {
  return (
    <div
      className="absolute top-1/2 left-1/2 w-[2700px]"
      style={{
        transform: `translate(-50%, -50%) perspective(2600px) rotateX(34deg) rotateZ(-16deg) scale(0.92) translateY(${drift}px)`,
      }}
    >
      <div className="columns-7 gap-5 [&>*]:mb-5 [&>*]:break-inside-avoid">
        {[...WIDGETS, ...WIDGETS].map((Widget, i) => (
          <div key={i}>
            <Widget />
          </div>
        ))}
      </div>
    </div>
  )
}

/** All the widgets on a tilted wall: the brand hue sweeps, then a circle wipes it to dark */
export function Wall({ length }: { length: number }) {
  const frame = useCurrentFrame()
  const root = useRef<HTMLDivElement>(null)
  useAssetsReady(root)

  const drift = interpolate(frame, [0, length], [420, -380])
  const hue = interpolate(frame, SWEEP, [287, 185, 45], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const brand = frame < SWEEP[0] ? undefined : `oklch(0.6 0.21 ${hue})`
  const wipe = ease(frame, WIPE[0], WIPE[1])
  const showLight = wipe < 1
  const showDark = wipe > 0

  const scope = { '--brand-primary': brand } as React.CSSProperties

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden" data-project="finance" style={scope}>
      {showLight && (
        <div data-preview="finance" className="absolute inset-0 bg-background bg-(image:--canvas)">
          <WallGrid drift={drift} />
          <div className="absolute inset-y-0 left-0 w-[72%] bg-linear-to-r from-background from-30% via-background/80 to-transparent" />
          <Caption kicker="06 · One family" line="One brand colour. Every widget follows." delay={70} out={WIPE[0] - 10} className="bottom-[120px] left-[140px] w-[860px]" />
        </div>
      )}
      {showDark && (
        <div
          data-preview="finance"
          className="dark absolute inset-0 bg-background bg-(image:--canvas) text-foreground"
          style={{ clipPath: `circle(${wipe * 1200}px at 960px 540px)` }}
        >
          <WallGrid drift={drift} />
          <div className="absolute inset-y-0 left-0 w-[72%] bg-linear-to-r from-background from-30% via-background/80 to-transparent" />
          <Caption kicker="07 · Dark mode" line="Light or dark, the same family." delay={WIPE[1] - 10} className="bottom-[120px] left-[140px] w-[860px]" />
        </div>
      )}
    </div>
  )
}
