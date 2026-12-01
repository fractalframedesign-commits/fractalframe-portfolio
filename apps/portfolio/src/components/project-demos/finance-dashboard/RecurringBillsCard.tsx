'use client'

import { Pause, Play } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import type { BrandName } from '@/components/project-demos/finance-dashboard/stage/kit/brands'
import { Logo, PillButton, Segmented, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Bill = { name: string; cadence: string; category: string; amount: number; day: number; due: string; brand?: BrandName; letter?: string }

/* Day is the number of days from today, which places the bill on the timeline */
const defaultBills: Bill[] = [
  { name: 'Figma', cadence: 'Monthly', category: 'Design', amount: 4500, day: 1, due: 'Tomorrow', brand: 'figma' },
  { name: 'Notion', cadence: 'Monthly', category: 'Docs', amount: 3000, day: 3, due: 'Dec 3', brand: 'notion' },
  { name: 'Slack', cadence: 'Monthly', category: 'Chat', amount: 1380, day: 5, due: 'Dec 5', brand: 'slack' },
  { name: 'Linear', cadence: 'Monthly', category: 'Planning', amount: 1200, day: 9, due: 'Dec 9', brand: 'linear' },
  { name: 'Vercel', cadence: 'Monthly', category: 'Hosting', amount: 3000, day: 12, due: 'Dec 12', brand: 'vercel' },
  { name: 'Dropbox', cadence: 'Yearly', category: 'Storage', amount: 14400, day: 16, due: 'Dec 16', brand: 'dropbox' },
  { name: 'GitHub', cadence: 'Monthly', category: 'Code', amount: 600, day: 21, due: 'Dec 21', brand: 'github' },
]

type Filter = 'all' | 'week' | 'paused'

/** Upcoming subscriptions on a 4-week timeline; pause one and it leaves the total */
export function RecurringBillsCard({ bills = defaultBills }: { bills?: Bill[] }) {
  const [filter, setFilter] = useState<Filter>('week')
  const [paused, setPaused] = useState<string[]>(['GitHub'])
  const active = bills.filter((bill) => !paused.includes(bill.name))
  const total = active.reduce((sum, bill) => sum + bill.amount, 0)
  const thisWeek = active.filter((bill) => bill.day <= 7)
  const shown = filter === 'week' ? thisWeek : filter === 'paused' ? bills.filter((bill) => paused.includes(bill.name)) : bills

  return (
    <Tile className="gap-4">
      <div>
        <h3 className="text-sm text-muted-foreground">Recurring bills</h3>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">{yen(total)}</p>
        <p className="text-sm text-muted-foreground">Due in the next 4 weeks · {active.length} charges</p>
      </div>

      {/* Timeline: one dot per day, larger where a bill lands */}
      <div className="space-y-1.5">
        <div className="relative flex items-center justify-between rounded-full bg-muted px-3 py-3">
          <span className="absolute inset-y-1 left-1 w-[27%] rounded-full bg-card shadow-(--pill-shadow)" aria-hidden="true" />
          {Array.from({ length: 28 }, (_, day) => {
            const bill = bills.find((item) => item.day === day)
            const isPaused = bill && paused.includes(bill.name)
            return (
              <span
                key={day}
                title={bill?.name}
                className={cn(
                  'relative rounded-full',
                  bill ? 'size-2' : 'size-1 bg-muted-foreground/30',
                  bill && (isPaused ? 'ring-1 ring-muted-foreground' : 'bg-foreground'),
                )}
              />
            )
          })}
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Today</span>
          <span>Dec 14</span>
          <span>Dec 28</span>
        </div>
      </div>

      <Segmented
        label="Filter bills"
        value={filter}
        options={[
          { value: 'all', label: `All ${bills.length}` },
          { value: 'week', label: `This week ${thisWeek.length}` },
          { value: 'paused', label: `Paused ${paused.length}` },
        ]}
        onChange={setFilter}
        className="self-start"
      />

      <ul className="space-y-1">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((bill) => {
            const isPaused = paused.includes(bill.name)
            return (
              <motion.li
                key={bill.name}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 py-1.5"
              >
                <Logo brand={bill.brand} letter={bill.letter} />
                <div className={cn('min-w-0 flex-1', isPaused && 'opacity-50')}>
                  <p className="text-sm font-medium">{bill.name}</p>
                  <p className="text-xs text-muted-foreground">{bill.cadence} · {bill.category}</p>
                </div>
                <div className={cn('text-right', isPaused && 'opacity-50')}>
                  <p className="text-sm font-medium tabular-nums">{yen(bill.amount)}</p>
                  <p className="text-xs text-muted-foreground">{isPaused ? 'Paused' : bill.due}</p>
                </div>
                <PillButton
                  icon
                  aria-label={isPaused ? `Resume ${bill.name}` : `Pause ${bill.name}`}
                  onClick={() => setPaused(isPaused ? paused.filter((name) => name !== bill.name) : [...paused, bill.name])}
                >
                  {isPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
                </PillButton>
              </motion.li>
            )
          })}
        </AnimatePresence>
        {shown.length === 0 && <li className="py-4 text-center text-sm text-muted-foreground">Nothing here</li>}
      </ul>
    </Tile>
  )
}
