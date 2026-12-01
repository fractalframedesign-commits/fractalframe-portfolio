import { interpolate, useCurrentFrame } from 'remotion'

import { glide } from '../lib/motion'

/**
 * The scene's kicker and headline. Words rise one after another and the
 * whole caption lifts away in the last frames before the handover.
 */
export function Caption({ kicker, line, delay = 8, out, className = '' }: {
  kicker: string
  line: string
  delay?: number
  /** Frame the caption starts leaving */
  out?: number
  className?: string
}) {
  const frame = useCurrentFrame()
  const leave = out === undefined ? 0 : glide(frame, out, 20)
  const words = line.split(' ')
  return (
    <div
      className={`absolute space-y-5 ${className}`}
      style={{ opacity: 1 - leave, transform: `translateY(${-30 * leave}px)` }}
    >
      <p
        className="text-2xl font-medium tracking-[0.2em] text-muted-foreground uppercase"
        style={{ opacity: glide(frame, delay - 4, 24) }}
      >
        {kicker}
      </p>
      <h2 className="text-7xl leading-[1.04] font-semibold tracking-tight text-balance">
        {words.map((word, i) => {
          const t = glide(frame, delay + i * 4, 30)
          return (
            <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
              <span
                className="inline-block"
                style={{ transform: `translateY(${interpolate(t, [0, 1], [110, 0])}%)`, opacity: t }}
              >
                {word}&nbsp;
              </span>
            </span>
          )
        })}
      </h2>
    </div>
  )
}
