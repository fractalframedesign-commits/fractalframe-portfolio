'use client'

import { motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type WalletCard = { name: string; last4: string; face: string }

const defaultCards: WalletCard[] = [
  { name: 'Spend', last4: '4821', face: 'bg-primary text-primary-foreground' },
  { name: 'Virtual', last4: '3307', face: 'bg-success text-success-foreground' },
  { name: 'Travel', last4: '5532', face: 'bg-chart-4 text-foreground' },
  { name: 'Savings', last4: '9014', face: 'bg-chart-5 text-background dark:text-foreground' },
]

/* Fanned positions for the cards above the wallet, back to front */
const fan = [
  { x: 0, y: -64, rotate: 0 },
  { x: -84, y: -34, rotate: -8 },
  { x: 84, y: -28, rotate: 7 },
]

/** Tap a card in the fan and it drops into the wallet as the default card */
export function WalletCardsCard({ cards = defaultCards }: { cards?: WalletCard[] }) {
  const [active, setActive] = useState(0)
  const others = cards.map((_, i) => i).filter((i) => i !== active)

  return (
    <Tile className="items-center gap-4 overflow-hidden">
      <div className="relative h-72 w-full max-w-sm">
        {cards.map((card, i) => {
          const isActive = i === active
          const slot = fan[others.indexOf(i)] ?? fan[0]
          return (
            <motion.button
              key={card.last4}
              type="button"
              aria-label={`Use ${card.name} card ending ${card.last4}`}
              aria-pressed={isActive}
              onClick={() => setActive(i)}
              initial={false}
              animate={isActive ? { x: 0, y: 40, rotate: 0, zIndex: 10 } : { ...slot, zIndex: others.indexOf(i) + 1 }}
              whileHover={isActive ? undefined : { y: slot.y - 8 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              className={cn(
                'absolute top-22 left-1/2 -ml-28 flex h-36 w-56 flex-col justify-between rounded-2xl p-4 text-left shadow-(--pill-shadow)',
                card.face,
              )}
            >
              <span className="flex items-start justify-between">
                <span className="text-sm font-medium">{card.name}</span>
                <span className="text-xl font-bold tracking-tight">share</span>
              </span>
              <span className="font-mono text-sm tracking-widest opacity-80">•••• {card.last4}</span>
            </motion.button>
          )
        })}
        {/* The wallet pocket sits in front of the card it holds */}
        <div className="absolute inset-x-6 bottom-0 z-20 h-24 rounded-3xl bg-card shadow-(--glass-shadow)" />
      </div>
      <p className="text-sm">
        {cards[active].name} <span className="text-muted-foreground">•••• {cards[active].last4} · Default</span>
      </p>
    </Tile>
  )
}
