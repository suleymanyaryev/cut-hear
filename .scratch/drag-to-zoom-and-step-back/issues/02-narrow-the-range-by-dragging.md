# 02: Narrow the range by dragging in the Range view

**What to build:** In the Range view, a drag across part of the range makes that part the range, and the panel stretches it across itself. It can be done again inside the result, down to 1 s. The whole-file view's overlay shrinks with the range, and playing, the mark, "Add split" and the single export all work on the narrower range. There is no way back yet: stepping comes in ticket 04, so the store needs only an action that narrows the range. See the spec beside this folder: user stories 1 to 5, 13 to 20, 22, 24 to 26, 28, 31 and 32.

**Blocked by:** 01

**Status:** resolved

- [x] A drag across part of the Range view replaces the range with that part; the panel shows it stretched and the whole-file view's overlay matches it.
- [x] A second and a third drag narrow further each time.
- [x] While dragging, the same band as on the whole-file view follows the pointer, held to the panel's edges when the pointer leaves it.
- [x] A drag that ends shorter than 1 s changes nothing and places no mark.
- [x] Escape, or a lost pointer, during a drag cancels it with nothing changed.
- [x] A press that moves under 4 px places the mark, on release and not on press. A drag places no mark.
- [x] A press within 6 px of the playhead still drags the playhead and never narrows.
- [x] A double-click does what it does today.
- [x] After narrowing, the playhead stays where it was if it is inside the new range, and goes to the range's start if it was outside.
- [x] After narrowing, a mark outside the new range is dropped and a mark inside it stays.
- [x] Narrowing while sound plays stops it; the next play plays the narrower range.
- [x] A fresh range dragged out on the whole-file view still clears the mark and the playhead's place, as today.
- [x] The single export of the range writes the narrower range.
- [x] The split store's spec, the player's spec and the Range view's spec cover the rules above.
- [x] `CHANGELOG.md` has a line for the change.
