const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

export const encodeBase64 = (bytes: readonly number[]): string =>
  Array.from({ length: Math.ceil(bytes.length / 3) }, (_, i) => bytes.slice(i * 3, i * 3 + 3))
    .map((chunk) => {
      const [a = 0, b = 0, c = 0] = chunk
      const n = (a << 16) | (b << 8) | c
      const chars = [n >> 18, (n >> 12) & 63, (n >> 6) & 63, n & 63].map((v) => ALPHABET[v])
      return chars.slice(0, chunk.length + 1).join('') + '='.repeat(3 - chunk.length)
    })
    .join('')

export const base64OfSize = (size: number): string => encodeBase64(Array.from({ length: size }, () => 1))
