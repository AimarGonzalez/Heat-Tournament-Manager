import { describe, expect, it } from 'vitest'
import { encodeBase64 } from './base64'

describe('encodeBase64', () => {
  it.each([
    [[], ''],
    [[77], 'TQ=='],
    [[77, 97], 'TWE='],
    [[77, 97, 110], 'TWFu'],
  ])('encodes %j', (bytes, expected) => {
    expect(encodeBase64(bytes)).toBe(expected)
  })
})
