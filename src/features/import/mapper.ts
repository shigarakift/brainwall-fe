import {
  WHACK_OPTION_MAX_CHARS,
  type GroupBucket,
  type PairItem,
  type QaItem,
} from '@/lib/schemas/content'

export interface MappedRowResult<TItem> {
  row: number
  item?: TItem
  errors: string[]
  warnings: string[]
}

export interface MappedImportResult<TItem, TCollection = TItem[]> {
  rows: MappedRowResult<TItem>[]
  items: TCollection
  validCount: number
  errorCount: number
  warningCount: number
  globalErrors: string[]
}

function createId(prefix: string, index: number): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${index}_${Math.random().toString(36).slice(2, 8)}`
}

export function mapQa(rawRows: string[][]): MappedImportResult<QaItem> {
  if (rawRows.length === 0) {
    return {
      rows: [],
      items: [],
      validCount: 0,
      errorCount: 0,
      warningCount: 0,
      globalErrors: ['Tidak ada baris data soal.'],
    }
  }

  const firstCell = (rawRows[0]?.[0] ?? '').trim().toLowerCase()
  const startIndex = firstCell === 'pertanyaan' ? 1 : 0

  const rows: MappedRowResult<QaItem>[] = []
  const items: QaItem[] = []

  for (let i = startIndex; i < rawRows.length; i++) {
    const cols = rawRows[i] ?? []
    const rowNum = i + 1
    const errors: string[] = []
    const warnings: string[] = []

    const pertanyaan = (cols[0] ?? '').trim()
    const jawabanBenar = (cols[1] ?? '').trim()
    const wrongAnswers = cols
      .slice(2, 7)
      .map((c) => c.trim())
      .filter((c) => c.length > 0)

    if (!pertanyaan) {
      errors.push('Pertanyaan wajib diisi.')
    } else if (pertanyaan.length > 300) {
      errors.push('Pertanyaan maksimal 300 karakter.')
    }

    if (!jawabanBenar) {
      errors.push('Kolom jawaban_benar wajib diisi.')
    }

    const totalOptions = (jawabanBenar ? 1 : 0) + wrongAnswers.length
    if (totalOptions < 2) {
      errors.push('Minimal harus ada 2 opsi jawaban (1 benar + minimal 1 salah).')
    }

    const allOptionTexts = [jawabanBenar, ...wrongAnswers].filter((t) => t.length > 0)
    for (const optText of allOptionTexts) {
      if (optText.length > WHACK_OPTION_MAX_CHARS) {
        warnings.push(
          `Opsi "${optText.slice(0, 24)}..." melebihi ${WHACK_OPTION_MAX_CHARS} karakter (batas tampilan Whack-a-Mole).`,
        )
      }
    }

    if (errors.length === 0) {
      const itemId = createId('q', rowNum)
      const item: QaItem = {
        item_id: itemId,
        pertanyaan,
        gambar_url: null,
        opsi: [
          { choice_id: createId('c', 1), teks: jawabanBenar, is_correct: true },
          ...wrongAnswers.map((teks, idx) => ({
            choice_id: createId('c', idx + 2),
            teks,
            is_correct: false,
          })),
        ],
      }
      items.push(item)
      rows.push({ row: rowNum, item, errors, warnings })
    } else {
      rows.push({ row: rowNum, errors, warnings })
    }
  }

  const globalErrors: string[] = []
  if (items.length < 2) {
    globalErrors.push('Konten kuis minimal memiliki 2 soal valid.')
  } else if (items.length > 100) {
    globalErrors.push('Konten kuis maksimal 100 soal.')
  }

  return {
    rows,
    items,
    validCount: items.length,
    errorCount: rows.filter((r) => r.errors.length > 0).length,
    warningCount: rows.filter((r) => r.warnings.length > 0).length,
    globalErrors,
  }
}

export function mapPairs(rawRows: string[][]): MappedImportResult<PairItem> {
  if (rawRows.length === 0) {
    return {
      rows: [],
      items: [],
      validCount: 0,
      errorCount: 0,
      warningCount: 0,
      globalErrors: ['Tidak ada baris data pasangan.'],
    }
  }

  const firstCell = (rawRows[0]?.[0] ?? '').trim().toLowerCase()
  const secondCell = (rawRows[0]?.[1] ?? '').trim().toLowerCase()
  const startIndex = firstCell === 'kiri' && secondCell === 'kanan' ? 1 : 0

  const rows: MappedRowResult<PairItem>[] = []
  const items: PairItem[] = []

  for (let i = startIndex; i < rawRows.length; i++) {
    const cols = rawRows[i] ?? []
    const rowNum = i + 1
    const errors: string[] = []

    const kiri = (cols[0] ?? '').trim()
    const kanan = (cols[1] ?? '').trim()

    if (!kiri) errors.push('Kolom kiri wajib diisi.')
    if (!kanan) errors.push('Kolom kanan wajib diisi.')

    if (errors.length === 0) {
      const item: PairItem = {
        pair_id: createId('p', rowNum),
        kiri_teks: kiri,
        kanan_teks: kanan,
        kiri_gambar_url: null,
        kanan_gambar_url: null,
      }
      items.push(item)
      rows.push({ row: rowNum, item, errors, warnings: [] })
    } else {
      rows.push({ row: rowNum, errors, warnings: [] })
    }
  }

  const globalErrors: string[] = []
  if (items.length < 3) {
    globalErrors.push('Konten pasangan minimal memiliki 3 pasang valid.')
  } else if (items.length > 100) {
    globalErrors.push('Konten pasangan maksimal 100 pasang.')
  }

  return {
    rows,
    items,
    validCount: items.length,
    errorCount: rows.filter((r) => r.errors.length > 0).length,
    warningCount: 0,
    globalErrors,
  }
}

export interface GroupRowPair {
  grup: string
  item: string
}

export function mapGroups(rawRows: string[][]): MappedImportResult<GroupRowPair, GroupBucket[]> {
  if (rawRows.length === 0) {
    return {
      rows: [],
      items: [],
      validCount: 0,
      errorCount: 0,
      warningCount: 0,
      globalErrors: ['Tidak ada baris data grup.'],
    }
  }

  const firstCell = (rawRows[0]?.[0] ?? '').trim().toLowerCase()
  const secondCell = (rawRows[0]?.[1] ?? '').trim().toLowerCase()
  const startIndex = firstCell === 'grup' && secondCell === 'item' ? 1 : 0

  const rows: MappedRowResult<GroupRowPair>[] = []
  const groupBuckets = new Map<string, GroupBucket>()
  let validItemCount = 0

  for (let i = startIndex; i < rawRows.length; i++) {
    const cols = rawRows[i] ?? []
    const rowNum = i + 1
    const errors: string[] = []

    const grup = (cols[0] ?? '').trim()
    const teks = (cols[1] ?? '').trim()

    if (!grup) errors.push('Kolom grup wajib diisi.')
    if (!teks) errors.push('Kolom item wajib diisi.')

    if (errors.length === 0) {
      let bucket = groupBuckets.get(grup)
      if (!bucket) {
        bucket = {
          group_id: createId('g', groupBuckets.size + 1),
          nama_grup: grup,
          items: [],
        }
        groupBuckets.set(grup, bucket)
      }
      bucket.items.push({
        item_id: createId('i', rowNum),
        teks,
      })
      validItemCount += 1
      rows.push({ row: rowNum, item: { grup, item: teks }, errors, warnings: [] })
    } else {
      rows.push({ row: rowNum, errors, warnings: [] })
    }
  }

  const groups = Array.from(groupBuckets.values())
  const globalErrors: string[] = []

  if (groups.length < 2 || groups.length > 6) {
    globalErrors.push(`Jumlah grup harus antara 2 sampai 6 grup (saat ini ${groups.length} grup).`)
  }
  if (validItemCount < 4 || validItemCount > 60) {
    globalErrors.push(`Total item harus antara 4 sampai 60 item (saat ini ${validItemCount} item).`)
  }

  return {
    rows,
    items: groups,
    validCount: validItemCount,
    errorCount: rows.filter((r) => r.errors.length > 0).length,
    warningCount: 0,
    globalErrors,
  }
}
