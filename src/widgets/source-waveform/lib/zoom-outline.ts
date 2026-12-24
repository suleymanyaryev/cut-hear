import { ZOOM_WINDOW_SECONDS } from '@/entities/split/config/zoom-window.ts'
import type { TimeRange } from '@/entities/split/lib/range-between.ts'
import type { PanelView } from '@/entities/split/model/split.ts'
import { timeToX } from '@/shared/lib/canvas/time-axis.ts'

export interface ZoomOutline {
  left: number
  right: number
}

/*
The zoom window as a horizontal extent on the whole-file canvas. Near the file's ends the window
reaches past 0 s or the duration (the zoom view shows that part as empty ground), but the outline
is clipped to the canvas so it never draws outside it.
*/
export function zoomOutline(
  centreSeconds: number,
  windowSeconds: number,
  durationSeconds: number,
  width: number,
): ZoomOutline {
  const half = windowSeconds / 2
  return {
    left: Math.max(0, timeToX(centreSeconds - half, durationSeconds, width)),
    right: Math.min(width, timeToX(centreSeconds + half, durationSeconds, width)),
  }
}

// What the zoom panel shows, as the split store has it.
export interface PanelShown {
  view: PanelView
  zoomCentreSeconds: number
  trackWindow: TimeRange | null
}

/*
The horizontal extent of what the zoom panel shows: the zoom window in the Split view, the track
window in the Track view. Null in the Range view, where the range's overlay is the only outline.
*/
export function shownOutline(
  { view, zoomCentreSeconds, trackWindow }: PanelShown,
  durationSeconds: number,
  width: number,
): ZoomOutline | null {
  if (view === 'split') {
    return zoomOutline(zoomCentreSeconds, ZOOM_WINDOW_SECONDS, durationSeconds, width)
  }
  if (view === 'range' || trackWindow === null) return null
  return {
    left: timeToX(trackWindow.startSeconds, durationSeconds, width),
    right: timeToX(trackWindow.endSeconds, durationSeconds, width),
  }
}
