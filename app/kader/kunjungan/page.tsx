import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { angka, awalBulan, namaBulan, parseTanggal, tgl, umurTeks } from "@/lib/format";
import { JudulHalaman, Kartu, Kosong, LencanaNT, StatusLencana, TautanTombol } from "@/components/ui";

export default async function RiwayatKunjungan({ searchParams }: { searchParams: Promise<{ bulan?: string; status?: string }> }) {
  const sp = await searchParams;
  const bulan = sp.bulan ?? awalBulan();
  const status = sp.status ?? "semua";
  const supabase = await createClient();
  let q = supabase.from("kunjungan").select("*, anak(nama,tanggal_lahir)").eq("bulan", bulan).order("updated_at", { ascending: false });
  if (status !== "semua") q = q.eq("status", status);
  const { data } = await q;
  const list = (data ?? []) as (import("@/lib/types").Kunjungan & { anak: { nama: string; tanggal_lahir: string } })[];

  const pilihanBulan = Array.from({ length: 12 }, (_, i) => {
    const d = parseTanggal(awalBulan()); d.setMonth(d.getMonth() - i);
    return { v: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`, l: `${namaBulan(d.getMonth(), true)} ${d.getFullYear()}` };
  });

  return (
    <>
      <JudulHalaman judul="Kunjungan Posyandu" sub="Riwayat kunjungan dan draf yang belum diselesaikan." aksi={<TautanTombol href="/kader/kunjungan/baru"><Plus className="size-4" /> Mulai Kunjungan</TautanTombol>} />
      <Kartu className="p-4 mb-4">
        <form className="flex flex-col sm:flex-row gap-2">
          <select name="bulan" defaultValue={bulan} className="input sm:!w-56" aria-label="Bulan">{pilihanBulan.map((b) => <option key={b.v} value={b.v}>{b.l}</option>)}</select>
          <select name="status" defaultValue={status} className="input sm:!w-44" aria-label="Status">
            <option value="semua">Semua status</option><option value="draf">Draf</option><option value="selesai">Selesai</option>
          </select>
          <button className="rounded-xl bg-primary-soft text-primary-dark font-semibold px-5 min-h-11">Terapkan</button>
        </form>
      </Kartu>
      <Kartu className="overflow-x-auto">
        {list.length === 0 ? <Kosong judul="Belum ada kunjungan pada periode ini" /> : (
          <table className="tabel">
            <thead><tr><th>Anak</th><th>Tanggal</th><th>BB</th><th>PB/TB</th><th>LK</th><th>N/T</th><th>Status</th><th>Verifikasi</th><th></th></tr></thead>
            <tbody>
              {list.map((k) => (
                <tr key={k.id}>
                  <td><div className="font-semibold text-primary-dark">{k.anak.nama}</div><div className="text-xs text-muted">{umurTeks(k.anak.tanggal_lahir, k.tanggal)}</div></td>
                  <td>{tgl(k.tanggal)}</td>
                  <td>{angka(k.berat_kg, "kg", 2)}</td>
                  <td>{angka(k.tinggi_cm, "cm")}</td>
                  <td>{angka(k.lingkar_kepala_cm, "cm")}</td>
                  <td><LencanaNT s={k.status_bb} /></td>
                  <td><StatusLencana status={k.status} /></td>
                  <td>{k.status === "selesai" ? <StatusLencana status={k.verifikasi} /> : "-"}</td>
                  <td><Link href={`/kader/kunjungan/${k.id}`} className="text-primary font-semibold text-sm whitespace-nowrap">{k.status === "draf" ? "Lanjutkan" : "Lihat"}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Kartu>
    </>
  );
}
