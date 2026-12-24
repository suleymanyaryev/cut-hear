import { partBetween, type TimeRange } from '@/entities/split/lib/range-between.ts'
import { useRangeDrag } from '@/shared/lib/canvas/use-range-drag.ts'
import { zoomXToTime } from '@/shared/lib/canvas/zoom-axis.ts'
import { rangeWindow } from './range-window.ts'

export interface StretchDragSource {
  // The stretch the view shows, end to end, or null with nothing on show.
  extent: () => TimeRange | null
  // The view's width in pixels.
  width: () => number
  // Shows the part dragged across. The store has the last word, and may refuse it.
  show: (anchorSeconds: number, pointerSeconds: number) => void
  // What a click at `x` does in the view: place the mark, say.
  click: (x: number) => void
}

/*
A drag across a view that stretches one stretch over its whole width: the part it crosses is what
the view shows next. It is the whole-file view's drag (`use-range-drag.ts`) with two differences.
The part is held to the stretch on show, so it only gets smaller. And a drag that ends too short is
no click: the user meant to look closer, so it must not leave a mark behind.

The view asks its own hits first (the playhead) and hands on only the presses that are left. It asks
`isDragKeyActedOn` before its other keys, so Escape first lets go of a drag, and calls `letGo` when
another stretch comes on show, since the press was made on the old one. And it asks
`endedInDrag` before it acts on a double-click: a click with a drag from the same spot right after it
is a double-click to the browser, though the user made none.
*/
export function useStretchDrag({ extent, width, show, click }: StretchDragSource) {
  // Whether the last press went on to a drag, finished or cancelled.
  let isLastPressDrag = false

  /*
  Not rounded to 10 ms like a mark: the panel's edge must give the stretch's own end, which seldom
  lies on that grid.
  */
  function timeAt(x: number) {
    const stretch = extent()
    if (stretch === null) return 0
    const { centreSeconds, windowSeconds } = rangeWindow(stretch)
    return zoomXToTime(x, centreSeconds, windowSeconds, width())
  }

  const drag = useRangeDrag({
    timeAt,
    rangeBetween: (anchorSeconds, pointerSeconds) => {
      const stretch = extent()
      return stretch && partBetween(anchorSeconds, pointerSeconds, stretch)
    },
    commit: (anchorSeconds, pointerSeconds) => {
      isLastPressDrag = true
      show(anchorSeconds, pointerSeconds)
      // Always taken, a refused part too: false would make the drag a click.
      return true
    },
    click,
  })

  function onPointerDown(event: PointerEvent) {
    isLastPressDrag = false
    drag.onPointerDown(event)
  }

  // For a press that is the view's own: whatever drag there was is over.
  function forgetPress() {
    isLastPressDrag = false
    drag.cancelPress()
  }

  // Lets go of a press or a drag, whose release then does nothing. Whether there was one.
  function letGo() {
    if (!drag.cancelPress()) return false
    isLastPressDrag = true
    return true
  }

  // Escape lets go of a press or a drag; with none it is not the drag's key.
  function isDragKeyActedOn(event: KeyboardEvent) {
    return event.key === 'Escape' && letGo()
  }

  return {
    livePart: drag.liveRange,
    onPointerDown,
    onPointerMove: drag.onPointerMove,
    onPointerUp: drag.onPointerUp,
    onPointerCancel: drag.onPointerCancel,
    forgetPress,
    letGo,
    isDragKeyActedOn,
    endedInDrag: () => isLastPressDrag,
  }
}
