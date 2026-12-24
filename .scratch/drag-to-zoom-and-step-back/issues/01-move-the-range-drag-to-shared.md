# 01: Move the range drag and its band to the shared canvas library

**What to build:** A prefactor with no visible change. The drag logic the whole-file view uses to drag out a range, and the drawing of the light ink band it shows while dragging, move from the whole-file view's widget to the shared canvas library, so the Range view and the Track view can use them in tickets 02 and 03 (one widget cannot import another). The whole-file view keeps behaving exactly as it does today. See the spec beside this folder, "The views".

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] The drag logic lives in the shared canvas library and the whole-file view imports it from there; no copy is left in the widget.
- [ ] The band's drawing (10% ink fill, 1 px edges) is a shared function the whole-file view calls.
- [ ] The drag's spec moves with it and passes unchanged in what it checks.
- [ ] On the whole-file view: a press under 4 px is still a click, a drag still makes a range from 1 s to 10 min, and a refused drag still counts as a click.
- [ ] The layer and slice import rules pass (`pnpm lint`), and `pnpm knip` reports nothing left behind.
- [ ] The code layout list in `AGENTS.md` still describes the shared canvas library correctly.
