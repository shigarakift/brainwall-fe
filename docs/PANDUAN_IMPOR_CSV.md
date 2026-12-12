# Panduan Impor CSV — Brainwall

Gunakan fitur **Impor CSV** di Creator Studio untuk menambahkan hingga **100 soal/item** sekaligus dari spreadsheet.

---

## 1. Aturan Umum Template
- **Format berkas**: `.csv` dengan encoding **UTF-8 (disarankan dengan BOM)** dan pemisah titik koma (`;`) atau koma (`,`). Mengunduh template langsung dari aplikasi sudah menghasilkan UTF-8 BOM + `;` yang kompatibel dengan Excel setelan Indonesia.
- **Batas jumlah baris**: Maksimal **100 baris data** (tidak termasuk baris header).
- **Karakter berbahaya Excel**: Hindari awalan formula seperti `=`, `+`, `-`, `@` tanpa tujuan jelas karena sistem membersihkan/menandai input demi keamanan.

---

## 2. Format Kolom per Jenis Aktivitas

### A. Tanya Jawab (`qa` — untuk Kuis & Whack-a-Mole)
Header wajib (tujuh kolom):
`pertanyaan;jawaban_benar;salah_1;salah_2;salah_3;salah_4;salah_5`

- Setiap soal wajib memiliki **minimal 2 opsi** (`jawaban_benar` + minimal `salah_1`) dan **maksimal 6 opsi** (`jawaban_benar` + `salah_1` s.d. `salah_5`). Kolom `salah_2` sampai `salah_5` boleh dikosongkan.

Contoh baris `qa`:
```csv
pertanyaan;jawaban_benar;salah_1;salah_2;salah_3;salah_4;salah_5
Ibu kota Provinsi Jawa Barat adalah...;Bandung;Bogor;Bekasi;Cirebon;;
Matahari terbit dari arah barat.;Salah;Benar;;;;
```

### B. Pasangan (`pairs` — untuk Matching Pairs)
Header wajib (dua kolom):
`kiri;kanan`

- Keduanya tidak boleh kosong; minimal 3 pasangan (disarankan >= 6 pasangan) agar papan Matching berjalan optimal.

Contoh baris `pairs`:
```csv
kiri;kanan
Indonesia;Jakarta
Jepang;Tokyo
Malaysia;Kuala Lumpur
```

### C. Pengelompokan (`groups` — untuk Group Sort)
Header wajib (dua kolom):
`grup;item`

- Tiap baris mendefinisikan nama kategori (`grup`) dan item anggotanya (`item`). Usahakan minimal ada 2 grup berbeda dengan total minimal 4 item.

Contoh baris `groups`:
```csv
grup;item
Karnivora;Harimau
Karnivora;Elang
Herbivora;Sapi
Herbivora;Kelinci
```

---

## 3. Arti Warna pada Pratinjau Impor

| Indikator | Arti | Tindakan Guru |
| :--- | :--- | :--- |
| **Merah (Error)** | Baris melanggar aturan wajib (misalnya header tidak cocok, pertanyaan kosong, jumlah opsi < 2, pasangan tidak lengkap, atau melebihi batas 100 baris). | **Wajib diperbaiki** di file CSV atau dihapus sebelum tombol impor bisa dijalankan. |
| **Kuning (Peringatan)** | Baris valid secara struktur, tetapi ada potensi tampilan kurang nyaman (misalnya teks opsi/mole melebihi **80 karakter** dan akan dipotong pada game Whack-a-Mole, atau opsi duplikat). | **Tetap dapat diimpor**, namun disarankan diringkas agar mudah dibaca siswa di layar ponsel. |
