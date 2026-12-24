import { describe, it, expect } from 'vitest'

import { confidenceKeyDirection, bracketKeyDirection } from '../bracket-key.ts'

const press = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init)

describe('bracketKeyDirection', () => {
  it('goes back on the key right of P and forward on the one after it', () => {
    expect(bracketKeyDirection(press({ code: 'BracketLeft', key: '[' }))).toBe(-1)
    expect(bracketKeyDirection(press({ code: 'BracketRight', key: ']' }))).toBe(1)
  })

  it('matches the physical key, whatever character the layout types', () => {
    expect(bracketKeyDirection(press({ code: 'BracketRight', key: '+' }))).toBe(1)
  })

  it('leaves another key alone, even one that types a bracket', () => {
    expect(bracketKeyDirection(press({ code: 'Digit8', key: '[' }))).toBeNull()
  })

  it('leaves the key with Shift free', () => {
    expect(bracketKeyDirection(press({ code: 'BracketLeft', key: '{', shiftKey: true }))).toBeNull()
  })

  it('takes a held key once', () => {
    expect(bracketKeyDirection(press({ code: 'BracketRight', key: ']', repeat: true }))).toBeNull()
  })
})

// Bépo types Z on the key a US layout has `]` on.
describe('Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z on a layout with Z on a bracket key', () => {
  it.each([{ metaKey: true }, { ctrlKey: true }])('are no bracket key, with %o', (modifier) => {
    const back = press({ code: 'BracketRight', key: 'z', ...modifier })
    const forward = press({ code: 'BracketRight', key: 'Z', shiftKey: true, ...modifier })

    expect(bracketKeyDirection(back)).toBeNull()
    expect(confidenceKeyDirection(forward)).toBeNull()
  })

  it('are the only presses it gives up: Z alone is the bracket key still', () => {
    expect(bracketKeyDirection(press({ code: 'BracketRight', key: 'z' }))).toBe(1)
  })
})

describe('confidenceKeyDirection', () => {
  it('goes back on { and forward on }, the two bracket keys with Shift', () => {
    expect(confidenceKeyDirection(press({ code: 'BracketLeft', key: '{', shiftKey: true }))).toBe(
      -1,
    )
    expect(confidenceKeyDirection(press({ code: 'BracketRight', key: '}', shiftKey: true }))).toBe(
      1,
    )
  })

  it('matches the physical key, whatever character the layout types', () => {
    expect(confidenceKeyDirection(press({ code: 'BracketRight', key: '*', shiftKey: true }))).toBe(
      1,
    )
  })

  it('leaves the brackets without Shift to bracketKeyDirection', () => {
    expect(confidenceKeyDirection(press({ code: 'BracketLeft', key: '[' }))).toBeNull()
    expect(confidenceKeyDirection(press({ code: 'BracketRight', key: ']' }))).toBeNull()
  })

  it('leaves another key, a held key and a key that types ? alone', () => {
    expect(confidenceKeyDirection(press({ code: 'Digit8', key: '{', shiftKey: true }))).toBeNull()
    expect(
      confidenceKeyDirection(
        press({ code: 'BracketRight', key: '}', shiftKey: true, repeat: true }),
      ),
    ).toBeNull()
    expect(
      confidenceKeyDirection(press({ code: 'BracketLeft', key: '?', shiftKey: true })),
    ).toBeNull()
  })
})
