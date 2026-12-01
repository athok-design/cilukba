"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hariIni } from "@/lib/format";
import type { Anak } from "@/lib/types";
import { Bidang, Pesan, Tombol } from "@/components/ui";

type Ortu = { id: string; nama: string; username: string };

export default function FormAnak({ awal, daftarOrtu = [] }: { awal?: Anak; daftarOrtu?: Ortu[] }) {
  const router = useRouter();
  const [f, setF] = useState({
    nama: awal?.nama ?? "", nik: awal?.nik ?? "", jenis_kelamin: awal?.jenis_kelamin ?? "", tanggal_lahir: awal?.tanggal_lahir ?? "",
    tempat_lahir: awal?.tempat_lahir ?? "", nama_ibu: awal?.nama_ibu ?? "", nama_ayah: awal?.nama_ayah ?? "", alamat: awal?.alamat ?? "",
    bb_lahir_kg: awal?.bb_lahir_kg?.toString() ?? "", pb_lahir_cm: awal?.pb_lahir_cm?.toString() ?? "", orang_tua_id: "",
  });
  const [g, setG] = useState<Record<string, string>>({});
  const [proses, setProses] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (f.nama.trim().length < 2) err.nama = "Nama anak wajib diisi.";
    if (f.nik && !/^\d{16}$/.test(f.nik)) err.nik = "NIK harus 16 digit angka (boleh dikosongkan).";
    if (!f.jenis_kelamin) err.jenis_kelamin = "Pilih jenis kelamin.";
    if (!f.tanggal_lahir) err.tanggal_lahir = "Tanggal lahir wajib diisi.";
    else if (f.tanggal_lahir > hariIni()) err.tanggal_lahir = "Tanggal lahir tidak boleh di masa depan.";
    if (f.bb_lahir_kg && (Number(f.bb_lahir_kg) < 0.5 || Number(f.bb_lahir_kg) > 6)) err.bb_lahir_kg = "Berat lahir biasanya 0,5–6 kg.";
    if (f.pb_lahir_cm && (Number(f.pb_lahir_cm) < 25 || Number(f.pb_lahir_cm) > 65)) err.pb_lahir_cm = "Panjang lahir biasanya 25–65 cm.";
    setG(err);
    if (Object.keys(err).length) return;
    setProses(true);
    const s = createClient();
    const data = {
      nama: f.nama.trim(), nik: f.nik || null, jenis_kelamin: f.jenis_kelamin, tanggal_lahir: f.tanggal_lahir, tempat_lahir: f.tempat_lahir || null,
      nama_ibu: f.nama_ibu || null, nama_ayah: f.nama_ayah || null, alamat: f.alamat || null,
      bb_lahir_kg: f.bb_lahir_kg ? Number(f.bb_lahir_kg) : null, pb_lahir_cm: f.pb_lahir_cm ? Number(f.pb_lahir_cm) : null,
    };
    if (awal) {
      const { error } = await s.from("anak").update(data).eq("id", awal.id);
      if (error) { setG({ umum: error.message }); setProses(false); return; }
      router.push(`/kader/balita/${awal.id}`);
    } else {
      const { data: baru, error } = await s.from("anak").insert(data).select("id").single();
      if (error || !baru) { setG({ umum: error?.message ?? "Gagal menyimpan." }); setProses(false); return; }
      if (f.orang_tua_id) await s.from("anak_orang_tua").insert({ anak_id: baru.id, orang_tua_id: f.orang_tua_id });
      router.push(`/kader/balita/${baru.id}`);
    }
    router.refresh();
  }

  return (
    <form onSubmit={simpan} className="space-y-4" noValidate>
      <p className="text-sm text-muted">Salin data dari Buku KIA. Kolom bertanda * wajib diisi.</p>
      <div className="grid md:grid-cols-2 gap-4">
        <Bidang label="Nama anak *" htmlFor="nama" galat={g.nama}><input id="nama" className="input" value={f.nama} onChange={(e) => set("nama", e.target.value)} aria-invalid={!!g.nama} /></Bidang>
        <Bidang label="NIK anak" htmlFor="nik" galat={g.nik} bantuan="16 digit. Ditampilkan tersamar di daftar."><input id="nik" className="input" inputMode="numeric" maxLength={16} value={f.nik} onChange={(e) => set("nik", e.target.value.replace(/\D/g, ""))} aria-invalid={!!g.nik} /></Bidang>
        <Bidang label="Jenis kelamin *" galat={g.jenis_kelamin}>
          <div className="flex gap-2">
            {[["L", "Laki-laki"], ["P", "Perempuan"]].map(([v, l]) => (
              <label key={v} className={`flex-1 flex items-center justify-center gap-2 min-h-11 rounded-xl border cursor-pointer text-sm font-semibold ${f.jenis_kelamin === v ? "border-primary bg-primary-soft text-primary-dark" : "border-line bg-white"}`}>
                <input type="radio" name="jk" value={v} checked={f.jenis_kelamin === v} onChange={() => set("jenis_kelamin", v)} className="sr-only" />{l}
              </label>
            ))}
          </div>
        </Bidang>
        <Bidang label="Tanggal lahir *" htmlFor="tl" galat={g.tanggal_lahir}><input id="tl" type="date" max={hariIni()} className="input" value={f.tanggal_lahir} onChange={(e) => set("tanggal_lahir", e.target.value)} aria-invalid={!!g.tanggal_lahir} /></Bidang>
        <Bidang label="Tempat lahir" htmlFor="tpl"><input id="tpl" className="input" value={f.tempat_lahir} onChange={(e) => set("tempat_lahir", e.target.value)} /></Bidang>
        <Bidang label="Alamat" htmlFor="al"><input id="al" className="input" value={f.alamat} onChange={(e) => set("alamat", e.target.value)} placeholder="RT/RW" /></Bidang>
        <Bidang label="Nama ibu" htmlFor="ibu"><input id="ibu" className="input" value={f.nama_ibu} onChange={(e) => set("nama_ibu", e.target.value)} /></Bidang>
        <Bidang label="Nama ayah" htmlFor="ayah"><input id="ayah" className="input" value={f.nama_ayah} onChange={(e) => set("nama_ayah", e.target.value)} /></Bidang>
        <Bidang label="Berat lahir" satuan="kg" htmlFor="bbl" galat={g.bb_lahir_kg}><input id="bbl" type="number" step="0.01" inputMode="decimal" className="input pr-12" value={f.bb_lahir_kg} onChange={(e) => set("bb_lahir_kg", e.target.value)} /></Bidang>
        <Bidang label="Panjang lahir" satuan="cm" htmlFor="pbl" galat={g.pb_lahir_cm}><input id="pbl" type="number" step="0.1" inputMode="decimal" className="input pr-12" value={f.pb_lahir_cm} onChange={(e) => set("pb_lahir_cm", e.target.value)} /></Bidang>
        {!awal && (
          <Bidang label="Hubungkan ke akun orang tua" htmlFor="ortu" bantuan="Bisa juga dihubungkan nanti dari halaman detail.">
            <select id="ortu" className="input" value={f.orang_tua_id} onChange={(e) => set("orang_tua_id", e.target.value)}>
              <option value="">— Belum dihubungkan —</option>
              {daftarOrtu.map((o) => <option key={o.id} value={o.id}>{o.nama} (@{o.username})</option>)}
            </select>
          </Bidang>
        )}
      </div>
      {g.umum && <Pesan nada="merah">{g.umum}</Pesan>}
      <div className="flex gap-2 justify-end">
        <Tombol type="button" varian="secondary" onClick={() => router.back()}>Batal</Tombol>
        <Tombol type="submit" disabled={proses}>{proses ? "Menyimpan..." : awal ? "Simpan Perubahan" : "Simpan Data Balita"}</Tombol>
      </div>
    </form>
  );
}
