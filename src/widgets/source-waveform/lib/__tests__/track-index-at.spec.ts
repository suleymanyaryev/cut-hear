import { describe, it, expect } from 'vitest'

import { trackIndexAt } from '../track-index-at.ts'

// Splits at 20 s, 40 s and 60 s: four tracks.
const SPLITS = [20, 40, 60]

describe('trackIndexAt', () => {
  it('is the first track before the first split', () => {
    expect(trackIndexAt(0, SPLITS)).toBe(0)
    expect(trackIndexAt(19.99, SPLITS)).toBe(0)
  })

  it('is the track between two splits', () => {
    expect(trackIndexAt(30, SPLITS)).toBe(1)
    expect(trackIndexAt(59.5, SPLITS)).toBe(2)
  })

  it('is the last track after the last split', () => {
    expect(trackIndexAt(75, SPLITS)).toBe(3)
  })

  it('gives a time exactly on a split to the track that starts there', () => {
    expect(trackIndexAt(20, SPLITS)).toBe(1)
    expect(trackIndexAt(60, SPLITS)).toBe(3)
  })

  it('is the one track of a file with no splits', () => {
    expect(trackIndexAt(0, [])).toBe(0)
    expect(trackIndexAt(33, [])).toBe(0)
  })

  it('keeps a time outside the file in the first or the last track', () => {
    expect(trackIndexAt(-1, SPLITS)).toBe(0)
    expect(trackIndexAt(1000, SPLITS)).toBe(3)
  })
})
