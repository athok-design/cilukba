"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bidang, StatusLencana } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

/** Lencana Aktif/Nonaktif yang bisa ditekan Kader untuk mengubah status anak (dengan konfirmasi). */
export default function ToggleStatusAnak({ id, nama, aktif }: { id: string; nama: string; aktif: boolean }) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [alasan, setAlasan] = useState("Pindah domisili");
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function jalankan() {
    setProses(true);
    const { error } = await createClient().from("anak")
      .update(aktif ? { aktif: false, alasan_nonaktif: alasan } : { aktif: true, alasan_nonaktif: null }).eq("id", id);
    setProses(false);
    if (error) { setGalat(error.message); return; }
    setBuka(false); router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setGalat(null); setBuka(true); }}
        className="rounded-full hover:ring-2 hover:ring-primary/30 transition"
        title={aktif ? "Tekan untuk menonaktifkan" : "Tekan untuk mengaktifkan kembali"}
        aria-label={`${nama}: ${aktif ? "aktif, tekan untuk menonaktifkan" : "nonaktif, tekan untuk mengaktifkan"}`}
      >
        <StatusLencana status={aktif ? "aktif" : "nonaktif"} />
      </button>
      <Konfirmasi
        buka={buka}
        onBatal={() => setBuka(false)}
        onYa={jalankan}
        proses={proses}
        varian={aktif ? "danger" : "primary"}
        judul={aktif ? `Nonaktifkan ${nama}?` : `Aktifkan kembali ${nama}?`}
        labelYa={aktif ? "Ya, Nonaktifkan" : "Ya, Aktifkan"}
        isi={aktif ? (
          <div className="space-y-3">
            <p>Data tidak dihapus dan tetap ada di riwayat serta laporan.</p>
            <Bidang label="Alasan" htmlFor={`alasan-${id}`}>
              <select id={`alasan-${id}`} className="input" value={alasan} onChange={(e) => setAlasan(e.target.value)}>
                <option>Pindah domisili</option><option>Meninggal dunia</option><option>Usia melewati 59 bulan</option><option>Lainnya</option>
              </select>
            </Bidang>
            {galat && <p className="text-sm text-[#b44b4b]">{galat}</p>}
          </div>
        ) : (
          <>Anak akan kembali muncul di daftar balita aktif.{galat && <span className="block text-sm text-[#b44b4b] mt-2">{galat}</span>}</>
        )}
      />
    </>
  );
}
