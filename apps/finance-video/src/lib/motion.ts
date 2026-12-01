import { Easing, interpolate, spring } from 'remotion'

import { FPS } from '../timeline'

/** 0 → 1 between two frames with a smooth ease, clamped */
export const ease = (frame: number, from: number, to: number, easing = Easing.bezier(0.65, 0, 0.35, 1)) =>
  interpolate(frame, [from, to], [0, 1], { easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })

/** A settling spring that starts at `delay` */
export const settle = (frame: number, delay = 0, damping = 18, mass = 0.9) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping, mass, stiffness: 120 } })

/** A soft, no-overshoot spring */
export const glide = (frame: number, delay = 0, durationInFrames?: number) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping: 200 }, durationInFrames })

export const mix = (a: number, b: number, t: number) => a + (b - a) * t

export type Point = { x: number; y: number }

/** Moves through keyed points, easing between each pair: [frame, x, y] */
export function along(frame: number, keys: [number, number, number][]): Point {
  if (frame <= keys[0][0]) return { x: keys[0][1], y: keys[0][2] }
  for (let i = 1; i < keys.length; i++) {
    const [f0, x0, y0] = keys[i - 1]
    const [f1, x1, y1] = keys[i]
    if (frame <= f1) {
      const t = ease(frame, f0, f1)
      return { x: mix(x0, x1, t), y: mix(y0, y1, t) }
    }
  }
  const lastKey = keys[keys.length - 1]
  return { x: lastKey[1], y: lastKey[2] }
}

/** Deterministic pseudo-random number in [0, 1) for a seed */
export const random = (seed: number) => {
  const x = Math.sin(seed * 9301.7 + 49297.3) * 233280.1
  return x - Math.floor(x)
}
