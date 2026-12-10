import { Bell, Check, Megaphone, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export interface HeaderNotificationItem {
  id: string
  title: string
  desc: string
  time: string
  tone: 'blue' | 'mint' | 'amber'
  unread?: boolean
}

export const DEFAULT_NOTIFICATIONS: HeaderNotificationItem[] = [
  {
    id: 'n1',
    title: 'Modul & kuis baru diterbitkan!',
    desc: 'Materi "Konsep Jaringan Komputer" & Game Quiz siap dimainkan.',
    time: '2 mnt lalu',
    tone: 'blue',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Sesi Live B7K3F9 sedang berlangsung',
    desc: 'Kuis "Penggunaan Energi Terbarukan" menunggu partisipasi siswa.',
    time: '5 mnt lalu',
    tone: 'mint',
  },
  {
    id: 'n3',
    title: 'Progres belajar meningkat',
    desc: 'Kamu membuka 4 potongan Puzzle Monas & meraih 1.480 XP.',
    time: '1 jam lalu',
    tone: 'amber',
  },
]

interface HeaderNotificationsDropdownProps {
  items: HeaderNotificationItem[]
  viewAllPath: string
  onMarkAllRead: () => void
  onClose: () => void
}

export function HeaderNotificationsDropdown({
  items,
  viewAllPath,
  onMarkAllRead,
  onClose,
}: HeaderNotificationsDropdownProps) {
  const navigate = useNavigate()

  return (
    <div className="absolute right-0 top-[58px] z-50 w-[min(390px,calc(100vw-2rem))] rounded-[10px] border border-[#dce7ff] bg-white p-5 shadow-[0_22px_48px_rgba(16,38,120,0.22)]">
      <div className="flex items-center justify-between border-b border-[#edf2fc] pb-3.5">
        <div className="flex items-center gap-2 text-[#102678]">
          <Bell className="size-5" />
          <span className="font-display text-[17px] font-extrabold">Notifikasi</span>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose()
            navigate(viewAllPath)
          }}
          className="font-display text-[13px] font-bold text-[#246bfd] hover:underline"
        >
          Lihat Semua
        </button>
      </div>

      <div className="divide-y divide-[#edf2fc]">
        {items.map((item) => (
          <div key={item.id} className="flex items-start gap-3 py-3.5">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full text-white ${
                item.tone === 'blue'
                  ? 'bg-[#6398ff]'
                  : item.tone === 'mint'
                    ? 'bg-[#36d399]'
                    : 'bg-[#ffb238]'
              }`}
            >
              {item.tone === 'blue' && <Trophy className="size-4" />}
              {item.tone === 'mint' && <Check className="size-4 stroke-[2.8]" />}
              {item.tone === 'amber' && <Megaphone className="size-4" />}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="font-display text-[14px] font-extrabold text-[#102678]">
                  {item.title}
                </p>
                <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                  <span className="font-display text-[11px] font-medium text-[#7288ac]">
                    {item.time}
                  </span>
                  {item.unread && <span className="size-2 rounded-full bg-[#246bfd]" />}
                </div>
              </div>
              <p className="mt-0.5 font-display text-[12px] font-medium text-[#52658d]">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 text-center">
        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex h-[36px] items-center gap-1.5 rounded-full border border-[#d6e4ff] bg-white px-4 font-display text-[13px] font-bold text-[#246bfd] transition-colors hover:bg-[#eff5ff]"
        >
          <Check className="size-4" />
          <span>Tandai Semua Sudah Dibaca</span>
        </button>
      </div>
    </div>
  )
}
