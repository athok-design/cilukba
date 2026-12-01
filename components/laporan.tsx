"use client";

import { useEffect, useState } from "react";
import { FileDown, FileSpreadsheet, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { namaBulan, samarkanNik, tgl, umurBulan, hariIni } from "@/lib/format";
import { Bidang, JudulHalaman, Kartu, Kosong, Pesan, Tombol } from "@/components/ui";

const JENIS = {
  balita: "Data balita aktif/nonaktif",
  kehadiran: "Kehadiran",
  pengukuran: "Pengukuran dan pertumbuhan",
  imunisasi: "Imunisasi",
  vitamin_a: "Vitamin A",
  rujukan: "Rujukan dan tindak lanjut",
} as const;
type Jenis = keyof typeof JENIS;
type Tabel = { kolom: string[]; baris: (string | number)[][]; ringkasan: string[] };

const STATUS_RUJ: Record<string, string> = { menunggu_pemeriksaan: "Menunggu pemeriksaan", sedang_ditangani: "Sedang ditangani", perlu_tindak_lanjut: "Perlu tindak lanjut", selesai: "Selesai" };
const NT: Record<string, string> = { N: "Naik", T: "Tidak naik", B: "Baru", O: "Bulan lalu tidak ditimbang" };

export default function Laporan() {
  const kini = hariIni();
  const [jenis, setJenis] = useState<Jenis>("balita");
  const [periode, setPeriode] = useState<"bulanan" | "tahunan">("bulanan");
  const [tahun, setTahun] = useState(Number(kini.slice(0, 4)));
  const [bulan, setBulan] = useState(Number(kini.slice(5, 7)) - 1);
  const [hasil, setHasil] = useState<Tabel | null>(null);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const dari = periode === "bulanan" ? `${tahun}-${String(bulan + 1).padStart(2, "0")}-01` : `${tahun}-01-01`;
  const sampai = periode === "bulanan" ? new Date(tahun, bulan + 1, 0).toLocaleDateString("sv-SE") : `${tahun}-12-31`;
  const labelPeriode = periode === "bulanan" ? `${namaBulan(bulan, true)} ${tahun}` : `Tahun ${tahun}`;

  async function tampilkan() {
    setProses(true); setGalat(null);
    const s = createClient();
    let t: Tabel = { kolom: [], baris: [], ringkasan: [] };
    try {
      if (jenis === "balita") {
        const { data, error } = await s.from("anak").select("*").order("aktif", { ascending: false }).order("nama");
        if (error) throw error;
        const d = data ?? [];
        t = {
          kolom: ["No", "Nama", "NIK", "JK", "Tgl lahir", "Umur (bln)", "Status", "Keterangan"],
          baris: d.map((a, i) => [i + 1, a.nama, samarkanNik(a.nik), a.jenis_kelamin, tgl(a.tanggal_lahir), umurBulan(a.tanggal_lahir, sampai < kini ? sampai : kini), a.aktif ? "Aktif" : "Nonaktif", a.alasan_nonaktif ?? ""]),
          ringkasan: [`Aktif: ${d.filter((a) => a.aktif).length}`, `Nonaktif: ${d.filter((a) => !a.aktif).length}`, `Total: ${d.length}`],
        };
      }
      if (jenis === "kehadiran" || jenis === "pengukuran") {
        const { data, error } = await s.from("kunjungan").select("*, anak(nama,tanggal_lahir,jenis_kelamin)").gte("tanggal", dari).lte("tanggal", sampai).order("tanggal").order("anak_id");
        if (error) throw error;
        const d = (data ?? []) as { tanggal: string; hadir: boolean; status: string; berat_kg: number | null; tinggi_cm: number | null; lingkar_kepala_cm: number | null; status_bb: string | null; verifikasi: string; anak: { nama: string; tanggal_lahir: string; jenis_kelamin: string } }[];
        if (jenis === "kehadiran") {
          const { count } = await s.from("anak").select("id", { count: "exact", head: true }).eq("aktif", true);
          const hadir = d.filter((k) => k.hadir).length;
          t = {
            kolom: ["No", "Tanggal", "Nama", "JK", "Kehadiran", "Status kunjungan"],
            baris: d.map((k, i) => [i + 1, tgl(k.tanggal), k.anak.nama, k.anak.jenis_kelamin, k.hadir ? "Hadir" : "Belum hadir", k.status === "selesai" ? "Selesai" : "Draf"]),
            ringkasan: [`Kunjungan hadir: ${hadir}`, `Balita aktif saat ini: ${count ?? 0}`, periode === "bulanan" && count ? `Cakupan D/S: ${Math.round((hadir / count) * 100)}%` : ""].filter(Boolean),
          };
        } else {
          const sel = d.filter((k) => k.status === "selesai");
          t = {
            kolom: ["No", "Tanggal", "Nama", "JK", "Umur (bln)", "BB (kg)", "PB/TB (cm)", "LK (cm)", "N/T", "Verifikasi"],
            baris: sel.map((k, i) => [i + 1, tgl(k.tanggal), k.anak.nama, k.anak.jenis_kelamin, umurBulan(k.anak.tanggal_lahir, k.tanggal), k.berat_kg ?? "-", k.tinggi_cm ?? "-", k.lingkar_kepala_cm ?? "-", k.status_bb ? NT[k.status_bb] : "-", k.verifikasi === "terverifikasi" ? "Terverifikasi" : "Menunggu"]),
            ringkasan: [`Ditimbang: ${sel.length}`, `Naik (N): ${sel.filter((k) => k.status_bb === "N").length}`, `Tidak naik (T): ${sel.filter((k) => k.status_bb === "T").length}`, `Terverifikasi: ${sel.filter((k) => k.verifikasi === "terverifikasi").length}`],
          };
        }
      }
      if (jenis === "imunisasi" || jenis === "vitamin_a") {
        const { data, error } = await s.from("layanan").select("*, anak(nama,tanggal_lahir)").eq("jenis", jenis).eq("status", "dicatat").gte("tanggal", dari).lte("tanggal", sampai).order("tanggal");
        if (error) throw error;
        const d = (data ?? []) as { tanggal: string; nama_layanan: string; anak: { nama: string; tanggal_lahir: string } }[];
        const per = new Map<string, number>();
        d.forEach((l) => per.set(l.nama_layanan, (per.get(l.nama_layanan) ?? 0) + 1));
        t = {
          kolom: ["No", "Tanggal", "Nama", "Umur (bln)", jenis === "imunisasi" ? "Jenis imunisasi" : "Kapsul"],
          baris: d.map((l, i) => [i + 1, tgl(l.tanggal), l.anak.nama, umurBulan(l.anak.tanggal_lahir, l.tanggal), l.nama_layanan]),
          ringkasan: [`Total: ${d.length}`, ...[...per].map(([k, v]) => `${k}: ${v}`)],
        };
      }
      if (jenis === "rujukan") {
        const { data, error } = await s.from("rujukan").select("*, anak(nama)").gte("created_at", dari).lte("created_at", sampai + "T23:59:59+07:00").order("created_at");
        if (error) throw error;
        const d = (data ?? []) as { created_at: string; alasan: string; status: string; otomatis: boolean; tindak_lanjut: string | null; anak: { nama: string } }[];
        t = {
          kolom: ["No", "Tanggal", "Nama", "Alasan", "Sumber", "Status", "Tindak lanjut"],
          baris: d.map((r, i) => [i + 1, tgl(r.created_at), r.anak.nama, r.alasan, r.otomatis ? "Otomatis" : "Manual", STATUS_RUJ[r.status], r.tindak_lanjut ?? "-"]),
          ringkasan: [`Total: ${d.length}`, ...Object.entries(STATUS_RUJ).map(([k, v]) => `${v}: ${d.filter((r) => r.status === k).length}`)],
        };
      }
      setHasil(t);
    } catch (e) {
      setGalat((e as Error).message ?? "Gagal memuat laporan.");
    }
    setProses(false);
  }

  // Muat otomatis saat halaman dibuka dan setiap pilihan berubah (default: data balita)
  useEffect(() => {
    tampilkan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jenis, periode, bulan, tahun]);

  const namaFile = `Laporan_${JENIS[jenis].replace(/[^a-zA-Z]+/g, "_")}_${labelPeriode.replace(/\s/g, "_")}`;

  async function unduhPdf() {
    if (!hasil) return;
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF({ orientation: hasil.kolom.length > 7 ? "landscape" : "portrait" });
    doc.setFontSize(15); doc.setTextColor(36, 70, 111);
    doc.text("Cilukba · Posyandu Digital", 14, 16);
    doc.setFontSize(11); doc.setTextColor(38, 59, 86);
    doc.text(`Laporan ${JENIS[jenis]} · ${labelPeriode}`, 14, 23);
    doc.setFontSize(9); doc.setTextColor(113, 131, 154);
    doc.text(hasil.ringkasan.join("   |   "), 14, 29);
    autoTable(doc, { startY: 34, head: [hasil.kolom], body: hasil.baris.map((r) => r.map(String)), styles: { fontSize: 8 }, headStyles: { fillColor: [76, 145, 212] } });
    doc.setFontSize(8);
    doc.text(`Dicetak ${new Date().toLocaleString("id-ID")} · Hasil antropometri otomatis bukan diagnosis.`, 14, doc.internal.pageSize.getHeight() - 8);
    doc.save(`${namaFile}.pdf`);
  }

  async function unduhExcel() {
    if (!hasil) return;
    try {
      const mod = await import("xlsx");
      const XLSX = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
      const aoa = [[`Laporan ${JENIS[jenis]}`], [labelPeriode], [hasil.ringkasan.join(" | ")], [], hasil.kolom, ...hasil.baris];
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = hasil.kolom.map((k, i) => ({ wch: Math.max(10, k.length + 2, ...hasil.baris.map((r) => String(r[i] ?? "").length + 2)) }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Laporan");
      // Tulis ke array lalu unduh lewat Blob (lebih andal di browser daripada writeFile)
      const isi = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as ArrayBuffer;
      const blob = new Blob([isi], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${namaFile}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setGalat(`Gagal membuat file Excel: ${(e as Error).message}`);
    }
  }

  const tahunPilihan = Array.from({ length: 4 }, (_, i) => Number(kini.slice(0, 4)) - i);

  return (
    <>
      <JudulHalaman judul="Laporan" sub="Data tampil otomatis. Ganti kategori atau periode, lalu unduh sebagai PDF atau Excel." />
      <Kartu className="p-5 mb-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="lg:col-span-2">
            <Bidang label="Kategori laporan" htmlFor="jl">
              <select id="jl" className="input" value={jenis} onChange={(e) => { setJenis(e.target.value as Jenis); setHasil(null); }}>
                {Object.entries(JENIS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Bidang>
          </div>
          <Bidang label="Periode" htmlFor="pr">
            <select id="pr" className="input" value={periode} onChange={(e) => { setPeriode(e.target.value as typeof periode); setHasil(null); }}>
              <option value="bulanan">Bulanan</option><option value="tahunan">Tahunan</option>
            </select>
          </Bidang>
          <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-1">
            {periode === "bulanan" && (
              <Bidang label="Bulan" htmlFor="bl">
                <select id="bl" className="input" value={bulan} onChange={(e) => { setBulan(Number(e.target.value)); setHasil(null); }}>
                  {Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{namaBulan(i)}</option>)}
                </select>
              </Bidang>
            )}
            <Bidang label="Tahun" htmlFor="th">
              <select id="th" className="input" value={tahun} onChange={(e) => { setTahun(Number(e.target.value)); setHasil(null); }}>
                {tahunPilihan.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Bidang>
          </div>
          <Tombol varian="secondary" onClick={tampilkan} disabled={proses}><Search className="size-4" /> {proses ? "Memuat..." : "Muat Ulang"}</Tombol>
        </div>
        {jenis === "balita" && <p className="text-xs text-muted mt-3">Data balita menampilkan kondisi saat ini; periode tidak berpengaruh.</p>}
      </Kartu>

      {galat && <div className="mb-4"><Pesan nada="merah">{galat}</Pesan></div>}

      {hasil && (
        <Kartu className="p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-primary-dark">{JENIS[jenis]} · {labelPeriode}</h2>
              <p className="text-sm text-muted">{hasil.ringkasan.join(" · ")}</p>
            </div>
            <div className="flex gap-2">
              <Tombol varian="secondary" onClick={unduhPdf} disabled={!hasil.baris.length}><FileDown className="size-4" /> Unduh PDF</Tombol>
              <Tombol varian="secondary" onClick={unduhExcel} disabled={!hasil.baris.length}><FileSpreadsheet className="size-4" /> Unduh Excel</Tombol>
            </div>
          </div>
          {hasil.baris.length === 0 ? <Kosong judul="Tidak ada data pada periode ini" /> : (
            <div className="overflow-x-auto">
              <table className="tabel">
                <thead><tr>{hasil.kolom.map((k) => <th key={k}>{k}</th>)}</tr></thead>
                <tbody>{hasil.baris.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
              </table>
            </div>
          )}
        </Kartu>
      )}
    </>
  );
}
