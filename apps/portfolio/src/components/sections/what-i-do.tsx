"use client";

import {
  animate,
  motion,
  MotionConfig,
  type MotionValue,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useTheme } from "next-themes";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import SectionTitle from "@/components/section-title";
import { cn } from "@/lib/utils";

/* Colours come from the .what-i-do tokens in globals.css. --primary is the accent
   picked in the Design systems panel. */

const EASE = [0.22, 1, 0.36, 1] as const;
// critically damped by default: bounce is reserved for motion that follows a flick
const SPRING = { type: "spring", bounce: 0, duration: 0.45 } as const;

/** Apple-style spring: damping ratio + response (seconds). Keeps the incoming velocity. */
const spring = (damping: number, response: number, velocity = 0) => ({
  type: "spring" as const,
  velocity,
  mass: 1,
  stiffness: ((2 * Math.PI) / response) ** 2,
  damping: (4 * Math.PI * damping) / response,
  restDelta: 0.001,
  restSpeed: 0.01,
});
/** Where a flick would come to rest (exponential decay). */
const project = (velocity: number, rate = 0.99) =>
  ((velocity / 1000) * rate) / (1 - rate);
/** Progressive resistance past a boundary. */
const rubberband = (over: number, size = 1, c = 0.55) =>
  (over * size * c) / (size + c * Math.abs(over));

// Demo data: the scale, contrast check and copy button need real hex values
const ACCENTS = [
  { name: "Ion", hex: "#7fb3c8" },
  { name: "Volt", hex: "#a3b88a" },
  { name: "Plasma", hex: "#a596c8" },
  { name: "Ember", hex: "#d29878" },
];
const BLACK = "#000000";
const WHITE = "#ffffff";

/* =================== shared UI =================== */
function Segmented<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="bg-secondary inline-flex shrink-0 rounded-[10px] border p-0.5"
    >
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={o === value}
          onClick={() => onChange(o)}
          className={cn(
            "focus-visible:ring-foreground relative min-h-8 rounded-[8px] px-3 text-xs outline-none transition-[color,scale] duration-100 focus-visible:ring-1 active:scale-[0.96]",
            o === value
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o === value && (
            <motion.span
              layoutId={id}
              transition={SPRING}
              className="border-foreground/20 bg-foreground/10 absolute inset-0 rounded-[8px] border"
            />
          )}
          <span className="relative">{o}</span>
        </button>
      ))}
    </div>
  );
}

const HOLD = 6000; // after the visitor takes over, wait this long before playing again

/** Steps through a demo on a loop while it is on screen. Any visitor input
    pauses it for a moment; reduced motion turns it off. */
function useAutoplay({
  ref,
  step,
  count,
  dwell,
  go,
}: {
  ref: RefObject<Element | null>;
  step: number;
  count: number;
  dwell: number;
  go: (i: number) => void;
}) {
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [holding, setHolding] = useState(false);
  const [takeovers, setTakeovers] = useState(0);
  const on = inView && !reduce;

  useEffect(() => {
    if (!on) return;
    const id = window.setTimeout(
      () => {
        setHolding(false);
        go((step + 1) % count);
      },
      holding ? HOLD : dwell,
    );
    return () => clearTimeout(id);
  }, [on, step, count, dwell, go, holding, takeovers]);

  const takeOver = useCallback(() => {
    setHolding(true);
    setTakeovers((n) => n + 1);
  }, []);

  return {
    takeOver,
    timer: { running: on && !holding, duration: dwell, key: takeovers },
  };
}

type Timer = { running: boolean; duration: number; key: number };

/** Step bars: the current step is a long dark bar, the rest short and grey. Click one to go there.
    With `progress`, the bars stretch and shrink continuously as the value moves. */
function StepBars({
  label,
  steps,
  value,
  onChange,
  progress,
  timer,
  className,
}: {
  label: string;
  steps: readonly string[];
  value: number;
  onChange: (i: number) => void;
  progress?: MotionValue<number>;
  timer?: Timer;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex items-center", className)}
      // keep a drag surface underneath from capturing the press
      onPointerDown={(e) => e.stopPropagation()}
    >
      {steps.map((step, i) => (
        <button
          key={step}
          type="button"
          aria-label={step}
          aria-pressed={i === value}
          onClick={() => onChange(i)}
          className="focus-visible:ring-foreground grid h-8 place-items-center rounded-full px-1 outline-none focus-visible:ring-1"
        >
          {progress ? (
            <LiveBar progress={progress} index={i} wrap={steps.length}>
              {i === value && <Fill timer={timer} step={i} />}
            </LiveBar>
          ) : (
            <motion.span
              className="bg-foreground/20 relative block h-1.5 overflow-hidden rounded-full"
              initial={false}
              animate={{ width: i === value ? BAR.long : BAR.short }}
              transition={SPRING}
            >
              {i === value && <Fill timer={timer} step={i} />}
            </motion.span>
          )}
        </button>
      ))}
    </div>
  );
}

const BAR = { short: 16, long: 40 };

/** The dark part of the current bar: fills up like a timer while autoplay runs */
function Fill({ timer, step }: { timer?: Timer; step: number }) {
  const running = timer?.running ?? false;
  return (
    <motion.span
      key={`${step}-${timer?.key ?? 0}-${running}`}
      className="bg-foreground absolute inset-0 origin-left rounded-full"
      initial={{ scaleX: running ? 0 : 1 }}
      animate={{ scaleX: 1 }}
      transition={
        running
          ? { duration: (timer?.duration ?? 0) / 1000, ease: "linear" }
          : { duration: 0 }
      }
    />
  );
}

/** A bar whose length follows how close the live value is to its step */
function LiveBar({
  progress,
  index,
  wrap,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  wrap: number; // the loop passes `wrap` on its way back to step 0
  children?: ReactNode;
}) {
  const width = useTransform(progress, (p) => {
    const near = Math.min(Math.abs(p - index), Math.abs(p - index - wrap));
    return BAR.short + (BAR.long - BAR.short) * Math.max(0, 1 - near);
  });
  return (
    <motion.span
      style={{ width }}
      className="bg-foreground/20 relative block h-1.5 overflow-hidden rounded-full"
    >
      {children}
    </motion.span>
  );
}

/** Panel: 20px corners, 1px edge, and a light that follows the pointer. */
function Panel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <article
      onPointerMove={move}
      className={cn("what-i-do-edge min-w-0 p-px", className)}
    >
      <div className="what-i-do-face flex h-full flex-col gap-4 p-6">
        {children}
      </div>
    </article>
  );
}

/** Title and one line on the left, the panel's control on the right. */
function PanelHeader({
  service,
  children,
}: {
  service: keyof typeof SERVICES;
  children?: ReactNode;
}) {
  const { title, body } = SERVICES[service];
  return (
    <header className="space-y-1">
      <div className="flex min-h-9 items-center justify-between gap-4">
        <h3 className="text-lg leading-7">{title}</h3>
        {children}
      </div>
      <p className="text-muted-foreground text-sm leading-5 text-pretty">
        {body}
      </p>
    </header>
  );
}

const SERVICES = {
  product: {
    title: "Product design",
    body: "I turn research into flows and screens people understand on first use.",
  },
  systems: {
    title: "Design systems",
    body: "I build the tokens and components that keep design and code in sync.",
  },
  leadership: {
    title: "Design leadership",
    body: "I get every team pulling the same way, so good stuff ships faster.",
  },
  frontend: {
    title: "Frontend engineering",
    body: "I build what I design, so the details survive to production.",
  },
};

/* =================== 1. particles: research → flow → interface =================== */
type Pt = [number, number];
type Seg = [number, number, number, number];
const N = 720;
const STAGES = ["Research", "Synthesis", "Flow", "Interface"] as const;
const LAST = STAGES.length - 1;
// Shapes are drawn in a 600 × 140 design space, then fitted to the canvas without stretching
const W = 600,
  H = 140;
const seeded = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const box = (x: number, y: number, w: number, h: number): Seg[] => [
  [x, y, x + w, y],
  [x + w, y, x + w, y + h],
  [x + w, y + h, x, y + h],
  [x, y + h, x, y],
];
const line = (x1: number, x2: number, y: number): Seg => [x1, y, x2, y];
/** A connector with an arrowhead at its end */
const arrow = (x1: number, x2: number, y: number): Seg[] => [
  line(x1, x2, y),
  [x2, y, x2 - 5, y - 4],
  [x2, y, x2 - 5, y + 4],
];
const path = (pts: Pt[]): Seg[] =>
  pts.slice(1).map(([x, y], i) => [pts[i][0], pts[i][1], x, y]);

/** Spread N points evenly along line segments. */
function along(segs: Seg[]): Pt[] {
  const len = segs.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  const total = len.reduce((s, l) => s + l, 0);
  return Array.from({ length: N }, (_, i) => {
    let d = ((i + 0.5) / N) * total,
      k = 0;
    while (d > len[k] && k < segs.length - 1) d -= len[k++];
    const [a, b, c, e] = segs[k],
      t = d / len[k];
    return [a + (c - a) * t, b + (e - b) * t] as Pt;
  });
}

const byX = (p: Pt[]) => [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

/** Research: scattered findings, loosely gathering into four clusters */
const CLUSTERS: Pt[] = [
  [110, 48],
  [235, 96],
  [365, 44],
  [490, 90],
];
const research: Pt[] = Array.from({ length: N }, (_, i) => {
  const [cx, cy] = CLUSTERS[i % CLUSTERS.length],
    a = seeded(i) * Math.PI * 2,
    r = Math.pow(seeded(i + N), 0.7); // denser towards each centre
  return [cx + Math.cos(a) * r * 64, cy + Math.sin(a) * r * 40];
});

/** Flow: welcome → sign in → verify → home, with a retry path back */
const SCREEN = { w: 64, h: 100, y: 8 };
const screen = (x: number, inner: Seg[]): Seg[] => [
  ...box(x, SCREEN.y, SCREEN.w, SCREEN.h),
  line(x + 24, x + 40, SCREEN.y + 7), // notch
  ...inner,
];
const field = (x: number, y: number) => box(x + 8, y, 48, 10);
const cta = (x: number) => box(x + 8, SCREEN.y + 80, 48, 11);
const title = (x: number, w = 30) => line(x + 8, x + 8 + w, SCREEN.y + 22);
const flow = along([
  ...screen(52, [
    ...box(52 + 20, SCREEN.y + 30, 24, 24),
    title(52 + 6, 22),
    ...cta(52),
  ]),
  ...screen(196, [
    title(196),
    ...field(196, 38),
    ...field(196, 54),
    ...cta(196),
  ]),
  ...screen(340, [
    title(340),
    ...[0, 1, 2, 3].flatMap((i) => box(340 + 9 + i * 12, SCREEN.y + 42, 9, 12)),
    ...cta(340),
  ]),
  ...screen(484, [
    title(484, 22),
    ...box(484 + 8, SCREEN.y + 30, 22, 22),
    ...box(484 + 34, SCREEN.y + 30, 22, 22),
    line(484 + 8, 484 + 56, SCREEN.y + 62),
    line(484 + 8, 484 + 46, SCREEN.y + 70),
    line(484 + 8, 484 + 52, SCREEN.y + 78),
    line(484 + 8, 484 + 56, SCREEN.y + 92),
  ]),
  ...arrow(122, 190, 58),
  ...arrow(266, 334, 58),
  ...arrow(410, 478, 58),
  // retry: verify back to sign in, under the screens
  ...path([
    [372, 112],
    [372, 128],
    [228, 128],
    [228, 113],
  ]),
  [228, 113, 224, 118],
  [228, 113, 232, 118],
]);

/** Interface: a dashboard with sidebar, stats, a chart and a list */
const CHART: Pt[] = [
  [170, 124],
  [192, 116],
  [214, 120],
  [236, 106],
  [258, 110],
  [280, 98],
  [302, 102],
  [324, 90],
  [356, 94],
];
const iface = along([
  ...box(70, 6, 460, 128),
  line(70, 530, 22),
  [150, 22, 150, 134],
  ...[38, 52, 66].map((y, i) => line(82, 138 - i * 12, y)),
  line(166, 240, 38),
  ...[166, 290, 414].flatMap((x) => [
    ...box(x, 50, 104, 28),
    line(x + 10, x + 54, 64),
  ]),
  ...path(CHART),
  ...box(380, 88, 138, 38),
  ...[100, 112].map((y) => line(390, 500, y)),
]);

/** Synthesis: the findings sorted into themes, sticky notes under three labels */
const NOTES: Pt[] = [
  [-50, -36],
  [0, -40],
  [-30, 2],
  [20, -2],
  [-6, 40],
];
const note = (x: number, y: number): Seg[] => [
  ...box(x, y, 40, 26),
  line(x + 6, x + 30, y + 9),
  line(x + 6, x + 22, y + 17),
];
const synthesis = along(
  [125, 300, 475].flatMap((cx, c) => [
    line(cx - 40, cx + 10, 6), // theme label
    ...NOTES.slice(0, c === 1 ? 5 : 4).flatMap(([dx, dy]) =>
      note(cx + dx - 6, 70 + dy - 13),
    ),
  ]),
);

// research repeats at the end, so the loop morphs Interface straight back into research
const SHAPES: Pt[][] = [research, synthesis, flow, iface, research].map(byX);
const HINT = 22; // px kept free at the bottom for the drag hint

function ParticleMorph({
  progress,
  dragging,
  accent,
  label,
}: {
  progress: MotionValue<number>;
  dragging: RefObject<unknown>;
  accent: string;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  // redraw when the page switches between light and dark
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = () => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        p = progress.get();
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(canvas).color; // the accent ink for this theme
      const a = Math.min(Math.max(Math.floor(p), 0), SHAPES.length - 2),
        t = p - a;
      // visible give past either end, only while dragging (the loop also passes LAST)
      const edge = dragging.current
        ? (p < 0 ? -p : p > LAST ? LAST - p : 0) * 60
        : 0;
      // fit the design space inside the canvas, above the hint strip, without stretching
      const room = h - HINT,
        s = Math.min(w / W, room / H),
        ox = (w - W * s) / 2,
        oy = (room - H * s) / 2;
      for (let i = 0; i < N; i++) {
        const lag = seeded(i + 7) * 0.35; // each particle leaves at its own moment
        const k = Math.min(Math.max((t - lag) / 0.65, 0), 1),
          e = k * k * (3 - 2 * k);
        const [x0, y0] = SHAPES[a][i],
          [x1, y1] = SHAPES[a + 1][i];
        const x = ox + (x0 + (x1 - x0) * e) * s + edge,
          y = oy + (y0 + (y1 - y0) * e) * s;
        const moving = Math.sin(e * Math.PI);
        ctx.globalAlpha = 0.95 - moving * 0.55 - seeded(i + 3) * 0.25;
        const size = 1.75 + moving;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    };
    const ro = new ResizeObserver(() => {
      const d = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * d;
      canvas.height = canvas.clientHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    });
    ro.observe(canvas);
    draw();
    const stop = progress.on("change", draw); // redraws only when the value moves
    return () => {
      stop();
      ro.disconnect();
    };
  }, [accent, progress, resolvedTheme, dragging]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className="h-40 w-full text-(--what-i-do-ink)"
    />
  );
}

function Product({ accent }: { accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [stage, setStage] = useState(0);
  const drag = useRef<{
    x: number;
    y: number;
    from: number;
    live: boolean; // false until the pointer clearly moves sideways
    log: [number, number][];
  } | null>(null);

  useEffect(
    () =>
      progress.on("change", (p) =>
        setStage(Math.max(0, Math.round(p)) % STAGES.length),
      ),
    [progress],
  );

  // retargets from the live value, so it can be grabbed or redirected at any moment
  const settle = useCallback(
    (to: number, velocity = 0, damping = 1, response = 0.8) => {
      if (reduce) {
        progress.set(to);
        ref.current?.animate([{ opacity: 0.3 }, { opacity: 1 }], 200);
      } else animate(progress, to, spring(damping, response, velocity));
    },
    [progress, reduce],
  );

  // loops Research → Flow → Interface while on screen; never pulls it out from under a drag
  // Interface → Research always continues forward into scattered dots (dots → skeleton → dots),
  // then quietly resets to the start, so the loop never rewinds through the middle stages
  const goTo = useCallback(
    (i: number) => {
      if (i === 0 && progress.get() > LAST - 0.5 && !reduce) {
        animate(progress, STAGES.length, spring(1, 0.8)).then(() => {
          if (progress.get() >= STAGES.length - 0.001) progress.set(0);
        });
      } else settle(i);
    },
    [progress, reduce, settle],
  );
  // autoplay never pulls the drawing out from under a drag
  const next = useCallback(
    (i: number) => {
      if (!drag.current) goTo(i);
    },
    [goTo],
  );
  const { takeOver, timer } = useAutoplay({
    ref,
    step: stage,
    count: STAGES.length,
    dwell: 3500,
    go: next,
  });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    takeOver();
    progress.stop(); // catch it mid-flight
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      from: progress.get(),
      live: false,
      log: [[e.timeStamp, progress.get()]],
    };
  };
  /** release without a drag: let a caught morph finish where it was heading */
  const resume = () =>
    settle(Math.min(LAST, Math.max(0, Math.round(progress.get()))), 0, 1, 0.5);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.live) {
      const dx = e.clientX - d.x,
        dy = e.clientY - d.y;
      if (Math.hypot(dx, dy) < 10) return; // ~10px before committing to a direction
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null; // a vertical move is a scroll, not ours
        resume();
        return;
      }
      d.live = true;
      d.x = e.clientX; // start tracking from here, so nothing jumps
    }
    let p = d.from + (e.clientX - d.x) / (e.currentTarget.clientWidth * 0.3); // 1:1 with the pointer; the full width covers every stage
    if (p < 0) p = -rubberband(-p);
    if (p > LAST) p = LAST + rubberband(p - LAST);
    progress.set(p);
    d.log = [...d.log.filter(([t]) => e.timeStamp - t < 100), [e.timeStamp, p]];
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!d.live) return resume();
    const p = progress.get();
    const recent = d.log.filter(([t]) => e.timeStamp - t < 100);
    const [t0, p0] = recent[0] ?? [e.timeStamp, p];
    const velocity =
      e.timeStamp > t0 ? ((p - p0) / (e.timeStamp - t0)) * 1000 : 0;
    const to = Math.min(LAST, Math.max(0, Math.round(p + project(velocity))));
    // bounce only when a flick carried momentum
    settle(to, velocity, Math.abs(velocity) > 0.5 ? 0.8 : 1, 0.5);
  };

  return (
    <>
      <PanelHeader service="product" />
      <div
        ref={ref}
        className="what-i-do-grid relative mt-auto cursor-grab touch-pan-y select-none rounded-[10px] active:cursor-grabbing"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <ParticleMorph
          progress={progress}
          dragging={drag}
          accent={accent}
          label={`Particles forming the ${STAGES[stage].toLowerCase()} stage`}
        />
        <StepBars
          label="Design stage"
          steps={STAGES}
          value={stage}
          progress={progress}
          timer={timer}
          onChange={(i) => {
            takeOver();
            goTo(i);
          }}
          className="absolute bottom-0 left-2"
        />
        <span className="text-muted-foreground pointer-events-none absolute right-3 bottom-2 hidden text-xs sm:block">
          Drag to move between stages
        </span>
      </div>
    </>
  );
}

/* =================== 2. tokens: pick a theme, scrub its scale =================== */
// positive = mix towards white, negative = towards black
const SCALE = [
  [50, 0.86],
  [100, 0.7],
  [200, 0.48],
  [300, 0.24],
  [400, 0],
  [500, -0.16],
  [600, -0.34],
  [700, -0.5],
  [800, -0.65],
  [900, -0.76],
] as const;
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const shade = (hex: string, t: number) =>
  "#" +
  rgb(hex)
    .map((c) =>
      Math.round(c + ((t > 0 ? 255 : 0) - c) * Math.abs(t))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
/** WCAG 2 relative luminance and contrast ratio */
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

function Systems({
  accent,
  onAccent,
}: {
  accent: number;
  onAccent: (i: number) => void;
}) {
  const theme = ACCENTS[accent];
  const [step, setStep] = useState(4);
  // remembers which step it was copied from, so moving on clears the message
  const [copyState, setCopy] = useState({ token: "", value: "" });
  const timer = useRef(0);

  const colours = SCALE.map(([, t]) => shade(theme.hex, t));
  const hex = colours[step];
  const token = `${theme.name.toLowerCase()}-${SCALE[step][0]}`;
  const ink = ratio(hex, BLACK) >= ratio(hex, WHITE) ? BLACK : WHITE;
  const contrast = ratio(hex, ink);

  const copied = copyState.token === token ? copyState.value : "";

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = (value: string) => {
    navigator.clipboard
      ?.writeText(value)
      .then(() => {
        setCopy({ token, value });
        clearTimeout(timer.current);
        timer.current = window.setTimeout(
          () => setCopy({ token: "", value: "" }),
          1600,
        );
      })
      .catch(() => setCopy({ token, value: "blocked" }));
  };

  /** follow a finger or pointer across the scale */
  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    const el = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-step]");
    if (el && e.currentTarget.contains(el)) setStep(Number(el.dataset.step));
  };

  return (
    <>
      <PanelHeader service="systems" />
      <div
        className="bg-secondary mt-auto grid grid-cols-4 rounded-[10px] border p-0.5"
        role="group"
        aria-label="Theme"
      >
        {ACCENTS.map((c, i) => (
          <button
            key={c.name}
            type="button"
            aria-pressed={i === accent}
            onClick={() => onAccent(i)}
            className={cn(
              "focus-visible:ring-foreground relative flex min-h-8 items-center justify-center gap-1 rounded-[8px] text-[11px] outline-none transition-[color,scale] duration-100 focus-visible:ring-1 active:scale-[0.96] sm:gap-1.5 sm:text-xs",
              i === accent
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {i === accent && (
              <motion.span
                layoutId="what-i-do-theme"
                transition={SPRING}
                className="border-foreground/20 bg-foreground/10 absolute inset-0 rounded-[8px] border"
              />
            )}
            <span
              className="relative size-2 shrink-0 rounded-full sm:size-2.5"
              style={{
                background: c.hex,
              }}
            />
            <span className="relative">{c.name}</span>
          </button>
        ))}
      </div>

      <div>
        <div
          className="flex h-14 touch-pan-y items-end gap-[3px]"
          onPointerMove={scrub}
          role="group"
          aria-label={`${theme.name} colour scale`}
        >
          {SCALE.map(([name], i) => {
            const near = Math.abs(i - step);
            return (
              <motion.button
                key={name}
                type="button"
                data-step={i}
                aria-pressed={i === step}
                aria-label={`Copy ${theme.name} ${name}, ${colours[i]}`}
                onFocus={() => setStep(i)}
                onPointerDown={() => setStep(i)}
                onClick={() => {
                  setStep(i);
                  copy(colours[i]);
                }}
                className="focus-visible:ring-foreground min-w-0 basis-0 rounded-[6px] outline-none focus-visible:ring-1"
                initial={false}
                animate={{
                  flexGrow: near === 0 ? 3.2 : near === 1 ? 1.5 : 1,
                  height: near === 0 ? "100%" : near === 1 ? "84%" : "72%",
                  backgroundColor: colours[i],
                }}
                transition={{
                  ...SPRING,
                  backgroundColor: { duration: 0.35, delay: i * 0.025 },
                }}
              />
            );
          })}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
          <span className="text-foreground">
            {token} <span className="text-muted-foreground">{hex}</span>
          </span>
          <span role="status" className="text-muted-foreground">
            {copied === "blocked" ? (
              "Unable to copy. Select the code instead."
            ) : copied ? (
              <span className="text-(--what-i-do-ink)">Copied {copied}</span>
            ) : (
              `${contrast.toFixed(1)}:1 · ${contrast >= 7 ? "AAA" : contrast >= 4.5 ? "AA" : "AA large"}`
            )}
          </span>
        </div>
      </div>

      {/* how one value travels: primitive → semantic → a real component */}
      <div
        className="text-secondary-foreground flex items-center gap-1 font-mono text-[10px] sm:gap-2 sm:text-[11px]"
        aria-label={`${theme.name} 400 sets the accent token, which colours the button`}
      >
        {[`${theme.name.toLowerCase()}-400`, "--accent", "button"].map(
          (t, i) => (
            <div
              key={t}
              className={cn("flex items-center gap-1 sm:gap-2", i && "flex-1")}
            >
              {i > 0 && (
                <span className="bg-foreground/15 relative h-px min-w-2 flex-1">
                  <motion.span
                    key={theme.name}
                    className="absolute inset-0 origin-left bg-(--what-i-do-ink)"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: 0.35,
                      delay: (i - 1) * 0.2,
                      ease: EASE,
                    }}
                  />
                </span>
              )}
              {i < 2 ? (
                <span className="bg-secondary rounded-[6px] border px-1.5 py-1 whitespace-nowrap">
                  {t}
                </span>
              ) : (
                <button
                  type="button"
                  className="bg-primary text-primary-foreground focus-visible:ring-foreground rounded-[8px] px-3 py-1.5 font-sans text-xs outline-none transition-[background-color,scale] duration-300 focus-visible:ring-1 active:scale-[0.96]"
                >
                  Save
                </button>
              )}
            </div>
          ),
        )}
      </div>
    </>
  );
}

/* =================== 3. alignment radar =================== */
const TEAM = [
  { role: "Design", loose: [58, 50], tight: [100, 38], turn: 140 },
  { role: "Product", loose: [262, 44], tight: [220, 38], turn: -105 },
  { role: "Engineering", loose: [244, 156], tight: [220, 142], turn: 75 },
  { role: "Research", loose: [72, 150], tight: [100, 142], turn: -40 },
];
const MODES = ["Scattered", "Aligned"] as const;
// Apple's values: moves settle without overshoot, rotation with a little
const MOVE = spring(1, 0.4);
const ROTATE = spring(0.8, 0.4);

function Leadership() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<(typeof MODES)[number]>("Scattered");
  const aligned = mode === "Aligned";
  const go = useCallback((i: number) => setMode(MODES[i]), []);
  const { takeOver, timer } = useAutoplay({
    ref,
    step: MODES.indexOf(mode),
    count: MODES.length,
    dwell: 3000,
    go,
  });

  return (
    <>
      <PanelHeader service="leadership" />
      <div ref={ref} className="relative mt-auto">
        <svg
          viewBox="0 0 320 190"
          className="h-36 w-full"
          role="img"
          aria-label={`Four disciplines, ${mode.toLowerCase()} around a shared goal`}
        >
          {[34, 62, 90].map((r) => (
            <circle
              key={r}
              cx="160"
              cy="90"
              r={r}
              fill="none"
              stroke="var(--foreground)"
              strokeOpacity=".08"
            />
          ))}
          <path
            d="M30 90H290M160 0V184"
            stroke="var(--foreground)"
            strokeOpacity=".06"
          />
          {TEAM.map((m, i) => {
            const [x, y] = aligned ? m.tight : m.loose;
            const toGoal = (Math.atan2(90 - y, 160 - x) * 180) / Math.PI;
            return (
              <g key={m.role}>
                <motion.line
                  x2="160"
                  y2="90"
                  stroke="var(--what-i-do-ink)"
                  initial={false}
                  animate={{ x1: x, y1: y, opacity: aligned ? 0.55 : 0.08 }}
                  transition={{ ...MOVE, delay: i * 0.05 }}
                />
                <motion.g
                  initial={false}
                  animate={{ x, y }}
                  transition={{ ...MOVE, delay: i * 0.05 }}
                >
                  <motion.g
                    initial={false}
                    animate={{ rotate: aligned ? toGoal : toGoal + m.turn }}
                    transition={ROTATE}
                  >
                    {/* keeps the rotation centred on the node */}
                    <circle r="24" fill="none" />
                    <path
                      d="M13 -4.5L22 0L13 4.5z"
                      fill="var(--what-i-do-ink)"
                    />
                  </motion.g>
                  <circle
                    r="8"
                    fill="var(--card)"
                    stroke="var(--what-i-do-ink)"
                    strokeWidth="2"
                  />
                  <text
                    y={y < 90 ? -16 : 24}
                    textAnchor="middle"
                    fontSize="11"
                    fill="var(--muted-foreground)"
                  >
                    {m.role}
                  </text>
                </motion.g>
              </g>
            );
          })}
          <motion.circle
            cx="160"
            cy="90"
            r="7"
            fill="var(--what-i-do-ink)"
            initial={false}
            animate={{ scale: aligned ? 1 : 0.5, opacity: aligned ? 1 : 0.4 }}
            transition={SPRING}
          />
          {aligned && (
            <motion.circle
              key="ping"
              cx="160"
              cy="90"
              fill="none"
              stroke="var(--what-i-do-ink)"
              initial={{ r: 7, opacity: 0.8 }}
              animate={{ r: 62, opacity: 0 }}
              transition={{ delay: 0.5, duration: 1.1, ease: "easeOut" }}
            />
          )}
        </svg>
        <StepBars
          label="Team state"
          steps={MODES}
          value={MODES.indexOf(mode)}
          timer={timer}
          onChange={(i) => {
            takeOver();
            go(i);
          }}
          className="absolute bottom-0 -left-1"
        />
      </div>
    </>
  );
}

/* =================== 4. code linked to live preview =================== */
const TONES = ["calm", "bold"] as const;
// a thrown card comes home with a slight bounce (damping 0.8, response 0.4)
const CARD_HOME = spring(0.8, 0.4);
type Prop = "tone" | "radius" | "elevation";

function Frontend() {
  const [tone, setTone] = useState<(typeof TONES)[number]>("calm");
  const [radius, setRadius] = useState(12);
  const [focus, setFocus] = useState<Prop | null>(null);
  const [grabbed, setGrabbed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const bold = tone === "bold";
  const lifted = grabbed || focus === "elevation";
  const lines: { key: Prop; value: string; act: () => void; hint: string }[] = [
    {
      key: "tone",
      value: `"${tone}"`,
      hint: "Switch tone",
      act: () => setTone(bold ? "calm" : "bold"),
    },
    {
      key: "radius",
      value: `{${radius}}`,
      hint: "Change corner radius",
      act: () => setRadius(radius === 24 ? 4 : radius === 4 ? 12 : 24),
    },
    {
      key: "elevation",
      value: bold ? "{2}" : "{1}",
      hint: "Show elevation",
      act: () => setFocus("elevation"),
    },
  ];
  return (
    <>
      <PanelHeader service="frontend">
        <Segmented
          id="what-i-do-tone"
          label="Card tone"
          options={TONES}
          value={tone}
          onChange={setTone}
        />
      </PanelHeader>
      <div className="mt-auto grid gap-3 sm:grid-cols-2">
        <div className="text-muted-foreground/75 bg-secondary flex h-36 flex-col justify-center rounded-[10px] border font-mono text-[13px] leading-7">
          <div className="px-3">
            &lt;<span className="text-foreground">Card</span>
          </div>
          {lines.map((l) => (
            <button
              key={l.key}
              type="button"
              aria-label={`${l.hint}, currently ${l.value}`}
              onClick={l.act}
              onPointerEnter={() => setFocus(l.key)}
              onPointerLeave={() => setFocus(null)}
              onFocus={() => setFocus(l.key)}
              onBlur={() => setFocus(null)}
              className={cn(
                "block w-full border-l-2 px-3 text-left outline-none transition-colors",
                focus === l.key
                  ? "border-(--what-i-do-ink) bg-foreground/5"
                  : "border-transparent",
              )}
            >
              <span className="text-secondary-foreground pl-4">{l.key}</span>=
              <span className="text-(--what-i-do-ink)">{l.value}</span>
            </button>
          ))}
          <div className="px-3">/&gt;</div>
        </div>
        <div
          ref={stage}
          aria-hidden
          className="what-i-do-grid grid h-36 place-items-center rounded-[10px] border"
        >
          {/* grab it: lifts on press, rubber-bands at the edges, springs home with the throw's speed */}
          <motion.div
            drag
            dragConstraints={stage}
            dragElastic={0.2}
            dragSnapToOrigin
            dragTransition={{
              bounceStiffness: CARD_HOME.stiffness,
              bounceDamping: CARD_HOME.damping,
            }}
            onPointerDown={() => setGrabbed(true)}
            onPointerUp={() => setGrabbed(false)}
            onPointerCancel={() => setGrabbed(false)}
            onDragEnd={() => setGrabbed(false)}
            whileDrag={{ scale: 1.04 }}
            className="cursor-grab active:cursor-grabbing"
          >
            <motion.div
              className={cn(
                "relative flex h-28 w-40 flex-col justify-between border border-(--what-i-do-ink) p-3 transition-colors duration-300",
                bold ? "bg-primary" : "bg-muted",
              )}
              initial={false}
              animate={{
                borderRadius: radius,
                y: lifted ? -8 : 0,
                boxShadow:
                  lifted || bold ? "var(--shadow-lift)" : "var(--shadow-rest)",
              }}
              transition={SPRING}
            >
              <span
                className={cn(
                  "text-sm transition-colors",
                  bold ? "text-primary-foreground" : "text-foreground",
                )}
              >
                {bold ? "Ship it" : "Take a breath"}
              </span>
              <span
                className={cn(
                  "h-6 w-16 transition-colors",
                  bold ? "bg-primary-foreground" : "bg-foreground/15",
                )}
                style={{ borderRadius: radius / 2 }}
              />
              {focus === "radius" && (
                <span className="border-foreground absolute -left-2 -top-2 size-8 rounded-full border border-dashed" />
              )}
              {focus === "tone" && (
                <span
                  className="border-foreground/70 absolute -inset-2 border border-dashed"
                  style={{ borderRadius: radius + 6 }}
                />
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </>
  );
}

/* =================== heading decode =================== */
function Decode({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (reduce) return;
    const pool = "01<>/[]{}=+*#";
    let n = 0;
    const id = window.setInterval(() => {
      n += 0.5;
      setOut(
        text
          .split("")
          .map((c, i) =>
            c === " " || i < n
              ? c
              : pool[Math.floor(Math.random() * pool.length)],
          )
          .join(""),
      );
      if (n >= text.length) clearInterval(id);
    }, 35);
    return () => clearInterval(id);
  }, [text, reduce]);
  return (
    <SectionTitle>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="relative block whitespace-nowrap">
        <span className="invisible">{text}</span>
        <span className="absolute inset-0">{out}</span>
      </span>
    </SectionTitle>
  );
}

/* =================== section =================== */
const PANELS = [
  { span: "md:col-span-7", key: "product" },
  { span: "md:col-span-5", key: "systems" },
  { span: "md:col-span-5", key: "leadership" },
  { span: "md:col-span-7", key: "frontend" },
] as const;

export const WhatIDo = ({ className }: { className?: string }) => {
  const [accent, setAccent] = useState(0);
  const hex = ACCENTS[accent].hex;
  const demos = {
    product: <Product accent={hex} />,
    systems: <Systems accent={accent} onAccent={setAccent} />,
    leadership: <Leadership />,
    frontend: <Frontend />,
  };
  return (
    <MotionConfig reducedMotion="user">
      {/* On desktop the whole section fits one screen, below the fixed header */}
      <section
        className={cn(
          "what-i-do section-padding w-full lg:flex lg:min-h-svh lg:flex-col lg:justify-center lg:pt-17 lg:pb-2",
          className,
        )}
        style={{ "--primary": hex } as CSSProperties}
      >
        <div className="bigger-container w-full space-y-5">
          <Decode text="What I do" />
          <ul className="grid gap-3 md:grid-cols-12">
            {PANELS.map(({ span, key }) => (
              <li key={key} className={cn("flex", span)}>
                <Panel className="w-full">{demos[key]}</Panel>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </MotionConfig>
  );
};
