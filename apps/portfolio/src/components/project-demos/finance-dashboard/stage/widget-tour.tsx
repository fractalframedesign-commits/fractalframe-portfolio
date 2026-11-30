'use client';

import './widget-tour.css';

import { MousePointer2 } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { AddExpenseCard } from '../AddExpenseCard';
import { BudgetUsedCard } from '../BudgetUsedCard';
import { EarningsRingCard } from '../EarningsRingCard';
import { GroceriesSpendingCard } from '../GroceriesSpendingCard';
import { LatestTransactionCard } from '../LatestTransactionCard';
import { RecentPurchasesCard } from '../RecentPurchasesCard';
import { SavingsOverviewCard } from '../SavingsOverviewCard';
import { ScanReceiptCard } from '../ScanReceiptCard';
import { SendReceiveCard } from '../SendReceiveCard';
import { SharePayCard } from '../SharePayCard';
import { ShoppingBudgetCard } from '../ShoppingBudgetCard';
import { SpendingBreakdownCard } from '../SpendingBreakdownCard';
import { WeeklySpendingCard } from '../WeeklySpendingCard';
import { YesterdayEarningCard } from '../YesterdayEarningCard';

/*
 * A camera tour of the real dashboard: the actual cards in their bento grid,
 * filmed like a product shot.
 *
 * Each loop (about 17s, while in view): the establishing shot, then four
 * close-ups, one from each part of the bento (left, middle, right, bottom) in
 * a random order and with a random card from each, panning and racking focus
 * between them, then back out. A new order every loop.
 *
 * One camera curve for every move; the focus pull starts a beat after the
 * camera and lands with it, as a focus puller would.
 */

type Shot = string; // 'wide' or a card's key

/** Where each card sits in the bento: the camera visits one of each per loop.
    Only cards you can use, so every close-up plays an interaction. */
const REGIONS: Record<string, string[]> = {
  left: ['savings', 'expense'],
  middle: ['share', 'earnings'],
  right: ['breakdown', 'weekly'],
  bottom: ['send', 'receipt', 'yesterday'],
};

/** What the cursor does once the camera lands: the card's buttons to press, in
    order (by position in the card). Each play ends where the card started. */
const PLAYS: Record<string, number[]> = {
  savings: [3, 3], // Thursday's bar on, then off
  breakdown: [1, 1], // a category in focus, then out
  expense: [0, 0], // open the form, then close it
  share: [0, 0], // reveal the card number, then hide it
  weekly: [1, 4], // Tuesday, then back to Friday
  earnings: [1, 0], // Yearly, then back to Monthly
  yesterday: [2, 4], // Wednesday, then back to Friday
  receipt: [0], // scan
  send: [0], // send
};

/** Camera move, then each press, then a beat before the next move */
const MOVE = 2200;
const PRESS = 1300;
const HOLD = {
  wide: 2600,
  close: (shot: string) =>
    MOVE + 500 + (PLAYS[shot]?.length ?? 0) * PRESS + 700,
};

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const shuffle = <T,>(list: T[]) =>
  list
    .map((v) => [Math.random(), v] as const)
    .sort((x, y) => x[0] - y[0])
    .map(([, v]) => v);

/** A fresh tour: wide, then one card from each region in a random order */
function newTour(after?: string): Shot[] {
  let order = shuffle(Object.keys(REGIONS));
  // never open on the region the last tour ended in
  if (after && REGIONS[order[0]].includes(after))
    order = [...order.slice(1), order[0]];
  return ['wide', ...order.map((region) => pick(REGIONS[region]))];
}

/** The first tour is fixed so the server and the browser agree; later ones are random */
const FIRST: Shot[] = ['wide', 'savings', 'share', 'earnings', 'yesterday'];
/** What reduced motion shows: a close-up with depth of field */
const POSTER: Shot = 'savings';

type Rect = { x: number; y: number; w: number; h: number };

/** Every card, by key */
const CARD: Record<string, ReactNode> = {
  savings: <SavingsOverviewCard />,
  shopping: <ShoppingBudgetCard />,
  budget: <BudgetUsedCard />,
  breakdown: <SpendingBreakdownCard />,
  expense: <AddExpenseCard />,
  purchases: <RecentPurchasesCard />,
  weekly: <WeeklySpendingCard />,
  latest: <LatestTransactionCard />,
  share: <SharePayCard />,
  earnings: <EarningsRingCard />,
  yesterday: <YesterdayEarningCard />,
  receipt: <ScanReceiptCard />,
  groceries: <GroceriesSpendingCard />,
  send: <SendReceiveCard />,
};

/** A masonry bento: every card at its natural height, 16px between all of
    them. Two halves, each a wide card over two columns of three. The columns
    were balanced by height so they end within 22px of each other; only the
    last card in each grows that little to give one straight bottom edge. */
const LAYOUT: { wide: string; cols: [string[], string[]] }[] = [
  {
    wide: 'savings',
    cols: [
      ['latest', 'budget', 'send'],
      ['expense', 'share', 'weekly'],
    ],
  },
  {
    wide: 'earnings',
    cols: [
      ['shopping', 'purchases', 'receipt'],
      ['breakdown', 'groceries', 'yesterday'],
    ],
  },
];

/** Where the camera points and how far it is in, for a stage of w × h */
type View = {
  shot: Shot;
  rects: Map<string, Rect>;
  world: Rect;
  w: number;
  h: number;
};
function frame({ shot, rects, world, w, h }: View) {
  const target = shot === 'wide' ? world : rects.get(shot);
  if (!target || !world.w)
    return { scale: 1, x: 0, y: 0, focus: null as Rect | null };
  const fill = shot === 'wide' ? 0.94 : target.w > 400 ? 0.8 : 0.6;
  const scale = Math.min((w * fill) / target.w, (h * fill) / target.h);
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  return {
    scale,
    x: w / 2 - cx * scale,
    y: h / 2 - cy * scale,
    focus: shot === 'wide' ? null : target,
  };
}

/** Depth of field: sharp at the subject, softer the further a card sits from it */
function blurFor(card: Rect, focus: Rect | null) {
  if (!focus) return 0;
  const d = Math.hypot(
    card.x + card.w / 2 - (focus.x + focus.w / 2),
    card.y + card.h / 2 - (focus.y + focus.h / 2),
  );
  return d < 1 ? 0 : Math.min(9, 3 + d / 140);
}

function World({ shot, w, h }: { shot: Shot; w: number; h: number }) {
  const world = useRef<HTMLDivElement>(null);
  const [rects, setRects] = useState(() => new Map<string, Rect>());
  const [size, setSize] = useState<Rect>({ x: 0, y: 0, w: 0, h: 0 });

  // Measured from layout (not the camera's transform), and re-measured as the
  // cards settle; the observer's first call does the initial measure
  useLayoutEffect(() => {
    const el = world.current;
    if (!el) return;
    const measure = () => {
      const next = new Map<string, Rect>();
      el.querySelectorAll<HTMLElement>('[data-card]').forEach((c) => {
        const key = c.dataset.card;
        if (!key) return;
        next.set(key, {
          x: c.offsetLeft,
          y: c.offsetTop,
          w: c.offsetWidth,
          h: c.offsetHeight,
        });
      });
      setRects(next);
      setSize({ x: 0, y: 0, w: el.offsetWidth, h: el.offsetHeight });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cam = frame({ shot, rects, world: size, w, h });
  const cardAt = (key: string) => {
    const r = rects.get(key);
    const blur = r ? blurFor(r, cam.focus) : 0;
    return (
      <div
        key={key}
        data-card={key}
        className="wt-card"
        style={{ '--wt-blur': `${blur}px` } as CSSProperties}
      >
        {CARD[key]}
      </div>
    );
  };
  return (
    <div
      ref={world}
      className="wt-world"
      inert
      style={{
        transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale})`,
      }}
    >
      {LAYOUT.map((half) => (
        <div key={half.wide} className="wt-half">
          {cardAt(half.wide)}
          <div className="wt-cols">
            {half.cols.map((col) => (
              <div key={col[0]} className="wt-col">
                {col.map(cardAt)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Plays the tour on a loop while it is on screen, a new random order each loop */
function useTour(stage: React.RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [tour, setTour] = useState({ shots: FIRST, index: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [stage]);

  const shot = tour.shots[tour.index];
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setTimeout(
      () =>
        setTour(({ shots, index }) =>
          index + 1 < shots.length
            ? { shots, index: index + 1 }
            : { shots: newTour(shots[shots.length - 1]), index: 0 },
        ),
      shot === 'wide' ? HOLD.wide : HOLD.close(shot),
    );
    return () => clearTimeout(id);
  }, [inView, reduce, shot, tour]);

  return reduce ? POSTER : shot;
}

/** The stage: sized by its column, so the camera frames at real size */
function useStageSize(
  stage: React.RefObject<HTMLElement | null>,
  landscape: boolean,
) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      // Wide: a landscape frame; a phone column gets a taller one
      setSize({
        w,
        h: Math.round(w < 640 && !landscape ? w * 1.45 : w * 0.5625),
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [stage, landscape]);
  return size;
}

type Cursor = { x: number; y: number; on: boolean; press: boolean };

/** Once the camera has landed, a cursor plays the card: it glides to each
    button, presses it, and the real widget responds */
function usePlay(
  stage: React.RefObject<HTMLElement | null>,
  shot: Shot,
  active: boolean,
) {
  const [cursor, setCursor] = useState<Cursor>({
    x: 0,
    y: 0,
    on: false,
    press: false,
  });

  useEffect(() => {
    const plan = PLAYS[shot];
    const el = stage.current;
    if (!active || !plan || !el) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(fn, ms));
    const target = (n: number) => {
      const card = el.querySelector(`[data-card="${shot}"]`);
      return card?.querySelectorAll<HTMLElement>('button')[n] ?? null;
    };
    const point = (b: HTMLElement) => {
      const s = el.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      return {
        x: r.left - s.left + r.width / 2,
        y: r.top - s.top + r.height / 2,
      };
    };

    let t = MOVE + 300;
    // Appears beside the first control, already on screen, then travels
    at(t, () => {
      const b = target(plan[0]);
      if (b)
        setCursor({
          ...point(b),
          x: point(b).x + 60,
          y: point(b).y + 40,
          on: true,
          press: false,
        });
    });
    plan.forEach((n) => {
      t += 250;
      at(t, () => {
        const b = target(n);
        if (b) setCursor((c) => ({ ...c, ...point(b) }));
      });
      at(t + 650, () => {
        setCursor((c) => ({ ...c, press: true }));
        target(n)?.click();
      });
      at(t + 800, () => setCursor((c) => ({ ...c, press: false })));
      t += PRESS - 250;
    });
    at(t + 200, () => setCursor((c) => ({ ...c, on: false })));
    return () => {
      timers.forEach(clearTimeout);
      // the camera moved on: the cursor leaves with it
      setCursor((c) => ({ ...c, on: false, press: false }));
    };
  }, [stage, shot, active]);

  return cursor;
}

/** `landscape` keeps the wide frame on phones too, for a fixed-shape cover */
export default function WidgetTour({
  landscape = false,
}: {
  landscape?: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const shot = useTour(stage);
  const { w, h } = useStageSize(stage, landscape);
  const reduce = useReducedMotion();
  const cursor = usePlay(stage, shot, !reduce);
  return (
    <div
      ref={stage}
      className="wt-stage"
      data-shot={shot}
      style={{ height: h || undefined }}
      role="img"
      aria-label="A camera tour of the finance dashboard's widgets, moving in on savings, earnings and the budget"
    >
      {w > 0 && <World shot={shot} w={w} h={h} />}
      {/* Screen-space, so it keeps its size however close the camera is */}
      <span
        aria-hidden="true"
        className="wt-cursor"
        data-on={cursor.on || undefined}
        data-press={cursor.press || undefined}
        style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
      >
        <MousePointer2
          className="size-5"
          fill="currentColor"
          strokeWidth={1.5}
        />
      </span>
    </div>
  );
}
