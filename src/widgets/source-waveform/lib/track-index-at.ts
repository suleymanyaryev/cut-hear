/*
Which track holds a time, as its index among the tracks: 0 for the first track. `splitSeconds` are
the splits' times in order, and split k is where track k + 1 starts, so the answer is how many
splits lie at or before the time. A time exactly on a split belongs to the track that starts there,
and a time outside the file to the first or the last track.
*/
export function trackIndexAt(seconds: number, splitSeconds: readonly number[]): number {
  let index = 0
  for (const splitTime of splitSeconds) {
    // The splits are in order: once one is later than the time, the rest are too.
    if (splitTime > seconds) break
    index += 1
  }
  return index
}
