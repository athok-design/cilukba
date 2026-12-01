const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PANJANG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function parseTanggal(s: string): Date {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function hariIni(): string {
  const d = new Date();
  const wib = new Date(d.getTime() + (d.getTimezoneOffset() + 420) * 60000);
  return `${wib.getFullYear()}-${String(wib.getMonth() + 1).padStart(2, "0")}-${String(wib.getDate()).padStart(2, "0")}`;
}

export function tgl(s: string | null | undefined): string {
  if (!s) return "-";
  const d = parseTanggal(s);
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

export function tglPanjang(s: string): string {
  const d = parseTanggal(s);
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN_PANJANG[d.getMonth()]} ${d.getFullYear()}`;
}

export function waktu(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
}

export function namaBulan(i: number, panjang = false) {
  return panjang ? BULAN_PANJANG[i] : BULAN[i];
}

/** Umur dalam bulan penuh pada tanggal tertentu */
export function umurBulan(lahir: string, pada: string = hariIni()): number {
  const a = parseTanggal(lahir);
  const b = parseTanggal(pada);
  let bulan = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() < a.getDate()) bulan -= 1;
  return Math.max(0, bulan);
}

export function umurHari(lahir: string, pada: string = hariIni()): number {
  return Math.round((parseTanggal(pada).getTime() - parseTanggal(lahir).getTime()) / 86400000);
}

export function umurTeks(lahir: string, pada?: string): string {
  const b = umurBulan(lahir, pada);
  const th = Math.floor(b / 12);
  const bl = b % 12;
  if (th === 0) return `${bl} bulan`;
  return bl === 0 ? `${th} tahun` : `${th} tahun ${bl} bulan`;
}

export function samarkanNik(nik: string | null): string {
  if (!nik) return "-";
  return nik.length > 6 ? `${nik.slice(0, 4)}********${nik.slice(-4)}` : "****";
}

export function angka(n: number | null | undefined, satuan = "", desimal = 1): string {
  if (n === null || n === undefined) return "-";
  return `${Number(n).toLocaleString("id-ID", { minimumFractionDigits: 0, maximumFractionDigits: desimal })}${satuan ? " " + satuan : ""}`;
}

export function awalBulan(s: string = hariIni()) {
  return s.slice(0, 7) + "-01";
}
