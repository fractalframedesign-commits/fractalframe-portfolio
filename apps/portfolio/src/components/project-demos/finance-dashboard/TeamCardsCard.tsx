'use client'

import { CreditCard, Lock, LockOpen, Nfc } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import type { BrandName } from '@/components/project-demos/finance-dashboard/stage/kit/brands'
import { Logo, PillButton, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type TeamCard = {
  team: string
  holder: string
  type: string
  network: BrandName
  last4: string
  spent: number
  limit: number
  face: string
}

const defaultCards: TeamCard[] = [
  { team: 'Design', holder: 'Aiko Tanaka', type: 'Virtual', network: 'mastercard', last4: '3318', spent: 182000, limit: 300000, face: 'bg-card' },
  { team: 'Marketing', holder: 'Ren Sato', type: 'Debit', network: 'visa', last4: '4821', spent: 341000, limit: 500000, face: 'bg-foreground text-background' },
  { team: 'Travel', holder: 'Mei Kobayashi', type: 'Virtual', network: 'amex', last4: '5560', spent: 86000, limit: 300000, face: 'bg-primary text-primary-foreground' },
]

/** Pick a team card to bring it to the front; freeze stops it until unfrozen */
export function TeamCardsCard({ cards = defaultCards }: { cards?: TeamCard[] }) {
  const [active, setActive] = useState(0)
  const [frozen, setFrozen] = useState<string[]>([])
  const card = cards[active]
  const isFrozen = frozen.includes(card.last4)

  return (
    <Tile className="gap-4">
      <div>
        <h3 className="text-base font-medium">
          Team cards <span className="text-muted-foreground">· SHARE Studio</span>
        </h3>
        <p className="text-sm text-muted-foreground">{cards.length} cards · limits reset Dec 1</p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={card.last4}
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'relative flex aspect-[1.6] flex-col justify-between rounded-3xl p-5 shadow-(--glass-shadow) transition-[filter]',
            card.face,
            isFrozen && 'grayscale',
          )}
        >
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">SHARE · {card.team}</span>
            <span className="text-xs tracking-widest uppercase opacity-70">{card.type}</span>
          </div>
          <div className="flex items-center gap-3 opacity-70">
            <span className="h-7 w-10 rounded-md bg-current/20" />
            <Nfc className="size-5" />
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-xl tracking-wider">•••• {card.last4}</p>
              <p className="text-sm opacity-70">{card.holder} · 03/29</p>
            </div>
            <Logo brand={card.network} className="h-8 w-12 rounded-lg" />
          </div>
          {isFrozen && (
            <span className="absolute inset-0 grid place-items-center rounded-3xl bg-background/40 backdrop-blur-[2px]">
              <Lock className="size-6 text-foreground" />
            </span>
          )}
        </motion.div>
      </AnimatePresence>

      <ul className="divide-y divide-border">
        {cards.map((item, i) => (
          <li key={item.last4}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={cn(
                'flex w-full items-center gap-3 py-2.5 text-left transition-opacity',
                i !== active && 'opacity-60 hover:opacity-100',
              )}
            >
              <span className={cn('grid h-9 w-14 place-items-center rounded-lg font-mono text-xs shadow-(--pill-shadow)', item.face)}>
                {item.last4}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{item.team}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {item.holder} · {item.type}
                </span>
              </span>
              <span className="text-right text-sm tabular-nums">
                {yen(item.spent)}
                <span className="block text-xs text-muted-foreground">of {yen(item.limit)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-2 gap-2">
        <PillButton
          onClick={() => setFrozen(isFrozen ? frozen.filter((id) => id !== card.last4) : [...frozen, card.last4])}
        >
          {isFrozen ? <LockOpen className="size-4" /> : <Lock className="size-4" />}
          {isFrozen ? 'Unfreeze' : 'Freeze card'}
        </PillButton>
        <PillButton tone="solid">
          <CreditCard className="size-4" />
          Issue card
        </PillButton>
      </div>
    </Tile>
  )
}
