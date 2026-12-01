export const FPS = 60
export const WIDTH = 1920
export const HEIGHT = 1080
/** Frames two neighbouring scenes share while one hands over to the next */
export const OVERLAP = 24

const LENGTHS = {
  title: 150,
  balance: 300,
  assemble: 330,
  loan: 270,
  spend: 250,
  tax: 240,
  wall: 440,
  end: 240,
} as const

export type SceneName = keyof typeof LENGTHS

/** Each scene starts OVERLAP frames before the previous one ends */
export const SCENES = (Object.keys(LENGTHS) as SceneName[]).reduce<
  { name: SceneName; from: number; length: number }[]
>((list, name) => {
  const previous = list[list.length - 1]
  const from = previous ? previous.from + previous.length - OVERLAP : 0
  return [...list, { name, from, length: LENGTHS[name] }]
}, [])

const last = SCENES[SCENES.length - 1]
export const DURATION = last.from + last.length
