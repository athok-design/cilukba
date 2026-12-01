"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profil } from "@/lib/types";
import { BarisInfo, Bidang, JudulHalaman, JudulKartu, Kartu, Pesan, Tombol } from "@/components/ui";
import TombolKeluar from "@/components/tombol-keluar";

const PERAN = { kader: "Kader Admin", bidan: "Bidan", orang_tua: "Orang Tua" };

export default function ProfilAkun({ p }: { p: Profil }) {
  const router = useRouter();
  const [f, setF] = useState({ nama: p.nama, no_wa: p.no_wa ?? "", alamat: p.alamat ?? "", setuju_wa: p.setuju_wa });
  const [pw, setPw] = useState({ baru: "", ulang: "" });
  const [pesan, setPesan] = useState<{ nada: "hijau" | "merah"; isi: string } | null>(null);
  const [pesanPw, setPesanPw] = useState<{ nada: "hijau" | "merah"; isi: string } | null>(null);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (f.nama.trim().length < 3) return setPesan({ nada: "merah", isi: "Nama minimal 3 karakter." });
    if (f.no_wa && !/^(\+?62|0)8[0-9]{7,12}$/.test(f.no_wa.replace(/[\s-]/g, ""))) return setPesan({ nada: "merah", isi: "Nomor WhatsApp tidak valid." });
    const { error } = await createClient().from("profiles").update({ nama: f.nama.trim(), no_wa: f.no_wa || null, alamat: f.alamat || null, setuju_wa: f.setuju_wa }).eq("id", p.id);
    setPesan(error ? { nada: "merah", isi: error.message } : { nada: "hijau", isi: "Profil tersimpan." });
    router.refresh();
  }
  async function gantiPw(e: React.FormEvent) {
    e.preventDefault();
    if (pw.baru.length < 8) return setPesanPw({ nada: "merah", isi: "Password minimal 8 karakter." });
    if (pw.baru !== pw.ulang) return setPesanPw({ nada: "merah", isi: "Ulangi password dengan sama persis." });
    const { error } = await createClient().auth.updateUser({ password: pw.baru });
    setPesanPw(error ? { nada: "merah", isi: error.message } : { nada: "hijau", isi: "Password berhasil diganti." });
    if (!error) setPw({ baru: "", ulang: "" });
  }

  return (
    <>
      <JudulHalaman judul="Profil & Pengaturan Akun" />
      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        <Kartu className="p-5 md:p-6">
          <JudulKartu>Data akun</JudulKartu>
          <BarisInfo label="Username" nilai={`@${p.username}`} />
          <BarisInfo label="Peran" nilai={PERAN[p.role]} />
          <form onSubmit={simpan} className="space-y-4 mt-4">
            <Bidang label="Nama" htmlFor="nm"><input id="nm" className="input" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} /></Bidang>
            <Bidang label="Nomor WhatsApp" htmlFor="wa"><input id="wa" className="input" inputMode="tel" value={f.no_wa} onChange={(e) => setF({ ...f, no_wa: e.target.value })} /></Bidang>
            <Bidang label="Alamat" htmlFor="al"><input id="al" className="input" value={f.alamat} onChange={(e) => setF({ ...f, alamat: e.target.value })} /></Bidang>
            {p.role === "orang_tua" && (
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#4C91D4]" checked={f.setuju_wa} onChange={(e) => setF({ ...f, setuju_wa: e.target.checked })} /> Terima pengingat jadwal lewat WhatsApp</label>
            )}
            {pesan && <Pesan nada={pesan.nada}>{pesan.isi}</Pesan>}
            <Tombol type="submit">Simpan Profil</Tombol>
          </form>
        </Kartu>
        <div className="space-y-4 md:space-y-5">
          <Kartu className="p-5 md:p-6">
            <JudulKartu>Ganti password</JudulKartu>
            <form onSubmit={gantiPw} className="space-y-4">
              <Bidang label="Password baru" htmlFor="p1"><input id="p1" type="password" className="input" autoComplete="new-password" value={pw.baru} onChange={(e) => setPw({ ...pw, baru: e.target.value })} /></Bidang>
              <Bidang label="Ulangi password baru" htmlFor="p2"><input id="p2" type="password" className="input" autoComplete="new-password" value={pw.ulang} onChange={(e) => setPw({ ...pw, ulang: e.target.value })} /></Bidang>
              {pesanPw && <Pesan nada={pesanPw.nada}>{pesanPw.isi}</Pesan>}
              <Tombol type="submit" varian="secondary">Ganti Password</Tombol>
            </form>
          </Kartu>
          <Kartu className="p-5 md:p-6 lg:hidden"><TombolKeluar /></Kartu>
        </div>
      </div>
    </>
  );
}
