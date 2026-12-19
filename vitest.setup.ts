import '@testing-library/jest-dom/vitest'

if (typeof window !== 'undefined') {
  afterEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
  })
}
