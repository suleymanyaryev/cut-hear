import { partBetween, type TimeRange } from './range-between.ts'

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

/*
The steps after a drag across the stretch on show, from `anchorSeconds` to `pointerSeconds`: the part
it crossed follows that stretch and is the last. Null for a drag that is no step: a part under 1 s,
and the whole stretch, which is no change, so a sound that is on plays on.
*/
export function withPart(
  steps: Steps,
  anchorSeconds: number,
  pointerSeconds: number,
): Steps | null {
  const whole = stretchOnShow(steps)
  const part = whole && partBetween(anchorSeconds, pointerSeconds, whole)
  if (whole === null || part === null) return null
  if (part.startSeconds === whole.startSeconds && part.endSeconds === whole.endSeconds) return null
  const position = steps.position + 1
  return { stretches: [...steps.stretches.slice(0, position), part], position }
}

// The steps with the next stretch in `direction` on show, or null at that end of the list.
export function stepped({ stretches, position }: Steps, direction: StepDirection): Steps | null {
  const next = position + direction
  return stretches[next] === undefined ? null : { stretches, position: next }
}
