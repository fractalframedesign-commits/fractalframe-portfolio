import { loadFont } from '@remotion/google-fonts/Inter'

// The website's typeface
export const { fontFamily: inter } = loadFont('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
})
