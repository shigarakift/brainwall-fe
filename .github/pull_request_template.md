## Ringkasan Perubahan

<!-- Jelaskan secara singkat apa yang ditambahkan, diubah, atau diperbaiki -->

## Area yang Disentuh

- [ ] Frontend / UI (`src/components`, `src/pages`, `src/features`, `src/styles`, `src/games`)
- [ ] Integrasi / RPC Client (`src/lib`, `e2e`, `scripts`)
- [ ] Database / Supabase (`supabase/migrations`, `supabase/tests`, `supabase/rollback`)
- [ ] CI / Konfigurasi / Dokumentasi (`.github`, `package.json`, `README.md`, `TECH_SPEC.md`)

## Checklist Wajib Sebelum Merge

- [ ] Sudah sinkron dengan branch target terbaru
- [ ] `pnpm run lint`, `pnpm run typecheck`, dan `pnpm run build` lolos tanpa error
- [ ] Tidak ada file `.env*`, secret/key, file desain mentah (`*.figcraft`), atau `*.tsbuildinfo` yang ikut ter-commit
- [ ] Tidak menghapus atau menimpa file di luar area kerja PR ini
- [ ] Ukuran PR tetap fokus (idealnya ≤ ±400 baris diff, kecuali migrasi/lockfile)

### Khusus Perubahan Database / Kontrak RPC _(centang jika berlaku)_

- [ ] `pnpm run test:db` (pgTAP) lolos
- [ ] Tidak mengubah file migrasi lama yang sudah masuk branch utama/server
- [ ] Script rollback di `supabase/rollback/` tersedia (bila diperlukan)
- [ ] Perubahan kontrak RPC sudah memperbarui `TECH_SPEC.md` dan `src/lib/rpc/contract.ts`

## Cara Menguji / Bukti (Opsional)

<!-- Lampirkan langkah uji singkat atau screenshot untuk perubahan UI -->
