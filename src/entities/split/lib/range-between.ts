import { MAXIMUM_RANGE_SECONDS, MINIMUM_RANGE_SECONDS } from '../config/range-limits.ts'

export interface TimeRange {
  startSeconds: number
  endSeconds: number
}

// A range of exactly the minimum can sit an ulp under it after the pixel maths.
const LIMIT_TOLERANCE = 1e-9

/*
The part of `whole` a drag from `anchorSeconds` (where the press began) to `pointerSeconds` takes
in, whichever way the drag goes. Both times are held to `whole`, so a part is never larger than what
it is taken from, and it is null under 1 s: too short to look at or to hear. The live band and the
split store both use this, so what the user sees while dragging is what they get.
*/
export function partBetween(
  anchorSeconds: number,
  pointerSeconds: number,
  whole: TimeRange,
): TimeRange | null {
  const anchor = Math.min(Math.max(anchorSeconds, whole.startSeconds), whole.endSeconds)
  const pointer = Math.min(Math.max(pointerSeconds, whole.startSeconds), whole.endSeconds)
  const startSeconds = Math.min(anchor, pointer)
  const endSeconds = Math.max(anchor, pointer)
  return endSeconds - startSeconds < MINIMUM_RANGE_SECONDS - LIMIT_TOLERANCE
    ? null
    : { startSeconds, endSeconds }
}

// Whether a time lies in a stretch, its two ends included.
export function isTimeWithin(seconds: number, { startSeconds, endSeconds }: TimeRange) {
  return seconds >= startSeconds && seconds <= endSeconds
}

/*
The range a drag from `anchorSeconds` (where the press began) to `pointerSeconds` makes. It is held
to the file's start and end and to 10 min from the anchor, whichever way the drag goes, and it is
null under 1 s: that is a click. The whole-file view draws it live from this, and the split store
holds the one it returns, so the overlay and the range never disagree.
*/
export function rangeBetween(
  anchorSeconds: number,
  pointerSeconds: number,
  durationSeconds: number,
): TimeRange | null {
  const anchor = Math.min(Math.max(anchorSeconds, 0), durationSeconds)
  // The part of the file within 10 min of the anchor: the most this drag can take in.
  return partBetween(anchor, pointerSeconds, {
    startSeconds: Math.max(0, anchor - MAXIMUM_RANGE_SECONDS),
    endSeconds: Math.min(durationSeconds, anchor + MAXIMUM_RANGE_SECONDS),
  })
}
