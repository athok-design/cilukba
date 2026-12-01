import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { samarkanNik, tgl, umurTeks } from "@/lib/format";
import type { Anak, Kunjungan, Layanan, Penyuluhan, Rujukan } from "@/lib/types";
import { BarisInfo, JudulKartu, Kartu, Lencana, Pesan, StatusLencana, TautanTombol } from "@/components/ui";
import GrafikPertumbuhan from "@/components/grafik-pertumbuhan";
import RiwayatUkur from "@/components/riwayat-ukur";
import AksiAnak from "@/components/aksi-anak";
import BuatRujukan from "@/components/buat-rujukan";
import KelolaOrtu from "@/components/kelola-ortu";

export default async function DetailAnak({ id, peran }: { id: string; peran: "kader" | "bidan" }) {
  const supabase = await createClient();
  const { data: anak } = await supabase.from("anak").select("*").eq("id", id).single<Anak>();
  if (!anak) notFound();
  const [kunjungan, layanan, rujukan, penyuluhan, relasi, ortuAktif] = await Promise.all([
    supabase.from("kunjungan").select("*").eq("anak_id", id).order("tanggal", { ascending: false }),
    supabase.from("layanan").select("*").eq("anak_id", id).order("tanggal", { ascending: false }),
    supabase.from("rujukan").select("*").eq("anak_id", id).order("created_at", { ascending: false }),
    supabase.from("penyuluhan_individu").select("*").eq("anak_id", id).order("tanggal", { ascending: false }),
    supabase.from("anak_orang_tua").select("orang_tua_id, profiles(id,nama,username,no_wa)").eq("anak_id", id),
    peran === "kader" ? supabase.from("profiles").select("id,nama,username").eq("role", "orang_tua").eq("status", "aktif").order("nama") : Promise.resolve({ data: [] }),
  ]);
  const kj = (kunjungan.data ?? []) as Kunjungan[];
  const selesai = kj.filter((k) => k.status === "selesai");
  const ortu = (relasi.data ?? []).map((r) => r.profiles as unknown as { id: string; nama: string; username: string; no_wa: string | null });
  const dasar = `/${peran}`;

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-4">
          <div className={`size-16 rounded-full grid place-items-center text-2xl font-bold ${anak.jenis_kelamin === "L" ? "bg-primary-soft text-primary" : "bg-[#fde8f0] text-[#c0587e]"}`}>{anak.nama.charAt(0)}</div>
          <div>
            <h1 className="text-2xl md:text-[28px] font-bold text-primary-dark">{anak.nama}</h1>
            <p className="text-muted">{umurTeks(anak.tanggal_lahir)} · {anak.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}</p>
            <div className="mt-1"><StatusLencana status={anak.aktif ? "aktif" : "nonaktif"} /></div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {peran === "kader" && anak.aktif && <TautanTombol href={`/kader/kunjungan/baru?anak=${anak.id}`}>Mulai Kunjungan</TautanTombol>}
          {peran === "kader" && <TautanTombol varian="secondary" href={`/kader/balita/${anak.id}/ubah`}>Ubah Data</TautanTombol>}
          {peran === "kader" && anak.aktif && <BuatRujukan anakId={anak.id} nama={anak.nama} adaTerbuka={((rujukan.data ?? []) as Rujukan[]).some((r) => r.status !== "selesai")} />}
          {peran === "bidan" && <TautanTombol varian="secondary" href={`/bidan/penyuluhan?anak=${anak.id}`}>Tulis Penyuluhan</TautanTombol>}
          {peran === "bidan" && <TautanTombol varian="secondary" href={`/bidan/layanan?anak=${anak.id}`}>Konfirmasi Layanan</TautanTombol>}
        </div>
      </div>

      {!anak.aktif && <div className="mb-4"><Pesan nada="abu">Anak nonaktif{anak.alasan_nonaktif ? `: ${anak.alasan_nonaktif}` : ""}. Data tetap tersimpan untuk riwayat dan laporan.</Pesan></div>}

      <div className="grid lg:grid-cols-3 gap-4 md:gap-5">
        <div className="space-y-4 md:space-y-5">
          <Kartu className="p-5">
            <JudulKartu>Identitas (Buku KIA)</JudulKartu>
            <BarisInfo label="NIK" nilai={samarkanNik(anak.nik)} />
            <BarisInfo label="Tanggal lahir" nilai={tgl(anak.tanggal_lahir)} />
            <BarisInfo label="Tempat lahir" nilai={anak.tempat_lahir ?? "-"} />
            <BarisInfo label="Nama ibu" nilai={anak.nama_ibu ?? "-"} />
            <BarisInfo label="Nama ayah" nilai={anak.nama_ayah ?? "-"} />
            <BarisInfo label="Alamat" nilai={anak.alamat ?? "-"} />
            <BarisInfo label="BB / PB lahir" nilai={`${anak.bb_lahir_kg ?? "-"} kg / ${anak.pb_lahir_cm ?? "-"} cm`} />
            {peran === "kader" && <div className="mt-4"><AksiAnak id={anak.id} aktif={anak.aktif} nama={anak.nama} /></div>}
          </Kartu>
          <Kartu className="p-5">
            <JudulKartu>Akun Orang Tua</JudulKartu>
            {peran === "kader" ? (
              <KelolaOrtu anakId={anak.id} terhubung={ortu} pilihan={(ortuAktif.data ?? []) as { id: string; nama: string; username: string }[]} />
            ) : ortu.length ? (
              ortu.map((o) => <BarisInfo key={o.id} label={o.nama} nilai={`@${o.username}`} />)
            ) : (
              <p className="text-sm text-muted">Belum terhubung ke akun orang tua.</p>
            )}
          </Kartu>
        </div>

        <div className="lg:col-span-2 space-y-4 md:space-y-5">
          <Kartu className="p-5">
            <JudulKartu>Grafik Pertumbuhan</JudulKartu>
            <GrafikPertumbuhan jk={anak.jenis_kelamin} tanggalLahir={anak.tanggal_lahir} data={selesai} />
          </Kartu>
          <Kartu className="p-5">
            <JudulKartu>Riwayat Pengukuran</JudulKartu>
            <RiwayatUkur data={kj} tanggalLahir={anak.tanggal_lahir} tautan={(k) => (peran === "kader" ? `/kader/kunjungan/${k.id}` : k.status === "selesai" ? `/bidan/verifikasi/${k.id}` : null)} />
          </Kartu>
          <div className="grid md:grid-cols-2 gap-4 md:gap-5">
            <Kartu className="p-5">
              <JudulKartu>Imunisasi & Vitamin A</JudulKartu>
              {((layanan.data ?? []) as Layanan[]).length === 0 ? <p className="text-sm text-muted">Belum ada catatan.</p> : (
                <ul className="divide-y divide-line">
                  {((layanan.data ?? []) as Layanan[]).map((l) => (
                    <li key={l.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                      <div><div className="font-semibold">{l.nama_layanan}</div><div className="text-muted">{tgl(l.tanggal)}</div></div>
                      <StatusLencana status={l.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Kartu>
            <Kartu className="p-5">
              <JudulKartu>Rujukan & Penyuluhan</JudulKartu>
              {((rujukan.data ?? []) as Rujukan[]).map((r) => (
                <div key={r.id} className="py-2.5 border-b border-line text-sm">
                  <div className="flex justify-between gap-2"><span className="font-semibold">{r.alasan}</span><StatusLencana status={r.status} /></div>
                  <div className="text-muted">{tgl(r.created_at)}{r.otomatis && " · otomatis"}</div>
                  {peran === "bidan" && <a href={`/bidan/rujukan/${r.id}`} className="text-primary font-semibold">Buka rujukan</a>}
                </div>
              ))}
              {((penyuluhan.data ?? []) as Penyuluhan[]).map((p) => (
                <div key={p.id} className="py-2.5 border-b border-line last:border-0 text-sm">
                  <div className="flex justify-between gap-2"><span className="font-semibold">{p.topik}</span><Lencana nada="biru">Penyuluhan</Lencana></div>
                  <div className="text-muted">{tgl(p.tanggal)}</div>
                  <p className="mt-1">{p.catatan}</p>
                </div>
              ))}
              {!rujukan.data?.length && !penyuluhan.data?.length && <p className="text-sm text-muted">Belum ada catatan.</p>}
            </Kartu>
          </div>
        </div>
      </div>
      <p className="sr-only">{dasar}</p>
    </>
  );
}
