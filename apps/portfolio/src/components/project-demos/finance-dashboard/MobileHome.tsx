'use client'

import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  ChartPie,
  ChevronLeft,
  Coffee,
  CreditCard,
  Delete,
  House,
  type LucideIcon,
  Plus,
  ScanLine,
  Shirt,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  TrainFront,
  Tv,
  User,
} from 'lucide-react'
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from 'motion/react'
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { BudgetUsedCard } from '@/components/project-demos/finance-dashboard/BudgetUsedCard'
import { cn } from '@/components/project-demos/finance-dashboard/lib/utils'

/*
 * The app, laid out at iOS points for a phone's 402 × 874 screen: Home
 * (greeting, balance, quick actions, the budget card, recent activity),
 * Activity (from "See all") and Send (from the Send action: pick a person,
 * type an amount, send, see it sent). Screens push in the way iOS does.
 *
 * The whole state can be driven from outside (`scene`) for an animated demo;
 * left alone, every button works on its own.
 */

export type MobileScreen = 'home' | 'activity' | 'send'
/** Where the finger is resting, if anywhere */
export type MobilePress =
  | 'see-all'
  | 'back'
  | 'send'
  | `contact:${string}`
  | `key:${string}`
  | 'slide'
  | 'done'
  | null
export type SendStatus = 'idle' | 'sending' | 'sent'
export type MobileScene = {
  screen: MobileScreen
  /** The Send screen's state: who, how much (digits only), and how far it has got */
  to: string | null
  amount: string
  status: SendStatus
  pressing: MobilePress
}
export const HOME_SCENE: MobileScene = {
  screen: 'home',
  to: null,
  amount: '',
  status: 'idle',
  pressing: null,
}

/** iOS's push: the new screen slides in over the old, which drifts back a third */
const IOS_CURVE = [0.32, 0.72, 0, 1] as const
const PUSH = { duration: 0.5, ease: IOS_CURVE }
/** Going back is the system answering, so it is a little quicker */
const POP = { duration: 0.4, ease: IOS_CURVE }

const ACTIONS: { label: string; icon: LucideIcon }[] = [
  { label: 'Send', icon: ArrowUpRight },
  { label: 'Receive', icon: ArrowDownLeft },
  { label: 'Scan', icon: ScanLine },
  { label: 'Top up', icon: Plus },
]

const ACTIVITY: {
  name: string
  detail: string
  amount: string
  income?: boolean
  icon: LucideIcon
}[] = [
  { name: 'Starbucks', detail: 'Today, 8:42', amount: '− ¥680', icon: Coffee },
  { name: 'Aeon', detail: 'Yesterday', amount: '− ¥9,800', icon: ShoppingCart },
  { name: 'Salary', detail: '1 Dec', amount: '+ ¥720,000', income: true, icon: Briefcase },
  { name: 'Tokyo Metro', detail: '30 Nov', amount: '− ¥210', icon: TrainFront },
]

type Txn = (typeof ACTIVITY)[number]

/** The Activity screen's longer history, grouped by day */
const HISTORY: { day: string; rows: Txn[] }[] = [
  {
    day: 'Today',
    rows: [
      { name: 'Starbucks', detail: '8:42', amount: '− ¥680', icon: Coffee },
      { name: 'Tokyo Metro', detail: '8:15', amount: '− ¥210', icon: TrainFront },
      { name: 'FamilyMart', detail: '7:58', amount: '− ¥1,240', icon: Store },
    ],
  },
  {
    day: 'Yesterday',
    rows: [
      { name: 'Aeon', detail: '19:30', amount: '− ¥9,800', icon: ShoppingCart },
      { name: 'Uniqlo', detail: '14:05', amount: '− ¥5,990', icon: Shirt },
    ],
  },
  {
    day: '1 Dec',
    rows: [
      { name: 'Salary', detail: 'Rakuten', amount: '+ ¥720,000', income: true, icon: Briefcase },
      { name: 'Netflix', detail: 'Monthly', amount: '− ¥1,490', icon: Tv },
    ],
  },
]

const CONTACTS = ['Yuki', 'Ken', 'Mai', 'Sora']
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del']
/** Yen has no decimals; the amount stays under ten million */
const MAX_DIGITS = 7

const yen = (digits: string) => `¥${Number(digits || '0').toLocaleString('en-US')}`

const TABS: { label: string; icon: LucideIcon }[] = [
  { label: 'Home', icon: House },
  { label: 'Cards', icon: CreditCard },
  { label: 'Insights', icon: ChartPie },
  { label: 'Profile', icon: User },
]

/** A finger resting on a control: a soft dot that appears under it */
function Touch({ on }: { on: boolean }) {
  return (
    <AnimatePresence>
      {on && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 size-11 -translate-1/2 rounded-full bg-foreground/15"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.15 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

function TxnRow({ name, detail, amount, income, icon: Icon }: Txn) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{name}</p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </div>
      <p className={cn('text-sm font-medium tabular-nums', income && 'text-primary')}>
        {amount}
      </p>
    </li>
  )
}

function TxnList({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-border rounded-3xl bg-card px-4 ring-1 ring-border">
      {children}
    </ul>
  )
}

/** The amount as typed: the newest digit rises into place */
function Amount({ digits }: { digits: string }) {
  const text = yen(digits)
  return (
    <p className="text-5xl leading-none font-semibold tracking-tight tabular-nums">
      {digits ? text.slice(0, -1) : text}
      {digits && (
        <motion.span
          key={digits.length}
          className="inline-block"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        >
          {text.slice(-1)}
        </motion.span>
      )}
    </p>
  )
}

/** The strong ease-out for things arriving, and the camera-like curve for travel */
const EASE_OUT = [0.23, 1, 0.32, 1] as const
const EASE_TRAVEL = [0.45, 0, 0.1, 1] as const

/** The centre of `el` in `root`'s own coordinates, in iOS points. Read from
    the layout, not the screen, so the phone's scaling can't skew it */
function centreIn(el: HTMLElement | null, root: HTMLElement | null) {
  if (!el || !root) return { x: 0, y: 0 }
  let x = el.offsetWidth / 2
  let y = el.offsetHeight / 2
  let node: HTMLElement | null = el
  while (node && node !== root) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { x, y }
}

/** The thumb and track's sizes, in points */
const TRACK_H = 64
const THUMB = 56
const INSET = (TRACK_H - THUMB) / 2

/** Slide to send. Dragged past 85% (or flicked), it slides home and sends;
    let go short of that and it springs back. Driven, it slides on its own */
function SlideToSend({
  ready,
  label,
  status,
  sliding,
  track,
  onSlid,
}: {
  ready: boolean
  label: string
  status: SendStatus
  /** Driven: the finger is sliding it */
  sliding: boolean
  track: RefObject<HTMLDivElement | null>
  onSlid: () => void
}) {
  const [max, setMax] = useState(0)
  const x = useMotionValue(0)
  useLayoutEffect(() => {
    setMax((track.current?.offsetWidth ?? 0) - THUMB - INSET * 2)
  }, [track])
  // The filled part follows the thumb; the label fades as it goes
  const fill = useTransform(x, (v) => (THUMB + INSET * 2 + v) / (max + THUMB + INSET * 2 || 1))
  const fade = useTransform(x, [0, max * 0.6 || 1], [1, 0])

  // Driven slide, and the reset once the form clears
  useEffect(() => {
    if (sliding) void animate(x, max, { duration: 0.9, ease: EASE_TRAVEL })
    else if (status === 'idle') x.jump(0)
  }, [sliding, status, max, x])

  const finish = () => {
    void animate(x, max, { type: 'spring', visualDuration: 0.25, bounce: 0 }).then(onSlid)
  }
  const collapsed = status !== 'idle'
  // The pill pinches into a circle at its own centre: the Sending orb
  const side = max > 0 ? (max + THUMB + INSET * 2 - TRACK_H) / 2 : 0

  return (
    <motion.div
      ref={track}
      className={cn(
        'relative h-16 w-full overflow-hidden rounded-full bg-primary/15 transition-[opacity] duration-200 motion-reduce:transition-none',
        !ready && 'opacity-40',
      )}
      initial={false}
      animate={{
        clipPath: collapsed
          ? `inset(0px ${side}px 0px ${side}px round 32px)`
          : 'inset(0px 0px 0px 0px round 32px)',
        opacity: collapsed ? 0 : 1,
      }}
      transition={{
        clipPath: { duration: 0.4, ease: EASE_OUT },
        // Handed to the orb, which takes over in the same spot
        opacity: { duration: 0, delay: collapsed ? 0.4 : 0 },
      }}
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-primary"
        style={{ scaleX: collapsed ? 1 : fill }}
      />
      <motion.span
        className="absolute inset-0 flex items-center justify-center pl-12 text-lg font-semibold text-primary"
        style={{ opacity: fade }}
      >
        {label}
      </motion.span>
      <motion.button
        type="button"
        aria-label={label}
        disabled={!ready || collapsed}
        drag={ready && !collapsed ? 'x' : false}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0.05}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={(_, info) => {
          if (x.get() > max * 0.85 || info.velocity.x > 600) finish()
          else void animate(x, 0, { type: 'spring', visualDuration: 0.35, bounce: 0 })
        }}
        // Keyboard and switch users can't drag: Enter or Space sends
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            finish()
          }
        }}
        className="absolute top-1 left-1 flex size-14 cursor-grab touch-none items-center justify-center rounded-full bg-background text-primary shadow-sm active:cursor-grabbing"
      >
        <ArrowRight className="size-6" />
        <Touch on={sliding} />
      </motion.button>
    </motion.div>
  )
}

/** The one object that carries the payment: the slider's circle while it
    sends, then the check at the centre of Sent */
function SendOrb({
  status,
  from,
  to,
}: {
  status: SendStatus
  from: { x: number; y: number }
  to: { x: number; y: number }
}) {
  const sent = status === 'sent'
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute z-20 -mt-8 -ml-8 flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground"
      style={{ left: from.x, top: from.y }}
      initial={false}
      animate={{
        opacity: status === 'idle' ? 0 : 1,
        x: sent ? to.x - from.x : 0,
        y: sent ? to.y - from.y : 0,
        scale: sent ? 1.25 : 1,
      }}
      transition={{
        // Appears the moment the pill has pinched to its size
        opacity: { duration: 0, delay: status === 'sending' ? 0.4 : 0 },
        default: { type: 'spring', visualDuration: 0.6, bounce: 0.15 },
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {status === 'sending' && (
          <motion.span
            key="spinner"
            className="size-7 rounded-full border-3 border-primary-foreground/30 border-t-primary-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, rotate: 360 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              opacity: { duration: 0.15, delay: 0.4 },
              rotate: { duration: 0.8, ease: 'linear', repeat: Infinity },
            }}
          />
        )}
        {sent && (
          <svg key="check" viewBox="0 0 24 24" className="size-8" fill="none">
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.35, ease: EASE_OUT }}
            />
          </svg>
        )}
      </AnimatePresence>
    </motion.span>
  )
}

/** Send: who and how much, then a confirmation that holds */
function SendScreen({
  scene,
  onBack,
  onPick,
  onKey,
  onSlid,
}: {
  scene: MobileScene
  onBack: () => void
  onPick: (name: string) => void
  onKey: (key: string) => void
  onSlid: () => void
}) {
  const { to, amount, status, pressing } = scene
  const ready = Boolean(to && amount)
  const sent = status === 'sent'
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const target = useRef<HTMLSpanElement>(null)
  // Where the orb starts (the slider's centre) and lands (Sent's check)
  const [path, setPath] = useState({ from: { x: 0, y: 0 }, to: { x: 0, y: 0 } })
  useLayoutEffect(() => {
    setPath({
      from: centreIn(track.current, root.current),
      to: centreIn(target.current, root.current),
    })
  }, [])

  return (
    <div ref={root} className="relative flex h-full flex-col px-5 pt-2 pb-10">
      <header className="grid grid-cols-[1fr_auto_1fr] items-center">
        <button
          type="button"
          onClick={onBack}
          className="relative -ml-2 flex items-center gap-0.5 justify-self-start text-primary"
        >
          <ChevronLeft className="size-6" />
          Home
          <Touch on={pressing === 'back'} />
        </button>
        <h2 className="text-lg font-semibold">Send</h2>
      </header>

      <section className="mt-6 space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">To</h3>
        <ul className="grid grid-cols-4 gap-3">
          {CONTACTS.map((name) => {
            const picked = to === name
            return (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onPick(name)}
                  aria-pressed={picked}
                  className="flex w-full flex-col items-center gap-2"
                >
                  <span
                    className={cn(
                      'relative flex size-14 items-center justify-center rounded-full text-lg font-semibold transition-[color,background-color,box-shadow] duration-200 motion-reduce:transition-none',
                      picked
                        ? 'bg-primary text-primary-foreground ring-4 ring-primary/25'
                        : 'bg-secondary',
                    )}
                  >
                    {name[0]}
                    <Touch on={pressing === `contact:${name}`} />
                  </span>
                  <span className={cn('text-xs', !picked && 'text-muted-foreground')}>
                    {name}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* The amount sits in the middle of the space between the people and the keypad */}
      <section className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
        <Amount digits={amount} />
        <p className="text-sm text-muted-foreground">From SHAREPay •••• 2422</p>
      </section>

      <div className="space-y-4">
        <ul className="grid grid-cols-3 gap-2">
          {KEYS.map((key) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => onKey(key)}
                aria-label={key === 'del' ? 'Delete' : undefined}
                className={cn(
                  'relative flex h-14 w-full items-center justify-center rounded-2xl text-2xl font-medium tabular-nums transition-[background-color] duration-150 motion-reduce:transition-none',
                  pressing === `key:${key}` && 'bg-secondary',
                )}
              >
                {key === 'del' ? <Delete className="size-6" /> : key}
                <Touch on={pressing === `key:${key}`} />
              </button>
            </li>
          ))}
        </ul>
        <SlideToSend
          ready={ready}
          label={ready ? `Slide to send ${yen(amount)}` : 'Slide to send'}
          status={status}
          sliding={pressing === 'slide'}
          track={track}
          onSlid={onSlid}
        />
      </div>

      {/* Sent: always laid out, so the orb knows where to land; shown once sent */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center bg-background px-5 pt-2 pb-10"
        initial={false}
        animate={{ opacity: sent ? 1 : 0 }}
        transition={{ duration: sent ? 0.3 : 0.15, ease: EASE_OUT }}
        aria-hidden={!sent || undefined}
        inert={!sent || undefined}
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          {/* The orb lands here */}
          <span ref={target} className="size-20" />
          {[
            <p key="t" className="text-2xl font-semibold">Sent</p>,
            <p key="a" className="text-5xl leading-none font-semibold tracking-tight tabular-nums">
              {yen(amount)}
            </p>,
            <p key="w" className="text-sm text-muted-foreground">To {to} · Just now</p>,
          ].map((line, i) => (
            <motion.div
              key={line.key}
              initial={false}
              animate={sent ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.3, delay: sent ? 0.35 + i * 0.06 : 0, ease: EASE_OUT }}
            >
              {line}
            </motion.div>
          ))}
        </div>
        <button
          type="button"
          onClick={onBack}
          className="relative h-14 w-full rounded-2xl bg-secondary text-lg font-semibold"
        >
          Done
          <Touch on={pressing === 'done'} />
        </button>
      </motion.div>

      <SendOrb status={status} from={path.from} to={path.to} />
    </div>
  )
}

export function MobileHome({
  name = 'Kiran',
  scene: driven,
}: {
  name?: string
  /** Drive the app from outside; leave it out and the buttons work */
  scene?: MobileScene
}) {
  const [tab, setTab] = useState('Home')
  const [own, setOwn] = useState<MobileScene>(HOME_SCENE)
  const scene = driven ?? own
  const { screen, pressing } = scene
  const deep = screen !== 'home'
  const update = (next: Partial<MobileScene>) => setOwn((now) => ({ ...now, ...next }))

  return (
    <div className="relative h-full overflow-hidden">
      {/* Home: drifts back a third while a pushed screen covers it */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{ x: deep ? '-30%' : '0%' }}
        transition={deep ? PUSH : POP}
        aria-hidden={deep || undefined}
        inert={deep || undefined}
      >
        <div className="h-full space-y-6 overflow-y-auto px-5 pt-2 pb-28 [scrollbar-width:none]">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
                {name[0]}
              </span>
              <div>
                <p className="text-sm text-muted-foreground">Good morning</p>
                <p className="text-lg font-semibold">{name}</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex size-11 items-center justify-center rounded-full bg-secondary"
            >
              <Bell className="size-5" />
              <span className="absolute top-2.5 right-3 size-2 rounded-full bg-destructive" />
            </button>
          </header>

          <section className="space-y-2">
            <p className="text-sm text-muted-foreground">Total balance</p>
            <p className="text-[40px] leading-none font-semibold tracking-tight tabular-nums">
              ¥983,200
            </p>
            <span className="inline-flex rounded-full bg-success/15 px-2.5 py-1 text-xs font-medium">
              ↑ 2.4% this month
            </span>
          </section>

          <ul className="grid grid-cols-4 gap-3">
            {ACTIONS.map(({ label, icon: Icon }) => (
              <li key={label}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={
                    label === 'Send'
                      ? () => setOwn({ ...HOME_SCENE, screen: 'send' })
                      : undefined
                  }
                  className="flex w-full flex-col items-center gap-2"
                >
                  <span className="relative flex size-14 items-center justify-center rounded-2xl bg-card shadow-xs ring-1 ring-border">
                    <Icon className="size-6" />
                    {label === 'Send' && <Touch on={pressing === 'send'} />}
                  </span>
                  <span className="text-xs">{label}</span>
                </motion.button>
              </li>
            ))}
          </ul>

          <BudgetUsedCard />

          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">Recent activity</h2>
              <button
                type="button"
                onClick={() => update({ screen: 'activity' })}
                className="relative text-sm text-primary"
              >
                See all
                <Touch on={pressing === 'see-all'} />
              </button>
            </div>
            <TxnList>
              {ACTIVITY.map((row) => (
                <TxnRow key={row.name} {...row} />
              ))}
            </TxnList>
          </section>
        </div>
      </motion.div>

      {/* Activity: pushed in from the right edge, over Home */}
      <motion.div
        className="absolute inset-0 bg-background shadow-2xl"
        initial={false}
        animate={{ x: screen === 'activity' ? '0%' : '100%' }}
        transition={screen === 'activity' ? PUSH : POP}
        aria-hidden={screen !== 'activity' || undefined}
        inert={screen !== 'activity' || undefined}
      >
        <div className="h-full space-y-5 overflow-y-auto px-5 pt-2 pb-28 [scrollbar-width:none]">
          <header className="grid grid-cols-[1fr_auto_1fr] items-center">
            <button
              type="button"
              onClick={() => update({ screen: 'home' })}
              className="relative -ml-2 flex items-center gap-0.5 justify-self-start text-primary"
            >
              <ChevronLeft className="size-6" />
              Home
              <Touch on={screen === 'activity' && pressing === 'back'} />
            </button>
            <h2 className="text-lg font-semibold">Activity</h2>
            <span className="flex size-10 items-center justify-center justify-self-end rounded-full bg-secondary">
              <SlidersHorizontal className="size-5" />
            </span>
          </header>

          {HISTORY.map(({ day, rows }) => (
            <section key={day} className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground">{day}</h3>
              <TxnList>
                {rows.map((row) => (
                  <TxnRow key={row.name} {...row} />
                ))}
              </TxnList>
            </section>
          ))}
        </div>
      </motion.div>

      {/* Send: pushed in over Home, covering the tab bar as a task flow does */}
      <motion.div
        className="absolute inset-0 z-20 bg-background shadow-2xl"
        initial={false}
        animate={{ x: screen === 'send' ? '0%' : '100%' }}
        transition={screen === 'send' ? PUSH : POP}
        aria-hidden={screen !== 'send' || undefined}
        inert={screen !== 'send' || undefined}
      >
        <SendScreen
          scene={scene}
          onBack={() => update({ screen: 'home' })}
          onPick={(to) => update({ to })}
          onKey={(key) =>
            setOwn((now) => {
              if (key === 'del') return { ...now, amount: now.amount.slice(0, -1) }
              // No leading zeros, and no more than the limit
              if (!now.amount && key.startsWith('0')) return now
              const amount = (now.amount + key).slice(0, MAX_DIGITS)
              return { ...now, amount }
            })
          }
          onSlid={() => {
            update({ status: 'sending' })
            window.setTimeout(() => update({ status: 'sent' }), 1200)
          }}
        />
      </motion.div>

      {/* The tab bar, frosted over the content, above the home indicator.
          It stays put while Activity pushes under it, as on iOS */}
      <nav
        aria-label="App"
        className="absolute inset-x-0 bottom-0 z-10 border-t border-border bg-background/85 pt-2 pb-9 backdrop-blur-xl"
      >
        <ul className="grid grid-cols-4">
          {TABS.map(({ label, icon: Icon }) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => setTab(label)}
                aria-current={tab === label ? 'page' : undefined}
                className={cn(
                  'flex w-full flex-col items-center gap-1 text-[10px] font-medium transition-[color] duration-150 motion-reduce:transition-none',
                  tab === label ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-6" />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
