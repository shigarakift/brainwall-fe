import { afterEach, describe, expect, it } from 'vitest'
import {
  IntegrityBuffer,
  MAX_METADATA_BYTES,
  integrityBufferKey,
} from '@/lib/integrity/buffer'

const ATTEMPT_ID = '5b0f6a52-1c0d-4c1e-9d5f-2f1f0b6a7c11'

afterEach(() => {
  window.sessionStorage.clear()
})

describe('IntegrityBuffer (TASK-147)', () => {
  it('menyimpan ke sessionStorage bw:ev:<attempt_id>, membatasi drain 50 event, dan tidak mengirim ganda', () => {
    const buffer = new IntegrityBuffer(ATTEMPT_ID, 'standar')

    for (let i = 0; i < 65; i++) {
      expect(
        buffer.push({
          jenis: 'fokus_hilang_singkat',
          metadata: { seq: i },
        }),
      ).toBe(true)
    }

    expect(window.sessionStorage.getItem(integrityBufferKey(ATTEMPT_ID))).not.toBeNull()

    // Simulasi refresh sebelum drain
    const restored = new IntegrityBuffer(ATTEMPT_ID, 'standar')
    const firstBatch = restored.drain()
    expect(firstBatch).toHaveLength(50)
    expect(firstBatch[0]?.metadata.seq).toBe(0)

    const secondBatch = restored.drain()
    expect(secondBatch).toHaveLength(15)
    expect(secondBatch[0]?.metadata.seq).toBe(50)

    // Drain berikutnya kosong dan key dihapus
    expect(restored.drain()).toEqual([])
    expect(window.sessionStorage.getItem(integrityBufferKey(ATTEMPT_ID))).toBeNull()
  })

  it('memangkas metadata melebihi 256 byte dan menolak event buatan server', () => {
    const buffer = new IntegrityBuffer(ATTEMPT_ID, 'ketat')

    expect(
      buffer.push({
        jenis: 'tab_tersembunyi',
        metadata: { note: 'x'.repeat(400), durasi_ms: 4100 },
      }),
    ).toBe(true)

    const drained = buffer.drain()
    expect(drained).toHaveLength(1)
    const encodedLen = new TextEncoder().encode(JSON.stringify(drained[0]?.metadata ?? {})).length
    expect(encodedLen).toBeLessThanOrEqual(MAX_METADATA_BYTES)

    // Jenis server-only ditolak
    expect(
      buffer.push({
        jenis: 'reaksi_tak_wajar' as never,
        metadata: {},
      }),
    ).toBe(false)
  })

  it('mode off tidak mengumpulkan event sama sekali', () => {
    const offBuffer = new IntegrityBuffer(ATTEMPT_ID, 'off')
    expect(offBuffer.push({ jenis: 'tab_tersembunyi', metadata: {} })).toBe(false)
    expect(offBuffer.drain()).toEqual([])
    expect(window.sessionStorage.getItem(integrityBufferKey(ATTEMPT_ID))).toBeNull()
  })
})
