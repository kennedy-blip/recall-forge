import { describe, expect, it } from 'vitest'
import { schedule } from './srs-mirror.js'

describe('integer scheduler', () => {
  it('matches the hand-checked Good sequence', () => {
    let card = { ease: 2500, interval: 0, reps: 0, lapses: 0 }
    card = schedule(card, 2, 100)
    expect(card).toMatchObject({ interval: 1, due: 101, reps: 1 })
    card = schedule(card, 2, 101)
    expect(card).toMatchObject({ interval: 6, due: 107, reps: 2 })
    card = schedule(card, 2, 107)
    expect(card).toMatchObject({ interval: 15, due: 122, reps: 3 })
  })
  it('clamps ease after Again and records a lapse', () => {
    expect(schedule({ ease: 1400, interval: 6, reps: 2, lapses: 0 }, 0, 9))
      .toMatchObject({ ease: 1300, interval: 0, lapses: 1, due: 9, reps: 0 })
  })
  it('rejects invalid input with the documented code', () => {
    expect(() => schedule({ ease: 1000, interval: 0, reps: 0, lapses: 0 }, 2, 0))
      .toThrow('SRS_INPUT_INVALID')
  })
})
