import { describe, expect, it } from 'vitest'
import { compareAnswer } from './typed-answer.js'

describe('typed recall', () => {
  it('normalizes case and whitespace', () => {
    expect(compareAnswer('  The\\tAnswer ', 'the answer').match).toBe(true)
  })
  it('matches canonically equivalent Unicode', () => {
    expect(compareAnswer('café', 'cafe\\u0301').match).toBe(true)
  })
  it('does not accept empty input', () => {
    expect(compareAnswer('   ', 'answer').match).toBe(false)
  })
  it('can ignore diacritics when enabled', () => {
    expect(compareAnswer('resume', 'résumé', true).match).toBe(true)
  })
})
