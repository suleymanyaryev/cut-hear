import { useSplitStore } from '@/entities/split/model/split.ts'
import { stepKeyDirection } from '@/shared/lib/keyboard/use-page-keys.ts'
import { roundToMillisecond } from '@/shared/lib/time/round-to-millisecond.ts'
import { usePlayerStore } from '../model/player.ts'

// Left and Right move the playhead 1 s, with Shift 10 s.
const STEP_SECONDS = 1
const SHIFT_STEP_SECONDS = 10

/*
The keys the Range view and the Track view share. On the player's playhead: Space plays or pauses,
Home takes the playhead back to the start, Left and Right move it. On the stretch on show: Ctrl/Cmd+Z
steps back and Ctrl/Cmd+Shift+Z forward (GLOSSARY.md: Step). A view asks `isStretchKeyActedOn`
first and then its own keys, and still registers its page keys and says `acted` itself (ADR 0002).
It answers true only for a key it used, so any other key is left to the view, or to the browser. A
held Space is taken but ignored, so it does not start and stop the sound over and over, and a held
step key takes one step.
*/
export function useStretchKeys() {
  const player = usePlayerStore()
  const split = useSplitStore()
  // Whether the last press of a step key stepped, which its repeats go by.
  let hasStepped = false

  function moveBy(direction: -1 | 1, isShifted: boolean) {
    const step = isShifted ? SHIFT_STEP_SECONDS : STEP_SECONDS
    player.seek(roundToMillisecond((player.playheadSeconds() ?? 0) + direction * step))
  }

  /*
  With no step to take the key is left to the browser. The repeats of a press that stepped are taken
  even at the end of the steps: the browser's own undo would act on the last name typed.
  */
  function isStepTaken(direction: -1 | 1, isRepeat: boolean) {
    if (!isRepeat) hasStepped = direction === -1 ? split.stepBack() : split.stepForward()
    return hasStepped
  }

  function isStretchKeyActedOn(event: KeyboardEvent) {
    const direction = stepKeyDirection(event)
    if (direction !== null) return isStepTaken(direction, event.repeat)
    switch (event.key) {
      case ' ': {
        if (!event.repeat) player.toggle()
        return true
      }
      case 'Home': {
        player.backToStart()
        return true
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        moveBy(event.key === 'ArrowLeft' ? -1 : 1, event.shiftKey)
        return true
      }
      default: {
        return false
      }
    }
  }

  return { isStretchKeyActedOn }
}
