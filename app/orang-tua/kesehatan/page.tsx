import { anakSaya } from "@/lib/anak-aktif";
import { tgl } from "@/lib/format";
import type { Kunjungan, Penyuluhan, Rujukan } from "@/lib/types";
import { JudulHalaman, JudulKartu, Kartu, Kosong, StatusLencana } from "@/components/ui";
import PemilihAnak from "@/components/pemilih-anak";
import TanpaAnak from "@/components/tanpa-anak";

export default async function Kesehatan() {
  const { supabase, daftar, aktif } = await anakSaya();
  if (!aktif) return <TanpaAnak />;
  const [{ data: kj }, { data: peny }, { data: ruj }] = await Promise.all([
    supabase.from("kunjungan").select("*").eq("anak_id", aktif.id).eq("verifikasi", "terverifikasi").not("catatan_bidan", "is", null).order("tanggal", { ascending: false }),
    supabase.from("penyuluhan_individu").select("*").eq("anak_id", aktif.id).order("tanggal", { ascending: false }),
    supabase.from("rujukan").select("*").eq("anak_id", aktif.id).order("created_at", { ascending: false }),
  ]);
  const catatan = [
    ...((kj ?? []) as Kunjungan[]).map((k) => ({ tgl: k.tanggal, judul: "Catatan pemeriksaan Posyandu", isi: k.catatan_bidan!, tambahan: null as string | null })),
    ...((peny ?? []) as Penyuluhan[]).map((p) => ({ tgl: p.tanggal, judul: `Penyuluhan: ${p.topik}`, isi: p.catatan, tambahan: p.tindak_lanjut })),
  ].sort((a, b) => b.tgl.localeCompare(a.tgl));

  return (
    <>
      <JudulHalaman judul="Catatan Kesehatan" sub="Catatan dari Bidan. Untuk konsultasi, temui Bidan langsung di Posyandu." />
      <div className="grid lg:grid-cols-3 gap-4 md:gap-5">
        <PemilihAnak daftar={daftar} aktif={aktif} />
        <div className="lg:col-span-2 space-y-4 md:space-y-5">
          {(ruj ?? []).length > 0 && (
            <Kartu className="p-5">
              <JudulKartu>Pemantauan khusus</JudulKartu>
              <ul className="divide-y divide-line">
                {((ruj ?? []) as Rujukan[]).map((r) => (
                  <li key={r.id} className="py-3">
                    <div className="flex justify-between gap-2"><span className="font-semibold">{r.alasan}</span><StatusLencana status={r.status} /></div>
                    <div className="text-sm text-muted">{tgl(r.created_at)}</div>
                    {r.tindak_lanjut && <p className="text-sm mt-1">Tindak lanjut: {r.tindak_lanjut}</p>}
                  </li>
                ))}
              </ul>
            </Kartu>
          )}
          <Kartu className="p-5">
            <JudulKartu>Catatan Bidan</JudulKartu>
            {catatan.length === 0 ? <Kosong judul="Belum ada catatan" /> : (
              <ol className="relative border-l-2 border-primary-soft ml-2 space-y-5">
                {catatan.map((c, i) => (
                  <li key={i} className="pl-5 relative">
                    <span className="absolute -left-[7px] top-1.5 size-3 rounded-full bg-primary" />
                    <div className="text-sm text-muted">{tgl(c.tgl)}</div>
                    <div className="font-semibold text-primary-dark">{c.judul}</div>
                    <p className="text-[15px] mt-0.5">{c.isi}</p>
                    {c.tambahan && <p className="text-sm text-muted mt-1">Tindak lanjut: {c.tambahan}</p>}
                  </li>
                ))}
              </ol>
            )}
          </Kartu>
        </div>
      </div>
    </>
  );
}
