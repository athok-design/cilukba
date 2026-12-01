import Link from "next/link";
import { ArrowLeft, Ruler, Scale, CircleDashed } from "lucide-react";
import { anakSaya } from "@/lib/anak-aktif";
import { angka, namaBulan, parseTanggal, tgl } from "@/lib/format";
import type { Kunjungan } from "@/lib/types";
import { JudulKartu, Kartu, Pesan, StatusLencana } from "@/components/ui";
import { Bintang } from "@/components/ilustrasi";
import PemilihAnak from "@/components/pemilih-anak";
import TanpaAnak from "@/components/tanpa-anak";
import GrafikPertumbuhan from "@/components/grafik-pertumbuhan";
import RiwayatUkur from "@/components/riwayat-ukur";

const PESAN_NT: Record<string, string> = {
  N: "Berat badan si kecil naik bulan ini. Hebat, pertahankan!",
  T: "Berat badan si kecil belum naik. Yuk konsultasikan dengan Bidan.",
  B: "Penimbangan pertama si kecil sudah tercatat.",
  O: "Bulan lalu si kecil tidak ditimbang. Yuk rutin ke Posyandu!",
};

export default async function Pertumbuhan({ searchParams }: { searchParams: Promise<{ anak?: string }> }) {
  const { supabase, daftar, aktif } = await anakSaya((await searchParams).anak);
  if (!aktif) return <TanpaAnak />;
  const { data } = await supabase.from("kunjungan").select("*").eq("anak_id", aktif.id).order("tanggal", { ascending: false });
  const kj = (data ?? []) as Kunjungan[];
  const akhir = kj[0];
  const statusBB = (akhir as unknown as { status_bb?: string | null } | undefined)?.status_bb ?? null;
  const pesan = statusBB ? PESAN_NT[statusBB] : null;
  const bulanAkhir = akhir ? (() => { const d = parseTanggal(akhir.tanggal); return `${namaBulan(d.getMonth())} ${d.getFullYear()}`; })() : "";

  const kartuDetail = akhir ? (
            <Kartu className="p-5">
              <JudulKartu aksi={<span className="rounded-full bg-primary-soft text-primary-dark text-xs font-bold px-3 py-1">{bulanAkhir}</span>}>Detail Terakhir</JudulKartu>
              <ul className="divide-y divide-line">
                <li className="flex items-center gap-3 py-2.5"><Scale className="size-5 text-primary" /><span className="flex-1 font-semibold text-primary-dark/90">Berat Badan</span><strong className="text-primary-dark">{angka(akhir.berat_kg, "kg", 2)}</strong></li>
                <li className="flex items-center gap-3 py-2.5"><Ruler className="size-5 text-primary" /><span className="flex-1 font-semibold text-primary-dark/90">{akhir.cara_ukur === "berdiri" ? "Tinggi Badan" : "Panjang Badan"}</span><strong className="text-primary-dark">{angka(akhir.tinggi_cm, "cm")}</strong></li>
                <li className="flex items-center gap-3 py-2.5"><CircleDashed className="size-5 text-primary" /><span className="flex-1 font-semibold text-primary-dark/90">Lingkar Kepala</span><strong className="text-primary-dark">{angka(akhir.lingkar_kepala_cm, "cm")}</strong></li>
              </ul>
              <div className="mt-3 pt-3 border-t border-line">
                <div className="flex items-center gap-2 text-sm text-muted"><StatusLencana status={akhir.verifikasi} /> {tgl(akhir.tanggal)}</div>
                {akhir.verifikasi === "terverifikasi" && akhir.catatan_bidan ? (
                  <div className="mt-3"><Pesan nada="hijau"><strong>Catatan Bidan:</strong> {akhir.catatan_bidan}</Pesan></div>
                ) : akhir.verifikasi === "menunggu" ? (
                  <p className="text-sm text-muted mt-2">Hasil sedang diperiksa Bidan.</p>
                ) : null}
              </div>
            </Kartu>
  ) : null;

  return (
    <>
      <div className="flex items-center gap-3 mb-5">
        <Link href="/orang-tua" className="size-10 grid place-items-center rounded-full bg-white/80 shadow-[0_4px_14px_-8px_rgba(29,58,102,0.5)]" aria-label="Kembali ke beranda">
          <ArrowLeft className="size-5 text-primary-dark" />
        </Link>
        <h1 className="text-[22px] md:text-[28px] font-extrabold text-primary-dark">Pertumbuhan Anak</h1>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-5">
        <div className="min-w-0 space-y-4 xl:order-2 xl:col-span-2">
          <Kartu className="p-4 md:p-5">
            <GrafikPertumbuhan jk={aktif.jenis_kelamin} tanggalLahir={aktif.tanggal_lahir} data={kj} />
          </Kartu>
          {pesan && (
            <div className="kartu p-4 flex items-center gap-3.5 !bg-[linear-gradient(120deg,#fff8e6,#ffffff_55%)]">
              <Bintang className="w-12 h-auto shrink-0" />
              <p className="font-bold text-primary-dark text-[15px]">{pesan}</p>
            </div>
          )}
          <div className="xl:hidden">{kartuDetail}</div>
          <Kartu className="p-5">
            <JudulKartu>Riwayat Penimbangan</JudulKartu>
            <RiwayatUkur data={kj} tanggalLahir={aktif.tanggal_lahir} />
          </Kartu>
        </div>
        <div className="min-w-0 space-y-4 xl:order-1">
          <PemilihAnak daftar={daftar} aktif={aktif} />
          <div className="hidden xl:block">{kartuDetail}</div>
          <p className="text-xs text-muted px-1">Ada pertanyaan tentang hasil? Sampaikan langsung ke Bidan atau Kader saat Posyandu. <Link className="text-primary font-semibold" href="/orang-tua/kesehatan">Lihat catatan kesehatan</Link></p>
        </div>
      </div>
    </>
  );
}
