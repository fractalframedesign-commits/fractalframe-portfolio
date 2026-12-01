'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useId, useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import { Logo, PillButton, Segmented, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Schedule = 'daily' | 'weekly' | 'monthly'

const SCHEDULES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
] as const

const NOTE: Record<Schedule, string> = {
  daily: 'Every business day',
  weekly: 'Every Friday',
  monthly: 'On the 1st',
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/* Two weeks of payouts; weekends pay nothing */
const WEEKS = [
  { label: 'Dec 1 – 7', start: 1, amounts: [284200, 301900, 276400, 298800, 312485, 0, 0] },
  { label: 'Dec 8 – 14', start: 8, amounts: [265300, 290100, 305700, 287600, 321900, 0, 0] },
]

/** The payout calendar: pick a schedule, step through weeks, tap a day */
export function PayoutsCard() {
  const [schedule, setSchedule] = useState<Schedule>('daily')
  const [weekIndex, setWeekIndex] = useState(0)
  const [day, setDay] = useState(4)
  const thumbId = useId()
  const week = WEEKS[weekIndex]
  const amount = week.amounts[day]

  return (
    <Tile className="gap-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm text-muted-foreground">Payouts</h3>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">{amount ? yen(amount) : '—'}</p>
          <p className="text-sm text-muted-foreground">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][day]}, Dec {week.start + day}
            {amount ? '' : ' · no payout'}
          </p>
        </div>
        <span className="rounded-full px-3 py-1 text-xs ring-1 ring-border">Next payout</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Payout schedule" value={schedule} options={SCHEDULES} onChange={setSchedule} />
        <span className="text-sm text-muted-foreground">{NOTE[schedule]}</span>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm">
          {week.label} <span className="text-muted-foreground">· {weekIndex === 0 ? 'This week' : 'Next week'}</span>
        </p>
        <div className="flex gap-2">
          <PillButton icon aria-label="Previous week" disabled={weekIndex === 0} onClick={() => setWeekIndex(0)}>
            <ChevronLeft className="size-4" />
          </PillButton>
          <PillButton icon aria-label="Next week" disabled={weekIndex === 1} onClick={() => setWeekIndex(1)}>
            <ChevronRight className="size-4" />
          </PillButton>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 rounded-xl bg-muted p-1.5">
        {DAYS.map((letter, i) => {
          const active = i === day
          const pays = week.amounts[i] > 0 && (schedule === 'daily' || (schedule === 'weekly' && i === 4))
          return (
            <button
              key={i}
              type="button"
              aria-pressed={active}
              aria-label={`Dec ${week.start + i}`}
              onClick={() => setDay(i)}
              className="relative flex h-20 flex-col items-center gap-1 rounded-md pt-3 text-sm"
            >
              {active && (
                <motion.span
                  layoutId={thumbId}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-md bg-card shadow-(--pill-shadow)"
                />
              )}
              <span className="relative text-xs text-muted-foreground">{letter}</span>
              <span className="relative tabular-nums">{week.start + i}</span>
              {pays && (active ? (
                <span className="relative rounded-full bg-foreground px-1.5 py-0.5 text-[10px] text-background tabular-nums">
                  ¥{Math.round(week.amounts[i] / 1000)}K
                </span>
              ) : (
                <span className="relative size-1 rounded-full bg-foreground/60" />
              ))}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-3 border-t border-border pt-3">
        <Logo letter="M" className={cn('bg-primary text-primary-foreground')} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">MUFG checking ••6411</p>
          <p className="text-xs text-muted-foreground">Covers sales the day before</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium tabular-nums">{yen(week.amounts.reduce((a, b) => a + b, 0))}</p>
          <p className="text-xs text-muted-foreground">{week.amounts.filter(Boolean).length} payouts</p>
        </div>
      </div>
    </Tile>
  )
}
