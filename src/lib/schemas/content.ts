import { z } from 'zod'

export const ContentKindSchema = z.enum(['qa', 'pairs', 'groups'])
export type ContentKind = z.infer<typeof ContentKindSchema>

const nonEmptyTrimmed = (label: string, maxLen?: number) => {
  const base = z.string({ error: `${label} harus berupa teks` }).trim().min(1, `${label} tidak boleh kosong`)
  return maxLen !== undefined
    ? base.max(maxLen, `${label} maksimal ${maxLen} karakter`)
    : base
}

const optionalUrlField = z
  .string()
  .trim()
  .min(1)
  .nullish()
  .transform((val) => (val === undefined ? null : val))

export const QaOptionSchema = z.object({
  choice_id: nonEmptyTrimmed('choice_id'),
  teks: nonEmptyTrimmed('Teks opsi'),
  is_correct: z.boolean({ error: 'is_correct harus berupa boolean' }),
})
export type QaOption = z.infer<typeof QaOptionSchema>

export const QaItemSchema = z
  .object({
    item_id: nonEmptyTrimmed('item_id'),
    pertanyaan: nonEmptyTrimmed('Pertanyaan', 300),
    opsi: z
      .array(QaOptionSchema)
      .min(2, 'Setiap soal minimal memiliki 2 opsi')
      .max(6, 'Setiap soal maksimal memiliki 6 opsi'),
    gambar_url: optionalUrlField,
  })
  .superRefine((item, ctx) => {
    const seenChoices = new Set<string>()
    let correctCount = 0

    item.opsi.forEach((opt, idx) => {
      if (seenChoices.has(opt.choice_id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['opsi', idx, 'choice_id'],
          message: `choice_id "${opt.choice_id}" duplikat`,
        })
      }
      seenChoices.add(opt.choice_id)
      if (opt.is_correct) {
        correctCount += 1
      }
    })

    if (correctCount !== 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['opsi'],
        message: 'Setiap soal wajib memiliki tepat 1 jawaban benar',
      })
    }
  })
export type QaItem = z.infer<typeof QaItemSchema>

export const QaContentSchema = z
  .array(QaItemSchema)
  .min(2, 'Konten kuis minimal memiliki 2 soal')
  .max(100, 'Konten kuis maksimal 100 soal')
  .superRefine((items, ctx) => {
    const seenItems = new Set<string>()
    items.forEach((item, idx) => {
      if (seenItems.has(item.item_id)) {
        ctx.addIssue({
          code: 'custom',
          path: [idx, 'item_id'],
          message: `item_id "${item.item_id}" duplikat`,
        })
      }
      seenItems.add(item.item_id)
    })
  })
export type QaContent = z.infer<typeof QaContentSchema>

export const PairItemSchema = z
  .object({
    pair_id: nonEmptyTrimmed('pair_id'),
    kiri_teks: z.string().trim().nullish(),
    kanan_teks: z.string().trim().nullish(),
    kiri_gambar_url: optionalUrlField,
    kanan_gambar_url: optionalUrlField,
  })
  .superRefine((pair, ctx) => {
    const hasLeft = Boolean(pair.kiri_teks && pair.kiri_teks.length > 0) || Boolean(pair.kiri_gambar_url)
    const hasRight = Boolean(pair.kanan_teks && pair.kanan_teks.length > 0) || Boolean(pair.kanan_gambar_url)

    if (!hasLeft) {
      ctx.addIssue({
        code: 'custom',
        path: ['kiri_teks'],
        message: 'Sisi kiri pasangan wajib berisi teks atau gambar',
      })
    }
    if (!hasRight) {
      ctx.addIssue({
        code: 'custom',
        path: ['kanan_teks'],
        message: 'Sisi kanan pasangan wajib berisi teks atau gambar',
      })
    }
  })
export type PairItem = z.infer<typeof PairItemSchema>

export const PairsContentSchema = z
  .array(PairItemSchema)
  .min(3, 'Konten pasangan minimal memiliki 3 pasang')
  .max(100, 'Konten pasangan maksimal 100 pasang')
  .superRefine((pairs, ctx) => {
    const seenPairs = new Set<string>()
    pairs.forEach((pair, idx) => {
      if (seenPairs.has(pair.pair_id)) {
        ctx.addIssue({
          code: 'custom',
          path: [idx, 'pair_id'],
          message: `pair_id "${pair.pair_id}" duplikat`,
        })
      }
      seenPairs.add(pair.pair_id)
    })
  })
export type PairsContent = z.infer<typeof PairsContentSchema>

export const GroupEntryItemSchema = z.object({
  item_id: nonEmptyTrimmed('item_id'),
  teks: nonEmptyTrimmed('Teks item'),
})
export type GroupEntryItem = z.infer<typeof GroupEntryItemSchema>

export const GroupBucketSchema = z.object({
  group_id: nonEmptyTrimmed('group_id'),
  nama_grup: nonEmptyTrimmed('Nama grup'),
  items: z.array(GroupEntryItemSchema),
})
export type GroupBucket = z.infer<typeof GroupBucketSchema>

export const GroupsContentSchema = z
  .array(GroupBucketSchema)
  .min(2, 'Konten grup minimal memiliki 2 grup')
  .max(6, 'Konten grup maksimal 6 grup')
  .superRefine((groups, ctx) => {
    const seenGroups = new Set<string>()
    const seenItems = new Set<string>()
    let totalItems = 0

    groups.forEach((group, gIdx) => {
      if (seenGroups.has(group.group_id)) {
        ctx.addIssue({
          code: 'custom',
          path: [gIdx, 'group_id'],
          message: `group_id "${group.group_id}" duplikat`,
        })
      }
      seenGroups.add(group.group_id)

      group.items.forEach((item, iIdx) => {
        if (seenItems.has(item.item_id)) {
          ctx.addIssue({
            code: 'custom',
            path: [gIdx, 'items', iIdx, 'item_id'],
            message: `item_id "${item.item_id}" duplikat`,
          })
        }
        seenItems.add(item.item_id)
        totalItems += 1
      })
    })

    if (totalItems < 4) {
      ctx.addIssue({
        code: 'custom',
        message: 'Total item di seluruh grup minimal 4 item',
      })
    } else if (totalItems > 60) {
      ctx.addIssue({
        code: 'custom',
        message: 'Total item di seluruh grup maksimal 60 item',
      })
    }
  })
export type GroupsContent = z.infer<typeof GroupsContentSchema>

export const WHACK_OPTION_MAX_CHARS = 80

export interface ContentWarning {
  itemIndex: number
  itemId: string
  choiceId: string
  length: number
  message: string
}

export function getWhackAMoleWarnings(items: readonly QaItem[]): ContentWarning[] {
  const warnings: ContentWarning[] = []
  items.forEach((item, itemIndex) => {
    item.opsi.forEach((opt) => {
      const length = opt.teks.trim().length
      if (length > WHACK_OPTION_MAX_CHARS) {
        warnings.push({
          itemIndex,
          itemId: item.item_id,
          choiceId: opt.choice_id,
          length,
          message: `Opsi pada soal #${itemIndex + 1} melebihi ${WHACK_OPTION_MAX_CHARS} karakter (${length} karakter) sehingga berisiko terpotong di Whack-a-Mole`,
        })
      }
    })
  })
  return warnings
}

export function validateContentByKind(jenis: ContentKind, konten: unknown) {
  switch (jenis) {
    case 'qa':
      return QaContentSchema.safeParse(konten)
    case 'pairs':
      return PairsContentSchema.safeParse(konten)
    case 'groups':
      return GroupsContentSchema.safeParse(konten)
  }
}
