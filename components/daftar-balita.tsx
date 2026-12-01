import Link from "next/link";
import { ChevronRight, Plus, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { awalBulan, samarkanNik, umurTeks } from "@/lib/format";
import type { Anak } from "@/lib/types";
import { JudulHalaman, Kartu, Kosong, Lencana, StatusLencana, TautanTombol } from "@/components/ui";
import ToggleStatusAnak from "@/components/toggle-status-anak";

export default async function DaftarBalita({ dasar, bolehTambah, q = "", status = "aktif" }: { dasar: string; bolehTambah: boolean; q?: string; status?: string }) {
  const supabase = await createClient();
  let query = supabase.from("anak").select("*, anak_orang_tua(profiles(nama))").order("nama");
  if (status === "aktif") query = query.eq("aktif", true);
  if (status === "nonaktif") query = query.eq("aktif", false);
  const bersih = q.replace(/[^\p{L}\p{N} .'-]/gu, "").trim();
  if (bersih) query = query.or(`nama.ilike.%${bersih}%,nik.ilike.%${bersih}%,nama_ibu.ilike.%${bersih}%`);
  const [{ data }, { data: hadir }] = await Promise.all([
    query,
    supabase.from("kunjungan").select("anak_id,status").eq("bulan", awalBulan()),
  ]);
  const list = (data ?? []) as (Anak & { anak_orang_tua: { profiles: { nama: string } | null }[] })[];
  const hadirMap = new Map((hadir ?? []).map((h) => [h.anak_id, h.status]));

  return (
    <>
      <JudulHalaman
        judul="Data Balita"
        sub={`${list.length} anak ditampilkan`}
        aksi={bolehTambah ? <TautanTombol href={`${dasar}/baru`}><Plus className="size-4" /> Tambah Balita</TautanTombol> : null}
      />
      <Kartu className="p-4 mb-4">
        <form className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input name="q" defaultValue={q} className="input !pl-10" placeholder="Cari nama anak, nama ibu, atau NIK" aria-label="Cari balita" />
          </div>
          <select name="status" defaultValue={status} className="input sm:!w-44" aria-label="Filter status">
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
            <option value="semua">Semua</option>
          </select>
          <button className="rounded-xl bg-primary-soft text-primary-dark font-semibold px-5 min-h-11">Terapkan</button>
        </form>
      </Kartu>

      {list.length === 0 ? (
        <Kartu><Kosong judul="Data balita tidak ditemukan" isi="Ubah kata kunci atau filter pencarian." /></Kartu>
      ) : (
        <>
          {/* Desktop */}
          <Kartu className="hidden md:block overflow-x-auto">
            <table className="tabel">
              <thead>
                <tr><th>Nama</th><th>NIK</th><th>Umur</th><th>JK</th><th>Orang tua (akun)</th><th>Bulan ini</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.id} className="hover:bg-[#f9fbff]">
                    <td className="font-semibold text-primary-dark">{a.nama}</td>
                    <td className="text-muted">{samarkanNik(a.nik)}</td>
                    <td>{umurTeks(a.tanggal_lahir)}</td>
                    <td>{a.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</td>
                    <td>{a.anak_orang_tua.map((o) => o.profiles?.nama).filter(Boolean).join(", ") || <span className="text-muted">Belum terhubung</span>}</td>
                    <td>{hadirMap.has(a.id) ? <StatusLencana status={hadirMap.get(a.id) === "selesai" ? "hadir" : "draf"} /> : <StatusLencana status="belum_hadir" />}</td>
                    <td>{bolehTambah ? <ToggleStatusAnak id={a.id} nama={a.nama} aktif={a.aktif} /> : <StatusLencana status={a.aktif ? "aktif" : "nonaktif"} />}</td>
                    <td><Link href={`${dasar}/${a.id}`} className="text-primary font-semibold text-sm whitespace-nowrap">Detail →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Kartu>
          {/* Mobile */}
          <div className="md:hidden space-y-2.5">
            {list.map((a) => (
              <div key={a.id} className="kartu p-4 flex items-center gap-3">
                <Link href={`${dasar}/${a.id}`} className="flex flex-1 min-w-0 items-center gap-3">
                <div className={`size-11 rounded-full grid place-items-center font-bold ${a.jenis_kelamin === "L" ? "bg-primary-soft text-primary" : "bg-[#fde8f0] text-[#c0587e]"}`}>{a.nama.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-primary-dark truncate">{a.nama}</div>
                  <div className="text-sm text-muted">{umurTeks(a.tanggal_lahir)} · {a.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</div>
                  <div className="flex gap-1.5 mt-1.5">
                    {!bolehTambah && !a.aktif && <Lencana nada="abu">Nonaktif</Lencana>}
                    {hadirMap.has(a.id) ? <StatusLencana status={hadirMap.get(a.id) === "selesai" ? "hadir" : "draf"} /> : a.aktif && <StatusLencana status="belum_hadir" />}
                  </div>
                </div>
                </Link>
                {bolehTambah && <ToggleStatusAnak id={a.id} nama={a.nama} aktif={a.aktif} />}
                <ChevronRight className="size-5 text-muted" />
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
