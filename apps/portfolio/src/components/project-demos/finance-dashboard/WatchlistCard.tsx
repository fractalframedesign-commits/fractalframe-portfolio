'use client'

import { ArrowDownRight, ArrowUpRight, GripVertical, Plus, X } from 'lucide-react'
import { AnimatePresence, Reorder } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import type { BrandName } from '@/components/project-demos/finance-dashboard/stage/kit/brands'
import { Badge, Logo, PillButton, Sparkline } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Coin = { symbol: string; name: string; brand: BrandName; price: string; change: number; trend: number[] }

const defaultCoins: Coin[] = [
  { symbol: 'ETH', name: 'Ethereum', brand: 'ethereum', price: '¥478,200', change: 0.03, trend: [6, 7, 6, 5, 6, 5, 4, 5, 4, 6, 8, 7] },
  { symbol: 'BTC', name: 'Bitcoin', brand: 'bitcoin', price: '¥14.2M', change: 0.32, trend: [4, 5, 4, 3, 5, 6, 5, 7, 6, 7, 6, 7] },
  { symbol: 'SOL', name: 'Solana', brand: 'solana', price: '¥23,870', change: -9.77, trend: [9, 8, 6, 6, 5, 6, 5, 4, 4, 3, 3, 2] },
  { symbol: 'USDC', name: 'USD Coin', brand: 'usdc', price: '¥150.32', change: 0, trend: [5, 6, 5, 7, 5, 6, 4, 6, 5, 7, 5, 6] },
]

export function WatchlistCard({ coins = defaultCoins }: { coins?: Coin[] }) {
  const [list, setList] = useState(coins)
  const removed = coins.filter((coin) => !list.includes(coin))

  return (
    <Tile className="gap-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-medium">Watchlist</h3>
          <p className="text-sm text-muted-foreground">Sample prices · JPY</p>
        </div>
        <PillButton
          icon
          aria-label="Add back a removed coin"
          disabled={removed.length === 0}
          onClick={() => setList([...list, removed[0]])}
        >
          <Plus className="size-4" />
        </PillButton>
      </div>

      <Reorder.Group axis="y" values={list} onReorder={setList} className="space-y-1.5">
        <AnimatePresence initial={false}>
          {list.map((coin) => {
            const up = coin.change >= 0
            return (
              <Reorder.Item
                key={coin.symbol}
                value={coin}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex cursor-grab items-center gap-2 rounded-2xl bg-card/60 py-2 pr-1 pl-0.5 active:cursor-grabbing"
              >
                <GripVertical className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <Logo brand={coin.brand} className="rounded-full" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{coin.symbol}</p>
                  <p className="truncate text-xs text-muted-foreground">{coin.name}</p>
                </div>
                <Sparkline
                  values={coin.trend}
                  fill
                  className={cn('h-8 w-16 shrink-0', up ? 'text-(--success-text)' : 'text-destructive')}
                />
                <div className="w-22 space-y-1 text-right">
                  <p className="text-sm font-medium tabular-nums">{coin.price}</p>
                  <Badge tone={up ? 'success' : 'danger'}>
                    {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                    {Math.abs(coin.change).toFixed(2)}%
                  </Badge>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${coin.name}`}
                  onClick={() => setList(list.filter((item) => item !== coin))}
                  className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              </Reorder.Item>
            )
          })}
        </AnimatePresence>
      </Reorder.Group>
    </Tile>
  )
}
