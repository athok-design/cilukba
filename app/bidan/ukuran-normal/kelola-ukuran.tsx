"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { waktu } from "@/lib/format";
import { Bidang, JudulKartu, Kartu, Kosong, Pesan, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

export type UkuranNormal = {
  id: string; jenis_kelamin: "L" | "P"; umur_min_bulan: number; umur_max_bulan: number;
  bb_min_kg: number | null; bb_max_kg: number | null; tb_min_cm: number | null; tb_max_cm: number | null;
  lk_min_cm: number | null; lk_max_cm: number | null; updated_at: string;
};
const KOLOM = [
  ["bb_min_kg", "BB min", "kg"], ["bb_max_kg", "BB maks", "kg"],
  ["tb_min_cm", "PB/TB min", "cm"], ["tb_max_cm", "PB/TB maks", "cm"],
  ["lk_min_cm", "LK min", "cm"], ["lk_max_cm", "LK maks", "cm"],
] as const;
type Form = Record<string, string> & { id?: string };
const kosong = (jk: "L" | "P"): Form => ({ jenis_kelamin: jk, umur_min_bulan: "", umur_max_bulan: "", bb_min_kg: "", bb_max_kg: "", tb_min_cm: "", tb_max_cm: "", lk_min_cm: "", lk_max_cm: "" });
const rentang = (a: number | null, b: number | null) => (a == null && b == null ? "-" : `${a ?? "…"}–${b ?? "…"}`);

export default function KelolaUkuran({ data }: { data: UkuranNormal[] }) {
  const router = useRouter();
  const [f, setF] = useState<Form | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [proses, setProses] = useState(false);
  const [hapus, setHapus] = useState<UkuranNormal | null>(null);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    const n = (k: string) => (f[k] === "" ? null : Number(f[k].replace(",", ".")));
    const mn = n("umur_min_bulan"), mx = n("umur_max_bulan");
    if (mn == null || mx == null || mn < 0 || mx > 59 || mx < mn) { setGalat("Umur harus 0–59 bulan dan umur akhir tidak boleh lebih kecil dari umur awal."); return; }
    const bentrok = data.find((d) => d.id !== f.id && d.jenis_kelamin === f.jenis_kelamin && mn <= d.umur_max_bulan && mx >= d.umur_min_bulan);
    if (bentrok) { setGalat(`Rentang umur bertumpuk dengan kelompok ${bentrok.umur_min_bulan}–${bentrok.umur_max_bulan} bulan.`); return; }
    for (const [a, b, l] of [["bb_min_kg", "bb_max_kg", "Berat"], ["tb_min_cm", "tb_max_cm", "Panjang/tinggi"], ["lk_min_cm", "lk_max_cm", "Lingkar kepala"]]) {
      const x = n(a), y = n(b);
      if (x != null && y != null && y < x) { setGalat(`${l}: nilai maksimal harus lebih besar dari minimal.`); return; }
    }
    const isi = { jenis_kelamin: f.jenis_kelamin, umur_min_bulan: mn, umur_max_bulan: mx, ...Object.fromEntries(KOLOM.map(([k]) => [k, n(k)])) };
    setProses(true);
    const s = createClient();
    const { error } = f.id ? await s.from("ukuran_normal").update(isi).eq("id", f.id) : await s.from("ukuran_normal").insert(isi);
    setProses(false);
    if (error) { setGalat(error.message); return; }
    setF(null); setGalat(null); router.refresh();
  }

  async function hapusBaris() {
    if (!hapus) return;
    setProses(true);
    await createClient().from("ukuran_normal").delete().eq("id", hapus.id);
    setProses(false); setHapus(null); router.refresh();
  }

  const ubah = (d: UkuranNormal) => { setGalat(null); setF({ id: d.id, jenis_kelamin: d.jenis_kelamin, ...Object.fromEntries(["umur_min_bulan", "umur_max_bulan", ...KOLOM.map(([k]) => k)].map((k) => [k, (d as unknown as Record<string, number | null>)[k]?.toString() ?? ""])) }); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <>
      <Pesan nada="biru">Angka awal diambil dari kisaran standar WHO (−2 SD sampai +2 SD) sebagai contoh. Silakan sesuaikan. Kolom yang dikosongkan tidak diperiksa.</Pesan>

      {f && (
        <Kartu className="p-5 md:p-6 mt-5">
          <JudulKartu>{f.id ? "Ubah kelompok umur" : "Kelompok umur baru"}</JudulKartu>
          <form onSubmit={simpan} className="grid grid-cols-2 md:grid-cols-6 gap-4" noValidate>
            <Bidang label="Jenis kelamin" htmlFor="jk">
              <select id="jk" className="input" value={f.jenis_kelamin} onChange={(e) => setF({ ...f, jenis_kelamin: e.target.value })}><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
            </Bidang>
            <Bidang label="Umur dari" satuan="bln" htmlFor="u1"><input id="u1" type="number" min={0} max={59} className="input pr-12" value={f.umur_min_bulan} onChange={(e) => setF({ ...f, umur_min_bulan: e.target.value })} /></Bidang>
            <Bidang label="Umur sampai" satuan="bln" htmlFor="u2"><input id="u2" type="number" min={0} max={59} className="input pr-12" value={f.umur_max_bulan} onChange={(e) => setF({ ...f, umur_max_bulan: e.target.value })} /></Bidang>
            <div className="hidden md:block md:col-span-3" />
            {KOLOM.map(([k, l, sat]) => (
              <Bidang key={k} label={l} satuan={sat} htmlFor={k}>
                <input id={k} type="number" step="0.1" inputMode="decimal" autoComplete="off" onWheel={(e) => e.currentTarget.blur()} className="input pr-12" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
              </Bidang>
            ))}
            {galat && <div className="col-span-2 md:col-span-6"><Pesan nada="merah">{galat}</Pesan></div>}
            <div className="col-span-2 md:col-span-6 flex justify-end gap-2">
              <Tombol type="button" varian="secondary" onClick={() => setF(null)}>Batal</Tombol>
              <Tombol type="submit" disabled={proses}>{proses ? "Menyimpan..." : "Simpan"}</Tombol>
            </div>
          </form>
        </Kartu>
      )}

      <div className="grid xl:grid-cols-2 gap-4 md:gap-5 mt-5">
        {(["L", "P"] as const).map((jk) => {
          const baris = data.filter((d) => d.jenis_kelamin === jk);
          return (
            <Kartu key={jk} className="p-5">
              <JudulKartu aksi={!f && <Tombol varian="ghost" className="!min-h-9 !text-sm" onClick={() => { setGalat(null); setF(kosong(jk)); }}><Plus className="size-4" /> Tambah</Tombol>}>
                {jk === "L" ? "Laki-laki" : "Perempuan"}
              </JudulKartu>
              {baris.length === 0 ? <Kosong judul="Belum ada kelompok umur" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-muted border-b border-line">
                      <th className="py-2 pr-2">Umur (bln)</th><th className="py-2 pr-2">BB (kg)</th><th className="py-2 pr-2">PB/TB (cm)</th><th className="py-2 pr-2">LK (cm)</th><th />
                    </tr></thead>
                    <tbody>
                      {baris.map((d) => (
                        <tr key={d.id} className="border-b border-line last:border-0">
                          <td className="py-2.5 pr-2 font-semibold text-primary-dark">{d.umur_min_bulan}–{d.umur_max_bulan}</td>
                          <td className="py-2.5 pr-2">{rentang(d.bb_min_kg, d.bb_max_kg)}</td>
                          <td className="py-2.5 pr-2">{rentang(d.tb_min_cm, d.tb_max_cm)}</td>
                          <td className="py-2.5 pr-2">{rentang(d.lk_min_cm, d.lk_max_cm)}</td>
                          <td className="py-2.5 text-right whitespace-nowrap">
                            <button className="p-2 rounded-full hover:bg-primary-soft" aria-label="Ubah" onClick={() => ubah(d)}><Pencil className="size-4" /></button>
                            <button className="p-2 rounded-full hover:bg-danger-soft text-[#c44f4f]" aria-label="Hapus" onClick={() => setHapus(d)}><Trash2 className="size-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-xs text-muted mt-2">Terakhir diubah {waktu(baris.reduce((a, b) => (a.updated_at > b.updated_at ? a : b)).updated_at)}</p>
                </div>
              )}
            </Kartu>
          );
        })}
      </div>

      <Konfirmasi buka={!!hapus} onBatal={() => setHapus(null)} onYa={hapusBaris} proses={proses} varian="danger" labelYa="Ya, Hapus"
        judul="Hapus kelompok umur ini?" isi={<>Kelompok {hapus?.jenis_kelamin === "L" ? "laki-laki" : "perempuan"} umur {hapus?.umur_min_bulan}–{hapus?.umur_max_bulan} bulan dihapus. Anak di rentang umur ini tidak akan diperiksa sampai Anda menambahkannya lagi.</>} />
    </>
  );
}
