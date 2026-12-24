# Drag to zoom in the Range and Track views, and step back

Status: ready-for-agent

GitHub issue 35. Vocabulary is in `GLOSSARY.md`; this spec adds **Track window** and **Step**, widens **Range** and changes **Track view** and **Selected track** (see Further Notes). It amends ADR 0002.

## Problem Statement

The Range view and the Track view always stretch their whole subject across the panel. A long track or a 10 min range then shows too little detail for me to judge one spot: I cannot tell whether a quiet moment inside a track is a missed split, and I cannot look closely at one part of a range. The only way to look closer is to drag out a new range on the small whole-file view, where a few pixels are many seconds. And once I have looked closer there is no way back to what I was looking at before.

## Solution

In the Range view and the Track view I drag across the part I want to see, and the panel stretches that part across itself. I can do it again inside the result, as deep as 1 s.

- In the **Range view** the drag narrows the **range** itself: the whole-file view's overlay shrinks with it, and playing, the mark, adding a split and the single export all work on the narrower range.
- In the **Track view** the drag sets the **track window**: the part of the selected track that the view shows and plays. The track stays selected, pending splits are placed as before, and the whole-file view outlines the track window.

Each drag leaves a **step** behind. Ctrl/Cmd+Z steps back to the stretch shown before, Ctrl/Cmd+Shift+Z steps forward again, and a Back and a Forward button in the panel do the same. Each of the two views keeps its own steps. The Split view is unchanged.

## User Stories

### Narrowing the range

1. As a user listening to a range, I want to drag across part of the Range view, so that this part becomes the range and fills the panel.
2. As a user, I want the whole-file view's range overlay to shrink to the narrower range, so that I always see which stretch of the file I am in.
3. As a user, I want playing, the playhead, the mark and "Add split" to work on the narrower range, so that narrowing is all I need to do to examine a spot.
4. As a user, I want the single export of the range to write the narrower range, so that what I export is what I see.
5. As a user, I want to drag again inside a narrowed range, so that I can go as deep as I need, with no fixed number of levels.

### Zooming the Track view

6. As a user reviewing a track, I want to drag across part of the Track view, so that this part fills the panel and I can look for missing splits in it.
7. As a user, I want the track to stay selected while the Track view is zoomed, so that the track list, the track strip and the title still show which track I am in.
8. As a user, I want the whole-file view to outline the track window and not the whole track, so that the outline always matches what the panel shows.
9. As a user, I want a click in a zoomed Track view to place the mark at the time under the pointer, so that a pending split lands where I see it.
10. As a user, I want pending splits outside the track window to stay pending, so that zooming never loses a spot I marked.
11. As a user, I want pending splits to be applied all together whatever the track window shows, so that zooming does not change what "apply" does.
12. As a user, I want to drag again inside a zoomed Track view, so that I can go deeper.

### The drag itself

13. As a user, I want a light ink band with 1 px edges to follow my pointer while I drag, as on the whole-file view, so that I see what I am taking in before I let go.
14. As a user, I want the drag to keep working when my pointer leaves the panel, held to the panel's edges, so that I can reach the very start or end of the stretch.
15. As a user, I want a press that moves less than 4 px to stay a click that places the mark, so that placing a mark works as before.
16. As a user, I want the mark to appear when I let go and not when I press, so that a drag does not leave a stray mark behind.
17. As a user, I want a drag to place no mark, so that zooming and marking never happen in one gesture.
18. As a user, I want a drag shorter than 1 s to change nothing, so that a shaky pointer does not make a useless stretch.
19. As a user, I want Escape during a drag to cancel it, so that I can back out without changing anything.
20. As a user, I want a press within 6 px of the playhead to keep dragging the playhead, so that moving the playhead never zooms.
21. As a user, I want a press within 6 px of a pending split in the Track view to keep selecting it, so that picking a pending split never zooms.
22. As a user, I want a double-click to keep what it does today, so that seeking and opening a split are unchanged.
23. As a user, I want a drag in the Split view to keep moving the playhead or the split, so that the Split view behaves as before.

### What is left outside

24. As a user, I want the playhead to stay where it is when it is inside the new stretch, so that I do not lose my place when I zoom around it.
25. As a user, I want the playhead to go to the start of the new stretch when it was outside, so that play starts from something I can see.
26. As a user, I want a mark outside the new stretch to be dropped, so that "Add split" never acts on a spot I cannot see.
27. As a user, I want a selected pending split outside the track window to be let go but kept pending, so that keys never move a pending split I cannot see.
28. As a user, I want the zoom never to be refused because of what falls outside, so that the drag always does what I asked.

### Playing

29. As a user, I want play in a zoomed Track view to start at the playhead and stop at the track window's end, so that I hear what I see.
30. As a user, I want Home and the playhead's slider to work within the stretch on show, so that the keys match the picture.
31. As a user, I want the sound to stop when the stretch changes by a drag or a step, so that I never hear a stretch I am no longer shown.
32. As a user, I want the next play after a change to simply work, so that I do not have to think about decoding.

### Stepping back and forward

33. As a user, I want Ctrl/Cmd+Z to put back the stretch shown before my last drag, so that I can zoom in without fear of losing my view.
34. As a user, I want to press it again and again, down to the first range or the whole track, so that I can walk all the way out.
35. As a user, I want Ctrl/Cmd+Shift+Z to go forward again after stepping back, so that a step back too many costs nothing.
36. As a user, I want a new drag after stepping back to discard the steps ahead, as a browser's history does, so that forward never leads somewhere surprising.
37. As a user, I want the keys to act on the view on show, so that they never change a view I am not looking at.
38. As a user, I want each view to keep its own steps when I switch views, so that coming back to a view I can still step back in it.
39. As a user, I want the keys to do nothing in the Split view, so that nothing happens out of sight.
40. As a user, I want Ctrl/Cmd+Z inside a track name field to undo my typing there, so that the browser's own undo still works.
41. As a user, I want the keys to stay quiet while a menu or a dialog is open, so that they follow the same rule as every other page key.
42. As a user, I want stepping back to restore the stretch only, leaving the playhead and the mark where they are, so that stepping is predictable.
43. As a user, I want stepping forward to treat the playhead, the mark and a selected pending split as a drag does, so that nothing is left outside the stretch on show.
44. As a user, I want a Back and a Forward button in the panel once the view has a step, so that I can see that the view is zoomed and get back without knowing the key.
45. As a user, I want each button disabled at its end of the steps, so that I know when there is nowhere further to go.
46. As a user, I want no buttons in a view that was never zoomed, so that the panel stays as quiet as today.
47. As a user, I want the buttons to say Back and Forward, never Undo or Redo, so that I do not expect them to take back a split or a name.

### Starting over

48. As a user, I want a fresh drag on the whole-file view to start the range's steps anew, so that Ctrl/Cmd+Z never returns to a range from before it.
49. As a user, I want selecting another track to show it whole, so that a zoom never carries over to a track it was not made for.
50. As a user, I want the track window dropped when the selected track's ends move or a track removal merges it, so that the window never points outside its track.
51. As a user, I want applying pending splits to leave the Track view as it does today, so that the zoom ends with the track it belonged to.
52. As a user, I want loading another source file to clear every step, so that nothing from the last file remains.

### Finding out

53. As a user, I want the shortcuts dialog to list the drag, Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z under the Range view and the Track view, so that I can discover them.

## Implementation Decisions

### State and rules (the split entity)

- The **track window** and both views' steps live in the split store, beside the range. Both the zoom panel and the whole-file view read them, and one widget cannot import another.
- The steps of one view are a list of stretches and a position in it. The stretch on show is the entry at the position. Stepping back and forward move the position; a drag cuts the list after the position and appends. The list has no length cap: a step is two numbers.
- The list handling is one small hand-written module used for both views, so the rule is written once and is readable on its own.
- The range's list: a drag on the whole-file view replaces the whole list with the new range as its only entry. A drag in the Range view appends. The range itself stays the single source: it is the entry at the position.
- The track's list: its first entry is the whole selected track. It is rebuilt on the store's existing event "the selected track changes, or its ends move", the same event that already clears the track mark and the pending splits.
- The store offers these actions: narrow the range, set the track window, step back, step forward. The last two act on the view on show and do nothing in the Split view. It exposes whether a step back and a step forward are possible, and whether the view on show has any step.
- Narrowing and zooming refuse a stretch under 1 s, with the range's existing minimum. The stretch is held to the stretch on show, so it can only get smaller.
- What is left outside is decided in the store for the mark and the selected pending split: after a drag or a step forward, a mark outside the new stretch is cleared and a selected pending split outside the track window is deselected. A step back clears nothing. Today's rule that any change of the range clears the mark is replaced by this one for narrowing and stepping; a fresh range from the whole-file view still clears it.

### The player

- The player's extent for the Track view becomes the track window. Everything bounded by the extent follows without further change: play's end, seek, Home, the slider's values and the x-to-time axis.
- A change of the stretch still stops the sound and releases the decoded sound. The playhead's place is no longer always cleared: inside the new stretch it is kept, outside it goes to the start.
- No reuse of decoded sound: the next play decodes the stretch on show.

### The views

- The drag logic that the whole-file view uses moves from that widget to the shared canvas library, unchanged in behaviour, and the Range view and the Track view use it too.
- Order of a press in the Range and Track views: the playhead's 6 px grab, then (Track view) the pending split's 6 px hit, then the shared drag. The shared drag's click places the mark, on release; its commit narrows the range or sets the track window. A refused commit under 1 s does nothing and places no mark, which differs from the whole-file view, where a refused drag counts as a click.
- While dragging, both views draw the band the whole-file view draws; the band's drawing is shared so the three look the same.
- Escape cancels a drag in progress before it does anything else.
- The whole-file view's outline of what the panel shows uses the track window in the Track view.
- Back and Forward buttons from the kit sit in the panel's title row, rendered only while the view on show has a step, each disabled at its end. Read `DESIGN.md` before placing them.

### Keys

- The page keys take two modifier combinations, Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z, and still ignore every other Ctrl/Cmd/Alt combination. The existing early return for text fields, open menus and dialogs stays in front of them.
- The keys are registered by the view on show, as ADR 0002 requires. ADR 0002 is amended: its statement that modifier keys are left alone gets these two exceptions and the reason.
- The shortcuts dialog's handwritten list gains the drag and the two keys under the Range view and the Track view.

### Learning first

- No concept note: the feature holds no audio idea. The steps module, the drag and the band are hand-written with why-comments, as the learnable parts.

## Testing Decisions

A good test here drives the public surface (a store action, a pointer or key event on a mounted view) and checks what the user would see or what another module reads: the range, the track window, the mark, the playhead's place, whether a button is there. It does not look at the steps list's inner shape.

No new seam is needed; every rule lands on one that has a spec today:

- **The split store** (highest seam for the rules): narrowing, zooming, the 1 s floor, stepping back and forward to both ends, a new drag discarding the steps ahead, a whole-file drag restarting the range's steps, the track window dropped on the selected-track event, what is cleared outside, nothing cleared on a step back, the reset. Prior art: the store's existing spec for the range, the mark and pending splits.
- **The player**: the Track view's extent is the track window; a change of stretch stops the sound; the playhead is kept inside and moved to the start outside. Prior art: the player's spec for a range change.
- **The Range view and the Track view**: a drag calls the right action, a short press places the mark on release, a press on the playhead or a pending split does not zoom, Escape cancels, the buttons appear, disable and act. Prior art: the two views' specs.
- **The shared drag**: its spec moves with it; add the Escape cancel if it is handled there.
- **The page keys**: the two combinations are taken, other modifier combinations are not, and neither fires in a text field, a menu or a dialog. Prior art: the page keys' spec.
- **The whole-file view's outline**: the track window in the Track view. Prior art: the outline's spec.
- **The shortcuts dialog**: the new rows. Prior art: its spec.

The steps module gets no spec of its own unless a rule cannot be reached through the store.

The canvas drag in a real browser is checked once by hand, headless, through the `playwright-cli` skill: drag in each view, three levels deep, both keys, the buttons, a track name field. No new e2e spec.

## Out of Scope

- Undo and redo of edits (splits, track names, left-out tracks, matches). It gets its own issue, where it is decided whether one key walks steps and edits in one line.
- Ctrl+Y as a second key for stepping forward.
- A "whole track" button; Back, or selecting the track again, gets there.
- Reusing decoded sound across a narrowing or a step.
- Finer peaks under about 3 s. The bars come from the whole-file 10 ms peaks, so under 3 s each peak repeats over several bars. Recomputing peaks from decoded samples is a milestone of its own, with a concept note.
- Any change to the Split view or to the loudness view.
- Drawing the selected track's own outline beside the track window on the whole-file view.

## Further Notes

- Glossary, already updated: **Track window** and **Step** are new; **Range** may also be narrowed in the Range view and there is only ever one; **Track view** shows the track window; **Selected track** no longer says "heard end to end". The UI and the code say "step back" and "step forward", never "undo" or "redo".
- The Range view "narrows the range"; "zoom in" is kept for the Track view, because the Range view has no window apart from the range.
- A user-visible change: add a `CHANGELOG.md` line, and run the `finish-feature` skill before the commit.
- The issue's eight open questions are all answered above: histories per view and for steps only; step forward included; Back and Forward buttons; play follows the track window; the 4 px and 6 px rules; things outside are moved, dropped or let go; decode again; the track window dropped with its track.
