import './styles.css'

import { Composition } from 'remotion'

import { Showreel } from './Showreel'
import { DURATION, FPS, HEIGHT, WIDTH } from './timeline'

export const RemotionRoot = () => (
  <Composition id="FinanceShowreel" component={Showreel} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={DURATION} />
)
