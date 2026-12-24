import { describe, it, expect } from 'vitest'

import { trackExtent } from '../track-extent.ts'

const track = (startSeconds: number, lengthSeconds: number) => ({ startSeconds, lengthSeconds })

describe('trackExtent', () => {
  it('runs from the track’s start to its end', () => {
    expect(trackExtent(track(180.93, 109.09))).toEqual({ startSeconds: 180.93, endSeconds: 290.02 })
  })

  it('is the whole file for a track with no split', () => {
    expect(trackExtent(track(0, 42))).toEqual({ startSeconds: 0, endSeconds: 42 })
  })
})
