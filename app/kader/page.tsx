import Link from "next/link";
import { ArrowRight, Clock3, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { awalBulan, hariIni, namaBulan, parseTanggal, tgl } from "@/lib/format";
import type { Jadwal } from "@/lib/types";
import { JudulKartu, Kartu, Kosong, Statistik, TautanTombol, StatusLencana } from "@/components/ui";
import { Sambutan, Gambar } from "@/components/ilustrasi";
import GrafikBatang from "@/components/grafik-batang";
import KartuJadwal from "@/components/kartu-jadwal";

const LIHAT = "text-sm text-primary font-bold inline-flex items-center gap-1 hover:underline";

export default async function DashboardKader() {
  const supabase = await createClient();
  await supabase.rpc("sinkron_status_usia");
  const bulanIni = awalBulan();
  const enamBulan = (() => { const d = parseTanggal(bulanIni); d.setMonth(d.getMonth() - 5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`; })();

  const [aktif, kunjunganBulan, rujukan, layanan, jadwal, materi, draf, ortu, riwayat] = await Promise.all([
    supabase.from("anak").select("id", { count: "exact", head: true }).eq("aktif", true),
    supabase.from("kunjungan").select("id", { count: "exact", head: true }).eq("bulan", bulanIni).eq("hadir", true),
    supabase.from("rujukan").select("id", { count: "exact", head: true }).neq("status", "selesai"),
    supabase.from("layanan").select("id", { count: "exact", head: true }).eq("status", "dikonfirmasi"),
    supabase.from("jadwal").select("*").gte("tanggal", hariIni()).eq("dibatalkan", false).order("tanggal").limit(1),
    supabase.from("materi").select("id,judul,created_at").eq("terbit", true).order("created_at", { ascending: false }).limit(3),
    supabase.from("kunjungan").select("id,tanggal,anak(nama)").eq("status", "draf").order("updated_at", { ascending: false }).limit(5),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "orang_tua").eq("status", "menunggu"),
    supabase.from("kunjungan").select("bulan").gte("bulan", enamBulan).eq("hadir", true),
  ]);

  const perBulan = Array.from({ length: 6 }, (_, i) => {
    const d = parseTanggal(enamBulan); d.setMonth(d.getMonth() + i);
    const kunci = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
    return { label: namaBulan(d.getMonth()), nilai: (riwayat.data ?? []).filter((r) => r.bulan === kunci).length };
  });
  const berikut = (jadwal.data?.[0] ?? null) as Jadwal | null;

  const meja = [
    { no: 1, nama: "Pendaftaran", ikon: "ik-meja1" },
    { no: 2, nama: "Penimbangan", ikon: "ik-meja2" },
    { no: 3, nama: "Pencatatan", ikon: "ik-meja3" },
    { no: 4, nama: "Penyuluhan", ikon: "ik-meja4" },
    { no: 5, nama: "Pelayanan", ikon: "ik-meja5" },
  ];

  return (
    <>
      <Sambutan judul="Halo, Kader!" sub="Kelola layanan posyandu dengan mudah di Cilukba" karakter="kader" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-5">
        <Statistik ikon={<Gambar nama="ik-balita" className="w-12 h-auto" />} angka={aktif.count ?? 0} label="Balita Aktif" href="/kader/balita" />
        <Statistik ikon={<Gambar nama="ik-hadir" className="w-10 h-auto" />} angka={kunjunganBulan.count ?? 0} label="Hadir Bulan Ini" href="/kader/kunjungan" />
        <Statistik ikon={<Gambar nama="ik-rujukan" className="w-11 h-auto" />} angka={rujukan.count ?? 0} label="Perlu Rujukan" />
        <Statistik ikon={<Gambar nama="ik-suntik" className="w-11 h-auto" />} angka={layanan.count ?? 0} label="Imunisasi Belum Dicatat" href="/kader/kunjungan" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        <Kartu className="p-5 md:p-6 flex flex-col">
          <JudulKartu aksi={<Link href="/kader/jadwal" className={LIHAT}>Kelola <ArrowRight className="size-4" /></Link>}>Kegiatan Posyandu</JudulKartu>
          {berikut ? (
            <>
              <KartuJadwal j={berikut} />
              <div className="flex justify-center mt-4">
                <TautanTombol href="/kader/jadwal" className="!min-h-10 px-7">Lihat Detail <ArrowRight className="size-4" /></TautanTombol>
              </div>
            </>
          ) : (
            <Kosong judul="Belum ada jadwal mendatang" aksi={<TautanTombol href="/kader/jadwal">Buat Jadwal</TautanTombol>} />
          )}
        </Kartu>

        <Kartu className="p-5 md:p-6">
          <JudulKartu>Menu Layanan (5 Meja)</JudulKartu>
          <div className="grid grid-cols-5 gap-2 md:gap-3">
            {meja.map((m) => (
              <Link key={m.no} href="/kader/kunjungan/baru"
                className="rounded-[18px] bg-white shadow-[0_6px_18px_-10px_rgba(29,58,102,0.45)] ring-1 ring-[#edf3fb] hover:-translate-y-0.5 hover:ring-primary/30 px-1 pt-3.5 pb-3 text-center transition">
                <div className="h-11 grid place-items-center mb-2">
                  <Gambar nama={m.ikon} className="max-h-11 w-auto" />
                </div>
                <div className="text-[13px] font-extrabold text-primary-dark">Meja {m.no}</div>
                <div className="text-[10.5px] md:text-[11.5px] text-primary-dark/75 font-semibold leading-tight">{m.nama}</div>
              </Link>
            ))}
          </div>
          <TautanTombol href="/kader/kunjungan/baru" className="w-full mt-5">Mulai Kunjungan</TautanTombol>
        </Kartu>

        <Kartu className="p-5 md:p-6">
          <JudulKartu>
            Grafik Kehadiran <span className="font-semibold text-primary-dark/70 text-[15px]">6 Bulan Terakhir</span>
          </JudulKartu>
          <GrafikBatang data={perBulan} label="Jumlah balita hadir per bulan" />
        </Kartu>

        <Kartu className="p-5 md:p-6">
          <JudulKartu aksi={<Link href="/kader/materi" className={LIHAT}>Lihat Semua <ArrowRight className="size-4" /></Link>}>
            <span className="inline-flex items-center gap-2"><Gambar nama="ik-meja4" className="w-7 h-auto" /> Informasi & Pengumuman</span>
          </JudulKartu>
          {(materi.data ?? []).length === 0 ? (
            <p className="text-sm text-muted">Belum ada pengumuman.</p>
          ) : (
            <ul className="divide-y divide-line">
              {(materi.data ?? []).map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-3 text-[15px]">
                  <span className="size-8 rounded-full bg-primary-soft grid place-items-center shrink-0">
                    <Clock3 className="size-4 text-primary" />
                  </span>
                  <span className="flex-1 font-semibold text-primary-dark/90">{m.judul}</span>
                  <span className="text-sm text-muted whitespace-nowrap">{tgl(m.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Kartu>

        <Kartu className="p-5 md:p-6">
          <JudulKartu aksi={<Link href="/kader/kunjungan?status=draf" className={LIHAT}>Lihat Semua <ArrowRight className="size-4" /></Link>}>Kunjungan Draf</JudulKartu>
          {(draf.data ?? []).length === 0 ? (
            <p className="text-sm text-muted">Tidak ada draf. Semua kunjungan sudah diselesaikan.</p>
          ) : (
            <ul className="divide-y divide-line">
              {(draf.data ?? []).map((k) => (
                <li key={k.id}>
                  <Link href={`/kader/kunjungan/${k.id}`} className="flex items-center justify-between py-3 text-[15px]">
                    <span className="font-semibold text-primary-dark">{(k.anak as unknown as { nama: string })?.nama}</span>
                    <span className="flex items-center gap-2 text-sm text-muted">{tgl(k.tanggal)} <StatusLencana status="draf" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Kartu>

        {(ortu.count ?? 0) > 0 ? (
          <Link href="/kader/orang-tua" className="kartu p-5 md:p-6 flex items-center gap-4 hover:-translate-y-0.5 transition">
            <div className="size-14 rounded-2xl bg-warning-soft grid place-items-center text-[#d39a22]"><UserPlus className="size-7" /></div>
            <div className="flex-1">
              <div className="font-extrabold text-primary-dark text-[17px]">{ortu.count} akun orang tua menunggu verifikasi</div>
              <div className="text-sm text-muted">Periksa dan hubungkan ke data anak</div>
            </div>
            <ArrowRight className="size-5 text-primary" />
          </Link>
        ) : (
          <div className="hidden lg:block" />
        )}
      </div>
    </>
  );
}
