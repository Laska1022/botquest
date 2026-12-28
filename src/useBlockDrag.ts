import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, RefObject } from 'react'
import type { Op } from './types'

type Drag = { x: number; y: number; op: Op; source?: string; at?: string }
type Point = { x: number; y: number }

function closestGap(el: HTMLElement, point: Point) {
  const viewport = el.getBoundingClientRect()
  const { x, y } = point
  if (x < viewport.left || x > viewport.right || y < viewport.top || y > viewport.bottom) return
  const hit = document.elementFromPoint(x, y)
  const row = hit?.closest<HTMLElement>('.bqe-row')
  if (row && el.contains(row)) {
    const r = row.getBoundingClientRect()
    return y < r.top + r.height / 2 ? row.dataset.before : row.dataset.after
  }
  const gap = hit?.closest<HTMLElement>('[data-at]')
  if (gap && el.contains(gap)) return gap.dataset.at
  let best = Infinity
  let target: string | undefined
  for (const node of el.querySelectorAll<HTMLElement>('[data-at]')) {
    const r = node.getBoundingClientRect()
    const distance = Math.abs(y - r.top - r.height / 2) + Math.max(0, r.left - x)
    if (distance < best) {
      best = distance
      target = node.dataset.at
    }
  }
  return target ?? '0'
}

// Use pointer capture so a gesture works identically with a pen, touch or mouse.
// The scroll loop follows the pointer even when a finger stops near an edge.
export function useBlockDrag(
  scroll: RefObject<HTMLDivElement | null>,
  drop: (d: Drag) => void,
  enabled: boolean,
) {
  const [preview, setPreview] = useState<Drag>()
  const gesture = useRef<{ id: number; start: Drag; point: Point; moved: boolean } | undefined>(undefined)
  const frame = useRef(0)
  const preventNextClick = useRef(false)
  useEffect(() => {
    if (!enabled) {
      gesture.current = undefined
      setPreview(undefined)
      cancelAnimationFrame(frame.current)
    }
    return () => cancelAnimationFrame(frame.current)
  }, [enabled])
  const start = (e: PointerEvent<HTMLElement>, op: Op, source?: string) => {
    if (!enabled || !e.isPrimary || e.button !== 0) return
    const point = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { id: e.pointerId, start: { op, ...point, source }, point, moved: false }
    preventNextClick.current = false
  }
  function update() {
    const g = gesture.current
    if (!g || !scroll.current) return
    const r = scroll.current.getBoundingClientRect()
    const p = g.point
    const margin = Math.min(35, r.height * 0.25)
    let dy = 0
    if (p.x > r.left && p.x < r.right) {
      if (p.y < r.top + margin) dy = -9
      if (p.y > r.bottom - margin) dy = 9
    }
    scroll.current.scrollTop += dy
    setPreview({ ...g.start, ...p, at: closestGap(scroll.current, p) })
    if (dy) frame.current = requestAnimationFrame(update)
  }
  function move(e: PointerEvent) {
    const g = gesture.current
    if (!g || e.pointerId !== g.id) return
    g.point = { x: e.clientX, y: e.clientY }
    if (!g.moved && Math.hypot(g.start.x - e.clientX, g.start.y - e.clientY) < 6) return
    g.moved = true
    cancelAnimationFrame(frame.current)
    update()
  }
  function end(e: PointerEvent) {
    const g = gesture.current
    if (!g || e.pointerId !== g.id) return
    gesture.current = undefined
    cancelAnimationFrame(frame.current)
    setPreview(undefined)
    if (g.moved && e.type === 'pointerup' && scroll.current) {
      preventNextClick.current = true
      const at = closestGap(scroll.current, { x: e.clientX, y: e.clientY })
      if (at) drop({ ...g.start, at })
    }
  }
  return {
    start,
    preview,
    handlers: {
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
      onClickCapture: (e: React.MouseEvent) => {
        if (preventNextClick.current && e.detail !== 0) {
          e.preventDefault()
          e.stopPropagation()
        }
        preventNextClick.current = false
      },
      onPointerDownCapture: () => {
        preventNextClick.current = false
      },
    },
  }
}
