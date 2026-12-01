import { Pill, Syringe } from "lucide-react";
import { anakSaya } from "@/lib/anak-aktif";
import { tgl, umurBulan } from "@/lib/format";
import type { Layanan } from "@/lib/types";
import { JudulHalaman, JudulKartu, Kartu, Kosong, Pesan } from "@/components/ui";
import PemilihAnak from "@/components/pemilih-anak";
import TanpaAnak from "@/components/tanpa-anak";

export default async function Imunisasi() {
  const { supabase, daftar, aktif } = await anakSaya();
  if (!aktif) return <TanpaAnak />;
  const { data } = await supabase.from("layanan").select("*").eq("anak_id", aktif.id).order("tanggal", { ascending: false });
  const list = (data ?? []) as Layanan[];
  const imun = list.filter((l) => l.jenis === "imunisasi");
  const vit = list.filter((l) => l.jenis === "vitamin_a");
  const bln = umurBulan(aktif.tanggal_lahir);
  const daftarItem = (xs: Layanan[], Ikon: typeof Syringe) => xs.length === 0 ? <Kosong judul="Belum ada catatan" /> : (
    <ul className="divide-y divide-line">
      {xs.map((l) => (
        <li key={l.id} className="py-3 flex items-center gap-3">
          <div className="size-10 rounded-xl bg-teal-soft text-teal grid place-items-center"><Ikon className="size-5" /></div>
          <div className="flex-1"><div className="font-semibold">{l.nama_layanan}</div><div className="text-sm text-muted">{tgl(l.tanggal)}</div></div>
          <span className="text-xs font-semibold text-[#2f7d62]">Sudah diberikan</span>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <JudulHalaman judul="Imunisasi & Vitamin A" sub="Riwayat layanan yang sudah dicatat Kader setelah dikonfirmasi Bidan." />
      <div className="grid lg:grid-cols-3 gap-4 md:gap-5">
        <PemilihAnak daftar={daftar} aktif={aktif} />
        <div className="lg:col-span-2 space-y-4 md:space-y-5">
          <Kartu className="p-5"><JudulKartu>Imunisasi</JudulKartu>{daftarItem(imun, Syringe)}</Kartu>
          <Kartu className="p-5" id="vitamin-a">
            <JudulKartu>Vitamin A</JudulKartu>
            <div className="mb-3"><Pesan nada="biru">Vitamin A diberikan setiap <strong>Februari dan Agustus</strong>. Untuk umur {bln} bulan: {bln < 6 ? "belum perlu vitamin A." : bln < 12 ? "kapsul biru (100.000 IU)." : "kapsul merah (200.000 IU)."}</Pesan></div>
            {daftarItem(vit, Pill)}
          </Kartu>
          <p className="text-xs text-muted">Jadwal imunisasi lengkap ada di Buku KIA. Tanyakan Bidan untuk imunisasi yang belum diberikan.</p>
        </div>
      </div>
    </>
  );
}
