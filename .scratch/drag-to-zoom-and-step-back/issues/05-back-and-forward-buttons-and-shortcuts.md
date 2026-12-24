# 05: Back and Forward buttons, and the shortcuts dialog

**What to build:** The zoom panel shows that a view is zoomed and offers a way back without the keys: a Back and a Forward button in the panel's title row, doing exactly what Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z do. The shortcuts dialog lists the drag and both keys under the Range view and the Track view. The ticket ends the feature, so it also holds the one headless check in a real browser and the Final tier of checks. Read `DESIGN.md` before placing the buttons. See the spec beside this folder: user stories 44 to 47 and 53, and "Testing Decisions".

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] A view that was never zoomed shows no Back or Forward button.
- [ ] Once the view on show has a step, both buttons appear in the panel's title row, built from the kit.
- [ ] Back is disabled at the first stretch and Forward at the last; each does what its key does.
- [ ] The buttons follow the view on show: switching views shows that view's state, and the Split view shows none.
- [ ] The buttons say Back and Forward, never Undo or Redo, and can be reached and pressed from the keyboard.
- [ ] The shortcuts dialog lists the drag, Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z under the Range view and under the Track view.
- [ ] The Range view's spec, the Track view's spec and the shortcuts dialog's spec cover the above.
- [ ] One headless check through the `playwright-cli` skill, on a file from `samples/`: a drag three levels deep in each view, both keys, both buttons, and Ctrl/Cmd+Z inside a track name field. No new e2e spec.
- [ ] `CHANGELOG.md` has a line for the change, and the `finish-feature` skill's doc sync has run.
- [ ] The Final tier passes: `pnpm verify`, `pnpm lint`, `pnpm knip`, `pnpm depcruise`.
