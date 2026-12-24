import type { TimeRange } from './range-between.ts'

/*
Where a track lies in the file, as a start and an end: all of it, however long. It is what the Track
view shows and plays until the user zooms in (GLOSSARY.md: Track window).
*/
export function trackExtent(track: { startSeconds: number; lengthSeconds: number }): TimeRange {
  return { startSeconds: track.startSeconds, endSeconds: track.startSeconds + track.lengthSeconds }
}
