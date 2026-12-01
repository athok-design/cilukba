import Link from "next/link";
import { ArrowDown, ArrowUp, BookOpen, Minus, ArrowRight } from "lucide-react";
import { profilSaya } from "@/lib/auth";
import { anakSaya } from "@/lib/anak-aktif";
import { angka, hariIni, tgl } from "@/lib/format";
import type { Jadwal, Kunjungan } from "@/lib/types";
import { JudulKartu, Kartu, StatusLencana } from "@/components/ui";
import { AwanBesar, Gambar } from "@/components/ilustrasi";
import PemilihAnak from "@/components/pemilih-anak";
import TanpaAnak from "@/components/tanpa-anak";
import KartuJadwal from "@/components/kartu-jadwal";

function Sapaan({ nama, belum }: { nama: string; belum: number }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 className="text-[28px] md:text-[32px] font-extrabold text-primary-dark leading-tight tracking-tight">Halo, {nama}!</h1>
        <p className="text-primary-dark/80 font-medium mt-0.5 flex items-center gap-1.5">
          Yuk pantau kesehatan si kecil hari ini
          <svg viewBox="0 0 24 22" className="w-3.5 text-primary" aria-hidden>
            <path d="M12 20S2 13.5 2 7.2A4.8 4.8 0 0 1 12 5a4.8 4.8 0 0 1 10 2.2C22 13.5 12 20 12 20Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
          </svg>
        </p>
      </div>
    </div>
  );
}

export default async function BerandaOrtu() {
  const p = (await profilSaya())!;
  const { supabase, daftar, aktif } = await anakSaya();
  const { count: belum } = await supabase.from("notifikasi").select("id", { count: "exact", head: true }).eq("user_id", p.id).eq("dibaca", false);
  const namaPanggil = p.nama.split(" ")[0];
  if (!aktif) return (<div className="space-y-5"><Sapaan nama={namaPanggil} belum={belum ?? 0} /><TanpaAnak /></div>);

  const [{ data: kj }, { data: jadwal }] = await Promise.all([
    supabase.from("kunjungan").select("*").eq("anak_id", aktif.id).order("tanggal", { ascending: false }).limit(2),
    supabase.from("jadwal").select("*").gte("tanggal", hariIni()).order("tanggal").limit(1),
  ]);
  const [akhir, lalu] = (kj ?? []) as Kunjungan[];
  const selisih = akhir?.berat_kg != null && lalu?.berat_kg != null ? Number(akhir.berat_kg) - Number(lalu.berat_kg) : null;
  const berikut = (jadwal?.[0] ?? null) as Jadwal | null;

  const menu = [
    { href: "/orang-tua/pertumbuhan", label: "Riwayat Pertumbuhan", ikon: "ik-pertumbuhan" },
    { href: "/orang-tua/jadwal", label: "Jadwal Posyandu", ikon: "ik-jadwal" },
    { href: "/orang-tua/imunisasi", label: "Imunisasi", ikon: "ik-imunisasi" },
    { href: "/orang-tua/imunisasi#vitamin-a", label: "Vitamin A", ikon: "ik-vitamina" },
    { href: "/orang-tua/info?k=tips", label: "Edukasi Kesehatan", ikon: "ik-edukasi" },
    { href: "/orang-tua/info?k=informasi", label: "Informasi Posyandu", ikon: "ik-info" },
  ];

  return (
    <div className="space-y-4 md:space-y-5">
      <Sapaan nama={namaPanggil} belum={belum ?? 0} />
      <div className="grid md:grid-cols-2 gap-4 md:gap-5">
        <div className="space-y-4">
          <PemilihAnak daftar={daftar} aktif={aktif} />

          <Link href="/orang-tua/pertumbuhan" className="relative block overflow-hidden rounded-[24px] text-white p-5 pr-32 min-h-[132px] bg-[linear-gradient(135deg,#5aa3ee_0%,#3a86dc_55%,#2f74cc_100%)] shadow-[0_14px_30px_-14px_rgba(47,116,204,0.8)]">
            <AwanBesar className="absolute -right-10 -bottom-8 w-56 opacity-25" />
            <Gambar nama="timbangan" className="absolute right-4 top-1/2 -translate-y-1/2 w-[92px] h-auto rounded-[20px] shadow-[0_8px_18px_-8px_rgba(0,0,0,0.35)]" />
            <div className="relative text-[15px] font-semibold opacity-95">Berat Badan Terakhir</div>
            {akhir ? (
              <div className="relative">
                <div className="text-[38px] font-extrabold mt-0.5 leading-tight flex items-center gap-2">
                  {angka(akhir.berat_kg, "kg", 2)}
                  {selisih != null && selisih > 0 && <ArrowUp className="size-7 text-[#7ef0b0]" strokeWidth={3} />}
                  {selisih != null && selisih < 0 && <ArrowDown className="size-7 text-[#ffd0a6]" strokeWidth={3} />}
                  {selisih === 0 && <Minus className="size-7 text-white/80" strokeWidth={3} />}
                </div>
                <div className="text-[14px] font-semibold opacity-95">
                  {selisih == null
                    ? "Penimbangan pertama"
                    : `${selisih > 0 ? "Naik" : selisih < 0 ? "Turun" : "Tetap"} ${Math.abs(selisih).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg dari bulan lalu`}
                </div>
                <div className="text-xs mt-1.5 opacity-85">Ditimbang {tgl(akhir.tanggal)}</div>
              </div>
            ) : (
              <div className="relative text-lg font-bold mt-1">Belum ada data penimbangan</div>
            )}
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-3 content-start">
          {menu.map((m) => (
            <Link key={m.label} href={m.href} className="kartu px-2 py-3 text-center flex flex-col items-center justify-center gap-2 aspect-square hover:-translate-y-0.5 transition">
              <div className="h-11 grid place-items-center">
                <Gambar nama={m.ikon} className="max-h-11 w-auto" />
              </div>
              <span className="text-[12.5px] font-bold text-primary-dark leading-tight">{m.label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 md:gap-5">
        <Kartu className="p-5">
          <JudulKartu aksi={<Link href="/orang-tua/jadwal" className="text-sm text-primary font-bold inline-flex items-center gap-1">Semua <ArrowRight className="size-4" /></Link>}>Jadwal Berikutnya</JudulKartu>
          {berikut ? <KartuJadwal j={berikut} /> : <p className="text-sm text-muted">Belum ada jadwal mendatang.</p>}
        </Kartu>
        <Kartu className="p-5">
          <JudulKartu aksi={<Link href="/orang-tua/kesehatan" className="text-sm text-primary font-bold inline-flex items-center gap-1">Catatan <ArrowRight className="size-4" /></Link>}>Catatan Bidan Terakhir</JudulKartu>
          {akhir?.verifikasi === "terverifikasi" && akhir.catatan_bidan ? (
            <div className="flex gap-3"><BookOpen className="size-5 text-teal shrink-0 mt-0.5" /><p className="text-[15px]">{akhir.catatan_bidan}</p></div>
          ) : akhir ? (
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted"><StatusLencana status={akhir.verifikasi} /> Catatan muncul setelah hasil diverifikasi Bidan.</div>
          ) : <p className="text-sm text-muted">Belum ada catatan.</p>}
        </Kartu>
      </div>
    </div>
  );
}
