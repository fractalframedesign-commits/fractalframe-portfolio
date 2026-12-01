import type { ComponentType } from 'react'
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion'

import { inter } from './fonts'
import { Scene } from './parts/Scene'
import { Assemble } from './scenes/Assemble'
import { Balance } from './scenes/Balance'
import { End } from './scenes/End'
import { Loan } from './scenes/Loan'
import { Spend } from './scenes/Spend'
import { Tax } from './scenes/Tax'
import { Title } from './scenes/Title'
import { Wall } from './scenes/Wall'
import { SCENES, type SceneName } from './timeline'

const COMPONENTS: Record<SceneName, ComponentType<{ length: number }>> = {
  title: Title,
  balance: Balance,
  assemble: Assemble,
  loan: Loan,
  spend: Spend,
  tax: Tax,
  wall: Wall,
  end: End,
}

/** Two soft brand glows drifting behind every scene */
function Backdrop() {
  const frame = useCurrentFrame()
  const t = frame / 60
  return (
    <AbsoluteFill className="overflow-hidden">
      <div
        className="absolute size-[2200px] bg-[radial-gradient(closest-side,var(--primary),transparent)] opacity-[0.12]"
        style={{ left: -700 + Math.sin(t * 0.4) * 160, top: -1100 + Math.cos(t * 0.3) * 120 }}
      />
      <div
        className="absolute size-[2000px] bg-[radial-gradient(closest-side,var(--destructive),transparent)] opacity-[0.08]"
        style={{ right: -800 + Math.cos(t * 0.35) * 160, bottom: -1100 + Math.sin(t * 0.25) * 120 }}
      />
    </AbsoluteFill>
  )
}

/** Fine film grain over everything: hides gradient banding and reads as a camera */
function Grain() {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill className="pointer-events-none mix-blend-overlay" style={{ opacity: 0.22 }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 8} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  )
}

export function Showreel() {
  return (
    <AbsoluteFill
      data-project="finance"
      data-preview="finance"
      className="bg-background bg-(image:--canvas) text-foreground"
      style={{ fontFamily: inter, ['--video-font' as string]: inter }}
    >
      <Backdrop />
      {SCENES.map(({ name, from, length }, i) => {
        const Component = COMPONENTS[name]
        return (
          <Sequence key={name} from={from} durationInFrames={length} name={name}>
            <Scene length={length} first={i === 0} last={i === SCENES.length - 1}>
              <Component length={length} />
            </Scene>
          </Sequence>
        )
      })}
      <Grain />
    </AbsoluteFill>
  )
}
