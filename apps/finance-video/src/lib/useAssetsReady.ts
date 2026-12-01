import { type RefObject, useLayoutEffect, useState } from 'react'
import { continueRender, delayRender } from 'remotion'

/**
 * Holds the frame until fonts and every image inside `ref` are decoded, so a
 * render that starts mid-video never captures a logo half loaded.
 */
export function useAssetsReady(ref: RefObject<HTMLElement | null>) {
  const [handle] = useState(() => delayRender('fonts and images', { timeoutInMilliseconds: 60_000 }))
  useLayoutEffect(() => {
    const images = Array.from(ref.current?.querySelectorAll('img') ?? [])
    Promise.all([document.fonts.ready, ...images.map((image) => image.decode().catch(() => undefined))]).then(() =>
      continueRender(handle),
    )
  }, [handle, ref])
}
