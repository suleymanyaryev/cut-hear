import type { TimeRange } from './range-between.ts'

// Which way a step goes: -1 is back, 1 is forward.
export type StepDirection = -1 | 1

/*
The steps of one view (GLOSSARY.md: Step): every stretch it showed, the widest first, and the
position of the one on show. It works like a browser's history. Stepping back only moves the
position, so the stretches after it are still there to step forward to. A new stretch goes in right
after the position and cuts off what came after: forward never leads to a stretch the user turned
away from.

The functions below never change the steps they are given but return new ones, so the store
replaces its steps in one go and no watcher sees them half changed. The list has no length limit,
since a step is only two numbers.
*/
export interface Steps {
  stretches: readonly TimeRange[]
  position: number
}

// Steps that start at `stretch`, with nowhere to step to yet.
export function stepsFrom(stretch: TimeRange): Steps {
  return { stretches: [stretch], position: 0 }
}

export function stretchOnShow({ stretches, position }: Steps): TimeRange | null {
  return stretches[position] ?? null
}

// The steps after the user drags out `stretch`: it follows the one on show and is the last.
export function withStretch({ stretches, position }: Steps, stretch: TimeRange): Steps {
  return { stretches: [...stretches.slice(0, position + 1), stretch], position: position + 1 }
}

// The steps with the next stretch in `direction` on show, or null at that end of the list.
export function stepped({ stretches, position }: Steps, direction: StepDirection): Steps | null {
  const next = position + direction
  return stretches[next] === undefined ? null : { stretches, position: next }
}
