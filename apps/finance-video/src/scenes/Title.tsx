import { interpolate, useCurrentFrame } from 'remotion'

import { glide } from '../lib/motion'

const TITLE = 'Finance Dashboard'

/** The name rises letter by letter out of the brand canvas, then a quiet subtitle */
export function Title() {
  const frame = useCurrentFrame()
  const sub = glide(frame, 52, 30)
  const rule = glide(frame, 40, 40)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-10">
      <h1 className="flex text-[168px] leading-none font-semibold tracking-[-0.045em]">
        {TITLE.split('').map((letter, i) => {
          const t = glide(frame, 6 + i * 2.2, 36)
          return (
            <span key={i} className="inline-block overflow-hidden pb-4">
              <span
                className="inline-block"
                style={{
                  transform: `translateY(${interpolate(t, [0, 1], [105, 0])}%)`,
                  filter: `blur(${(1 - t) * 8}px)`,
                }}
              >
                {letter === ' ' ? ' ' : letter}
              </span>
            </span>
          )
        })}
      </h1>
      <div className="h-px w-[620px] origin-center bg-foreground/20" style={{ transform: `scaleX(${rule})` }} />
      <p
        className="text-3xl tracking-[0.18em] text-muted-foreground uppercase"
        style={{ opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}
      >
        26 widgets · one family · built in code
      </p>
    </div>
  )
}
