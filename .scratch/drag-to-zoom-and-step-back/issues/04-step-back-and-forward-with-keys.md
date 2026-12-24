# 04: Step back and forward with Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z

**What to build:** Each drag in the Range view or the Track view leaves a step behind. Ctrl/Cmd+Z steps back to the stretch shown before, down to the first range or the whole track, and Ctrl/Cmd+Shift+Z steps forward again. The keys act on the view on show, and each of the two views keeps its own steps. The steps of a view are a list of stretches and a position in it, handled by one small hand-written module used for both views, with why-comments: it is one of the feature's learnable parts. This ticket also amends ADR 0002, which says modifier keys are left alone. See the spec beside this folder: user stories 33 to 43, 48 and 52, and "State and rules" and "Keys".

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [ ] Ctrl/Cmd+Z puts back the stretch shown before the last drag; pressed again, the one before that, down to the first range in the Range view and the whole track in the Track view.
- [ ] Ctrl/Cmd+Shift+Z goes forward again after a step back, up to the last drag.
- [ ] A new drag after stepping back discards the steps ahead.
- [ ] The keys act on the view on show: after narrowing the range, zooming a track and switching back to the Range view, Ctrl/Cmd+Z steps the range back and leaves the track window alone.
- [ ] Each view's steps survive switching to another view and back.
- [ ] In the Split view the keys do nothing.
- [ ] Ctrl/Cmd+Z inside a track name field undoes typing there and steps nothing; the keys also stay quiet while a menu or a dialog is open.
- [ ] Every other Ctrl/Cmd/Alt combination is still left alone by the page keys.
- [ ] A step back restores the stretch only: the playhead and the mark stay where they are, and nothing dropped comes back.
- [ ] A step forward treats the playhead, the mark and a selected pending split as a drag does (tickets 02 and 03).
- [ ] A step while sound plays stops it.
- [ ] After a fresh range is dragged out on the whole-file view, Ctrl/Cmd+Z does not go back to an earlier range.
- [ ] The Track view's steps are dropped whenever the track window is (ticket 03), and loading another source file clears every step.
- [ ] The store exposes whether a step back and a step forward are possible in the view on show, and whether that view has any step, for ticket 05.
- [ ] ADR 0002 names the two combinations as exceptions, with the reason.
- [ ] The split store's spec and the page keys' spec cover the rules above; the steps module is tested through the store.
- [ ] `CHANGELOG.md` has a line for the change.
