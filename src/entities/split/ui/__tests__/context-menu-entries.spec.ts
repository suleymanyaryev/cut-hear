import { beforeEach, describe, it, expect, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { CircleSlash, Crosshair, FileDown, Merge, Trash2, Undo2 } from 'lucide-vue-next'

import type { UiMenuEntry } from '@/shared/ui/UiMenu.vue'
import { useSplitStore } from '../../model/split.ts'
import { splitMenu, trackMenu, type TrackExport } from '../context-menu-entries.ts'

// 80 s of even loudness, 50 ms a window: no gaps, so the only splits are the ones a test adds.
function openFile() {
  const curve = new Float32Array(1600).fill(-10)
  const store = useSplitStore()
  store.open(curve, { windowSeconds: 0.05, durationSeconds: 80 })
  return store
}

// Splits at 20 s, 40 s and 60 s: four tracks of 20 s each.
function fourTracks() {
  const store = openFile()
  for (const seconds of [20, 40, 60]) store.addSplitAt(seconds)
  return store
}

const idle: TrackExport = { exportTrack: () => {}, isExporting: false }

// What the menu reads top to bottom: each item's words, and a rule as `---`.
const words = (items: UiMenuEntry[]) =>
  items.map((entry) => (entry === 'separator' ? '---' : entry.label))

function itemOf(items: UiMenuEntry[], label: string) {
  const found = items.find((entry) => entry !== 'separator' && entry.label === label)
  if (found === undefined || found === 'separator') throw new Error(`no ${label} item`)
  return found
}

const splitSeconds = (store: ReturnType<typeof useSplitStore>) =>
  store.splits.map((split) => split.seconds)

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('splitMenu', () => {
  it('names the split by its time', () => {
    const store = fourTracks()

    expect(splitMenu(store.splits[1]!).label).toBe('Split at 0:00:40.00')
  })

  it('lists Select split, then Delete split behind a rule, as the danger', () => {
    const store = fourTracks()

    const { items } = splitMenu(store.splits[1]!)

    expect(words(items)).toEqual(['Select split', '---', 'Delete split'])
    expect(itemOf(items, 'Select split').icon).toBe(Crosshair)
    expect(itemOf(items, 'Delete split').icon).toBe(Trash2)
    expect(itemOf(items, 'Delete split').danger).toBe(true)
    expect(itemOf(items, 'Select split').danger).toBeUndefined()
  })

  it('changes nothing until an item is chosen', () => {
    const store = fourTracks()
    store.selectSplit(store.splits[0]!.id)

    splitMenu(store.splits[1]!)
    trackMenu(store.tracks[2]!, idle)

    expect(store.selectedSplit?.seconds).toBe(20)
    expect(store.view).toBe('split')
    expect(splitSeconds(store)).toEqual([20, 40, 60])
  })

  it('Select split selects the split and shows the Split view', () => {
    const store = fourTracks()
    store.selectTrack(store.tracks[0]!)

    itemOf(splitMenu(store.splits[1]!).items, 'Select split').select()

    expect(store.selectedSplit?.seconds).toBe(40)
    expect(store.view).toBe('split')
  })

  it('keeps both items enabled on the selected split', () => {
    const store = fourTracks()
    store.selectSplit(store.splits[1]!.id)

    const { items } = splitMenu(store.splits[1]!)

    expect(itemOf(items, 'Select split').disabled).toBeFalsy()
    expect(itemOf(items, 'Delete split').disabled).toBeFalsy()
  })

  it('Delete split deletes that split, whichever split is selected', () => {
    const store = fourTracks()
    store.selectSplit(store.splits[0]!.id)

    itemOf(splitMenu(store.splits[2]!).items, 'Delete split').select()

    expect(splitSeconds(store)).toEqual([20, 40])
    expect(store.selectedSplit?.seconds).toBe(20)
  })

  it('Delete split asks before it discards the selected track’s pending splits', () => {
    const store = fourTracks()
    store.selectTrack(store.tracks[1]!)
    store.addPendingSplit(30, false)

    itemOf(splitMenu(store.splits[0]!).items, 'Delete split').select()

    expect(store.discardQuestion).toEqual({ pendingCount: 1 })
    expect(splitSeconds(store)).toEqual([20, 40, 60])
  })
})

describe('trackMenu', () => {
  it('names the track by its number and its name', () => {
    const store = fourTracks()
    store.renameTrack(store.splits[0]!.id, 'Opening')

    expect(trackMenu(store.tracks[1]!, idle).label).toBe('Track 2 · Opening')
  })

  it('names an unnamed track as the rest of the app does', () => {
    const store = fourTracks()
    const track = store.tracks[2]!

    expect(trackMenu(track, idle).label).toBe(`Track 3 · ${track.name}`)
  })

  it('names a left-out track by its place in the file, as it has no export number', () => {
    const store = fourTracks()
    store.toggleLeftOut(store.splits[1]!.id)
    const track = store.tracks[2]!

    expect(trackMenu(track, idle).label).toBe(`Track 3 · ${track.placeName}`)
  })

  it('lists select, export and leave out, then Remove track behind a rule, as the danger', () => {
    const store = fourTracks()

    const { items } = trackMenu(store.tracks[1]!, idle)

    expect(words(items)).toEqual([
      'Select track',
      'Export track…',
      'Leave out of export',
      '---',
      'Remove track',
    ])
    expect(itemOf(items, 'Select track').icon).toBe(Crosshair)
    expect(itemOf(items, 'Export track…').icon).toBe(FileDown)
    expect(itemOf(items, 'Leave out of export').icon).toBe(CircleSlash)
    expect(itemOf(items, 'Remove track').icon).toBe(Merge)
    expect(itemOf(items, 'Remove track').danger).toBe(true)
    expect(items.every((entry) => entry === 'separator' || !entry.disabled)).toBe(true)
  })

  it('reads Bring back on a left-out track, in the same place', () => {
    const store = fourTracks()
    store.toggleLeftOut(store.splits[0]!.id)

    const { items } = trackMenu(store.tracks[1]!, idle)

    expect(words(items)).toEqual([
      'Select track',
      'Export track…',
      'Bring back',
      '---',
      'Remove track',
    ])
    expect(itemOf(items, 'Bring back').icon).toBe(Undo2)
  })

  it('Select track selects the track and shows the Track view', () => {
    const store = fourTracks()

    itemOf(trackMenu(store.tracks[2]!, idle).items, 'Select track').select()

    expect(store.selectedTrack?.number).toBe(3)
    expect(store.view).toBe('track')
  })

  it('Select track asks before it discards another track’s pending splits', () => {
    const store = fourTracks()
    store.selectTrack(store.tracks[1]!)
    store.addPendingSplit(30, false)

    itemOf(trackMenu(store.tracks[2]!, idle).items, 'Select track').select()

    expect(store.discardQuestion).toEqual({ pendingCount: 1 })
    expect(store.selectedTrack?.number).toBe(2)
  })

  it('Export track… hands the track to the caller and leaves the selection and the view', () => {
    const store = fourTracks()
    store.selectSplit(store.splits[0]!.id)
    const exportTrack = vi.fn()

    itemOf(
      trackMenu(store.tracks[2]!, { exportTrack, isExporting: false }).items,
      'Export track…',
    ).select()

    expect(exportTrack).toHaveBeenCalledExactlyOnceWith(store.tracks[2])
    expect(store.selectedSplit?.seconds).toBe(20)
    expect(store.view).toBe('split')
  })

  it('Leave out of export leaves the first track out, and Bring back brings it back', () => {
    const store = fourTracks()

    itemOf(trackMenu(store.tracks[0]!, idle).items, 'Leave out of export').select()
    expect(store.tracks[0]!.isLeftOut).toBe(true)
    expect(store.exportTrackCount).toBe(3)

    itemOf(trackMenu(store.tracks[0]!, idle).items, 'Bring back').select()
    expect(store.tracks[0]!.isLeftOut).toBe(false)
    expect(splitSeconds(store)).toEqual([20, 40, 60])
  })

  it('Leave out of export leaves a later track out, and no other', () => {
    const store = fourTracks()

    itemOf(trackMenu(store.tracks[2]!, idle).items, 'Leave out of export').select()

    expect(store.tracks.map((track) => track.isLeftOut)).toEqual([false, false, true, false])
  })

  it('Remove track on the first track deletes its one split', () => {
    const store = fourTracks()

    itemOf(trackMenu(store.tracks[0]!, idle).items, 'Remove track').select()

    expect(splitSeconds(store)).toEqual([40, 60])
  })

  it('Remove track on a middle track deletes the splits at both its ends', () => {
    const store = fourTracks()

    itemOf(trackMenu(store.tracks[1]!, idle).items, 'Remove track').select()

    expect(splitSeconds(store)).toEqual([60])
  })

  it('Remove track on the last track deletes its one split', () => {
    const store = fourTracks()

    itemOf(trackMenu(store.tracks[3]!, idle).items, 'Remove track').select()

    expect(splitSeconds(store)).toEqual([20, 40])
  })

  it('Remove track asks before it discards the selected track’s pending splits', () => {
    const store = fourTracks()
    store.selectTrack(store.tracks[1]!)
    store.addPendingSplit(30, false)

    itemOf(trackMenu(store.tracks[1]!, idle).items, 'Remove track').select()

    expect(store.discardQuestion).toEqual({ pendingCount: 1 })
    expect(splitSeconds(store)).toEqual([20, 40, 60])
  })

  it('keeps Remove track in the menu on the only track, disabled, and says why', () => {
    const store = openFile()

    const { items } = trackMenu(store.tracks[0]!, idle)
    const remove = itemOf(items, 'Remove track')

    expect(words(items).at(-1)).toBe('Remove track')
    expect(remove.disabled).toBe(true)
    expect(remove.reason).toBe('The only track cannot be removed')
  })

  it('disables Export track… on the selected track while it has pending splits', () => {
    const store = fourTracks()
    store.selectTrack(store.tracks[1]!)
    store.addPendingSplit(30, false)

    const exportItem = itemOf(trackMenu(store.tracks[1]!, idle).items, 'Export track…')

    expect(exportItem.disabled).toBe(true)
    expect(exportItem.reason).toBe('Apply or delete pending splits first')
  })

  it('leaves Export track… enabled on another track than the one with pending splits', () => {
    const store = fourTracks()
    store.selectTrack(store.tracks[1]!)
    store.addPendingSplit(30, false)

    const exportItem = itemOf(trackMenu(store.tracks[2]!, idle).items, 'Export track…')

    expect(exportItem.disabled).toBe(false)
    expect(exportItem.reason).toBeUndefined()
  })

  it('disables Export track… on every track while an export is running, and nothing else', () => {
    const store = fourTracks()

    const { items } = trackMenu(store.tracks[2]!, { exportTrack: () => {}, isExporting: true })
    const exportItem = itemOf(items, 'Export track…')

    expect(exportItem.disabled).toBe(true)
    expect(exportItem.reason).toBe('An export is running')
    expect(itemOf(items, 'Select track').disabled).toBeFalsy()
    expect(itemOf(items, 'Leave out of export').disabled).toBeFalsy()
    expect(itemOf(items, 'Remove track').disabled).toBe(false)
  })
})
