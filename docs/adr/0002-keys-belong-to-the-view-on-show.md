# Keys belong to the view on show, not to the focused element

The review screen's keys (Space, Enter, Shift+Enter, Left/Right, Home, Delete/Backspace, Escape) used to listen on the Split, Track and Range views' own elements, so they worked only while that element had focus, and a click anywhere else on the screen silently turned them off. They now listen on the whole page, and the view on show in the zoom panel acts on them wherever the focus is. Only one of the three views is mounted at a time, so a key never has two owners. The view stays out of the way when focus is in a text field, when a dialog is open, when Ctrl, Cmd or Alt is held (with the two exceptions below), and when a control reached with Tab uses that key itself. The controls a click lands on (the `Ui*` kit and the track list's and track strip's own buttons) don't take focus from a mouse click, so a click leaves the keys with the view.

Two combinations are the view's after all: Ctrl/Cmd+Z steps back to the stretch shown before the last drag, and Ctrl/Cmd+Shift+Z steps forward again. A drag replaces what the user was looking at, and this is the key people press to get back from a change they did not want. In a text field it still undoes the typing there, by the rule above. All three views take both keys, even with no step to take, and the Split view, which has no steps, does nothing with them. Left to Chrome, they would undo the last typing on the page, changing a track name field the user has left and moving the focus into it, which selects that track. Every other combination stays the browser's.

## Considered Options

- **A focused button keeps Space and Enter after a mouse click.** Rejected: after any click, Space would press that button again instead of playing, which is the original complaint.
- **The view takes Space and Enter even from a button reached with Tab.** Rejected: keyboard-only use would break.
- **A panel button gives up focus after it acts**, as `focusStretchView()` and `focusHandle()` used to do. Rejected: a keyboard user who Tabbed to a button chose to be there, and the hand-back code was what failed on every other click.
