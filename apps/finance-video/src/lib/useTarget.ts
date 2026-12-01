import { type RefObject, useLayoutEffect, useState } from 'react'

export type Rect = { x: number; y: number; w: number; h: number }

/**
 * Where an element sits inside `root`, in root's own (untransformed) pixels.
 * Walks offsetParents, so scale and rotation on the stage don't skew it.
 * `root` must be positioned. Measured once, after mount.
 */
export function useTarget(root: RefObject<HTMLElement | null>, selector: string): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null)
  useLayoutEffect(() => {
    const base = root.current
    const el = base?.querySelector<HTMLElement>(selector)
    if (!base || !el) return
    let x = 0
    let y = 0
    let node: HTMLElement | null = el
    while (node && node !== base) {
      x += node.offsetLeft
      y += node.offsetTop
      node = node.offsetParent as HTMLElement | null
    }
    setRect({ x, y, w: el.offsetWidth, h: el.offsetHeight })
  }, [root, selector])
  return rect
}
