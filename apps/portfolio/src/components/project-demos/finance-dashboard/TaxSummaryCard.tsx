'use client'

import { motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import { Badge, Segmented, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Method = 'basic' | 'itemized'

const METHODS = [
  { value: 'basic', label: 'Basic' },
  { value: 'itemized', label: 'Itemized' },
] as const

const INCOME = 8400000
const WITHHELD = 960000
const DEDUCTIONS: Record<Method, { amount: number; detail: string }> = {
  basic: { amount: 480000, detail: 'Basic deduction for every filer' },
  itemized: { amount: 1850000, detail: 'Basic, social insurance, medical, hometown tax' },
}

/* Sample progressive brackets: rate and the top of each band */
const BRACKETS = [
  { rate: 5, upTo: 1950000, shade: 'bg-muted-foreground/20' },
  { rate: 10, upTo: 3300000, shade: 'bg-muted-foreground/35' },
  { rate: 20, upTo: 6950000, shade: 'bg-muted-foreground/55' },
  { rate: 23, upTo: 9000000, shade: 'bg-muted-foreground/80' },
]

function bandsFor(taxable: number) {
  let floor = 0
  return BRACKETS.map((bracket) => {
    const amount = Math.max(0, Math.min(taxable, bracket.upTo) - floor)
    floor = bracket.upTo
    return { ...bracket, amount, tax: (amount * bracket.rate) / 100 }
  }).filter((band) => band.amount > 0)
}

/** How income splits across tax brackets; switching the deduction method moves the refund */
export function TaxSummaryCard({ defaultMethod = 'itemized' }: { defaultMethod?: Method }) {
  const [method, setMethod] = useState<Method>(defaultMethod)
  const deduction = DEDUCTIONS[method]
  const taxable = INCOME - deduction.amount
  const bands = bandsFor(taxable)
  const tax = bands.reduce((sum, band) => sum + band.tax, 0)
  const refund = WITHHELD - tax
  const marginal = bands[bands.length - 1]?.rate ?? 0

  return (
    <Tile className="gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-medium">Tax summary</h3>
          <p className="text-sm text-muted-foreground">2026 · Salaried · National</p>
        </div>
        <Segmented label="Deduction method" value={method} options={METHODS} onChange={setMethod} />
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          Estimated {refund >= 0 ? 'refund' : 'amount owed'}
          <Badge tone={refund >= 0 ? 'success' : 'danger'}>{refund >= 0 ? 'Refund' : 'Owed'}</Badge>
        </p>
        <p className="text-4xl font-semibold tracking-tight tabular-nums">{yen(Math.abs(refund))}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          Tax {yen(tax)} · withheld {yen(WITHHELD)}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex h-3 gap-1">
          <motion.span
            layout
            className="rounded-sm bg-[repeating-linear-gradient(135deg,var(--muted-foreground)_0_2px,transparent_2px_6px)] opacity-40"
            style={{ flexGrow: deduction.amount }}
          />
          {bands.map((band) => (
            <motion.span key={band.rate} layout className={cn('rounded-sm', band.shade)} style={{ flexGrow: band.amount }} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">
          {yen(INCOME)} income · {((tax / INCOME) * 100).toFixed(1)}% effective · {marginal}% marginal
        </p>
      </div>

      <ul className="space-y-2.5 text-sm">
        <li className="flex items-start justify-between gap-3">
          <span className="flex gap-3">
            <span className="mt-1 size-3 shrink-0 rounded-sm bg-[repeating-linear-gradient(135deg,var(--muted-foreground)_0_2px,transparent_2px_6px)] opacity-40" />
            <span>
              {method === 'basic' ? 'Basic deduction' : 'Itemized deductions'}
              <span className="block text-xs text-muted-foreground">{deduction.detail}</span>
            </span>
          </span>
          <span className="tabular-nums">−{yen(deduction.amount)}</span>
        </li>
        {bands.map((band) => (
          <li key={band.rate} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              <span className={cn('size-3 rounded-sm', band.shade)} />
              <span>
                <span className="font-medium">{band.rate}%</span>{' '}
                <span className="text-muted-foreground">on {yen(band.amount)}</span>
              </span>
            </span>
            <span className="tabular-nums">{yen(band.tax)}</span>
          </li>
        ))}
      </ul>

      <dl className="space-y-1.5 border-t border-border pt-4 text-sm">
        {[
          ['Total income', INCOME],
          ['Taxable income', taxable],
          ['Total tax', tax],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="tabular-nums">{yen(Number(value))}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  )
}
