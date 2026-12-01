import { anakSaya } from "@/lib/anak-aktif";
import { samarkanNik, tgl, umurTeks } from "@/lib/format";
import { BarisInfo, JudulHalaman, Kartu, Pesan } from "@/components/ui";
import PemilihAnak from "@/components/pemilih-anak";
import TanpaAnak from "@/components/tanpa-anak";

export default async function ProfilAnak() {
  const { daftar, aktif } = await anakSaya();
  if (!aktif) return <TanpaAnak />;
  return (
    <>
      <JudulHalaman judul="Profil Anak" sub="Data diisi Kader dari Buku KIA. Jika ada yang keliru, hubungi Kader." />
      <div className="grid md:grid-cols-2 gap-4">
        <PemilihAnak daftar={daftar} aktif={aktif} />
        <Kartu className="p-5">
          <BarisInfo label="Nama" nilai={aktif.nama} />
          <BarisInfo label="NIK" nilai={samarkanNik(aktif.nik)} />
          <BarisInfo label="Jenis kelamin" nilai={aktif.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"} />
          <BarisInfo label="Tempat, tanggal lahir" nilai={`${aktif.tempat_lahir ?? "-"}, ${tgl(aktif.tanggal_lahir)}`} />
          <BarisInfo label="Umur" nilai={umurTeks(aktif.tanggal_lahir)} />
          <BarisInfo label="Nama ibu / ayah" nilai={`${aktif.nama_ibu ?? "-"} / ${aktif.nama_ayah ?? "-"}`} />
          <BarisInfo label="Berat / panjang lahir" nilai={`${aktif.bb_lahir_kg ?? "-"} kg / ${aktif.pb_lahir_cm ?? "-"} cm`} />
          {!aktif.aktif && <div className="mt-3"><Pesan nada="abu">Status anak nonaktif{aktif.alasan_nonaktif ? ` (${aktif.alasan_nonaktif})` : ""}. Riwayat tetap dapat dilihat.</Pesan></div>}
        </Kartu>
      </div>
    </>
  );
}
