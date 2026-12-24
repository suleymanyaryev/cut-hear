import { describe, it, expect } from 'vitest'

import { confidenceStepOfKey, stepOfKey } from '../step-of-key.ts'

const press = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init)

describe('stepOfKey', () => {
  it('steps back on the key right of P and forward on the one after it', () => {
    expect(stepOfKey(press({ code: 'BracketLeft', key: '[' }))).toBe(-1)
    expect(stepOfKey(press({ code: 'BracketRight', key: ']' }))).toBe(1)
  })

  it('matches the physical key, whatever character the layout types', () => {
    expect(stepOfKey(press({ code: 'BracketRight', key: '+' }))).toBe(1)
  })

  it('leaves another key alone, even one that types a bracket', () => {
    expect(stepOfKey(press({ code: 'Digit8', key: '[' }))).toBeNull()
  })

  it('leaves the key with Shift free', () => {
    expect(stepOfKey(press({ code: 'BracketLeft', key: '{', shiftKey: true }))).toBeNull()
  })

  it('takes a held key once', () => {
    expect(stepOfKey(press({ code: 'BracketRight', key: ']', repeat: true }))).toBeNull()
  })
})

// Bépo types Z on the key a US layout has `]` on.
describe('Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z on a layout with Z on a bracket key', () => {
  it.each([{ metaKey: true }, { ctrlKey: true }])('are no bracket key, with %o', (modifier) => {
    const back = press({ code: 'BracketRight', key: 'z', ...modifier })
    const forward = press({ code: 'BracketRight', key: 'Z', shiftKey: true, ...modifier })

    expect(stepOfKey(back)).toBeNull()
    expect(confidenceStepOfKey(forward)).toBeNull()
  })

  it('leave Z alone on that key to step, as the character does not matter', () => {
    expect(stepOfKey(press({ code: 'BracketRight', key: 'z' }))).toBe(1)
  })
})

describe('confidenceStepOfKey', () => {
  it('steps back on { and forward on }, the two bracket keys with Shift', () => {
    expect(confidenceStepOfKey(press({ code: 'BracketLeft', key: '{', shiftKey: true }))).toBe(-1)
    expect(confidenceStepOfKey(press({ code: 'BracketRight', key: '}', shiftKey: true }))).toBe(1)
  })

  it('matches the physical key, whatever character the layout types', () => {
    expect(confidenceStepOfKey(press({ code: 'BracketRight', key: '*', shiftKey: true }))).toBe(1)
  })

  it('leaves the brackets without Shift to stepOfKey', () => {
    expect(confidenceStepOfKey(press({ code: 'BracketLeft', key: '[' }))).toBeNull()
    expect(confidenceStepOfKey(press({ code: 'BracketRight', key: ']' }))).toBeNull()
  })

  it('leaves another key, a held key and a key that types ? alone', () => {
    expect(confidenceStepOfKey(press({ code: 'Digit8', key: '{', shiftKey: true }))).toBeNull()
    expect(
      confidenceStepOfKey(press({ code: 'BracketRight', key: '}', shiftKey: true, repeat: true })),
    ).toBeNull()
    expect(confidenceStepOfKey(press({ code: 'BracketLeft', key: '?', shiftKey: true }))).toBeNull()
  })
})
