import { stepKeyDirection } from '@/shared/lib/keyboard/use-page-keys.ts'

/*
`[` and `]` select the previous and next track or split. They are matched by the physical key, to
the right of P, not by the character it types: on a German or similar layout `[` and `]` need AltGr
or Option, and the page keys leave a key with Alt to the browser, so a match on `event.key` would
never arrive.
*/
const DIRECTION_BY_CODE: Record<string, -1 | 1> = { BracketLeft: -1, BracketRight: 1 }

/*
Which way a bracket key goes, or null for any other key. Some layouts have Z on one of the two
(Bépo): there Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z step the view on show, and are never a bracket key.
*/
function bracketDirection(event: KeyboardEvent) {
  return stepKeyDirection(event) === null ? (DIRECTION_BY_CODE[event.code] ?? null) : null
}

/*
Which way `[` or `]` goes, -1 or 1, or null when the key is neither: another key, or one with Shift,
which is left free, or a repeat (the views' headers say why).
*/
export function bracketKeyDirection(event: KeyboardEvent): -1 | 1 | null {
  return event.shiftKey || event.repeat ? null : bracketDirection(event)
}

/*
`{` and `}` are the same two keys with Shift, and walk the splits by confidence instead:
-1 for `{` and 1 for `}`, or null for another key, one without Shift, or a repeat. They are matched
by the physical key like `[` and `]`, so a layout that types another character on them still works,
except one that types `?` there (Dvorak): `?` opens the shortcuts dialog, which keeps it.
*/
export function confidenceKeyDirection(event: KeyboardEvent): -1 | 1 | null {
  const isOther = !event.shiftKey || event.repeat || event.key === '?'
  return isOther ? null : bracketDirection(event)
}
