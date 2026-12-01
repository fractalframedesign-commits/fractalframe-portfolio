'use client'

import { Bell, BellRing } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import type { BrandName } from '@/components/project-demos/finance-dashboard/stage/kit/brands'
import { Badge, Logo, PillButton, Segmented, yen } from '@/components/project-demos/finance-dashboard/ui/controls'
import { Tile } from '@/components/project-demos/finance-dashboard/ui/tile'

type Status = 'paid' | 'due' | 'overdue'
type Invoice = { client: string; number: string; date: string; amount: number; status: Status; brand?: BrandName; letter?: string }

const defaultInvoices: Invoice[] = [
  { client: 'Figma', number: 'INV-1047', date: 'Due Dec 21', amount: 315000, status: 'due', brand: 'figma' },
  { client: 'Linear', number: 'INV-1048', date: 'Due Dec 28', amount: 480000, status: 'due', brand: 'linear' },
  { client: 'Shopify', number: 'INV-1041', date: 'Due Nov 14', amount: 420000, status: 'overdue', brand: 'shopify' },
  { client: 'Slack', number: 'INV-1043', date: 'Due Nov 20', amount: 261000, status: 'overdue', brand: 'slack' },
  { client: 'Zoom', number: 'INV-1044', date: 'Due Nov 22', amount: 280000, status: 'overdue', brand: 'zoom' },
  { client: 'Notion', number: 'INV-1038', date: 'Paid Nov 2', amount: 512000, status: 'paid', brand: 'notion' },
  { client: 'Dropbox', number: 'INV-1039', date: 'Paid Nov 6', amount: 389550, status: 'paid', brand: 'dropbox' },
  { client: 'GitHub', number: 'INV-1040', date: 'Paid Nov 9', amount: 320000, status: 'paid', brand: 'github' },
]

const STATUS = {
  paid: { label: 'Paid', bar: 'bg-muted-foreground/25', dot: 'bg-muted-foreground/40', badge: 'neutral' },
  due: { label: 'Due', bar: 'bg-foreground', dot: 'bg-foreground', badge: 'neutral' },
  overdue: { label: 'Overdue', bar: 'bg-destructive/30', dot: 'bg-destructive', badge: 'danger' },
} as const

const sum = (list: Invoice[]) => list.reduce((total, invoice) => total + invoice.amount, 0)

/** Invoices split by status, filterable, with a reminder button on unpaid ones */
export function InvoicesCard({ invoices = defaultInvoices }: { invoices?: Invoice[] }) {
  const [filter, setFilter] = useState<Status | 'all'>('due')
  const [reminded, setReminded] = useState<string[]>([])
  const unpaid = invoices.filter((invoice) => invoice.status !== 'paid')
  const shown = filter === 'all' ? invoices : invoices.filter((invoice) => invoice.status === filter)
  const groups = (['paid', 'due', 'overdue'] as const).map((status) => ({
    status,
    list: invoices.filter((invoice) => invoice.status === status),
  }))

  return (
    <Tile className="gap-4">
      <div>
        <h3 className="text-sm text-muted-foreground">Invoices</h3>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">{yen(sum(unpaid))}</p>
        <p className="text-sm text-muted-foreground">Outstanding · {unpaid.length} unpaid of {invoices.length}</p>
      </div>

      <div className="flex h-2 gap-1">
        {groups.map(({ status, list }) => (
          <span key={status} className={cn('rounded-full', STATUS[status].bar)} style={{ flexGrow: sum(list) }} />
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {groups.map(({ status, list }) => (
          <div key={status}>
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className={cn('size-2 rounded-full', STATUS[status].dot)} />
              {STATUS[status].label} {list.length}
            </dt>
            <dd className="text-sm font-medium tabular-nums">{yen(sum(list))}</dd>
          </div>
        ))}
      </dl>

      <Segmented
        label="Filter invoices"
        value={filter}
        options={[
          { value: 'all', label: `All ${invoices.length}` },
          ...groups.map(({ status, list }) => ({ value: status, label: `${STATUS[status].label} ${list.length}` })),
        ]}
        onChange={setFilter}
      />

      <ul className="space-y-1">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((invoice) => {
            const sent = reminded.includes(invoice.number)
            return (
              <motion.li
                key={invoice.number}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3 py-1.5"
              >
                <Logo brand={invoice.brand} letter={invoice.letter} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{invoice.client}</p>
                  <p className="truncate text-xs text-muted-foreground">{invoice.number} · {invoice.date}</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-sm font-medium tabular-nums">{yen(invoice.amount)}</p>
                  <Badge tone={STATUS[invoice.status].badge}>{STATUS[invoice.status].label}</Badge>
                </div>
                {invoice.status !== 'paid' && (
                  <PillButton
                    icon
                    aria-label={sent ? `Reminder sent to ${invoice.client}` : `Send reminder to ${invoice.client}`}
                    disabled={sent}
                    onClick={() => setReminded([...reminded, invoice.number])}
                  >
                    {sent ? <BellRing className="size-4 text-(--success-text)" /> : <Bell className="size-4" />}
                  </PillButton>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      <p className="border-t border-border pt-3 text-sm">
        {shown.length} invoices · <span className="font-medium tabular-nums">{yen(sum(shown))}</span>
      </p>
    </Tile>
  )
}
