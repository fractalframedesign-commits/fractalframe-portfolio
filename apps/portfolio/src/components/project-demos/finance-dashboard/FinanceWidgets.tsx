import { ActivityCard } from '@/components/project-demos/finance-dashboard/ActivityCard'
import { BalanceCard } from '@/components/project-demos/finance-dashboard/BalanceCard'
import { ConvertCard } from '@/components/project-demos/finance-dashboard/ConvertCard'
import { InvoicesCard } from '@/components/project-demos/finance-dashboard/InvoicesCard'
import { LoanCalculatorCard } from '@/components/project-demos/finance-dashboard/LoanCalculatorCard'
import { PayoutsCard } from '@/components/project-demos/finance-dashboard/PayoutsCard'
import { RecurringBillsCard } from '@/components/project-demos/finance-dashboard/RecurringBillsCard'
import { SpendLimitCard } from '@/components/project-demos/finance-dashboard/SpendLimitCard'
import { TaxSummaryCard } from '@/components/project-demos/finance-dashboard/TaxSummaryCard'
import { TeamCardsCard } from '@/components/project-demos/finance-dashboard/TeamCardsCard'
import { WalletCardsCard } from '@/components/project-demos/finance-dashboard/WalletCardsCard'
import { WatchlistCard } from '@/components/project-demos/finance-dashboard/WatchlistCard'

/** The larger widgets, stacked in balanced columns, with the loan calculator across the bottom */
export function FinanceWidgets() {
  return (
    <div className="mx-auto space-y-4">
      <div className="columns-1 gap-4 md:columns-2 [&>*]:mb-4 [&>*]:break-inside-avoid">
        <BalanceCard />
        <ActivityCard />
        <WatchlistCard />
        <WalletCardsCard />
        <SpendLimitCard />
        <RecurringBillsCard />
        <ConvertCard />
        <TeamCardsCard />
        <InvoicesCard />
        <PayoutsCard />
        <TaxSummaryCard />
      </div>
      <LoanCalculatorCard />
    </div>
  )
}
