'use client'

import { motion } from 'motion/react'
import { useState } from 'react'

import { Slider, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

/** Monthly payment for a fixed-rate loan */
function monthlyPayment(principal: number, yearlyRate: number, years: number) {
  const rate = yearlyRate / 100 / 12
  const months = years * 12
  return rate === 0 ? principal / months : (principal * rate) / (1 - (1 + rate) ** -months)
}

/** Balance left at the end of each year */
function balanceByYear({ principal, yearlyRate, years, payment }: { principal: number; yearlyRate: number; years: number; payment: number }) {
  const rate = yearlyRate / 100 / 12
  return Array.from({ length: years }, (_, year) => {
    const paid = (year + 1) * 12
    return Math.max(0, principal * (1 + rate) ** paid - payment * (((1 + rate) ** paid - 1) / (rate || 1e-9)))
  })
}

/** Three sliders drive the payment, the split and the balance chart */
export function LoanCalculatorCard({ defaultPrincipal = 32000000 }: { defaultPrincipal?: number }) {
  const [principal, setPrincipal] = useState(defaultPrincipal)
  const [rate, setRate] = useState(1.5)
  const [years, setYears] = useState(15)

  const payment = monthlyPayment(principal, rate, years)
  const total = payment * years * 12
  const interest = total - principal
  const balances = [principal, ...balanceByYear({ principal, yearlyRate: rate, years, payment })]

  const fields = [
    { label: 'Loan amount', value: principal, shown: yen(principal), min: 5000000, max: 80000000, step: 500000, set: setPrincipal },
    { label: 'Interest rate', value: rate, shown: `${rate.toFixed(2)}%`, min: 0.25, max: 5, step: 0.05, set: setRate },
    { label: 'Term', value: years, shown: `${years} years`, min: 5, max: 35, step: 1, set: setYears },
  ]

  return (
    <Tile className="gap-5 lg:flex-row">
      <div className="flex-1 space-y-4">
        <div>
          <h3 className="text-base font-medium">Loan calculator</h3>
          <p className="text-sm text-muted-foreground">Fixed rate, paid monthly</p>
        </div>
        {fields.map((field) => (
          <div key={field.label} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{field.label}</span>
              <span className="text-muted-foreground tabular-nums">{field.shown}</span>
            </div>
            <Slider thick label={field.label} value={field.value} min={field.min} max={field.max} step={field.step} onChange={field.set} />
          </div>
        ))}
      </div>

      <div className="flex-1 space-y-3 rounded-xl bg-muted p-5">
        <p className="text-sm text-muted-foreground">Monthly payment</p>
        <p className="text-4xl font-semibold tracking-tight tabular-nums">{yen(payment)}</p>
        <div className="flex h-2 gap-1">
          <motion.span layout className="rounded-full bg-foreground" style={{ flexGrow: principal }} />
          <motion.span layout className="rounded-full bg-muted-foreground/40" style={{ flexGrow: interest }} />
        </div>
        <dl className="space-y-1.5 text-sm">
          {[
            { label: 'Principal', value: principal, dot: 'bg-foreground' },
            { label: 'Total interest', value: interest, dot: 'bg-muted-foreground/40' },
            { label: `Total of ${years * 12} payments`, value: total },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <span className={`size-2.5 rounded-sm ${row.dot ?? ''}`} />
                {row.label}
              </dt>
              <dd className="tabular-nums">{yen(row.value)}</dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-between pt-2 text-xs text-muted-foreground">
          <span>Balance by year</span>
          <span>{years} years</span>
        </div>
        <div className="flex h-24 items-end gap-0.5" aria-hidden="true">
          {balances.map((balance, i) => (
            <motion.span
              key={i}
              className="flex-1 rounded-t-sm bg-muted-foreground/40"
              initial={false}
              animate={{ height: `${Math.max(2, (balance / principal) * 100)}%` }}
              transition={{ type: 'spring', stiffness: 200, damping: 26 }}
            />
          ))}
        </div>
      </div>
    </Tile>
  )
}
