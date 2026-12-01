'use client';

import '@/components/project-demos/finance-dashboard/theme.css';

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react';
import {
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';

import { BudgetUsedCard } from '@/components/project-demos/finance-dashboard/BudgetUsedCard';
import { EarningsRingCard } from '@/components/project-demos/finance-dashboard/EarningsRingCard';
import {
  HOME_SCENE,
  MobileHome,
  type MobileScene,
} from '@/components/project-demos/finance-dashboard/MobileHome';
import { RecentPurchasesCard } from '@/components/project-demos/finance-dashboard/RecentPurchasesCard';
import { SharePayCard } from '@/components/project-demos/finance-dashboard/SharePayCard';
import { ShoppingBudgetCard } from '@/components/project-demos/finance-dashboard/ShoppingBudgetCard';
import { SpendingBreakdownCard } from '@/components/project-demos/finance-dashboard/SpendingBreakdownCard';
import { Phone } from '@/components/project-demos/finance-dashboard/stage/kit';
import { WeeklySpendingCard } from '@/components/project-demos/finance-dashboard/WeeklySpendingCard';
import { cn } from '@/lib/utils';

/* Motion: the phone is the hero beat, a send-money flow that plays on its
   own while in view; the strip slides in a beat after the section appears.
   With reduced motion on, the phone rests on Home and the strip only fades. */
const EASE_OUT_FLUID = [0.32, 0.72, 0, 1] as const;
const REVEAL = { once: true, amount: 0.3 } as const;

/* The strip steps one card at a time and lands on a spring. Its bounce is
   Motion's tasteful 0.2, times SPRING_STRENGTH: raise it for more bounce,
   1 for the plain default. */
const SPRING_STRENGTH = 1.5;
const STEP_SPRING = {
  type: 'spring',
  visualDuration: 0.55,
  bounce: 0.2 * SPRING_STRENGTH,
} as const;
/** How long each card rests before the next step */
const STEP_REST_MS = 1600;
/** The card in the centre is the list's second, so the one before it peeks in on the left */
const CENTRE = 1;

/** The cards that pass by on the right, in order */
const PARADE: { key: string; card: ReactNode; wide?: boolean }[] = [
  { key: 'share-pay', card: <SharePayCard /> },
  { key: 'budget', card: <BudgetUsedCard /> },
  { key: 'earnings', card: <EarningsRingCard />, wide: true },
  { key: 'shopping', card: <ShoppingBudgetCard /> },
  { key: 'purchases', card: <RecentPurchasesCard /> },
  { key: 'weekly', card: <WeeklySpendingCard /> },
  { key: 'breakdown', card: <SpendingBreakdownCard /> },
];

/** One panel of the pair, in the dashboard's own palette */
const Panel = ({
  ref,
  className,
  children,
}: {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  children: ReactNode;
}) => (
  <div
    ref={ref}
    data-project="finance"
    data-preview="finance"
    className={cn(
      'bg-background text-foreground relative aspect-3/4 overflow-hidden rounded-3xl',
      className,
    )}
  >
    {children}
  </div>
);

/* The phone's shot: a 24 second loop, paced to be read. At rest the phone
   stands upright and centred with an even gap above and below; the camera
   (CAMERA, below) glides in on each feature over 1.2s, settles, and only
   then does the finger act.
   In seconds:
     0     at rest, on Home (the poster)
     4.3   a finger taps Send and the Send screen pushes in (4.6)
     6.8   it picks Yuki
     9.2   it types 5, 0, 0, 0, a beat apart: ¥5,000
     13.2  it slides to send; the pill pinches into a spinning circle (14.2)
     15.4  sent: the circle rises and becomes the check
     19.4  it taps Done and Home returns (19.7), at rest until 24
   The form is cleared at 20.4, after Send has slid away, so the next loop
   starts fresh without anything visibly rewinding. */
const SHOT_SECONDS = 24;
/** What the app does, in seconds into the shot: each step changes part of the scene */
const SEND_FLOW: [number, Partial<MobileScene>][] = [
  [4.3, { pressing: 'send' }],
  [4.6, { pressing: null, screen: 'send' }],
  [6.8, { pressing: 'contact:Yuki' }],
  [7.05, { pressing: null, to: 'Yuki' }],
  [9.2, { pressing: 'key:5' }],
  [9.4, { pressing: null, amount: '5' }],
  [9.8, { pressing: 'key:0' }],
  [10.0, { pressing: null, amount: '50' }],
  [10.4, { pressing: 'key:0' }],
  [10.6, { pressing: null, amount: '500' }],
  [11.0, { pressing: 'key:0' }],
  [11.2, { pressing: null, amount: '5000' }],
  [13.2, { pressing: 'slide' }],
  [14.2, { pressing: null, status: 'sending' }],
  [15.4, { status: 'sent' }],
  [19.4, { pressing: 'done' }],
  [19.7, { pressing: null, screen: 'home' }],
  [20.4, { to: null, amount: '', status: 'idle' }],
];
/** The app's whole state at a moment in the shot */
function sceneAt(t: number): MobileScene {
  return SEND_FLOW.reduce<MobileScene>(
    (scene, [at, change]) => (t >= at ? { ...scene, ...change } : scene),
    HOME_SCENE,
  );
}
const sameScene = (a: MobileScene, b: MobileScene) =>
  a.screen === b.screen &&
  a.to === b.to &&
  a.amount === b.amount &&
  a.status === b.status &&
  a.pressing === b.pressing;
/** The pro phone's outer width to height, screen plus its 13pt frame */
const PHONE_RATIO = 428 / 900;
/** The gap above and below the phone, as a share of the panel's height (8% each) */
const PHONE_GAP = 0.08;

/** The phone's width that fits the panel with an even gap above and below */
function usePhoneSize(panel: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState<Frame>({ phone: 0, w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      const phone = Math.round(Math.min(w * 0.62, h * (1 - PHONE_GAP * 2) * PHONE_RATIO));
      setSize({ phone, w, h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [panel]);
  return size;
}

/* The camera: where it looks at each moment of the shot. `at` is in seconds,
   `zoom` the scale, `fx` / `fy` the point it centres on, as a share of the
   phone's width and height (0.5, 0.5 is the middle). It holds still during
   every tap, and pulls out to the whole phone, at rest, between loops. */
const CAMERA: { at: number; zoom: number; fx: number; fy: number }[] = [
  { at: 0, zoom: 1, fx: 0.5, fy: 0.5 }, // at rest, the whole phone
  { at: 2.5, zoom: 1, fx: 0.5, fy: 0.5 },
  { at: 3.7, zoom: 1.5, fx: 0.24, fy: 0.36 }, // in on the Send action
  { at: 5.2, zoom: 1.5, fx: 0.24, fy: 0.36 },
  { at: 6.4, zoom: 1.35, fx: 0.5, fy: 0.29 }, // the people and the amount
  { at: 7.6, zoom: 1.35, fx: 0.5, fy: 0.29 },
  { at: 8.8, zoom: 1.3, fx: 0.5, fy: 0.54 }, // the amount over the keypad
  { at: 11.6, zoom: 1.3, fx: 0.5, fy: 0.54 },
  { at: 12.8, zoom: 1.45, fx: 0.5, fy: 0.84 }, // the slider, through Sending
  { at: 15.3, zoom: 1.45, fx: 0.5, fy: 0.84 },
  { at: 16.5, zoom: 1.25, fx: 0.5, fy: 0.45 }, // back a little, following the orb: Sent
  { at: 17.8, zoom: 1.25, fx: 0.5, fy: 0.45 },
  { at: 19.0, zoom: 1.35, fx: 0.5, fy: 0.86 }, // Done
  { at: 20.1, zoom: 1.35, fx: 0.5, fy: 0.86 },
  { at: 21.6, zoom: 1, fx: 0.5, fy: 0.5 }, // out to rest
  { at: 24, zoom: 1, fx: 0.5, fy: 0.5 },
];

type Frame = { phone: number; w: number; h: number };

/** How far past the panel an edge must run to read as a crop, not a near-miss (10% of the panel) */
const MIN_CROP = 0.1;

/** The camera's shift along one side, in px. Every edge either keeps the
    rest gap or runs well past the panel: never stops just short of it or
    just past it, which reads as stuck rather than framed */
function shift(focus: number, size: number, room: number, gap: number) {
  // It fits: keep it centred, with equal space each side
  if (size <= room) return 0;
  const near = room / 2 - size / 2; // each edge's gap when centred (negative: cropped)
  const limit = size / 2 - room / 2 + gap; // never show more than the rest gap
  let ty = Math.max(-limit, Math.min(limit, (0.5 - focus) * size));
  const crop = room * MIN_CROP;
  const start = near + ty; // gap at the top / left
  const end = near - ty; // gap at the bottom / right
  if (start > -crop && start < gap) ty = gap - near;
  else if (end > -crop && end < gap) ty = near - gap;
  return ty;
}

/** The camera's keyframes in px for this panel */
function cameraKeys({ phone, w, h }: Frame) {
  const height = phone / PHONE_RATIO;
  const gap = h * PHONE_GAP;
  return {
    scale: CAMERA.map((c) => c.zoom),
    x: CAMERA.map((c) => shift(c.fx, phone * c.zoom, w, gap)),
    y: CAMERA.map((c) => shift(c.fy, height * c.zoom, h, gap)),
  };
}

/** The camera curve the cover tour uses: a clean start, a long, soft landing */
const CAMERA_EASE = [0.45, 0, 0.1, 1] as const;

/** The app's scene and the camera, played from one clock while the panel is in view */
function useSendFlow(panel: RefObject<HTMLDivElement | null>, frame: Frame) {
  const reduce = useReducedMotion();
  const visible = useInView(panel);
  // The shot's clock, in seconds: the app's taps are read from it
  const clock = useMotionValue(0);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [scene, setScene] = useState(() => sceneAt(0));
  useMotionValueEvent(clock, 'change', (t) => {
    const next = sceneAt(t);
    setScene((now) => (sameScene(now, next) ? now : next));
  });
  const shot = useRef<ReturnType<typeof animate>[]>([]);

  // Rebuilt when the panel changes size; the camera and the app start together
  useEffect(() => {
    if (!frame.phone || reduce) return;
    const keys = cameraKeys(frame);
    const camera = {
      duration: SHOT_SECONDS,
      times: CAMERA.map((c) => c.at / SHOT_SECONDS),
      ease: CAMERA.slice(1).map(() => CAMERA_EASE),
      repeat: Infinity,
    };
    shot.current = [
      animate(clock, [0, SHOT_SECONDS], {
        duration: SHOT_SECONDS,
        ease: 'linear',
        repeat: Infinity,
      }),
      animate(scale, keys.scale, camera),
      animate(x, keys.x, camera),
      animate(y, keys.y, camera),
    ];
    return () => shot.current.forEach((c) => c.stop());
  }, [frame, reduce, clock, scale, x, y]);

  // It only plays while it can be seen
  useEffect(() => {
    shot.current.forEach((c) => (visible ? c.play() : c.pause()));
  }, [visible, frame]);

  // Reduced motion: the phone rests on Home, whole, and nothing plays
  return reduce ? { scene: undefined, camera: undefined } : { scene, camera: { scale, x, y } };
}

/** Left: the app on a phone, playing the send flow */
const OnThePhone = () => {
  const panel = useRef<HTMLDivElement>(null);
  const frame = usePhoneSize(panel);
  const { scene, camera } = useSendFlow(panel, frame);

  return (
    <Panel ref={panel} className="bg-secondary flex items-center justify-center">
      {frame.phone > 0 && (
        <motion.div className="drop-shadow-2xl" style={camera}>
          <Phone width={frame.phone} wallpaper="var(--background)" ink="var(--foreground)">
            <MobileHome scene={scene} />
          </Phone>
        </motion.div>
      )}
    </Panel>
  );
};

/** The strip's x that puts the list's card at `index` in the panel's centre */
function centreX(strip: HTMLElement | null, list: HTMLElement | null, index: number) {
  const card = list?.children[index] as HTMLElement | undefined;
  const width = strip?.clientWidth ?? 0;
  return card ? width / 2 - (card.offsetLeft + card.offsetWidth / 2) : 0;
}

/** Steps the strip one card at a time: springs the next card into the
    centre, then moves the first card to the back */
function useStepper(
  strip: RefObject<HTMLDivElement | null>,
  list: RefObject<HTMLUListElement | null>,
  running: boolean,
) {
  // The cards' order: after each step the first one moves to the back
  const [order, setOrder] = useState(() => PARADE.map((_, i) => i));
  const x = useMotionValue(0);

  // Centre the current card now, and again whenever the panel changes width
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const place = () => x.jump(centreX(el, list.current, CENTRE));
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [strip, list, x]);

  // Read inside the loop, so pausing never cuts a step off mid-flight
  const runningRef = useRef(running);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    let cancelled = false;
    let controls: ReturnType<typeof animate> | undefined;
    let timer: number;

    const step = () => {
      if (cancelled) return;
      // Paused: check again shortly, and step once it may run
      if (!runningRef.current) {
        timer = window.setTimeout(step, 250);
        return;
      }
      controls = animate(x, centreX(strip.current, list.current, CENTRE + 1), STEP_SPRING);
      void controls.then(() => {
        if (cancelled) return;
        // Move the first card to the back and re-centre in the same frame,
        // so nothing on screen jumps
        flushSync(() => setOrder((o) => [...o.slice(1), o[0]]));
        x.jump(centreX(strip.current, list.current, CENTRE));
        timer = window.setTimeout(step, STEP_REST_MS);
      });
    };

    timer = window.setTimeout(step, STEP_REST_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controls?.stop();
    };
  }, [x, strip, list]);

  return { order, x };
}

/** Right: the family of cards stepping by, right to left, without end */
const Parade = () => {
  const strip = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const visible = useInView(strip);
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  // Steps only while seen, not while a mouse rests on it, and never with reduced motion
  const { order, x } = useStepper(strip, list, visible && !hovered && !reduce);

  return (
    <Panel className="bg-accent flex items-center">
      {/* The cards fade at the panel's sides; the panel itself stays solid */}
      <motion.div
        ref={strip}
        className="w-full overflow-hidden mask-x-from-90% mask-x-to-100%"
        initial={{ opacity: 0, x: 24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={REVEAL}
        transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT_FLUID }}
        // Only a mouse pauses it; a tap on a phone shouldn't leave it stuck
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <motion.ul
          ref={list}
          style={{ x }}
          // relative: the cards measure their place from the list
          className="relative flex items-center gap-4"
        >
          {/* The two-column cards keep their width, as in the dashboard */}
          {order.map((i) => {
            const { key, card, wide } = PARADE[i];
            return (
              <li key={key} className={cn('shrink-0', wide ? 'w-120' : 'w-72')}>
                {card}
              </li>
            );
          })}
        </motion.ul>
      </motion.div>
    </Panel>
  );
};

/** The dashboard in use: on a phone, and as the family passing by */
export default function FinanceDashboardInUse() {
  return (
    <figure className="bigger-container grid gap-4 md:grid-cols-2">
      <OnThePhone />
      <Parade />
      <figcaption className="sr-only">
        The widgets on a phone, and the whole set of cards stepping by in a
        loop.
      </figcaption>
    </figure>
  );
}
