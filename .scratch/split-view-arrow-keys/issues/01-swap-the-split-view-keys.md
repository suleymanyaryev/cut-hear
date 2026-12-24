# 01: Split view: the arrows move the playhead, `,` / `.` move the selected split

**What to build:** In the Split view the two key pairs trade places, so that going forward and backward is the arrows in every view. Left and Right move the playhead 100 ms, with Shift 1 s, and a held key steps again. `,` and `.` move the selected split 10 ms earlier or later, with Shift 100 ms, and a held key moves it again. Each action keeps the step and the limits it has today; only the keys change. The shortcuts dialog's Split view section shows the new keys, with each action's row where it was, and the changelog says what changed. The Track view and the Range view answer to the same keys as before. The spec is `../spec.md` (GitHub issue #33).

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] In the Split view, Right moves the playhead 100 ms forward and Shift+Right 1 s; Left the same, backward.
- [x] A held arrow steps the playhead again, and the playhead stops at the audition's edges.
- [x] In the Split view, `.` moves the selected split 10 ms later and Shift+`.` 100 ms; `,` the same, earlier.
- [x] A held `,` or `.` moves the selected split again, and the split stops at the edge of the zoom window.
- [x] The arrows no longer move the selected split, and `,` / `.` no longer move the playhead.
- [x] `,` / `.` are matched by the physical key: Shift works whatever character it makes of them, and a layout that types other letters there still moves the split. The reason is a comment beside the key table.
- [x] With no split selected, both pairs do nothing and are left to the browser; with Ctrl, Cmd or Alt they are the browser's.
- [x] An arrow pressed on the focused split handle moves the playhead, not the split; `,` / `.` move the split from there. This is intended: the keys are the page's (ADR 0002), as Home already is.
- [x] A slider or segmented control outside the view that was reached with Tab keeps the arrows, as in the other views; after a drag of a slider with the mouse the arrows are the view's again.
- [x] `[` / `]`, `{` / `}`, Space, Home, K, Delete and Backspace do what they did.
- [x] The Track view and the Range view answer to the same keys as before, and their specs pass unchanged.
- [x] The shortcuts dialog's Split view section lists Left / Right for the playhead and `,` / `.` for the selected split, each row in its old place.
- [x] `CHANGELOG.md` has one line under Unreleased, Changed.
- [x] Tried in headless Chrome on the committed `bursts.m4a` fixture: the arrows moved the playhead, `,` / `.` moved the split, and the dialog showed the new rows.
