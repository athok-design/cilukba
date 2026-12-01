"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bidang, Pesan, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

export default function FormVerifikasi({ id, sudah, catatanAwal }: { id: string; anakId?: string; sudah: boolean; catatanAwal: string }) {
  const router = useRouter();
  const [catatan, setCatatan] = useState(catatanAwal);
  const [dialog, setDialog] = useState<"verif" | null>(null);
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState<{ nada: "hijau" | "merah"; isi: string } | null>(null);

  async function verifikasi() {
    setProses(true);
    const { data: { user } } = await createClient().auth.getUser();
    const { error } = await createClient().from("kunjungan").update({ verifikasi: "terverifikasi", catatan_bidan: catatan || null, diverifikasi_oleh: user!.id, diverifikasi_at: new Date().toISOString() }).eq("id", id);
    setProses(false); setDialog(null);
    setPesan(error ? { nada: "merah", isi: error.message } : { nada: "hijau", isi: "Hasil verifikasi tersimpan dan dapat dilihat orang tua." });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Bidang label="Catatan Bidan untuk orang tua" htmlFor="cat" bantuan="Gunakan bahasa sederhana. Catatan tampil di aplikasi orang tua setelah diverifikasi.">
        <textarea id="cat" rows={4} className="input" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: Pertumbuhan sesuai. Lanjutkan pemberian makan bergizi seimbang." />
      </Bidang>
      {pesan && <Pesan nada={pesan.nada}>{pesan.isi}</Pesan>}
      <div className="flex flex-wrap gap-2">
        <Tombol onClick={() => setDialog("verif")}>{sudah ? "Perbarui Catatan" : "Simpan Hasil Verifikasi"}</Tombol>
      </div>
      <Konfirmasi buka={dialog === "verif"} onBatal={() => setDialog(null)} onYa={verifikasi} proses={proses} labelYa="Ya, Sahkan"
        judul="Sahkan hasil pengukuran?" isi="Anda menyatakan sudah memeriksa data pengukuran dan indikator. Status akan berubah menjadi Terverifikasi." />
    </div>
  );
}
