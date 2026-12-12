import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as rpcMod from '@/lib/rpc'
import {
  setParticipantToken,
  setSessionMeta,
  setStoredAttemptId,
} from '@/lib/storage/session'
import { PlayPage } from './PlayPage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.sessionStorage.clear()
  window.localStorage.clear()
})

function renderPlayRoute(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/play/:sessionId" element={<PlayPage />} />
        <Route path="/join/:code" element={<div>Halaman Gabung Dengan Kode</div>} />
        <Route path="/join" element={<div>Halaman Gabung</div>} />
        <Route path="/results/:sessionId" element={<div>Halaman Hasil</div>} />
        <Route path="/" element={<div>Beranda</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PlayPage (TASK-129)', () => {
  it('mengarahkan ke /join/:kode bila token peserta tidak ada', () => {
    setSessionMeta('ses-no-token', {
      kode: 'K7M2QX',
      game_type: 'quiz',
      integrity_level: 'standar',
      pengaturan_publik: {
        timer_detik: 20,
        izinkan_main_ulang: false,
      },
      nickname: 'Budi',
      capabilities: [],
    })

    renderPlayRoute('/play/ses-no-token')
    expect(screen.getByText('Halaman Gabung Dengan Kode')).toBeInTheDocument()
  })

  it('menangani MAX_ATTEMPTS_REACHED dan mengarahkan ke halaman hasil saat diklik', async () => {
    setSessionMeta('ses-max', {
      kode: 'ABC123',
      game_type: 'quiz',
      integrity_level: 'off',
      pengaturan_publik: {
        timer_detik: null,
        izinkan_main_ulang: false,
      },
      nickname: 'Ani',
      capabilities: [],
    })
    setParticipantToken('ABC123', 'pt-secret-token')

    vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: false,
      error: {
        error_code: 'MAX_ATTEMPTS_REACHED',
        message_id: 'Kesempatan bermainmu di aktivitas ini sudah digunakan.',
      },
    })

    renderPlayRoute('/play/ses-max')

    expect(
      await screen.findByText('Kesempatan bermainmu di aktivitas ini sudah digunakan.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Lihat Papan Akhir' }))
    expect(screen.getByText('Halaman Hasil')).toBeInTheDocument()
  })

  it('memulihkan attempt tersimpan via get_attempt_state dan memuat engine lazy dari registri', async () => {
    setSessionMeta('ses-restore', {
      kode: 'WAK456',
      game_type: 'whackamole',
      integrity_level: 'standar',
      pengaturan_publik: {
        timer_detik: null,
        izinkan_main_ulang: false,
      },
      nickname: 'Siti',
      capabilities: [],
    })
    setParticipantToken('WAK456', 'pt-whack-token')
    setStoredAttemptId('ses-restore', '11111111-1111-4111-8111-111111111111')

    const rpcSpy = vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: true,
      data: {
        attempt_id: '11111111-1111-4111-8111-111111111111',
        game_type: 'whackamole',
        status: 'in_progress',
        answered_count: 0,
        total_items: 2,
        max_score: 200,
        settings: {
          jumlah_nyawa: 3,
          ronde_detik: 60,
          mole_ms: 1500,
          spawn_ms: 900,
        },
        items: [
          {
            item_id: 'q1',
            pertanyaan: 'Ibukota Indonesia?',
            opsi: [
              { choice_id: 'c1', teks: 'Jakarta', is_correct: true },
              { choice_id: 'c2', teks: 'Bandung', is_correct: false },
            ],
          },
          {
            item_id: 'q2',
            pertanyaan: '2 + 3 = ?',
            opsi: [
              { choice_id: 'c3', teks: '5', is_correct: true },
              { choice_id: 'c4', teks: '6', is_correct: false },
            ],
          },
        ],
      },
    })

    renderPlayRoute('/play/ses-restore')

    expect(await screen.findByText('Ibukota Indonesia?')).toBeInTheDocument()
    await waitFor(() => {
      expect(rpcSpy).toHaveBeenCalledWith(
        'get_attempt_state',
        {
          p_token: 'pt-whack-token',
          p_attempt_id: '11111111-1111-4111-8111-111111111111',
        },
        expect.anything(),
      )
    })
  })
})
