/**
 * Remotion CLI and Studio config. The widgets are imported from the portfolio
 * app, so `@/` points at its src folder; React is shared from the repo root.
 */
import path from 'node:path'

import { Config } from '@remotion/cli/config'
import { enableTailwind } from '@remotion/tailwind-v4'

const portfolioSrc = path.resolve(process.cwd(), '../portfolio/src')

Config.setVideoImageFormat('jpeg')
Config.setJpegQuality(92)
Config.setOverwriteOutput(true)
// The headless shell crashes on this Mac (missing ICU data); full Chrome for Testing works
Config.setChromeMode('chrome-for-testing')

Config.overrideWebpackConfig((config) => {
  const withTailwind = enableTailwind(config)
  return {
    ...withTailwind,
    resolve: {
      ...withTailwind.resolve,
      alias: { ...(withTailwind.resolve?.alias ?? {}), '@': portfolioSrc },
    },
  }
})
Config.setPort(3110)
