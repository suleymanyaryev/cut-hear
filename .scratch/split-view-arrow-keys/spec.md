# Split view: the arrows move the playhead, `,` / `.` move the selected split

Status: resolved

GitHub issue #33; this spec settles its two open questions. Vocabulary is in `GLOSSARY.md`, and this work adds no term. The keys belong to the view on show, as ADR 0002 records. Related: #2 gave the Split view its movable playhead, #4 gave `[` / `]`.

## Problem Statement

In the Track view and the Range view, Left and Right move the playhead. In the Split view the same keys move the selected split, and the playhead is on `,` / `.` instead. So when I go forward and backward through the sound, the key I press depends on the view on show, and in the Split view my habit from the other two views edits a split when I only meant to listen.

## Solution

In the Split view the two key pairs trade places. Left and Right move the playhead, as they do in the other two views, and `,` / `.` move the selected split. Each action keeps the step it has today: the playhead moves 100 ms, with Shift 1 s, and the split moves 10 ms, with Shift 100 ms. Nothing else about the keys changes, and the shortcuts dialog shows the new keys.

## User Stories

### The playhead on the arrows

1. As a reviewer, I want Right in the Split view to move the playhead 100 ms forward, so that going forward is the same key in every view.
2. As a reviewer, I want Left in the Split view to move the playhead 100 ms back, so that going backward is the same key in every view.
3. As a reviewer, I want Shift+Right and Shift+Left to move the playhead 1 s, so that I can cross the audition quickly.
4. As a reviewer, I want a held arrow to step the playhead again and again, so that I can sweep it by keyboard as I do today with `,` / `.`.
5. As a reviewer, I want the playhead to stop at the edges of the audition when I step it with the arrows, as it stops today, so that it never leaves what I can hear.
6. As a reviewer, I want the arrows to leave the selected split where it is, so that listening never edits anything.
7. As a reviewer, I want the arrows not to scroll the page while they move the playhead, so that the view stays put.
8. As a reviewer, I want the arrows to do nothing in the Split view when no split is selected, as `,` / `.` do nothing today, so that a key never acts on a playhead that is not there.
9. As a reviewer, I want the arrows to work the same whether the audition is playing, paused or stopped, as `,` / `.` do today, so that the swap changes only the key.
10. As a reviewer, I want an arrow pressed with Ctrl, Cmd or Alt to stay the browser's, so that the browser's own shortcuts still work.

### The selected split on `,` / `.`

11. As a reviewer, I want `.` in the Split view to move the selected split 10 ms later, so that I can still place the cut by keyboard.
12. As a reviewer, I want `,` in the Split view to move the selected split 10 ms earlier.
13. As a reviewer, I want Shift with `,` / `.` to move the selected split 100 ms, so that I keep the coarse step.
14. As a reviewer, I want a held `,` or `.` to keep moving the selected split, as a held arrow does today, so that a larger correction is one press.
15. As a reviewer, I want the selected split to stop at the edge of the zoom window when I move it with `,` / `.`, as it stops today.
16. As a reviewer, I want the slider value and the handle to follow the selected split when `,` / `.` move it, as they follow it today.
17. As a reviewer, I want `,` / `.` to leave the playhead where it is, so that the two pairs never do each other's work.
18. As a reviewer, I want `,` / `.` to do nothing when no split is selected, so that the keys are left to the browser.
19. As a reviewer on a layout where Shift turns `,` / `.` into `<` / `>`, I want the Shift step to work all the same, so that the coarse step does not depend on my layout.
20. As a reviewer on a Russian or similar layout, where those two keys type other letters, I want the same two physical keys to move the selected split, so that I need not switch layout.
21. As a reviewer, I want `,` / `.` pressed with Ctrl, Cmd or Alt to stay the browser's.
22. As a reviewer, I want `,` / `.` typed into a track's name to be text, so that naming a track never moves a split.

### What stays as it is

23. As a reviewer, I want Left and Right in the Track view and the Range view to move the playhead 1 s, with Shift 10 s, as before.
24. As a reviewer, I want `,` / `.` to do nothing in the Track view and the Range view, as before, so that this change is the Split view's alone.
25. As a reviewer, I want `[` / `]` and `{` / `}` to select splits as before, so that stepping between splits is untouched.
26. As a reviewer, I want Space, Home, K, Delete and Backspace in the Split view to do what they do today.
27. As a keyboard user, I want a slider or a segmented control I reached with Tab to keep the arrows for itself in the Split view, as it does in the other views, so that I can still set the volume, the play speed, the loudness settings and the panel's view by keyboard.
28. As a reviewer, I want the arrows to move the playhead while a button has the focus, so that clicking a button does not take the keys away.
29. As a reviewer, I want no key to reach the Split view while a dialog is open, as today.

### The shortcuts dialog

30. As a reviewer, I want the shortcuts dialog's Split view section to say that Left / Right move the playhead 100 ms (Shift: 1 s), so that the dialog tells the truth.
31. As a reviewer, I want that section to say that `,` / `.` move the selected split 10 ms (Shift: 100 ms).
32. As a reviewer, I want each action's row to stay where it is in the section, with the split's row among the edit rows and the playhead's row beside Space and Home, so that the section reads as before with only the keys changed.
33. As a reviewer, I want the Track view and Range view sections of the dialog unchanged.

### The changelog

34. As a user reading the changelog, I want one line saying that the Split view's arrows now move the playhead and `,` / `.` move the selected split, so that I know why my keys changed.

## Implementation Decisions

- The change is in the Split view's key handler alone: the two pairs trade their actions. The step sizes, the playhead's limits, the split's limits and the "no selected split, no action" rule stay as they are.
- `,` / `.` are matched by the physical key (the Comma and Period keys), not by the character typed. Shift makes `<` / `>` of them on most layouts and other layouts type other letters there, so a match on the character would lose the Shift step or the keys themselves. This is the convention `[` / `]` already follow. The reason is written as a comment beside the key table.
- The arrows are matched by the typed key, as today: an arrow key is the same on every layout.
- Both pairs act on a repeat. A held arrow sweeps the playhead; a held `,` / `.` keeps moving the selected split.
- The swap is clean: no alias period in which the old keys still work, and no on-screen hint beyond the shortcuts dialog and the changelog. A reviewer with the old habit moves the playhead instead of the split, which edits nothing.
- The page-key rules do not change. A focused slider or segmented control outside the view keeps the arrows, so with one of them focused the arrows do not move the playhead; `,` / `.` are kept by no control and still move the selected split. The Split view's own handle stays exempt, as today.
- The keys the Track view and the Range view share are not touched.
- The shortcuts dialog's rows are written by hand: the two Split view rows keep their positions and their wording of the action, and trade their key text.
- No glossary change and no ADR: the work adds no term, and ADR 0002 already covers whose keys these are. No concept note: the change teaches no audio idea.
- `CHANGELOG.md` gets one line in the same commit.

## Testing Decisions

- A good test presses a key on the page and reads what the user would see: the selected split's time, the playhead's time, whether the browser's own action was kept off. It does not look at which function ran or how the key table is shaped.
- One seam, the existing one: the mounted Split view with keydown events dispatched on the document, as the Split view's spec does today. Its two groups of cases, the split's keys and the playhead's keys, trade keys:
  - The split's cases (10 ms, Shift 100 ms, the slider and handle follow, stops at the edge of the zoom window, no scroll) press the Comma and Period keys. They gain the layout cases the playhead has today: Shift whatever character it makes, a Russian layout, and a key with Ctrl, Cmd or Alt left to the browser.
  - The playhead's cases (100 ms, Shift 1 s, a held key steps again, stops at the audition's edges, no scroll, the split stays) press Left and Right.
  - Two new cases say what no longer happens: an arrow leaves the selected split's time alone, and `,` / `.` leave the playhead alone.
  - Other cases in that spec that press an arrow to move a split, or `.` to move the playhead, as a step towards something else, switch to the new key.
- The shortcuts dialog's spec checks the Split view section's text for the new rows; the dialog's rows are data, so the mounted dialog is the seam there.
- The review page's spec presses these keys in the Split view too (after Add split, Delete split, Apply, a drag of the play speed slider, a click in the track list): those cases switch to the new key.
- An arrow pressed on the Split view's focused handle moves the playhead, not the split, though the handle is a slider whose value is the split's time. Home already goes to the playhead from there; one new case records it.
- The Track view's, the Range view's and the shared stretch keys' specs must pass unchanged: that is the test that those views did not change.
- No e2e: the unit specs cover every behaviour here.

## Out of Scope

- `,` / `.` in the Track view and the Range view (moving the mark or a selected pending split). They stay free.
- Giving the Split view the 1 s / 10 s playhead steps of the other views.
- Any change to `[` / `]`, `{` / `}` or the other Split view keys.
- Any change to which focused control keeps the arrows. A slider already gives the focus back after a drag with the mouse, so only a slider reached with Tab keeps them.

## Further Notes

- Decisions from the grilling on issue #33: physical-key match for `,` / `.`; the other views' `,` / `.` left free; the repeat kept for the split's keys; a clean swap; the dialog's rows keep their positions; the focus rule kept as is (option 1 of three).
