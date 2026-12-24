// DESIGN.md: the range's overlay is ink at 10 % with 1 px edges.
const FILL_ALPHA = 0.1
const EDGE_WIDTH = 1

/*
The range's overlay (GLOSSARY.md, Range), held or still being dragged out: a light band between
`left` and `right`, in the canvas's pixels, with an opaque edge centred on each end. A view draws it
over its lands and under its split lines, so the splits inside it stay readable.
*/
export function drawRangeOverlay(
  context: CanvasRenderingContext2D,
  { left, right }: { left: number; right: number },
  color: string,
  top: number,
  height: number,
) {
  context.fillStyle = color
  context.globalAlpha = FILL_ALPHA
  context.fillRect(left, top, right - left, height)
  context.globalAlpha = 1
  context.fillRect(left - EDGE_WIDTH / 2, top, EDGE_WIDTH, height)
  context.fillRect(right - EDGE_WIDTH / 2, top, EDGE_WIDTH, height)
}
