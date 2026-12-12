import { describe, expect, it } from 'vitest'

describe('smoke test', () => {
  it('menjalankan Vitest di lingkungan jsdom', () => {
    const el = document.createElement('div')
    el.textContent = 'Brainwall'
    document.body.appendChild(el)

    expect(el).toBeInTheDocument()
    expect(el).toHaveTextContent('Brainwall')
  })
})
