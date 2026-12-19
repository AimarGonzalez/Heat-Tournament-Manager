import { describe, expect, it } from 'vitest'
import { centerCrop, stripDataUrlPrefix } from './resizeImage'

describe('centerCrop', () => {
  it('crops a landscape image to its centered square', () => {
    expect(centerCrop(400, 200)).toEqual({ x: 100, y: 0, size: 200 })
  })

  it('crops a portrait image to its centered square', () => {
    expect(centerCrop(200, 301)).toEqual({ x: 0, y: 50, size: 200 })
  })

  it('keeps a square image whole', () => {
    expect(centerCrop(256, 256)).toEqual({ x: 0, y: 0, size: 256 })
  })
})

describe('stripDataUrlPrefix', () => {
  it('returns only the base64 payload', () => {
    expect(stripDataUrlPrefix('data:image/jpeg;base64,QUJD')).toBe('QUJD')
  })
})
