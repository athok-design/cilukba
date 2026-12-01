"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bidang, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

export default function AksiAnak({ id, aktif, nama }: { id: string; aktif: boolean; nama: string }) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [alasan, setAlasan] = useState("Pindah domisili");
  const [proses, setProses] = useState(false);
  async function jalankan() {
    setProses(true);
    await createClient().from("anak").update(aktif ? { aktif: false, alasan_nonaktif: alasan } : { aktif: true, alasan_nonaktif: null }).eq("id", id);
    setProses(false); setBuka(false); router.refresh();
  }
  return (
    <>
      <Tombol varian={aktif ? "danger" : "secondary"} className="w-full" onClick={() => setBuka(true)}>{aktif ? "Nonaktifkan Anak" : "Aktifkan Kembali"}</Tombol>
      <Konfirmasi buka={buka} onBatal={() => setBuka(false)} onYa={jalankan} proses={proses} varian={aktif ? "danger" : "primary"}
        judul={aktif ? `Nonaktifkan ${nama}?` : `Aktifkan kembali ${nama}?`} labelYa={aktif ? "Ya, Nonaktifkan" : "Ya, Aktifkan"}
        isi={aktif ? (
          <div className="space-y-3">
            <p>Data tidak dihapus dan tetap muncul di riwayat serta laporan. Akses orang tua ke anak lain tidak terpengaruh.</p>
            <Bidang label="Alasan" htmlFor="alasan">
              <select id="alasan" className="input" value={alasan} onChange={(e) => setAlasan(e.target.value)}>
                <option>Pindah domisili</option><option>Meninggal dunia</option><option>Usia melewati 59 bulan</option><option>Lainnya</option>
              </select>
            </Bidang>
          </div>
        ) : "Anak akan kembali muncul di daftar balita aktif."} />
    </>
  );
}
