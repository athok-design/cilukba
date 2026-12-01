import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { anakSaya } from "@/lib/anak-aktif";
import { angka, tgl, umurTeks } from "@/lib/format";
import type { Jadwal, Kunjungan, Layanan } from "@/lib/types";
import { BarisInfo, JudulKartu, Kartu, LencanaNT, Pesan, StatusLencana } from "@/components/ui";
import KartuJadwal from "@/components/kartu-jadwal";

export default async function DetailJadwal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, daftar } = await anakSaya();
  const { data: j } = await supabase.from("jadwal").select("*").eq("id", id).single<Jadwal>();
  if (!j) notFound();

  const ids = daftar.map((a) => a.id);
  const [{ data: kj }, { data: ly }] = ids.length
    ? await Promise.all([
        supabase.from("kunjungan").select("*").in("anak_id", ids).or(`jadwal_id.eq.${j.id},tanggal.eq.${j.tanggal}`),
        supabase.from("layanan").select("*").in("anak_id", ids).eq("tanggal", j.tanggal),
      ])
    : [{ data: [] }, { data: [] }];
  const kunjungan = (kj ?? []) as Kunjungan[];
  const layanan = (ly ?? []) as Layanan[];

  return (
    <>
      <Link href="/orang-tua/jadwal" className="inline-flex items-center gap-1.5 text-sm text-muted mb-3"><ArrowLeft className="size-4" /> Jadwal Posyandu</Link>
      <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
        <Kartu className="p-5 lg:col-span-2 h-fit">
          <JudulKartu>Detail Kegiatan</JudulKartu>
          <KartuJadwal j={j} />
        </Kartu>
        <div className="lg:col-span-3 space-y-4 md:space-y-5">
          {j.dibatalkan && <Pesan nada="merah">Kegiatan ini dibatalkan oleh Kader.</Pesan>}
          {daftar.length === 0 && <Kartu className="p-5"><p className="text-sm text-muted">Belum ada anak yang terhubung ke akun Anda.</p></Kartu>}
          {daftar.map((a) => {
            const k = kunjungan.find((x) => x.anak_id === a.id);
            const l = layanan.filter((x) => x.anak_id === a.id);
            return (
              <Kartu key={a.id} className="p-5">
                <JudulKartu aksi={k ? <StatusLencana status="hadir" /> : <StatusLencana status="belum_hadir" />}>{a.nama}</JudulKartu>
                {!k ? (
                  <p className="text-sm text-muted">Tidak ada catatan kehadiran {a.nama} pada kegiatan ini.</p>
                ) : (
                  <>
                    <p className="text-sm text-muted mb-2">Umur saat itu: {umurTeks(a.tanggal_lahir, k.tanggal)} · ditimbang {tgl(k.tanggal)}</p>
                    <BarisInfo label="Berat badan" nilai={angka(k.berat_kg, "kg", 2)} />
                    <BarisInfo label={k.cara_ukur === "berdiri" ? "Tinggi badan" : "Panjang badan"} nilai={angka(k.tinggi_cm, "cm")} />
                    <BarisInfo label="Lingkar kepala" nilai={angka(k.lingkar_kepala_cm, "cm")} />
                    <BarisInfo label="Status berat badan" nilai={<LencanaNT s={k.status_bb} />} />
                    <BarisInfo label="Verifikasi Bidan" nilai={<StatusLencana status={k.verifikasi} />} />
                    {k.penyuluhan && <BarisInfo label="Penyuluhan" nilai={k.penyuluhan} />}
                    {l.length > 0 && <BarisInfo label="Imunisasi / Vitamin A" nilai={l.map((x) => x.nama_layanan).join(", ")} />}
                    {k.verifikasi === "terverifikasi" && k.catatan_bidan && (
                      <div className="mt-3"><Pesan nada="hijau"><strong>Catatan Bidan:</strong> {k.catatan_bidan}</Pesan></div>
                    )}
                  </>
                )}
              </Kartu>
            );
          })}
        </div>
      </div>
    </>
  );
}
