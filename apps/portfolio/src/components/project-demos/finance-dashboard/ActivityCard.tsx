'use client'

import { Clock, XCircle } from 'lucide-react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import type { BrandName } from '@/components/project-demos/finance-dashboard/stage/kit/brands'
import { Badge, Logo, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Activity = {
  name: string
  category: string
  card: string
  amount: number
  when: string
  status?: 'pending' | 'declined'
  brand?: BrandName
  letter?: string
}

const defaultActivity: Activity[] = [
  { name: 'Lawson', category: 'Groceries', card: '•••• 7310', amount: -1814, when: 'Now', status: 'pending', letter: 'L' },
  { name: 'Starbucks', category: 'Coffee', card: '•••• 7310', amount: -645, when: '9:41 AM', letter: 'S' },
  { name: 'Slack', category: 'Software', card: '•••• 7310', amount: -1380, when: '8:12 AM', brand: 'slack' },
  { name: 'Stripe payout', category: 'Deposit', card: '••42', amount: 240000, when: 'Yesterday', brand: 'stripe' },
  { name: 'Figma', category: 'Design', card: '•••• 7310', amount: -6499, when: 'Yesterday', status: 'declined', brand: 'figma' },
  { name: 'Notion', category: 'Software', card: '•••• 7310', amount: -9600, when: 'Oct 12', brand: 'notion' },
]

export function ActivityCard({ activity = defaultActivity }: { activity?: Activity[] }) {
  const [showAll, setShowAll] = useState(false)
  const rows = showAll ? activity : activity.slice(0, 4)

  return (
    <Tile className="gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-medium">Recent activity</h3>
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {showAll ? 'Show less' : 'See all'}
        </button>
      </div>

      <ul className="space-y-1">
        {rows.map((item) => (
          <li key={item.name} className="flex items-center gap-3 rounded-2xl py-1.5">
            <Logo brand={item.brand} letter={item.letter} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {item.category} · {item.card}
              </p>
            </div>
            <div className="space-y-1 text-right">
              <p
                className={cn(
                  'text-sm font-medium tabular-nums',
                  item.amount > 0 && 'text-(--success-text)',
                  item.status === 'declined' && 'text-muted-foreground line-through',
                )}
              >
                {item.amount > 0 ? '+' : '−'}
                {yen(Math.abs(item.amount))}
              </p>
              {item.status === 'pending' && (
                <Badge tone="warning"><Clock className="size-3" />Pending</Badge>
              )}
              {item.status === 'declined' && (
                <Badge tone="danger"><XCircle className="size-3" />Declined</Badge>
              )}
              {!item.status && <p className="text-xs text-muted-foreground">{item.when}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Tile>
  )
}
