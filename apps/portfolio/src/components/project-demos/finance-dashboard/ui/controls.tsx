'use client'

import { motion } from 'motion/react'
import { type ButtonHTMLAttributes, type ReactNode,useId } from 'react'

import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'
import { brandMarks, type BrandName } from '@/components/project-demos/finance-dashboard/stage/kit/brands'

/* Small shared parts for the finance cards: pill switch, raised pill button,
   logo tile, status badge, sparkline and slider. */

type SegmentedProps<T extends string> = {
  label: string
  value: T
  options: readonly { value: T; label: ReactNode }[]
  onChange: (value: T) => void
  className?: string
}

/** A pill track with a raised thumb that slides to the picked option */
export function Segmented<T extends string>({ label, value, options, onChange, className }: SegmentedProps<T>) {
  const thumbId = useId()
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex rounded-full bg-muted p-1 text-sm', className)}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative flex-1 rounded-full px-3 py-1.5 whitespace-nowrap transition-colors',
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={thumbId}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-card shadow-(--pill-shadow)"
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

type PillButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'raised' | 'solid'; icon?: boolean }

/** White raised pill, or a dark solid one for the main action */
export function PillButton({ tone = 'raised', icon, className, ...props }: PillButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium transition-transform active:scale-[0.96] disabled:opacity-50',
        icon ? 'size-9' : 'h-9 px-4',
        tone === 'raised'
          ? 'bg-card text-foreground shadow-(--pill-shadow)'
          : 'bg-foreground text-background shadow-(--pill-shadow)',
        className,
      )}
    />
  )
}

/** A brand logo on a soft tile, or a letter when there is no logo */
export function Logo({ brand, letter, className }: { brand?: BrandName; letter?: string; className?: string }) {
  const mark = brand ? brandMarks[brand] : null
  return (
    <span
      className={cn(
        'grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-card text-sm font-semibold shadow-(--pill-shadow)',
        className,
      )}
    >
      {mark ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- local SVG artwork, nothing to optimise */}
          <img src={mark.light} alt="" className="size-[62%] object-contain dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element -- same artwork, dark variant */}
          <img src={mark.dark} alt="" className="hidden size-[62%] object-contain dark:block" />
        </>
      ) : (
        letter
      )}
    </span>
  )
}

const badgeTones = {
  success: 'bg-success/20 text-(--success-text)',
  danger: 'bg-destructive/12 text-destructive',
  warning: 'bg-(--warning)/15 text-(--warning-text)',
  neutral: 'bg-muted text-muted-foreground',
}

export function Badge({ tone, children }: { tone: keyof typeof badgeTones; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', badgeTones[tone])}>
      {children}
    </span>
  )
}

/** A thin line chart drawn from a list of values; fill adds a soft area underneath */
export function Sparkline({
  values,
  className,
  fill,
  dot,
}: {
  values: number[]
  className?: string
  fill?: boolean
  dot?: boolean
}) {
  const gradientId = useId()
  const min = Math.min(...values)
  const max = Math.max(...values)
  const points = values.map((value, i) => [
    (i / (values.length - 1)) * 100,
    36 - ((value - min) / (max - min || 1)) * 32,
  ])
  const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const [lastX, lastY] = points[points.length - 1]
  return (
    <svg viewBox="-2 0 104 40" preserveAspectRatio="none" className={cn('overflow-visible', className)} aria-hidden="true">
      {fill && (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.18" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,40 ${line} 100,40`} fill={`url(#${gradientId})`} />
        </>
      )}
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {dot && <circle cx={lastX} cy={lastY} r="2.5" fill="currentColor" className="stroke-card" strokeWidth="1" />}
    </svg>
  )
}

type SliderProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  thick?: boolean
}

/** A native range input laid over a drawn track, so it keeps keyboard and screen reader support */
export function Slider({ label, value, min, max, step = 1, onChange, thick }: SliderProps) {
  const percent = ((value - min) / (max - min)) * 100
  const thumb = thick ? 40 : 28
  return (
    <div className={cn('relative w-full', thick ? 'h-12' : 'h-7')}>
      <div className={cn('absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-muted', thick ? 'h-12' : 'h-1.5')}>
        <div
          className={cn('h-full rounded-full', thick ? 'bg-primary' : 'bg-foreground')}
          style={{ width: `calc(${thumb / 2}px + (100% - ${thumb}px) * ${percent / 100})` }}
        />
      </div>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full bg-card shadow-(--pill-shadow)',
          thick ? 'size-9 ring-2 ring-primary' : 'size-6',
        )}
        style={{ left: `calc((100% - ${thumb}px) * ${percent / 100} + ${(thumb - (thick ? 36 : 24)) / 2}px)` }}
      />
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      />
    </div>
  )
}

export const yen = (value: number, digits = 0) =>
  `¥${value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
