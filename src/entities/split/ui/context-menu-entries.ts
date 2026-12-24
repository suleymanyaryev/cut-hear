import { CircleSlash, Crosshair, FileDown, Merge, Trash2, Undo2 } from 'lucide-vue-next'

import { formatHundredths } from '@/shared/lib/time/format-hundredths.ts'
import type { UiMenuEntry } from '@/shared/ui/UiMenu.vue'
import { useSplitStore, type Split, type Track } from '../model/split.ts'

/*
The right-click menus of a split and of a track: their words, order, icons and disabled rules, in
one place for every view that opens them (the whole-file view and the track strip). Each item calls
the split store's own action, so it does exactly what the same action does elsewhere: the discard
question comes the same way.
*/

// What `UiContextMenu` shows: the row that names the target, then the items.
export interface ContextMenu {
  label: string
  items: UiMenuEntry[]
}

// The one item the split store cannot do itself: the single export belongs to the track strip.
export interface TrackExport {
  // Opens the single export for the track.
  exportTrack: (track: Track) => void
  // Whether an export holds the lock: a second one cannot start.
  isExporting: boolean
}

// The menu of a split: select it, or delete it. Both stay enabled on the selected split.
export function splitMenu(split: Split): ContextMenu {
  const store = useSplitStore()
  return {
    label: `Split at ${formatHundredths(split.seconds)}`,
    items: [
      { label: 'Select split', icon: Crosshair, select: () => store.selectSplit(split.id) },
      'separator',
      {
        label: 'Delete split',
        icon: Trash2,
        danger: true,
        select: () => store.deleteSplit(split.id),
      },
    ],
  }
}

/*
Why Export track… cannot run on this track now, or null when it can. The selected track's pending
splits are about to change it, so they are applied or deleted first; any other track exports as it
is. The pending splits come first, as on the player bar's Export button.
*/
function exportBlockedReason(track: Track, isExporting: boolean) {
  const store = useSplitStore()
  if (store.isTrackSelected(track) && store.pendingSplits.length > 0)
    return 'Apply or delete pending splits first'
  return isExporting ? 'An export is running' : null
}

/*
The menu of a track: select it, export it alone, leave it out of the export or bring it back, and
remove it (GLOSSARY.md: Track removal). Leaving out and removing are two items: one changes what the
export writes, the other changes the splits.
*/
export function trackMenu(track: Track, { exportTrack, isExporting }: TrackExport): ContextMenu {
  const store = useSplitStore()
  const exportReason = exportBlockedReason(track, isExporting)
  // With no splits the file is one track, and there is no neighbour to merge it into.
  const isOnlyTrack = store.splits.length === 0
  // A left-out track has no export number, so its name is its place in the file, as on the strip.
  const name = track.isLeftOut ? track.placeName : track.name
  return {
    label: `Track ${track.number} · ${name}`,
    items: [
      { label: 'Select track', icon: Crosshair, select: () => store.selectTrack(track) },
      {
        label: 'Export track…',
        icon: FileDown,
        disabled: exportReason !== null,
        reason: exportReason ?? undefined,
        select: () => exportTrack(track),
      },
      // One item does both, as the X key does. On a duplicate, bringing back dismisses its match.
      {
        label: track.isLeftOut ? 'Bring back' : 'Leave out of export',
        icon: track.isLeftOut ? Undo2 : CircleSlash,
        select: () => store.toggleLeftOut(track.startSplit?.id ?? null),
      },
      'separator',
      {
        label: 'Remove track',
        icon: Merge,
        danger: true,
        disabled: isOnlyTrack,
        reason: isOnlyTrack ? 'The only track cannot be removed' : undefined,
        select: () => store.removeTrack(track),
      },
    ],
  }
}
