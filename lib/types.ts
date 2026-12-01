export type Peran = "kader" | "bidan" | "orang_tua";
export type StatusAkun = "menunggu" | "aktif" | "perlu_perbaikan" | "nonaktif";
export type StatusRujukan = "menunggu_pemeriksaan" | "sedang_ditangani" | "perlu_tindak_lanjut" | "selesai";

export interface Profil {
  id: string;
  username: string;
  nama: string;
  no_wa: string | null;
  alamat: string | null;
  role: Peran;
  status: StatusAkun;
  catatan_verifikasi: string | null;
  setuju_wa: boolean;
  created_at: string;
}

export interface Anak {
  id: string;
  nik: string | null;
  nama: string;
  jenis_kelamin: "L" | "P";
  tanggal_lahir: string;
  tempat_lahir: string | null;
  nama_ibu: string | null;
  nama_ayah: string | null;
  alamat: string | null;
  bb_lahir_kg: number | null;
  pb_lahir_cm: number | null;
  aktif: boolean;
  alasan_nonaktif: string | null;
  created_at: string;
}

export interface Kunjungan {
  id: string;
  anak_id: string;
  jadwal_id: string | null;
  tanggal: string;
  bulan: string;
  hadir: boolean;
  berat_kg: number | null;
  tinggi_cm: number | null;
  cara_ukur: "telentang" | "berdiri" | null;
  lingkar_kepala_cm: number | null;
  penyuluhan: string | null;
  status: "draf" | "selesai";
  status_bb: "N" | "T" | "B" | "O" | null;
  verifikasi: "menunggu" | "terverifikasi";
  catatan_bidan: string | null;
  diverifikasi_oleh: string | null;
  diverifikasi_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Layanan {
  id: string;
  anak_id: string;
  kunjungan_id: string | null;
  jenis: "imunisasi" | "vitamin_a";
  nama_layanan: string;
  tanggal: string;
  status: "dikonfirmasi" | "dicatat";
  catatan: string | null;
  created_at: string;
}

export interface Rujukan {
  id: string;
  anak_id: string;
  kunjungan_id: string | null;
  alasan: string;
  otomatis: boolean;
  status: StatusRujukan;
  hasil_pemeriksaan: string | null;
  tindak_lanjut: string | null;
  created_at: string;
  updated_at: string;
}

export interface Jadwal {
  id: string;
  judul: string;
  jenis: "posyandu" | "imunisasi" | "vitamin_a" | "lainnya";
  tanggal: string;
  jam_mulai: string;
  jam_selesai: string;
  lokasi: string;
  keterangan: string | null;
  dibatalkan: boolean;
}

export interface Penyuluhan {
  id: string;
  anak_id: string;
  bidan_id: string;
  tanggal: string;
  topik: string;
  catatan: string;
  tindak_lanjut: string | null;
  created_at: string;
}

export interface Materi {
  id: string;
  judul: string;
  kategori: "informasi" | "tips" | "penyuluhan";
  ringkasan: string | null;
  isi: string;
  terbit: boolean;
  created_at: string;
}

export interface Notifikasi {
  id: string;
  judul: string;
  isi: string | null;
  tautan: string | null;
  dibaca: boolean;
  created_at: string;
}
