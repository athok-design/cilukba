import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { angka, tgl, umurTeks } from "@/lib/format";
import type { Kunjungan } from "@/lib/types";
import { JudulHalaman, Kartu, Kosong, LencanaNT, StatusLencana } from "@/components/ui";

export default async function P({ searchParams }: { searchParams: Promise<{ v?: string; nt?: string }> }) {
  const sp = await searchParams;
  const v = sp.v ?? (sp.nt ? "semua" : "menunggu");
  const supabase = await createClient();
  let q = supabase.from("kunjungan").select("*, anak(nama,tanggal_lahir)").eq("status", "selesai").order("tanggal", { ascending: false }).limit(200);
  if (v !== "semua") q = q.eq("verifikasi", v);
  if (sp.nt) q = q.eq("status_bb", sp.nt);
  const { data } = await q;
  const list = (data ?? []) as (Kunjungan & { anak: { nama: string; tanggal_lahir: string } })[];
  const tab = [["menunggu", "Menunggu verifikasi"], ["terverifikasi", "Terverifikasi"], ["semua", "Semua"]];
  return (
    <>
      <JudulHalaman judul="Daftar Hasil Pengukuran" sub="Periksa hasil antropometri otomatis dan sahkan hasilnya." />
      <div className="flex gap-2 overflow-x-auto mb-4">
        {tab.map(([k, l]) => <Link key={k} href={`?v=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${v === k && !sp.nt ? "bg-primary text-white" : "bg-white border border-line text-primary-dark"}`}>{l}</Link>)}
        <Link href="?nt=T" className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${sp.nt === "T" ? "bg-primary text-white" : "bg-white border border-line text-primary-dark"}`}>BB tidak naik (T)</Link>
      </div>
      {list.length === 0 ? <Kartu><Kosong judul="Tidak ada data" isi="Semua hasil sudah diverifikasi." /></Kartu> : (
        <>
          <Kartu className="hidden md:block overflow-x-auto">
            <table className="tabel">
              <thead><tr><th>Anak</th><th>Tanggal</th><th>BB</th><th>PB/TB</th><th>LK</th><th>N/T</th><th>Verifikasi</th><th></th></tr></thead>
              <tbody>
                {list.map((k) => (
                  <tr key={k.id}>
                    <td><div className="font-semibold text-primary-dark">{k.anak.nama}</div><div className="text-xs text-muted">{umurTeks(k.anak.tanggal_lahir, k.tanggal)}</div></td>
                    <td>{tgl(k.tanggal)}</td><td>{angka(k.berat_kg, "kg", 2)}</td><td>{angka(k.tinggi_cm, "cm")}</td><td>{angka(k.lingkar_kepala_cm, "cm")}</td>
                    <td><LencanaNT s={k.status_bb} /></td><td><StatusLencana status={k.verifikasi} /></td>
                    <td><Link href={`/bidan/verifikasi/${k.id}`} className="text-primary font-semibold text-sm whitespace-nowrap">{k.verifikasi === "menunggu" ? "Verifikasi" : "Lihat"}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Kartu>
          <div className="md:hidden space-y-2.5">
            {list.map((k) => (
              <Link key={k.id} href={`/bidan/verifikasi/${k.id}`} className="kartu p-4 block">
                <div className="flex justify-between"><span className="font-semibold text-primary-dark">{k.anak.nama}</span><StatusLencana status={k.verifikasi} /></div>
                <div className="text-sm text-muted">{tgl(k.tanggal)} · {umurTeks(k.anak.tanggal_lahir, k.tanggal)}</div>
                <div className="text-sm mt-1.5">BB {angka(k.berat_kg, "kg", 2)} · PB/TB {angka(k.tinggi_cm, "cm")} · LK {angka(k.lingkar_kepala_cm, "cm")}</div>
                <div className="mt-1.5"><LencanaNT s={k.status_bb} /></div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
