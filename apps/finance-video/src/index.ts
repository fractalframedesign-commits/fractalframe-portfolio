import { MotionGlobalConfig } from 'motion/react'
import { registerRoot } from 'remotion'

import { RemotionRoot } from './Root'

// The widgets' own springs run on wall-clock time, which a render can't capture.
// They settle instantly; every movement in the video is driven by the frame instead.
MotionGlobalConfig.skipAnimations = true

registerRoot(RemotionRoot)
