# A right-click menu for splits and tracks

Status: ready-for-agent

GitHub issue 34. Vocabulary is in `GLOSSARY.md`; this spec adds **Whole-file view** and **Track strip** (see Further Notes). It stays within ADR 0001 and ADR 0002.

## Problem Statement

The whole-file view and the track strip are where I see every split and every track at once, but I cannot act on one from there. To delete a split I first select it and then find the button in the Split view. To remove a track, leave it out or export it alone I first select it and then go to the Track view, the track list or the player bar. Between two splits on the whole-file view I cannot even select the track: a click there moves the zoom window. A right-click gets the browser's own menu, which does nothing for me.

## Solution

A right-click on a split or on a track, in the whole-file view or in the track strip, opens a menu of what can be done with it. The menu names its target in its first row, so I know what it is about without anything being selected.

- **On a split:** Select split, then Delete split.
- **On a track:** Select track, Export track…, Leave out of export (Bring back on a left-out track), then Remove track.

Each item does exactly what the same action does elsewhere in the app. Opening the menu changes nothing, and Escape or a click outside closes it and changes nothing. The left click and the drag on both views work as before.

## User Stories

### Opening the menu

1. As a user, I want a right-click on a split's line in the whole-file view to open that split's menu, so that I can act on the split where I see it.
2. As a user, I want a right-click between two splits in the whole-file view to open the menu of the track under the pointer, so that I can act on a track without finding it elsewhere.
3. As a user, I want a right-click before the first split or after the last one to open the menu of the first or the last track, so that every part of the waveform belongs to something.
4. As a user, I want the right-click to reach a split from as far as the left click does, so that both buttons agree on what is under the pointer.
5. As a user, I want a right-click in the number band above the waveform to count like one on the waveform under it, so that there is no dead strip.
6. As a user, I want a right-click on a split in the track strip to open the same split menu, so that the two views behave alike.
7. As a user, I want a right-click on a block in the track strip to open the same track menu, its border included, so that a narrow block is still easy to hit.
8. As a user, I want a right-click inside the range or inside the zoom window's outline to open the menu of the split or track under the pointer, so that an overlay never hides the menu.
9. As a macOS user, I want a Ctrl+click to open the menu and do nothing else, so that it does not also move the zoom window, select a split or start a drag.
10. As a keyboard user, I want Shift+F10 or the Menu key on a split or a block of the track strip to open its menu, so that every item is reachable without a mouse.
11. As a user, I want the app's menu in place of the browser's on these two views, so that a right-click there is never wasted.

### What the menu shows

12. As a user, I want the menu's first row to name its target ("Split at 12:34", "Track 5 · its name"), so that I see what the menu is about although nothing is selected.
13. As a user, I want opening the menu to leave the selection, the view and the sound alone, so that looking at a menu costs nothing.
14. As a user, I want the destructive item last, behind a rule and in rust, so that I do not hit it by accident.
15. As a user, I want every item to carry an icon, the same one the action has elsewhere, so that I recognise it.
16. As a user, I want the items worded as the rest of the app words them (Delete split, Remove track, Export track…), so that I do not wonder whether they differ.

### Split items

17. As a user, I want Select split to select the split and show the Split view, so that I can move and audition it.
18. As a user, I want Delete split to delete that split whichever split or track is selected, so that I need not select it first.
19. As a user, I want Delete split to ask before it discards pending splits, as the Split view's button does, so that the menu cannot lose my work silently.

### Track items

20. As a user, I want Select track to select the track and show the Track view, so that I can reach a track from the whole-file view, where a left click cannot.
21. As a user, I want Select track to ask before it discards pending splits of another track, so that it behaves like a click on a block.
22. As a user, I want Export track… to open the single export's name dialog for that track, whichever track is selected, so that I can export one track without selecting it.
23. As a user, I want Export track… to leave the selection and the view as they are, so that exporting one track does not move me away from what I was reviewing.
24. As a user, I want the line that says where the file was saved to show in the Split view too, so that an export from the menu is always confirmed.
25. As a user, I want Leave out of export to leave the track out, so that the export skips it while it stays in the review.
26. As a user, I want the item to read Bring back on a left-out track, so that one place does both, as the `X` key does.
27. As a user, I want Bring back on a duplicate to dismiss its match, so that it does what the `X` key does there.
28. As a user, I want Remove track on a middle track to delete the splits at both its ends, so that it merges into its neighbours.
29. As a user, I want Remove track on the first or the last track to delete its one split, so that it merges into its single neighbour.
30. As a user, I want Remove track to ask before it discards pending splits, as the Track view's button does.
31. As a user, I want Remove track and Leave out of export to be two items, so that I never confuse changing the splits with changing what the export writes.

### Items that cannot apply

32. As a user, I want an item that cannot apply to stay in the menu, disabled, so that the menu keeps its shape.
33. As a user, I want a disabled item to say why in a second, muted line, so that I know what to do about it with the mouse or the keyboard.
34. As a user with one track, I want Remove track disabled with "The only track cannot be removed".
35. As a user with pending splits in the selected track, I want Export track… on that track disabled with "Apply or delete pending splits first", so that I do not export a track that is about to change.
36. As a user, I want Export track… disabled with "An export is running" while an export holds the lock, so that a choice is never ignored silently.

### Closing the menu

37. As a user, I want Escape to close the menu and change nothing.
38. As a user, I want a click outside the menu to close it and do nothing else, so that the closing click does not also move the zoom window or select something.
39. As a user, I want choosing an item to close the menu.
40. As a user, I want the page's keys to stay off while the menu is open, so that Space or Delete does not act behind it.
41. As a user, I want the view's keys to work again once the menu is closed, without clicking anywhere first.
42. As a user, I want a drag across the whole-file view to mark out a range after a menu was opened and closed, so that the menu never breaks the drag.

### Finding out about it

43. As a user, I want the shortcuts dialog to list the right-click under "Whole-file view" and to say the track strip has the same menus.

## Implementation Decisions

### The kit

- A new kit component, `UiContextMenu`, wraps Reka UI's context menu. It wraps the element it serves (the whole-file canvas, the track strip) and opens at the pointer.
- It takes the same entry list as `UiMenu` and shares its look: the surface, the border, the item height, danger, the separator and the disabled state. The shared look lives in one place, not in two class strings.
- It is modal, unlike `UiMenu`: a click outside closes it and reaches nothing under it.
- It has a label row, a plain line of text above the items, for the target's name.
- The entry type gains an optional `reason`. A disabled item with a reason shows it as a second, muted line under its label, in `UiMenu` as well. A disabled item without one looks as today.
- The wrapped element decides what the menu is about when the `contextmenu` event arrives, and hands the entries to the menu. When nothing is hit, the menu does not open.
- Opening by keyboard and the long press come from Reka UI's trigger. Nothing is built for touch.

### The item list

- One plain function in the `split` entity builds the entries for a split and for a track. Both widgets call it, so the words, the order, the icons and the disabled rules exist once.
- It reads the split store for what is disabled and what the last item reads, and calls the store's existing actions: selecting a split, deleting a split, selecting a track, track removal and toggling left out. No new store action.
- Export is the one item it cannot do itself: it takes an "export this track" callback and whether an export is running. The track strip passes its own single export. The whole-file view emits the track to the review page, which opens the single export.
- No `features` slice: the shared UI is a kit component and the shared list is data about a split or a track (ADR 0001).

**Split menu:** label, Select split (Crosshair), separator, Delete split (Trash2, danger).

**Track menu:** label, Select track (Crosshair), Export track… (FileDown), Leave out of export (CircleSlash) or Bring back (Undo2), separator, Remove track (Merge, danger).

**Disabled, each with its reason:**

| Item          | When                                                      | Reason                               |
| ------------- | --------------------------------------------------------- | ------------------------------------ |
| Remove track  | The source file has no splits                             | The only track cannot be removed     |
| Export track… | The track is the selected track and it has pending splits | Apply or delete pending splits first |
| Export track… | An export holds the lock                                  | An export is running                 |

Select split and Select track stay enabled on what is already selected.

### The whole-file view

- The target comes from the pointer's x only. The split hit test the left click uses, with the same reach, is tried first; a miss is the track that holds the time under the pointer.
- Finding the track under an x is a new hand-written `lib` function beside the view's other maths.
- On `contextmenu` the view drops any press in progress through the range drag's existing cancel, so a Ctrl+click on macOS opens the menu and nothing else.
- The range drag keeps ignoring every button but the left one.

### The track strip

- The target is the split item or the block under the pointer. A block's border counts as the block.
- The strip's left click and its focus handling are unchanged.

### The review page

- It opens the single export for the track the whole-file view emits.
- The line that says where a single export was saved shows in every view. What dismisses it is unchanged.

### Docs in the same change

- DESIGN.md: the context menu, the reason line, and Crosshair, CircleSlash and Undo2 added to the icon set.
- The shortcuts dialog: one row under "Whole-file view", "Right-click a split or a track" / "Open its menu; the track strip has the same menus".
- CHANGELOG.md: one line.
- No concept note and no stop before code: the feature teaches no audio idea.

## Testing Decisions

A good test here drives what the user does (a right-click, a key, a choice) and checks what the user gets: which items show, which are disabled and why, and what the split store holds afterwards. It does not check class names, Reka UI's internals or which function was called.

- **The item list function:** a spec on the function with a real split store. It covers both menus, the order, Bring back on a left-out track, each disabled rule with its reason, and what each item does to the store, track removal on the first, a middle and the last track included. This is the main seam: most stories are checked here.
- **The track under an x:** a spec on the `lib` function: before the first split, between two, after the last, exactly on a boundary, and no splits.
- **`UiContextMenu`:** a component spec: it opens on `contextmenu`, shows the label and the entries, shows a reason, closes on Escape and on a choice. Prior art: the `UiMenu` spec.
- **`UiMenu`:** its spec gains the reason line.
- **The track strip:** its component spec gains a right-click on a split item and on a block, checking the menu's label and that Export opens the single export for that track. Prior art: its click tests.
- **The whole-file view:** a component spec for the wiring only: a right-click near a split's line opens the split menu, one elsewhere the track menu, and Export emits the track. Pixel maths stays in the `lib` specs.
- **The review page:** its spec checks that the emitted track opens the name dialog and that the saved line shows in the Split view.
- **End to end:** one Playwright spec: right-click the whole-file view, press Escape, then drag out a range. It needs a real pointer, since Chrome drops the release of a press under a context menu. Prior art: the export spec's drag on the same canvas. It is written with the feature and run only when the user asks, as the local run opens a visible browser.

## Out of Scope

- A menu on the track list's rows (decided in the issue).
- A menu on the Split view, the Track view or the Range view.
- Opening the whole-file view's menu from the keyboard, and any new page key.
- Touch: no long-press work beyond what Reka UI does by itself.
- Marking the menu's target on the canvas or the strip.
- A menu on the range, and the single export of the range from a menu.
- New keys for track removal or the single export.
- A track strip section in the shortcuts dialog.

## Further Notes

- **Glossary:** **Whole-file view** and **Track strip** were used everywhere but had no entry; both are added. The menu gets no entry.
- **Words:** the issue's "Focus" became Select split and Select track, as the glossary avoids "focused split" and "focus" means keyboard focus in ADR 0002. The issue's "Remove" on a split became Delete split: a split is deleted, a track is removed.
- **The issue's open questions, answered:** the right-click reaches as far as the left click; the keyboard reaches the menus through the track strip only; the right-click selects nothing; Export track… is the only item an export disables; Remove track is disabled on the only track, not hidden; the kit gets a context menu beside the `UiMenu` it already had.
- **Build order, one PR:** the kit component and the reason line; the item list; the track strip; the whole-file view; then the saved line, the shortcuts row, DESIGN.md and the changelog.
- This worktree needs `pnpm install` first; Reka UI's context menu was checked on 2.11.0 and the lockfile has 2.12.0.
