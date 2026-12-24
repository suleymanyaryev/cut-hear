import { watch } from 'vue'

import { stretchAxis } from './stretch-axis.ts'
import { usePlayheadDrag } from './use-playhead-drag.ts'
import { useStretchDrag, type StretchDragSource } from './use-stretch-drag.ts'

/*
The two drags of the Range view and the Track view, joined so that only one is ever on: the playhead
along the stretch (`use-playhead-drag.ts`), and the drag across it (`use-stretch-drag.ts`). A move, a
release and a cancel go to both, since only the one that is on acts on them.

What a press means is the view's to say, in its own `onPointerDown`: it asks `tryGrabPlayhead`
first, then its own hits, calling `forgetPress` for one it takes, and hands what is left to
`startPress`.
*/
export function useStretchPointer(source: StretchDragSource) {
  const playheadDrag = usePlayheadDrag(() => stretchAxis(source.extent(), source.width()))
  const stretchDrag = useStretchDrag(source)

  // Another stretch on show, by a step say: the pointer took hold of a spot on the old one, so both drags end.
  watch([() => source.extent()?.startSeconds, () => source.extent()?.endSeconds], () => {
    playheadDrag.onPointerEnd()
    stretchDrag.letGo()
  })

  // A second finger can take the playhead during a drag across the stretch: only one drag goes on.
  function tryGrabPlayhead(event: PointerEvent) {
    if (!playheadDrag.tryGrab(event)) return false
    stretchDrag.forgetPress()
    return true
  }

  function onPointerMove(event: PointerEvent) {
    playheadDrag.onPointerMove(event)
    stretchDrag.onPointerMove(event)
  }

  function onPointerUp(event: PointerEvent) {
    playheadDrag.onPointerEnd()
    stretchDrag.onPointerUp(event)
  }

  // The browser took the pointer away: both drags end, and the stretch on show stays as it was.
  function onPointerCancel() {
    playheadDrag.onPointerEnd()
    stretchDrag.onPointerCancel()
  }

  return {
    overPlayhead: playheadDrag.overPlayhead,
    dragging: playheadDrag.dragging,
    livePart: stretchDrag.livePart,
    tryGrabPlayhead,
    startPress: stretchDrag.onPointerDown,
    forgetPress: stretchDrag.forgetPress,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    isDragKeyActedOn: stretchDrag.isDragKeyActedOn,
    endedInDrag: stretchDrag.endedInDrag,
  }
}
