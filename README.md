# Cilukba · Posyandu Digital

Pantau Tumbuh, Dukung Sehat Si Kecil. Aplikasi web responsif (mobile-first) untuk Posyandu balita dengan tiga peran: **Kader Admin**, **Bidan**, dan **Orang Tua**.

Teknologi: Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + Supabase (Auth, Postgres, RLS).

## Menjalankan

```bash
npm install
npm run dev        # buka http://localhost:3000
```

File `.env.local` sudah berisi URL dan publishable key proyek Supabase **cilukba**.

## Akun contoh

| Peran | Username | Password |
|---|---|---|
| Kader Admin | `kader` | `cilukba123` |
| Bidan | `bidan` | `cilukba123` |
| Orang Tua (2 anak: Zahra, Nayla) | `bunda.zahra` | `cilukba123` |
| Orang Tua (1 anak: Raka, ada rujukan otomatis) | `ibu.raka` | `cilukba123` |
| Orang Tua (menunggu verifikasi) | `ayah.bima` | `cilukba123` |

Login memakai **username + password**. Di belakang layar, username dipetakan ke email internal `username@pengguna.cilukba.app` (tidak pernah dikirimi email). Pendaftaran orang tua lewat fungsi database `daftar_orang_tua`, sehingga tidak perlu konfirmasi email.

Lupa password: belum ada reset mandiri (tidak ada email). Kader/admin bisa mengatur ulang dari Supabase Dashboard → Authentication → Users.

## Struktur halaman

- `/login`, `/daftar`, `/status-akun`
- **Kader** `/kader`: dashboard, data balita (tambah/ubah/nonaktifkan/hubungkan orang tua), akun orang tua (verifikasi), kunjungan lima meja (draf → ringkasan → konfirmasi), jadwal + pengingat WhatsApp manual, materi penyuluhan umum, laporan PDF/Excel, notifikasi, pengaturan.
- **Bidan** `/bidan`: dashboard, daftar pemeriksaan + verifikasi antropometri, rujukan + tindak lanjut, konfirmasi imunisasi/vitamin A, penyuluhan individual, data balita, laporan.
- **Orang Tua** `/orang-tua`: beranda dengan pemilih anak, profil anak, grafik & riwayat pertumbuhan, catatan kesehatan, imunisasi & vitamin A, jadwal, info & tips, notifikasi, profil.

## Aturan yang dijaga di database (bukan hanya di tampilan)

- RLS di semua tabel: orang tua hanya melihat anak yang terhubung ke akunnya dan hanya kunjungan berstatus selesai.
- Peran dan status akun tidak bisa diubah sendiri (trigger `jaga_profil`).
- Kader tidak bisa memverifikasi; Bidan tidak bisa mengubah angka pengukuran (trigger `kunjungan_sebelum`). Jika Kader mengoreksi angka setelah diverifikasi, status kembali "Menunggu verifikasi".
- Layanan imunisasi/vitamin A harus dikonfirmasi Bidan dulu, baru dicatat Kader (trigger `jaga_layanan`).
- Status N/T/B/O dihitung otomatis saat kunjungan selesai. T dua bulan berturut-turut membuat rujukan otomatis dan notifikasi ke Bidan.
- Anak otomatis nonaktif setelah melewati 59 bulan (`sinkron_status_usia`, dijalankan saat dashboard Kader dibuka). Data nonaktif tidak dihapus.
- Satu kunjungan per anak per bulan; pengingat WhatsApp unik per jadwal + orang tua + jenis + tanggal (mencegah kirim ganda).
- Perubahan data penting tercatat di `audit_log`.

## Pengingat WhatsApp

Manual dan gratis: di halaman Jadwal, tombol **Pengingat WA** membuka `wa.me` dengan pesan siap kirim untuk tiap orang tua yang setuju menerima pengingat. Pengiriman tercatat agar tidak ganda. Jika tanggal jadwal diubah, pengingat dihitung ulang dari tanggal baru.

## Standar antropometri

Z-score dihitung dari tabel LMS WHO Child Growth Standards (tabel `who_lms`) dengan ambang kategori Permenkes No. 2/2020. Hasil hanya ditampilkan ke Kader/Bidan sebagai hasil hitung otomatis yang perlu disahkan Bidan; orang tua hanya melihat catatan Bidan setelah diverifikasi. Jika tabel `who_lms` kosong, aplikasi tetap berjalan dan menampilkan pesan bahwa standar belum dimuat. Uji dan tetapkan standar ini sebelum dipakai operasional.
