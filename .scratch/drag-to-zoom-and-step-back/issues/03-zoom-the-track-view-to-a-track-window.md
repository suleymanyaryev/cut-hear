# 03: Zoom the Track view to a track window

**What to build:** In the Track view, a drag across part of the selected track sets the track window: the part of the track the view shows and plays. The track stays selected, pending splits are placed and applied as before, and the whole-file view outlines the track window. It can be done again inside the result, down to 1 s. There is no way back yet except selecting the track again: stepping comes in ticket 04, so the store needs only the track window and an action that sets it. See the spec beside this folder: user stories 6 to 21, 24 to 32 and 49 to 51.

**Blocked by:** 01

Ticket 02 does not gate this one, but both change the split store, the player and the same press handling in the two views: do 02 first and follow its pattern, not side by side.

**Status:** ready-for-agent

- [ ] A drag across part of the Track view stretches that part across the panel; the track is still selected in the track list, the track strip and the title.
- [ ] A second and a third drag zoom further each time.
- [ ] The whole-file view outlines the track window, not the whole track.
- [ ] The band, the 1 s floor, Escape and the 4 px click rule behave as in the Range view (ticket 02): the mark is placed on release, and a drag places none.
- [ ] A press within 6 px of the playhead still drags the playhead, and a press within 6 px of a pending split still selects it; neither zooms.
- [ ] In a zoomed Track view, a click places the mark, and a pending split lands, at the time under the pointer.
- [ ] Play starts at the playhead and stops at the track window's end; Home and the playhead's slider work within the track window.
- [ ] After a zoom, the playhead stays if it is inside the track window and goes to its start if it was outside; a mark outside is dropped.
- [ ] After a zoom, a selected pending split outside the track window is let go but stays pending. Pending splits outside are not drawn, and applying applies them all.
- [ ] Zooming while sound plays stops it; the next play plays the track window.
- [ ] Selecting another track shows it whole.
- [ ] Moving one of the selected track's end splits, or a track removal that merges it, drops the track window and shows the track whole.
- [ ] Applying pending splits leaves the Track view as it does today.
- [ ] The Split view behaves as before.
- [ ] The split store's spec, the player's spec, the Track view's spec and the whole-file outline's spec cover the rules above.
- [ ] `CHANGELOG.md` has a line for the change.
