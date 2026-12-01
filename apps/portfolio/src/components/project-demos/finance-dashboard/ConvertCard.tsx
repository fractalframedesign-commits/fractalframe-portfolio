'use client'

import { ArrowDownUp, ChevronDown, RefreshCw } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'

import { PillButton } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

/* Sample rates against the yen */
const CURRENCIES = [
  { code: 'JPY', symbol: '¥', perYen: 1, digits: 0 },
  { code: 'USD', symbol: '$', perYen: 0.00665, digits: 2 },
  { code: 'EUR', symbol: '€', perYen: 0.00612, digits: 2 },
  { code: 'GBP', symbol: '£', perYen: 0.00505, digits: 2 },
] as const

type Code = (typeof CURRENCIES)[number]['code']
const find = (code: Code) => CURRENCIES.find((currency) => currency.code === code) ?? CURRENCIES[0]
const format = (value: number, digits: number) =>
  value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

function CurrencyPill({ code, onNext }: { code: Code; onNext: () => void }) {
  const currency = find(code)
  return (
    <PillButton onClick={onNext} aria-label={`Currency ${code}, change`} className="h-11 pr-3 pl-1.5">
      <span className="grid size-8 place-items-center rounded-full bg-foreground text-sm text-background">{currency.symbol}</span>
      {code}
      <ChevronDown className="size-4 text-muted-foreground" />
    </PillButton>
  )
}

/** Convert between currencies; tap a currency to cycle it, or swap the two */
export function ConvertCard() {
  const [amount, setAmount] = useState(250000)
  const [from, setFrom] = useState<Code>('JPY')
  const [to, setTo] = useState<Code>('USD')
  const [spin, setSpin] = useState(0)
  const [updated, setUpdated] = useState(4)

  const rate = find(to).perYen / find(from).perYen
  const converted = amount * rate
  const next = (code: Code, other: Code) => {
    const codes = CURRENCIES.map((currency) => currency.code).filter((item) => item !== other)
    return codes[(codes.indexOf(code) + 1) % codes.length]
  }
  const swap = () => {
    setFrom(to)
    setTo(from)
    setAmount(Number(converted.toFixed(find(to).digits)))
    setSpin(spin + 180)
  }

  return (
    <Tile className="gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-medium">Convert</h3>
        <span className="text-sm text-muted-foreground">Mid-market rate</span>
      </div>

      <div className="relative space-y-1.5">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-4">
          <label className="min-w-0 flex-1 space-y-1">
            <span className="block text-sm text-muted-foreground">Amount</span>
            <span className="flex items-baseline gap-1 text-3xl font-semibold tracking-tight">
              <span className="text-muted-foreground">{find(from).symbol}</span>
              <input
                inputMode="decimal"
                value={format(amount, 0)}
                onChange={(event) => setAmount(Number(event.target.value.replace(/[^\d]/g, '')) || 0)}
                className="w-full min-w-0 bg-transparent tabular-nums outline-none"
              />
            </span>
          </label>
          <CurrencyPill code={from} onNext={() => setFrom(next(from, to))} />
        </div>

        <motion.button
          type="button"
          aria-label="Swap currencies"
          onClick={swap}
          animate={{ rotate: spin }}
          className="absolute top-1/2 left-1/2 z-10 grid size-10 -translate-1/2 place-items-center rounded-full bg-card shadow-(--pill-shadow) ring-4 ring-(--glass)"
        >
          <ArrowDownUp className="size-4" />
        </motion.button>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-4">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm text-muted-foreground">Converted to</p>
            <p className="flex items-baseline gap-1 text-3xl font-semibold tracking-tight tabular-nums">
              <span className="text-muted-foreground">{find(to).symbol}</span>
              {format(converted, find(to).digits)}
            </p>
          </div>
          <CurrencyPill code={to} onNext={() => setTo(next(to, from))} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium tabular-nums">1 {from} = {format(rate, 4)} {to}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            1 {to} = {format(1 / rate, 4)} {from} · Updated {updated === 0 ? 'just now' : `${updated} min ago`}
          </p>
        </div>
        <PillButton icon aria-label="Refresh rate" onClick={() => setUpdated(0)}>
          <RefreshCw className="size-4" />
        </PillButton>
      </div>
    </Tile>
  )
}
