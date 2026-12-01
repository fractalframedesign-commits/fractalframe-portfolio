'use client'

import { CreditCard } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import { PillButton, Segmented, Slider, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Period = 'daily' | 'monthly'

const PERIODS = [
  { value: 'daily', label: 'Daily' },
  { value: 'monthly', label: 'Monthly' },
] as const

const SPENT: Record<Period, number> = { daily: 8400, monthly: 129820 }
const PRESETS: Record<Period, number[]> = { daily: [5000, 10000, 20000], monthly: [50000, 100000, 250000] }
const MAX: Record<Period, number> = { daily: 50000, monthly: 500000 }

/** Set a card's spending limit with presets, a slider or by typing */
export function SpendLimitCard({ defaultLimit = 150000 }: { defaultLimit?: number }) {
  const [period, setPeriod] = useState<Period>('monthly')
  const [saved, setSaved] = useState<Record<Period, number>>({ daily: 10000, monthly: 250000 })
  const [limit, setLimit] = useState(defaultLimit)

  const spent = SPENT[period]
  const used = Math.min(100, Math.round((spent / limit) * 100))
  const tone = used >= 100 ? 'bg-destructive' : used >= 80 ? 'bg-(--warning)' : 'bg-success'
  const preset = PRESETS[period].includes(limit) ? String(limit) : 'custom'

  const switchPeriod = (next: Period) => {
    setPeriod(next)
    setLimit(saved[next])
  }

  return (
    <Tile className="gap-5">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl bg-card shadow-(--pill-shadow)">
          <CreditCard className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">Aiko Tanaka</p>
          <p className="text-xs text-muted-foreground">Design · Card 3318</p>
        </div>
        <Segmented label="Limit period" value={period} options={PERIODS} onChange={switchPeriod} />
      </div>

      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Spent this {period === 'daily' ? 'day' : 'month'}</p>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {yen(spent)} <span className="text-sm font-normal text-muted-foreground">of {yen(limit)} limit</span>
        </p>
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div className={cn('h-full rounded-full', tone)} animate={{ width: `${used}%` }} />
          </div>
          <span className={cn('text-sm tabular-nums', used >= 80 ? 'text-(--warning-text)' : 'text-muted-foreground')}>
            {used}% used
          </span>
        </div>
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="spend-limit" className="text-sm font-medium">
            {period === 'daily' ? 'Daily' : 'Monthly'} limit
          </label>
          <span className="flex h-10 w-36 items-center gap-1 rounded-full bg-card px-4 shadow-(--pill-shadow)">
            <span className="text-muted-foreground">¥</span>
            <input
              id="spend-limit"
              inputMode="numeric"
              value={limit.toLocaleString('en-US')}
              onChange={(event) => setLimit(Math.min(MAX[period], Number(event.target.value.replace(/\D/g, '')) || 0))}
              className="w-full bg-transparent text-right tabular-nums outline-none"
            />
          </span>
        </div>
        <Slider label="Limit" value={limit} min={0} max={MAX[period]} step={period === 'daily' ? 500 : 5000} onChange={setLimit} />
        <Segmented
          label="Limit presets"
          value={preset}
          options={[
            ...PRESETS[period].map((value) => ({ value: String(value), label: yen(value) })),
            { value: 'custom', label: 'Custom' },
          ]}
          onChange={(value) => value !== 'custom' && setLimit(Number(value))}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">Saved {yen(saved[period])}</span>
        <div className="flex gap-2">
          <PillButton onClick={() => setLimit(saved[period])}>Reset</PillButton>
          <PillButton tone="solid" disabled={limit === saved[period]} onClick={() => setSaved({ ...saved, [period]: limit })}>
            Save limit
          </PillButton>
        </div>
      </div>
    </Tile>
  )
}
