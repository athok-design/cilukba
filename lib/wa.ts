export function nomorWa(no: string | null): string | null {
  if (!no) return null;
  let n = no.replace(/[^0-9]/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  if (!n.startsWith("62")) return null;
  return n;
}

export function tautanWa(no: string | null, pesan: string): string | null {
  const n = nomorWa(no);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(pesan)}` : null;
}

/** Tautan WhatsApp tanpa nomor: pesan sudah terisi, pengguna memilih grup tujuan di WhatsApp. */
export function tautanWaGrup(pesan: string): string {
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(pesan)}`;
}

export type GrupWa = { wa_grup_nama: string | null; wa_grup_link: string | null };
export type LogPengingat = { jadwal_id: string; jenis: string; tanggal_jadwal: string; dikirim_at: string };
export const JENIS_PENGINGAT = ["H-3", "H-1", "pembatalan"] as const;
