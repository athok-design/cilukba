import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { hitungZ, INDIKATOR } from "@/lib/antropometri";
import { angka, tgl, umurTeks, waktu } from "@/lib/format";
import type { Anak, Kunjungan } from "@/lib/types";
import { BarisInfo, JudulKartu, Kartu, Lencana, LencanaNT, Pesan, StatusLencana } from "@/components/ui";
import GrafikPertumbuhan from "@/components/grafik-pertumbuhan";
import FormVerifikasi from "./form-verifikasi";

export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: k } = await supabase.from("kunjungan").select("*").eq("id", id).single<Kunjungan>();
  if (!k) notFound();
  const [{ data: anak }, { data: riwayat }, { data: verifikator }] = await Promise.all([
    supabase.from("anak").select("*").eq("id", k.anak_id).single<Anak>(),
    supabase.from("kunjungan").select("*").eq("anak_id", k.anak_id).eq("status", "selesai").order("tanggal"),
    k.diverifikasi_oleh ? supabase.from("profiles").select("nama").eq("id", k.diverifikasi_oleh).single() : Promise.resolve({ data: null }),
  ]);
  const z = await hitungZ(supabase, anak!, k);
  const sebelum = (riwayat ?? []).filter((r) => r.tanggal < k.tanggal).at(-1) as Kunjungan | undefined;
  const nada = { baik: "hijau", perhatian: "kuning", risiko: "merah" } as const;

  return (
    <>
      <Link href="/bidan/pemeriksaan" className="inline-flex items-center gap-1.5 text-sm text-muted mb-3"><ArrowLeft className="size-4" /> Daftar pemeriksaan</Link>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-5">
        <div>
          <h1 className="text-2xl md:text-[28px] font-bold text-primary-dark">Verifikasi · {anak!.nama}</h1>
          <p className="text-muted">{umurTeks(anak!.tanggal_lahir, k.tanggal)} · {anak!.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"} · diukur {tgl(k.tanggal)}</p>
        </div>
        <div className="flex gap-2 items-center">
          <StatusLencana status={k.verifikasi} />
          <Link href={`/bidan/balita/${anak!.id}`} className="text-sm text-primary font-semibold">Detail anak →</Link>
        </div>
      </div>
      <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
        <div className="lg:col-span-2 space-y-4 md:space-y-5">
          <Kartu className="p-5">
            <JudulKartu>Hasil Pengukuran</JudulKartu>
            <BarisInfo label="Berat badan" nilai={angka(k.berat_kg, "kg", 2)} />
            <BarisInfo label={k.cara_ukur === "berdiri" ? "Tinggi badan (berdiri)" : "Panjang badan (telentang)"} nilai={angka(k.tinggi_cm, "cm")} />
            <BarisInfo label="Lingkar kepala" nilai={angka(k.lingkar_kepala_cm, "cm")} />
            <BarisInfo label="Status BB vs bulan lalu" nilai={<LencanaNT s={k.status_bb} />} />
            {sebelum && <BarisInfo label={`Bulan lalu (${tgl(sebelum.tanggal)})`} nilai={`${angka(sebelum.berat_kg, "kg", 2)} · ${angka(sebelum.tinggi_cm, "cm")}`} />}
          </Kartu>
          <Kartu className="p-5">
            <JudulKartu>Indikator Antropometri Otomatis</JudulKartu>
            {!z.siap ? (
              <Pesan nada="kuning">Tabel standar referensi WHO belum dimuat ke database, sehingga z-score belum bisa dihitung. Lakukan penilaian manual dengan KMS/Buku KIA.</Pesan>
            ) : (
              <ul className="divide-y divide-line">
                {z.hasil.map((h) => (
                  <li key={h.indikator} className="py-3">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold">{INDIKATOR[h.indikator].pendek}</span>
                      <span className="font-mono text-sm">{h.z == null ? "-" : `z = ${h.z > 0 ? "+" : ""}${h.z.toFixed(2)}`}</span>
                    </div>
                    <div className="mt-1">{h.kategori ? <Lencana nada={nada[h.kategori.nada]}>{h.kategori.label}</Lencana> : <span className="text-sm text-muted">Data tidak lengkap</span>}</div>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted mt-3">Dihitung dengan WHO Child Growth Standards dan ambang Permenkes No. 2/2020. Ini hasil hitung otomatis, bukan diagnosis; Bidan memeriksa dan mengesahkan.</p>
          </Kartu>
        </div>
        <div className="lg:col-span-3 space-y-4 md:space-y-5">
          <Kartu className="p-5">
            <JudulKartu>Grafik Pertumbuhan</JudulKartu>
            <GrafikPertumbuhan jk={anak!.jenis_kelamin} tanggalLahir={anak!.tanggal_lahir} data={(riwayat ?? []) as Kunjungan[]} />
          </Kartu>
          <Kartu className="p-5">
            <JudulKartu>Pengesahan Bidan</JudulKartu>
            {k.verifikasi === "terverifikasi" && (
              <div className="mb-4"><Pesan nada="hijau">Sudah diverifikasi oleh {verifikator?.nama ?? "Bidan"} pada {k.diverifikasi_at ? waktu(k.diverifikasi_at) : "-"}.</Pesan></div>
            )}
            <FormVerifikasi id={k.id} anakId={k.anak_id} sudah={k.verifikasi === "terverifikasi"} catatanAwal={k.catatan_bidan ?? ""} />
          </Kartu>
        </div>
      </div>
    </>
  );
}
