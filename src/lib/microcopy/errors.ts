import type { ErrorCode } from '@/lib/rpc/contract'

export interface RoleErrorCopy {
  siswa: string
  guru: string
}

export const ERROR_MESSAGES: Record<ErrorCode, RoleErrorCopy> = {
  SESSION_NOT_FOUND: {
    siswa: 'Kode Aktivitas tidak ditemukan. Yuk periksa lagi enam huruf atau angkanya dari gurumu.',
    guru: 'Aktivitas dengan kode tersebut tidak ditemukan.',
  },
  SESSION_CLOSED: {
    siswa: 'Aktivitas ini sudah ditutup untuk peserta baru. Silakan hubungi gurumu.',
    guru: 'Pendaftaran peserta pada aktivitas ini sedang ditutup.',
  },
  SESSION_ENDED: {
    siswa: 'Waktu pengerjaan aktivitas ini sudah selesai.',
    guru: 'Aktivitas ini sudah berakhir.',
  },
  INVALID_PARTICIPANT_TOKEN: {
    siswa: 'Data keikutsertaanmu perlu dimuat ulang. Silakan masukkan ulang namamu di halaman gabung.',
    guru: 'Identitas peserta tidak valid atau sudah kedaluwarsa.',
  },
  ATTEMPT_ALREADY_SUBMITTED: {
    siswa: 'Jawabanmu untuk aktivitas ini sudah tersimpan sebelumnya!',
    guru: 'Percobaan peserta ini sudah pernah dikirim sebelumnya.',
  },
  MAX_ATTEMPTS_REACHED: {
    siswa: 'Kesempatan bermainmu di aktivitas ini sudah digunakan.',
    guru: 'Peserta sudah mencapai batas percobaan yang diizinkan.',
  },
  PROFANITY_DETECTED: {
    siswa: 'Nama atau panggilanmu mengandung kata yang kurang sopan. Yuk ganti dengan nama yang baik!',
    guru: 'Nama atau nama panggilan mengandung kata yang tidak diizinkan.',
  },
  RATE_LIMIT_EXCEEDED: {
    siswa: 'Terlalu cepat mengirim permintaan. Tunggu beberapa detik lalu coba lagi, ya.',
    guru: 'Terlalu banyak permintaan dalam waktu singkat. Coba kembali beberapa detik lagi.',
  },
  VALIDATION_ERROR: {
    siswa: 'Ada isian yang belum pas. Yuk cek kembali datamu sebelum melanjutkan.',
    guru: 'Data yang dikirim belum memenuhi ketentuan validasi.',
  },
  UNAUTHORIZED: {
    siswa: 'Kamu perlu masuk ke akun terlebih dahulu untuk membuka halaman ini.',
    guru: 'Sesi masuk tidak valid atau sudah berakhir. Silakan masuk kembali.',
  },
  FORBIDDEN: {
    siswa: 'Maaf, kamu tidak memiliki akses ke halaman ini.',
    guru: 'Anda tidak memiliki izin untuk mengakses atau mengubah aktivitas ini.',
  },
  ACTIVITY_NOT_FOUND: {
    siswa: 'Aktivitas yang kamu cari tidak tersedia.',
    guru: 'Aktivitas tidak ditemukan atau sudah dihapus.',
  },
  ACTIVITY_NOT_READY: {
    siswa: 'Aktivitas ini belum siap dimainkan. Tunggu sebentar sampai gurumu membukanya, ya.',
    guru: 'Aktivitas belum memenuhi syarat terbit. Lengkapi jumlah soal atau item terlebih dahulu.',
  },
  INVALID_TRANSITION: {
    siswa: 'Status aktivitas ini tidak dapat diubah saat ini.',
    guru: 'Perubahan status aktivitas tidak diizinkan dari kondisi saat ini.',
  },
  ATTEMPT_NOT_FOUND: {
    siswa: 'Progres pengerjaanmu tidak ditemukan. Yuk mulai kembali dari halaman gabung.',
    guru: 'Data pengerjaan peserta tidak ditemukan.',
  },
  ITEM_OUT_OF_ORDER: {
    siswa: 'Soal yang dikirim tidak sesuai urutan aktif. Halaman akan menyinkronkan soal terbaru.',
    guru: 'Urutan soal tidak cocok dengan progres aktif peserta.',
  },
  INTERNAL_ERROR: {
    siswa: 'Ada sedikit kendala di sistem kami. Tunggu sebentar lalu coba lagi, ya.',
    guru: 'Terjadi gangguan pada server. Silakan coba beberapa saat lagi.',
  },
  NETWORK_ERROR: {
    siswa: 'Koneksi internet terputus. Jawabanmu tetap aman, yuk periksa sinyal lalu coba lagi.',
    guru: 'Koneksi jaringan gagal. Periksa sambungan internet Anda dan ulangi tindakan.',
  },
}

export const ANSWER_FEEDBACK_COPY = {
  correct: 'Keren! Jawabanmu tepat.',
  incorrect: 'Belum tepat, yuk perhatikan petunjuknya dan lanjut ke soal berikutnya!',
} as const

export type MicrocopyRole = 'siswa' | 'guru'

export function getErrorMessage(code: ErrorCode, role: MicrocopyRole = 'siswa'): string {
  return ERROR_MESSAGES[code][role]
}
