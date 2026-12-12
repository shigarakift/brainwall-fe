import { describe, expect, it } from 'vitest'
import { MAX_IMPORT_BYTES, parseCsvFile, parseCsvText } from '@/features/import/parser'

describe('CSV import parser', () => {
  it('mendeteksi pemisah titik koma, koma, dan tab secara otomatis', () => {
    const semicolon = parseCsvText('pertanyaan;jawaban_benar;salah_1\n1+1?;2;3')
    const comma = parseCsvText('pertanyaan,jawaban_benar,salah_1\n1+1?,2,3')
    const tab = parseCsvText('pertanyaan\tjawaban_benar\tsalah_1\n1+1?\t2\t3')

    expect(semicolon.ok).toBe(true)
    expect(comma.ok).toBe(true)
    expect(tab.ok).toBe(true)

    if (semicolon.ok && comma.ok && tab.ok) {
      expect(semicolon.delimiter).toBe(';')
      expect(comma.delimiter).toBe(',')
      expect(tab.delimiter).toBe('\t')
      expect(semicolon.rows).toEqual(comma.rows)
      expect(comma.rows).toEqual(tab.rows)
    }
  })

  it('menghapus UTF-8 BOM, menormalkan ke NFC, dan menjaga karakter beraksen', () => {
    const decomposed = 'e\u0301' // NFD e + combining acute
    const withBom = `\uFEFFkiri;kanan\r\nCaf${decomposed};Kopi\r\n`

    const res = parseCsvText(withBom)
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.rows[0]?.[0]).toBe('kiri')
      expect(res.rows[1]?.[0]).toBe('Café')
      expect(res.rows[1]?.[0]?.length).toBe(4)
    }
  })

  it('menolak berkas > 256 KB atau > 100 baris dengan pesan tepat', () => {
    const tooBig = parseCsvText('kiri;kanan\na;b', { byteLength: MAX_IMPORT_BYTES + 1 })
    expect(tooBig.ok).toBe(false)
    if (!tooBig.ok) {
      expect(tooBig.error).toMatch(/256 KB/)
    }

    const lines = ['pertanyaan;jawaban_benar;salah_1']
    for (let i = 1; i <= 125; i++) {
      lines.push(`Soal ${i};Benar;Salah`)
    }
    const overLimit = parseCsvText(lines.join('\n'))
    expect(overLimit.ok).toBe(false)
    if (!overLimit.ok) {
      expect(overLimit.error).toBe('Maksimal 100 baris per impor (file Anda memiliki 125 baris)')
    }
  })

  it('teks tempel dari Excel menghasilkan struktur identik dengan unggah berkas', async () => {
    const raw = '\uFEFFkiri\tkanan\r\nIndonesia\tJakarta\r\nJepang\tTokyo\r\n'
    const pasted = parseCsvText(raw)
    const file = new File([raw], 'pairs.txt', { type: 'text/plain' })
    const uploaded = await parseCsvFile(file)

    expect(pasted).toEqual(uploaded)
  })
})
