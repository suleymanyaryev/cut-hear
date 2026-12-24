import type { TimeRange } from '@/entities/split/lib/range-between.ts'
import { drawRangeOverlay } from '@/shared/lib/canvas/draw-range-overlay.ts'
import type { StretchAxis } from './stretch-axis.ts'

/*
The band over the part being dragged across, on the axis of the stretch on show: the whole-file
view's band, as tall as the view, or nothing with no drag. A view draws it over its lands and under
its split lines.
*/
export function drawLivePart(
  context: CanvasRenderingContext2D,
  livePart: TimeRange | null,
  axis: StretchAxis,
  color: string,
  height: number,
) {
  if (livePart === null) return
  const part = { left: axis.toX(livePart.startSeconds), right: axis.toX(livePart.endSeconds) }
  drawRangeOverlay(context, part, color, 0, height)
}
