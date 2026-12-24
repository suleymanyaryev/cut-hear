import { describe, expect, it, vi } from 'vitest'

import type { TimeRange } from '@/entities/split/lib/range-between.ts'
import { useStretchDrag } from '../use-stretch-drag.ts'

// What the handlers read from a pointer event, for a view at the page's left edge.
function pointerAt(clientX: number) {
  return {
    clientX,
    pointerId: 1,
    button: 0,
    buttons: 1,
    currentTarget: {
      getBoundingClientRect: () => ({ left: 0 }),
      setPointerCapture: vi.fn(),
    },
  } as unknown as PointerEvent
}

// Ends off the 10 ms grid; over 1,000 px it is 100 px a second.
const STRETCH = { startSeconds: 10.004, endSeconds: 20.004 }

function setup(extent: TimeRange | null = STRETCH) {
  const show = vi.fn()
  const click = vi.fn()
  const drag = useStretchDrag({ extent: () => extent, width: () => 1000, show, click })
  return { drag, show, click }
}

const keydown = (key: string) => new KeyboardEvent('keydown', { key })

describe('useStretchDrag', () => {
  it('shows the live part while dragging, held to the stretch’s own end past the view’s edge', () => {
    const { drag } = setup()
    drag.onPointerDown(pointerAt(600))

    drag.onPointerMove(pointerAt(1300))

    expect(drag.livePart.value?.startSeconds).toBeCloseTo(16.004, 9)
    expect(drag.livePart.value?.endSeconds).toBe(STRETCH.endSeconds)
  })

  it('hands on the times under the press and the release', () => {
    const { drag, show, click } = setup()
    drag.onPointerDown(pointerAt(600))
    drag.onPointerMove(pointerAt(300))

    drag.onPointerUp(pointerAt(200))

    expect(show).toHaveBeenCalledOnce()
    expect(show.mock.calls[0]![0]).toBeCloseTo(16.004, 9)
    expect(show.mock.calls[0]![1]).toBeCloseTo(12.004, 9)
    expect(click).not.toHaveBeenCalled()
  })

  it('is no click when the part is too short', () => {
    const { drag, click } = setup()
    drag.onPointerDown(pointerAt(600))
    drag.onPointerMove(pointerAt(650))
    expect(drag.livePart.value).toBeNull()

    drag.onPointerUp(pointerAt(650))

    expect(click).not.toHaveBeenCalled()
  })

  it('is a click at the press when it moved under 4 px', () => {
    const { drag, show, click } = setup()
    drag.onPointerDown(pointerAt(600))

    drag.onPointerUp(pointerAt(603))

    expect(click).toHaveBeenCalledExactlyOnceWith(600)
    expect(show).not.toHaveBeenCalled()
  })

  it('takes Escape only while the pointer is held, and no other key', () => {
    const { drag, show } = setup()
    expect(drag.isDragKeyActedOn(keydown('Escape'))).toBe(false)
    drag.onPointerDown(pointerAt(600))
    drag.onPointerMove(pointerAt(300))

    expect(drag.isDragKeyActedOn(keydown('Enter'))).toBe(false)
    expect(drag.livePart.value).not.toBeNull()
    expect(drag.isDragKeyActedOn(keydown('Escape'))).toBe(true)
    expect(drag.livePart.value).toBeNull()

    drag.onPointerUp(pointerAt(300))
    expect(show).not.toHaveBeenCalled()
  })

  it('has no live part with nothing on show', () => {
    const { drag } = setup(null)
    drag.onPointerDown(pointerAt(600))

    drag.onPointerMove(pointerAt(300))

    expect(drag.livePart.value).toBeNull()
  })
})
