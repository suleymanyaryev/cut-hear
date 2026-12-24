import { describe, it, expect } from 'vitest'

import { isTimeWithin, partBetween, rangeBetween } from '../range-between.ts'

// A file of one hour.
const DURATION = 3600

describe('rangeBetween', () => {
  it('runs from the anchor to the pointer when the drag goes right', () => {
    expect(rangeBetween(100, 160, DURATION)).toEqual({ startSeconds: 100, endSeconds: 160 })
  })

  it('puts the earlier time first when the drag goes left', () => {
    expect(rangeBetween(160, 100, DURATION)).toEqual({ startSeconds: 100, endSeconds: 160 })
  })

  it('holds the range to the start of the file', () => {
    expect(rangeBetween(30, -50, DURATION)).toEqual({ startSeconds: 0, endSeconds: 30 })
  })

  it('holds the range to the end of the file', () => {
    expect(rangeBetween(3500, 4000, DURATION)).toEqual({ startSeconds: 3500, endSeconds: 3600 })
  })

  it('holds an anchor outside the file to the file too', () => {
    expect(rangeBetween(-5, 20, DURATION)).toEqual({ startSeconds: 0, endSeconds: 20 })
  })

  it('stops growing at 10 min from the anchor, to the right', () => {
    expect(rangeBetween(1000, 2500, DURATION)).toEqual({ startSeconds: 1000, endSeconds: 1600 })
  })

  it('stops growing at 10 min from the anchor, to the left', () => {
    expect(rangeBetween(2000, 100, DURATION)).toEqual({ startSeconds: 1400, endSeconds: 2000 })
  })

  it('keeps a range of exactly 1 s', () => {
    expect(rangeBetween(10, 11, DURATION)).toEqual({ startSeconds: 10, endSeconds: 11 })
  })

  it('refuses a range under 1 s, which is a click', () => {
    expect(rangeBetween(10, 10.5, DURATION)).toBeNull()
    expect(rangeBetween(10, 10, DURATION)).toBeNull()
  })

  it('refuses a range that the file ends cut under 1 s', () => {
    expect(rangeBetween(3599.5, 4000, DURATION)).toBeNull()
  })

  it('refuses any range in a file under 1 s', () => {
    expect(rangeBetween(0, 0.8, 0.8)).toBeNull()
  })
})

describe('partBetween', () => {
  const whole = { startSeconds: 100, endSeconds: 1500 }

  it('is the part between the two times, earlier first, with no 10 min limit', () => {
    expect(partBetween(1400, 200, whole)).toEqual({ startSeconds: 200, endSeconds: 1400 })
  })

  it('is held to the whole at both ends', () => {
    expect(partBetween(50, 2000, whole)).toEqual(whole)
  })

  it('is none under 1 s, counting only what lies in the whole', () => {
    expect(partBetween(200, 201, whole)).toEqual({ startSeconds: 200, endSeconds: 201 })
    expect(partBetween(200, 200.9, whole)).toBeNull()
    expect(partBetween(1499.5, 1600, whole)).toBeNull()
  })
})

describe('isTimeWithin', () => {
  it('counts the two ends in', () => {
    const stretch = { startSeconds: 10, endSeconds: 20 }

    expect([9.99, 10, 15, 20, 20.01].map((seconds) => isTimeWithin(seconds, stretch))).toEqual([
      false,
      true,
      true,
      true,
      false,
    ])
  })
})
