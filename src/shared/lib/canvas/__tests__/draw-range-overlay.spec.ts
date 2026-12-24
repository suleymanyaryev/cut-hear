import { describe, it, expect } from 'vitest'

import { drawRangeOverlay } from '../draw-range-overlay.ts'

// jsdom has no canvas, so this records what the drawing asks of the 2D context.
function recordingContext() {
  const filled: { fillStyle: string; alpha: number; rect: [number, number, number, number] }[] = []
  const context = {
    fillStyle: '',
    globalAlpha: 1,
    fillRect: (x: number, y: number, width: number, height: number) => {
      filled.push({
        fillStyle: context.fillStyle,
        alpha: context.globalAlpha,
        rect: [x, y, width, height],
      })
    },
  }
  return { context: context as unknown as CanvasRenderingContext2D, filled }
}

describe('drawRangeOverlay', () => {
  it('fills the range at 10 % and draws an opaque 1 px edge centred on each end', () => {
    const { context, filled } = recordingContext()

    drawRangeOverlay(context, { left: 100, right: 250 }, '#123', 22, 98)

    expect(filled).toEqual([
      { fillStyle: '#123', alpha: 0.1, rect: [100, 22, 150, 98] },
      { fillStyle: '#123', alpha: 1, rect: [99.5, 22, 1, 98] },
      { fillStyle: '#123', alpha: 1, rect: [249.5, 22, 1, 98] },
    ])
  })

  it('leaves the context opaque for what is drawn over it', () => {
    const { context } = recordingContext()

    drawRangeOverlay(context, { left: 100, right: 250 }, '#123', 0, 160)

    expect(context.globalAlpha).toBe(1)
  })
})
