import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, nextTick } from 'vue'

import { useSourceFileStore } from '@/entities/source-file/model/source-file.ts'
import { useSplitStore } from '@/entities/split/model/split.ts'
import { usePlayerStore } from '../../model/player.ts'
import { useStretchPointer } from '../use-stretch-pointer.ts'

enableAutoUnmount(afterEach)

// What the handlers read from a pointer event, for a view at the page's left edge.
function pointerAt(clientX: number, pointerId = 1) {
  return {
    clientX,
    pointerId,
    button: 0,
    buttons: 1,
    currentTarget: {
      getBoundingClientRect: () => ({ left: 0 }),
      setPointerCapture: vi.fn(),
    },
  } as unknown as PointerEvent
}

const renderNothing = () => null

// The range 10 s to 20 s over 1,000 px, with the playhead at 14.5 s: x = 450.
function setup() {
  useSourceFileStore().durationSeconds = 100
  const split = useSplitStore()
  const player = usePlayerStore()
  split.open(new Float32Array(2000).fill(-10), { windowSeconds: 0.05, durationSeconds: 100 })
  split.setRange(10, 20)
  player.seek(14.5)
  const show = vi.fn()
  const click = vi.fn()
  let pointer: ReturnType<typeof useStretchPointer> | undefined
  mount(
    defineComponent({
      setup() {
        pointer = useStretchPointer({ extent: () => player.extent, width: () => 1000, show, click })
        return renderNothing
      },
    }),
  )
  return { pointer: pointer!, split, player, show, click }
}

describe('useStretchPointer', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('takes a press on the playhead, which then follows the pointer', () => {
    const { pointer, player, show, click } = setup()

    expect(pointer.tryGrabPlayhead(pointerAt(450))).toBe(true)
    pointer.onPointerMove(pointerAt(700))
    pointer.onPointerUp(pointerAt(700))

    expect(player.playheadSeconds()).toBe(17)
    expect(pointer.dragging.value).toBe(false)
    expect(show).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })

  it('leaves any other press to the view, which starts the drag across the stretch', () => {
    const { pointer, player, show } = setup()

    expect(pointer.tryGrabPlayhead(pointerAt(600))).toBe(false)
    pointer.startPress(pointerAt(600))
    pointer.onPointerMove(pointerAt(800))
    expect(pointer.livePart.value).toEqual({ startSeconds: 16, endSeconds: 18 })
    pointer.onPointerUp(pointerAt(800))

    expect(show).toHaveBeenCalledExactlyOnceWith(16, 18)
    expect(player.playheadSeconds()).toBe(14.5)
  })

  it('ends the drag across the stretch when a second finger takes the playhead', () => {
    const { pointer, show, click } = setup()
    pointer.startPress(pointerAt(600))
    pointer.onPointerMove(pointerAt(800))

    pointer.tryGrabPlayhead(pointerAt(450, 2))

    expect(pointer.livePart.value).toBeNull()
    pointer.onPointerUp(pointerAt(800))
    expect(show).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })

  it.each([
    ['playhead’s drag', 450],
    ['drag across the stretch', 600],
  ])('ends the %s when another stretch comes on show', async (_, x) => {
    const { pointer, split, player, show, click } = setup()
    if (!pointer.tryGrabPlayhead(pointerAt(x))) pointer.startPress(pointerAt(x))
    pointer.onPointerMove(pointerAt(x + 50))

    split.narrowRange(12, 18)
    await nextTick()
    const playhead = player.playheadSeconds()
    pointer.onPointerMove(pointerAt(900))
    pointer.onPointerUp(pointerAt(900))

    expect(pointer.dragging.value).toBe(false)
    expect(pointer.livePart.value).toBeNull()
    expect(player.playheadSeconds()).toBe(playhead)
    expect(show).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })

  it('ends either drag on a cancel, with no click', () => {
    const { pointer, show, click } = setup()
    pointer.startPress(pointerAt(600))
    pointer.onPointerMove(pointerAt(800))
    pointer.onPointerCancel()
    expect(pointer.livePart.value).toBeNull()

    pointer.tryGrabPlayhead(pointerAt(450))
    pointer.onPointerCancel()
    expect(pointer.dragging.value).toBe(false)

    expect(show).not.toHaveBeenCalled()
    expect(click).not.toHaveBeenCalled()
  })
})
