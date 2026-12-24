import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { useSourceFileStore } from '@/entities/source-file/model/source-file.ts'
import { useSplitStore } from '@/entities/split/model/split.ts'
import SourceWaveform from '../SourceWaveform.vue'

/*
The wiring of the right-click menu only: which menu a right-click opens, and what Export does. The
canvas draws nothing in jsdom, and the pixel maths has its own specs beside `lib/`.
*/

// A menu renders into document.body, so a view left mounted would leave its menu to the next test.
enableAutoUnmount(afterEach)

// 100 s at 50 ms per window: loud, a 2 s silence from 20 s, loud, a 2 s silence from 70.5 s, loud.
function curveWithTwoGaps() {
  const curve = new Float32Array(2000).fill(-10)
  curve.fill(-70, 400, 440)
  curve.fill(-70, 1410, 1450)
  return curve
}

/*
A 100 s file on a canvas 1000 px wide, so 1 s is 10 px: the splits at 21 s and 71.5 s have their
lines at 210 px and 715 px.
*/
function mountView(isExporting = false) {
  useSourceFileStore().durationSeconds = 100
  const split = useSplitStore()
  split.open(curveWithTwoGaps(), { windowSeconds: 0.05, durationSeconds: 100 })
  split.findSplits()
  const wrapper = mount(SourceWaveform, { props: { isExporting }, attachTo: document.body })
  return { split, wrapper }
}

// The menu renders into document.body, outside the wrapper.
const menu = () => document.querySelector('[role="menu"]')
const menuLabel = () => menu()?.firstElementChild?.textContent.trim()
const menuItems = () => [...document.querySelectorAll('[role="menuitem"]')]

function itemNamed(label: string) {
  const item = menuItems().find((candidate) => candidate.textContent.includes(label))
  if (!item) throw new Error(`no ${label} item`)
  return item
}

async function rightClickAt(wrapper: ReturnType<typeof mount>, x: number) {
  await wrapper.get('canvas').trigger('contextmenu', { clientX: x, clientY: 60 })
  await flushPromises()
}

// 40 s, between the two splits: in track 2.
const IN_TRACK_2_X = 400

// jsdom has no PointerEvent: a mouse event of that name at 40 s, with the pointer's id.
function pointerEvent(type: 'pointerdown' | 'pointerup') {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    clientX: IN_TRACK_2_X,
  })
  Object.defineProperty(event, 'pointerId', { value: 1 })
  return event
}

describe('SourceWaveform', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    // jsdom measures nothing: the canvas is 1000 px wide and starts at the page's left edge.
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 1000, 120),
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('the right-click menu', () => {
    it('opens the split menu near a split’s line, as far as a left click reaches', async () => {
      const { split, wrapper } = mountView()

      // 5 px past the line of the split at 21 s.
      await rightClickAt(wrapper, 215)

      expect(menuLabel()).toBe('Split at 0:00:21.00')
      expect(menuItems().map((item) => item.textContent.trim())).toEqual([
        'Select split',
        'Delete split',
      ])
      // Looking at a menu changes nothing: detection selected track 1.
      expect(split.selectedSplit).toBeNull()
      expect(split.selectedTrack?.number).toBe(1)
    })

    it('opens the menu of the track under the pointer elsewhere', async () => {
      const { split, wrapper } = mountView()
      const zoomCentre = split.zoomCentreSeconds

      await rightClickAt(wrapper, IN_TRACK_2_X)

      expect(menuLabel()).toBe('Track 2 · 02')
      expect(menuItems().map((item) => item.textContent.trim())).toEqual([
        'Select track',
        'Export track…',
        'Leave out of export',
        'Remove track',
      ])
      expect(split.selectedTrack?.number).toBe(1)
      expect(split.zoomCentreSeconds).toBe(zoomCentre)
    })

    it('opens the first and the last track’s menu outside the splits', async () => {
      const { wrapper } = mountView()

      await rightClickAt(wrapper, 20)
      expect(menuLabel()).toBe('Track 1 · 01')

      menu()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await flushPromises()
      await rightClickAt(wrapper, 990)
      expect(menuLabel()).toBe('Track 3 · 03')
    })

    it('acts on the split it opened for', async () => {
      const { split, wrapper } = mountView()
      await rightClickAt(wrapper, 715)

      itemNamed('Select split').dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await flushPromises()

      expect(split.selectedSplit?.seconds).toBe(71.5)
      expect(split.view).toBe('split')
    })

    it('emits the track from Export track…, and selects nothing', async () => {
      const { split, wrapper } = mountView()
      await rightClickAt(wrapper, IN_TRACK_2_X)

      itemNamed('Export track…').dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await flushPromises()

      const emitted = wrapper.emitted('exportTrack')
      expect(emitted).toHaveLength(1)
      expect(emitted?.[0]?.[0]).toMatchObject({ number: 2, startSeconds: 21 })
      expect(split.selectedTrack?.number).toBe(1)
    })

    it('has Export track… off, with the reason, while the page says an export is running', async () => {
      const { wrapper } = mountView(true)

      await rightClickAt(wrapper, IN_TRACK_2_X)

      const item = itemNamed('Export track…')
      expect(item.getAttribute('aria-disabled')).toBe('true')
      expect(item.querySelector('[data-reason]')?.textContent.trim()).toBe('An export is running')
    })

    it('drops a press in progress, so a Ctrl+click on macOS is no click and no range', async () => {
      const { split, wrapper } = mountView()
      const canvas = wrapper.get('canvas')
      // jsdom has no pointer capture, which the press asks for.
      canvas.element.setPointerCapture = () => {}
      const zoomCentre = split.zoomCentreSeconds

      // macOS sends the left press first, then `contextmenu`, then the release.
      canvas.element.dispatchEvent(pointerEvent('pointerdown'))
      await rightClickAt(wrapper, IN_TRACK_2_X)
      canvas.element.dispatchEvent(pointerEvent('pointerup'))

      expect(menuLabel()).toBe('Track 2 · 02')
      expect(split.zoomCentreSeconds).toBe(zoomCentre)
      expect(split.range).toBeNull()
    })
  })
})
