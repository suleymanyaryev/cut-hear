import { describe, expect, it, vi } from 'vitest'

import { drawLivePart } from '../draw-live-part.ts'
import { stretchAxis } from '../stretch-axis.ts'

// 10 s over 1,000 px: 100 px a second.
const AXIS = stretchAxis({ startSeconds: 10, endSeconds: 20 }, 1000)

function recordingContext() {
  const fillRect = vi.fn()
  return { fillRect, context: { fillRect } as unknown as CanvasRenderingContext2D }
}

describe('drawLivePart', () => {
  it('draws the band over the part, from the top to the bottom of the view', () => {
    const { context, fillRect } = recordingContext()

    drawLivePart(context, { startSeconds: 12, endSeconds: 15 }, AXIS, '#123', 320)

    expect(fillRect).toHaveBeenNthCalledWith(1, 200, 0, 300, 320)
  })

  it('draws nothing with no drag', () => {
    const { context, fillRect } = recordingContext()

    drawLivePart(context, null, AXIS, '#123', 320)

    expect(fillRect).not.toHaveBeenCalled()
  })
})
