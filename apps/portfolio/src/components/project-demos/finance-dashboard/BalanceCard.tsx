'use client'

import { ArrowDownLeft, ArrowUp, ChevronDown, Eye, EyeOff, MoreHorizontal, Plus, Send } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { Badge, PillButton, Sparkline, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Account = { name: string; last4: string; balance: number; change: number; week: number; trend: number[] }

const defaultAccounts: Account[] = [
  { name: 'Main', last4: '42', balance: 2461562, change: 0.98, week: 23834, trend: [4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 10] },
  { name: 'Savings', last4: '07', balance: 6380400, change: 0.41, week: 26000, trend: [5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9] },
]

export function BalanceCard({ accounts = defaultAccounts, defaultIndex = 0 }: { accounts?: Account[]; defaultIndex?: number }) {
  const [index, setIndex] = useState(defaultIndex)
  const [hidden, setHidden] = useState(false)
  const account = accounts[index]

  return (
    <Tile className="gap-5">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          Available balance
          <button
            type="button"
            aria-label={hidden ? 'Show balance' : 'Hide balance'}
            onClick={() => setHidden(!hidden)}
            className="rounded-full p-1 transition-colors hover:text-foreground"
          >
            {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </span>
        <button
          type="button"
          onClick={() => setIndex((index + 1) % accounts.length)}
          className="flex items-center gap-1 rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
        >
          {account.name} ••{account.last4}
          <ChevronDown className="size-4" />
        </button>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={hidden ? 'hidden' : account.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="text-4xl font-semibold tracking-tight tabular-nums"
            >
              {hidden ? '¥ ••••••' : yen(account.balance)}
            </motion.p>
          </AnimatePresence>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge tone="success">
              <ArrowUp className="size-3.5" />
              {account.change}%
            </Badge>
            +{yen(account.week)} this week
          </p>
        </div>
        <Sparkline values={account.trend} dot className="h-12 w-32 shrink-0 text-foreground" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <PillButton className="px-3"><Send className="size-4" />Send</PillButton>
        <PillButton className="px-3"><ArrowDownLeft className="size-4" />Request</PillButton>
        <PillButton className="px-3"><Plus className="size-4" />Add money</PillButton>
        <PillButton icon aria-label="More actions"><MoreHorizontal className="size-4" /></PillButton>
      </div>
    </Tile>
  )
}
