'use client'

import { motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type DayValue = { label: string; value: number }

type SavingsOverviewCardProps = {
  monthlySave?: string
  monthlySpending?: string
  days?: DayValue[]
}

const defaultDays: DayValue[] = [
  { label: 'Mon', value: 55 },
  { label: 'Tue', value: 20 },
  { label: 'Wed', value: 70 },
  { label: 'Thu', value: 85 },
  { label: 'Fri', value: 45 },
  { label: 'Sat', value: 60 },
  { label: 'Sun', value: 15 },
]

export function SavingsOverviewCard({
  monthlySave = '¥636,000',
  monthlySpending = '¥499,560',
  days = defaultDays,
}: SavingsOverviewCardProps) {
  const [activeDay, setActiveDay] = useState<string | null>(null)

  return (
    <Tile className="justify-between gap-6">
      <span className="text-xs font-semibold tracking-widest text-muted-foreground">SHARE</span>

      <div className="flex flex-wrap items-baseline gap-x-10 gap-y-3">
        <div>
          <p className="flex items-baseline gap-2 text-2xl font-semibold">
            <span className="h-2 w-2 rounded-full bg-success" />
            {monthlySave}
          </p>
          <p className="mt-1 text-xs tracking-wide text-muted-foreground">MONTHLY SAVE</p>
        </div>
        <div>
          <p className="flex items-baseline gap-2 text-2xl font-semibold">
            <span className="h-2 w-2 rounded-full bg-foreground" />
            {monthlySpending}
          </p>
          <p className="mt-1 text-xs tracking-wide text-muted-foreground">MONTHLY SPENDING</p>
        </div>
      </div>

      <div className="flex items-end justify-between gap-3">
        {days.map((day) => {
          const isActive = activeDay === day.label
          return (
            <button
              key={day.label}
              type="button"
              onClick={() => setActiveDay(isActive ? null : day.label)}
              className="flex flex-col items-center gap-2"
            >
              <div className="flex h-16 w-3 items-end overflow-hidden rounded-full bg-foreground/5">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${day.value}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.05 }}
                  className={cn(
                    'w-full rounded-full',
                    isActive ? 'bg-success' : 'bg-success/70',
                  )}
                />
              </div>
              <span
                className={cn(
                  'text-xs transition-colors',
                  isActive ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {day.label}
              </span>
            </button>
          )
        })}
      </div>
    </Tile>
  )
}
