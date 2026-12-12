import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as rpcMod from '@/lib/rpc'
import { startTeacherFlowTimer } from '@/lib/telemetry/teacherFlow'
import { CreateSessionModal } from './CreateSessionModal'
import {
  buildSettingsOverrides,
  getGameOptionsForActivity,
  wibLocalInputToUtcIso,
} from './sessionConfig'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.sessionStorage.clear()
})

describe('CreateSessionModal (TASK-116)', () => {
  it('memvalidasi kompatibilitas game per tipe aktivitas dan konversi WIB -> UTC + override minimal', () => {
    const qaOpts = getGameOptionsForActivity('qa')
    expect(qaOpts.find((g) => g.gameType === 'quiz')?.compatible).toBe(true)
    expect(qaOpts.find((g) => g.gameType === 'whackamole')?.compatible).toBe(true)
    expect(qaOpts.find((g) => g.gameType === 'matching')?.compatible).toBe(false)
    expect(qaOpts.find((g) => g.gameType === 'groupsort')?.compatible).toBe(false)

    const pairsOpts = getGameOptionsForActivity('pairs')
    expect(pairsOpts.filter((g) => g.compatible).map((g) => g.gameType)).toEqual(['matching'])

    const groupsOpts = getGameOptionsForActivity('groups')
    expect(groupsOpts.filter((g) => g.compatible).map((g) => g.gameType)).toEqual(['groupsort'])

    // 10:30 WIB -> 03:30 UTC
    expect(wibLocalInputToUtcIso('2026-12-12T10:30')).toBe('2026-12-12T03:30:00Z')
    expect(wibLocalInputToUtcIso('')).toBeNull()

    const overrides = buildSettingsOverrides(
      { timer_detik: 20, wajib_nama_asli: true },
      {
        timer_detik: 30,
        acak_soal: false,
        acak_opsi: false,
        jumlah_nyawa: 3,
        ronde_detik: 60,
        mole_ms: 1500,
        spawn_ms: 900,
        cek_instan: false,
        izinkan_main_ulang: false,
        wajib_nama_asli: true,
      },
    )
    expect(overrides).toEqual({ timer_detik: 30 })
  })

  it('menggunakan Mode Integritas default Standar, menonaktifkan game tidak kompatibel, dan mengirim override minimal ke create_session', async () => {
    const rpcSpy = vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: true,
      data: {
        session_id: '11111111-1111-4111-8111-111111111111',
        kode: 'K7M2QX',
        join_path: '/join/K7M2QX',
      },
    })
    startTeacherFlowTimer('act-qa-1', () => 1000)

    const onCreated = vi.fn()
    render(
      <CreateSessionModal
        open
        activity={{
          id: 'act-qa-1',
          judul: 'Kuis Pecahan',
          tipe: 'qa',
          templateSettings: { timer_detik: 20 },
          itemCount: 10,
        }}
        onClose={vi.fn()}
        onCreated={onCreated}
      />,
    )

    // Default Mode Integritas = Standar
    expect(screen.getByRole('radio', { name: /Standar/i })).toBeChecked()
    // Wajib Nama Asli default aktif
    expect(screen.getByRole('switch', { name: /Wajib Nama Asli/i })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    // Game tidak kompatibel untuk qa harus disabled
    expect(screen.getByRole('radio', { name: /Matching Pairs/i })).toBeDisabled()
    expect(screen.getByRole('radio', { name: /Group Sort/i })).toBeDisabled()

    // Ubah ke Whack-a-Mole, aktifkan izinkan_main_ulang, dan isi kedaluwarsa WIB
    fireEvent.click(screen.getByRole('radio', { name: /Whack-a-Mole/i }))
    fireEvent.click(screen.getByRole('switch', { name: /Izinkan Main Ulang/i }))
    fireEvent.change(screen.getByLabelText(/Kedaluwarsa Sesi/i), {
      target: { value: '2026-12-12T14:00' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Buka Sesi' }))

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledWith({
        session_id: '11111111-1111-4111-8111-111111111111',
        kode: 'K7M2QX',
        join_path: '/join/K7M2QX',
      })
    })

    expect(rpcSpy).toHaveBeenCalledWith(
      'create_session',
      {
        p_activity_id: 'act-qa-1',
        p_game_type: 'whackamole',
        p_pengaturan: { izinkan_main_ulang: true },
        p_integrity_level: 'standar',
        p_expires_at: '2026-12-12T07:00:00Z',
      },
      expect.anything(),
    )
  })

  it('menampilkan pesan ramah saat server mengembalikan ACTIVITY_NOT_READY', async () => {
    vi.spyOn(rpcMod, 'rpc').mockResolvedValue({
      ok: false,
      error: {
        error_code: 'ACTIVITY_NOT_READY',
        message_id: 'Draft',
      },
    })

    render(
      <CreateSessionModal
        open
        activity={{ id: 'act-draft', judul: 'Draft Baru', tipe: 'pairs', status: 'draft' }}
        onClose={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Buka Sesi' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Aktivitas belum memenuhi syarat terbit/i,
    )
  })
})
