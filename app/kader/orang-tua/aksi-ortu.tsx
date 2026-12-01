"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bidang, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";
import type { StatusAkun } from "@/lib/types";

export default function AksiOrtu({ id, nama, status }: { id: string; nama: string; status: StatusAkun }) {
  const router = useRouter();
  const [aksi, setAksi] = useState<StatusAkun | null>(null);
  const [catatan, setCatatan] = useState("");
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function jalankan() {
    if (!aksi) return;
    if (aksi === "perlu_perbaikan" && !catatan.trim()) { setGalat("Tulis catatan perbaikan untuk orang tua."); return; }
    setProses(true);
    const { error } = await createClient().from("profiles").update({ status: aksi, catatan_verifikasi: catatan.trim() || null }).eq("id", id);
    setProses(false);
    if (error) { setGalat(error.message); return; }
    setAksi(null); setCatatan(""); router.refresh();
  }

  const judul: Record<string, string> = { aktif: `Setujui akun ${nama}?`, perlu_perbaikan: `Minta perbaikan data ${nama}?`, nonaktif: `Nonaktifkan akun ${nama}?` };
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {status !== "aktif" && <Tombol onClick={() => setAksi("aktif")}>Setujui</Tombol>}
        {status === "menunggu" && <Tombol varian="secondary" onClick={() => setAksi("perlu_perbaikan")}>Minta Perbaikan</Tombol>}
        {status !== "nonaktif" && <Tombol varian="danger" onClick={() => setAksi("nonaktif")}>Nonaktifkan</Tombol>}
      </div>
      <Konfirmasi buka={!!aksi} onBatal={() => { setAksi(null); setGalat(null); }} onYa={jalankan} proses={proses}
        varian={aksi === "nonaktif" ? "danger" : "primary"} judul={aksi ? judul[aksi] : ""} labelYa="Ya, Lanjutkan"
        isi={
          <div className="space-y-3">
            {aksi === "aktif" && <p>Orang tua dapat masuk dan melihat anak yang dihubungkan ke akunnya. Pastikan identitas sudah dicocokkan dengan Buku KIA.</p>}
            {aksi === "nonaktif" && <p>Orang tua tidak dapat masuk ke aplikasi. Data anak tidak dihapus.</p>}
            {aksi !== "aktif" && (
              <Bidang label={aksi === "perlu_perbaikan" ? "Catatan perbaikan" : "Catatan (opsional)"} htmlFor="cat">
                <textarea id="cat" rows={3} className="input" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: nomor WhatsApp tidak aktif" />
              </Bidang>
            )}
            {galat && <p className="text-sm text-[#b44b4b]">{galat}</p>}
          </div>
        } />
    </>
  );
}
