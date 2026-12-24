import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { useSplitStore } from '@/entities/split/model/split.ts'
import { usePlayerStore } from '../../model/player.ts'
import { useStretchKeys } from '../use-stretch-keys.ts'

enableAutoUnmount(afterEach)

// The component draws nothing: only its setup matters.
const renderNothing = () => null

const keyOf = (key: string, init: KeyboardEventInit = {}) =>
  new KeyboardEvent('keydown', { key, ...init })

// The player's verbs are spied: the playhead is `place.seconds`, and a seek moves it there.
function setup(startSeconds = 12) {
  const player = usePlayerStore()
  const place = { seconds: startSeconds }
  const toggle = vi.spyOn(player, 'toggle').mockImplementation(() => {})
  const backToStart = vi.spyOn(player, 'backToStart').mockImplementation(() => {})
  const seek = vi.spyOn(player, 'seek').mockImplementation((seconds) => {
    place.seconds = seconds
  })
  vi.spyOn(player, 'playheadSeconds').mockImplementation(() => place.seconds)
  let keys: ReturnType<typeof useStretchKeys> | undefined
  mount(
    defineComponent({
      setup() {
        keys = useStretchKeys()
        return renderNothing
      },
    }),
  )
  return {
    toggle,
    backToStart,
    seek,
    place,
    act: (event: KeyboardEvent) => keys!.isStretchKeyActedOn(event),
  }
}

// The Range view of a 60 s file, narrowed twice from 10 s to 30 s.
function narrowedTwice() {
  const split = useSplitStore()
  split.open(new Float32Array(1200).fill(-10), { windowSeconds: 0.05, durationSeconds: 60 })
  split.setRange(10, 30)
  split.narrowRange(12, 28)
  split.narrowRange(15, 25)
  return { split, ...setup() }
}

describe('useStretchKeys', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Space', () => {
    it('plays or pauses, and is the view’s', () => {
      const { act, toggle } = setup()

      expect(act(keyOf(' '))).toBe(true)

      expect(toggle).toHaveBeenCalledOnce()
    })

    it('is taken but ignored when it is the auto-repeat of a held key', () => {
      const { act, toggle } = setup()

      act(keyOf(' '))
      expect(act(keyOf(' ', { repeat: true }))).toBe(true)
      act(keyOf(' ', { repeat: true }))

      expect(toggle).toHaveBeenCalledOnce()
    })
  })

  describe('Home', () => {
    it('takes the playhead back to the start', () => {
      const { act, backToStart } = setup()

      expect(act(keyOf('Home'))).toBe(true)

      expect(backToStart).toHaveBeenCalledOnce()
    })
  })

  describe('Left and Right', () => {
    it('seek 1 s from the playhead, and 10 s with Shift', () => {
      const { act, place } = setup(12)

      expect(act(keyOf('ArrowRight'))).toBe(true)
      expect(place.seconds).toBe(13)

      act(keyOf('ArrowLeft'))
      act(keyOf('ArrowLeft'))
      expect(place.seconds).toBe(11)

      act(keyOf('ArrowRight', { shiftKey: true }))
      expect(place.seconds).toBe(21)

      act(keyOf('ArrowLeft', { shiftKey: true }))
      expect(place.seconds).toBe(11)
    })

    it('step from where the sound is, whatever the playhead was before', () => {
      const { act, place, seek } = setup(12)
      place.seconds = 14.37

      act(keyOf('ArrowRight'))

      expect(seek).toHaveBeenCalledExactlyOnceWith(15.37)
    })

    it('do not drift: ten steps of 1 s from a hundredth land on a hundredth, with no float noise', () => {
      const { act, place } = setup(10.01)

      for (let step = 0; step < 10; step++) act(keyOf('ArrowRight'))

      expect(String(place.seconds)).toBe('20.01')
    })
  })

  describe('Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z', () => {
    const BACK: KeyboardEventInit = { metaKey: true }
    const FORWARD: KeyboardEventInit = { metaKey: true, shiftKey: true }

    it('step the view on show back and forward', () => {
      const { act, split } = narrowedTwice()

      expect(act(keyOf('z', BACK))).toBe(true)
      expect(split.range).toEqual({ startSeconds: 12, endSeconds: 28 })

      expect(act(keyOf('Z', FORWARD))).toBe(true)
      expect(split.range).toEqual({ startSeconds: 15, endSeconds: 25 })
    })

    it('are left alone when there is no step to take', () => {
      const { act, split } = narrowedTwice()

      expect(act(keyOf('Z', FORWARD))).toBe(false)
      act(keyOf('z', BACK))
      act(keyOf('z', BACK))
      expect(act(keyOf('z', BACK))).toBe(false)

      expect(split.range).toEqual({ startSeconds: 10, endSeconds: 30 })
    })

    it('take one step for a held key, and keep its repeats from the browser', () => {
      const { act, split } = narrowedTwice()

      act(keyOf('z', BACK))
      expect(act(keyOf('z', { ...BACK, repeat: true }))).toBe(true)
      expect(split.range).toEqual({ startSeconds: 12, endSeconds: 28 })

      // The first press reaches the first range: its repeats are still not the browser's.
      act(keyOf('z', BACK))
      expect(act(keyOf('z', { ...BACK, repeat: true }))).toBe(true)
    })

    it('leave the repeats of a press that stepped nothing alone too', () => {
      const { act } = narrowedTwice()
      act(keyOf('z', BACK))
      act(keyOf('z', BACK))
      act(keyOf('z', BACK))

      expect(act(keyOf('z', { ...BACK, repeat: true }))).toBe(false)
    })

    it('do nothing for Z without Ctrl or Cmd', () => {
      const { act, split } = narrowedTwice()

      expect(act(keyOf('z'))).toBe(false)
      expect(act(keyOf('Z', { shiftKey: true }))).toBe(false)

      expect(split.range).toEqual({ startSeconds: 15, endSeconds: 25 })
    })
  })

  describe('every other key', () => {
    it('is left alone, and nothing is asked of the player', () => {
      const { act, toggle, backToStart, seek } = setup()

      for (const key of ['a', 'Enter', 'Escape', 'ArrowUp', 'End', 'x', 'c', '[']) {
        expect(act(keyOf(key))).toBe(false)
      }

      expect(toggle).not.toHaveBeenCalled()
      expect(backToStart).not.toHaveBeenCalled()
      expect(seek).not.toHaveBeenCalled()
    })
  })
})
