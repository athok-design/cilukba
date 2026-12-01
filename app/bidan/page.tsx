import Link from "next/link";
import { ArrowRight, ClipboardCheck, ClipboardList, FileClock, Stethoscope } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { awalBulan, namaBulan, parseTanggal, umurTeks, waktu } from "@/lib/format";
import { JudulKartu, Kartu, Kosong, Statistik, StatusLencana, TautanTombol } from "@/components/ui";
import { Sambutan, Gambar, Avatar } from "@/components/ilustrasi";
import GrafikTren from "@/components/grafik-tren";

const AKSI: Record<string, string> = { kunjungan: "Verifikasi hasil pengukuran", rujukan: "Pembaruan rujukan", layanan: "Konfirmasi layanan", penyuluhan_individu: "Pencatatan penyuluhan individu" };
const IKON_AKSI: Record<string, React.ComponentType<{ className?: string }>> = { kunjungan: ClipboardCheck, rujukan: Stethoscope };
const LIHAT = "text-sm text-primary font-bold inline-flex items-center gap-1 hover:underline";

export default async function DashboardBidan() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const bulan = awalBulan();
  const enamBulan = (() => { const d = parseTanggal(bulan); d.setMonth(d.getMonth() - 5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`; })();

  const [aktif, verif, rujukan, khusus, daftarRujukan, aktivitas, peny, ukur] = await Promise.all([
    supabase.from("anak").select("id", { count: "exact", head: true }).eq("aktif", true),
    supabase.from("kunjungan").select("id", { count: "exact", head: true }).eq("status", "selesai").eq("verifikasi", "menunggu"),
    supabase.from("rujukan").select("id", { count: "exact", head: true }).neq("status", "selesai"),
    supabase.from("kunjungan").select("id", { count: "exact", head: true }).eq("bulan", bulan).eq("status_bb", "T"),
    supabase.from("rujukan").select("id,alasan,status,created_at, anak(nama,tanggal_lahir)").neq("status", "selesai").order("created_at", { ascending: false }).limit(4),
    supabase.from("audit_log").select("tabel,aksi,at,data_baru").eq("user_id", user!.id).order("at", { ascending: false }).limit(4),
    supabase.from("penyuluhan_individu").select("id", { count: "exact", head: true }).gte("tanggal", bulan),
    supabase.from("kunjungan").select("bulan,berat_kg,tinggi_cm").gte("bulan", enamBulan).eq("status", "selesai"),
  ]);

  // rata-rata BB & TB per bulan (6 bulan terakhir)
  const bulanList = Array.from({ length: 6 }, (_, i) => {
    const d = parseTanggal(enamBulan); d.setMonth(d.getMonth() + i);
    return { kunci: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`, label: namaBulan(d.getMonth()) };
  });
  const rata = (kolom: "berat_kg" | "tinggi_cm") =>
    bulanList.map(({ kunci, label }) => {
      const v = (ukur.data ?? []).filter((k) => k.bulan === kunci && k[kolom] != null).map((k) => Number(k[kolom]));
      return { label, nilai: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
    });

  return (
    <>
      <Sambutan judul="Halo, Bidan!" sub="Pantau perkembangan, verifikasi, dan tindak lanjut kesehatan balita" karakter="bidan" />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-5">
        <Statistik ikon={<Gambar nama="ik-balita" className="w-12 h-auto" />} angka={aktif.count ?? 0} label="Total Balita" href="/bidan/balita" />
        <Statistik ikon={<Gambar nama="ik-verifikasi" className="w-10 h-auto" />} angka={verif.count ?? 0} label="Perlu Verifikasi" href="/bidan/pemeriksaan" />
        <Statistik ikon={<Gambar nama="ik-rujukan" className="w-11 h-auto" />} angka={rujukan.count ?? 0} label="Daftar Rujukan" href="/bidan/rujukan" />
        <Statistik ikon={<Gambar nama="ik-pemantauan" className="w-11 h-auto" />} angka={khusus.count ?? 0} label="Pemantauan Khusus" href="/bidan/pemeriksaan?nt=T" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        <Kartu className="p-5 md:p-6">
          <JudulKartu aksi={<Link href="/bidan/rujukan" className={LIHAT}>Lihat Semua <ArrowRight className="size-4" /></Link>}>Daftar Rujukan Terbaru</JudulKartu>
          {(daftarRujukan.data ?? []).length === 0 ? <Kosong judul="Tidak ada rujukan aktif" /> : (
            <ul className="divide-y divide-line">
              {(daftarRujukan.data ?? []).map((r) => {
                const a = r.anak as unknown as { nama: string; tanggal_lahir: string };
                return (
                  <li key={r.id}>
                    <Link href={`/bidan/rujukan/${r.id}`} className="flex items-center gap-3.5 py-3">
                      <Avatar jenis="anak" className="size-11" />
                      <div className="flex-1 min-w-0">
                        <div className="font-extrabold text-primary-dark">{a.nama}</div>
                        <div className="text-sm text-muted">{umurTeks(a.tanggal_lahir)}</div>
                      </div>
                      <div className="text-left min-w-0 max-w-[48%]">
                        <div className="text-sm font-semibold text-primary-dark/90 mb-1 line-clamp-1">{r.alasan}</div>
                        <StatusLencana status={r.status} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Kartu>

        <Kartu className="p-5 md:p-6">
          <GrafikTren bb={rata("berat_kg")} tb={rata("tinggi_cm")} />
        </Kartu>

        <Kartu className="p-5 md:p-6">
          <JudulKartu>Aktivitas Terbaru</JudulKartu>
          {(aktivitas.data ?? []).length === 0 ? <p className="text-sm text-muted">Belum ada aktivitas.</p> : (
            <ul className="divide-y divide-line">
              {(aktivitas.data ?? []).map((a, i) => {
                const Ikon = IKON_AKSI[a.tabel] ?? FileClock;
                return (
                  <li key={i} className="flex items-center gap-3 py-3">
                    <span className="size-9 rounded-xl bg-primary-soft grid place-items-center shrink-0"><Ikon className="size-[18px] text-primary" /></span>
                    <div className="min-w-0">
                      <div className="font-semibold text-[15px] text-primary-dark">{AKSI[a.tabel] ?? `Perubahan ${a.tabel}`}</div>
                      <div className="text-sm text-muted">{waktu(a.at)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Kartu>

        <Kartu className="p-5 md:p-6 flex items-center gap-5">
          <div className="shrink-0 size-24 md:size-28 rounded-[26px] bg-[linear-gradient(160deg,#eaf3ff,#d6e7fc)] grid place-items-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.8)]">
            <ClipboardList className="size-14 md:size-16 text-primary fill-white" strokeWidth={1.6} />
          </div>
          <div className="flex-1">
            <h2 className="text-[17px] md:text-lg font-extrabold text-primary-dark">Penyuluhan Individu</h2>
            <p className="text-[15px] text-primary-dark/80 mt-1">
              Catat edukasi dan tindak lanjut untuk balita sesuai hasil pemeriksaan. Bulan ini: <strong className="text-primary-dark">{peny.count ?? 0} catatan</strong>.
            </p>
            <TautanTombol href="/bidan/penyuluhan" className="mt-4 !min-h-10 px-6">Buat Catatan <ArrowRight className="size-4" /></TautanTombol>
          </div>
        </Kartu>
      </div>
    </>
  );
}
