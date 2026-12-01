'use client'

import './finance-stage.css'
import './spend-scrub.css'

import { useRef } from 'react'

import { type Act, Chart, chartPoints, Roll, Stage } from './kit'

/*
 * Spending scrub, adapted from Stageshow's chart-scrub example. The pointer
 * comes onto the line, runs to the week's biggest day in one stroke and rests;
 * the headline reads out the day under it. Then it leaves and the headline
 * returns to the total. Loops.
 */

type S = { day: number | null; x: number | null }

const DAYS = [8400, 12600, 9800, 15200, 7300, 21800, 18400, 9600, 13100, 11200, 24600, 16900, 10800, 14300]
/* Nov 17 to Nov 30 */
const NAMES = DAYS.map((_, i) => `Nov ${17 + i}`)
const TOTAL = DAYS.reduce((n, d) => n + d, 0)
const PEAK = DAYS.indexOf(Math.max(...DAYS))
const yen = (n: number) => `¥${n.toLocaleString('en-US')}`

/** Where the hand rests between runs, below and right of the plot */
const REST = { x: 320, y: 370 }

const W = 284
const H = 150

async function script(a: Act<S>) {
  await a.wait(900)
  const box = a.rect('plot')
  const pts = chartPoints({ data: DAYS, width: box.width, height: H, dot: false })
  const at = (i: number) => ({ x: box.x + pts[i]!.x, y: box.y + pts[i]!.y + 18 })
  a.mark('hover')
  await a.move(at(3), { duration: 700 })
  a.put({ day: 3, x: pts[3]!.x })
  await a.wait(700)
  a.mark('scrub')
  // One eased stroke to the biggest day; the readout is the day nearest the hand
  await a.move(at(PEAK), {
    duration: 1400,
    path: (e, from, to) => ({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e }),
    onMove: (pt) => {
      const x = Math.max(0, Math.min(box.width, pt.x - box.x))
      let near = 0
      for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i]!.x - x) < Math.abs(pts[near]!.x - x)) near = i
      a.put({ day: near, x })
    },
  })
  await a.wait(1900)
  a.mark('leave')
  let gone = false
  // Back to where the hand started, so the loop restarts without a jump
  await a.move(REST, {
    duration: 600,
    onMove: (pt) => {
      if (!gone && (pt.x > box.x + box.width || pt.y > box.y + box.height)) {
        gone = true
        a.put({ day: null, x: null })
      }
    },
  })
  await a.wait(1600)
}

/** The y of the drawn line at x: a short search along the path's length */
function yOn(path: SVGPathElement | null | undefined, x: number) {
  if (!path) return null
  let lo = 0
  let hi = path.getTotalLength()
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (path.getPointAtLength(mid).x < x) lo = mid
    else hi = mid
  }
  return path.getPointAtLength(hi).y
}

export default function SpendScrub() {
  const plot = useRef<HTMLDivElement>(null)
  return (
    <Stage<S>
      width={360}
      height={400}
      initial={{ day: null, x: null }}
      poster={{ day: PEAK, x: null }}
      script={script}
      cursor={{ at: REST }}
      className="fin-stage fs"
    >
      {(s) => {
        const pts = chartPoints({ data: DAYS, width: W, height: H, dot: false })
        const hx = s.x ?? (s.day === null ? null : pts[s.day]!.x)
        const on = s.day !== null
        const hy = hx === null ? null : (yOn(plot.current?.querySelector<SVGPathElement>('.ss-chart__line'), hx) ?? pts[s.day ?? 0]!.y)
        const p = hx === null || hy === null ? null : { x: hx, y: hy }
        return (
          <section className="fin-card fs-card">
            <div className="fs-head">
              <span className="fin-strong">Spending</span>
              <span className="fs-label">
                <Roll variant="fade">{s.day === null ? 'Last 14 days' : NAMES[s.day]!}</Roll>
              </span>
              <span className="fs-value">
                <Roll stagger={25}>{yen(s.day === null ? TOTAL : DAYS[s.day]!)}</Roll>
              </span>
            </div>
            <div ref={plot} className="fs-plot" data-target="plot" data-cursor="crosshair" style={{ width: W, height: H }}>
              <Chart data={DAYS} width={W} height={H} dot={false} />
              <span className="fs-hair" data-on={p && on ? '' : undefined} style={p ? { left: p.x } : undefined} />
              <span className="fs-dot" data-on={p && on ? '' : undefined} style={p ? { left: p.x, top: p.y } : undefined} />
            </div>
            <div className="fs-axis" style={{ width: W }}>
              <span>{NAMES[0]}</span>
              <span>{NAMES[NAMES.length - 1]}</span>
            </div>
          </section>
        )
      }}
    </Stage>
  )
}
