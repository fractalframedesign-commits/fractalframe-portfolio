import { useCurrentFrame } from 'remotion'

import { glide } from '../lib/motion'

/** Dark end card: the project name, then who made it */
export function End() {
  const frame = useCurrentFrame()
  const name = glide(frame, 20, 34)
  const by = glide(frame, 44, 34)
  return (
    <div
      data-preview="finance"
      className="dark absolute inset-0 flex flex-col items-center justify-center gap-8 bg-background bg-(image:--canvas) text-foreground"
    >
      <p className="text-3xl tracking-[0.2em] text-muted-foreground uppercase" style={{ opacity: name }}>
        26 widgets · light and dark · built in code
      </p>
      <h1
        className="text-[140px] leading-none font-semibold tracking-[-0.045em]"
        style={{ opacity: name, transform: `translateY(${(1 - name) * 30}px)`, filter: `blur(${(1 - name) * 10}px)` }}
      >
        Finance Dashboard
      </h1>
      <p className="text-4xl" style={{ opacity: by, transform: `translateY(${(1 - by) * 20}px)` }}>
        Kiran Pingle <span className="text-muted-foreground">· Product Design Director</span>
      </p>
    </div>
  )
}
