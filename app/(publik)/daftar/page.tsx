"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { usernameKeEmail } from "@/lib/akun";
import { Bidang, Kartu, Pesan, Tombol } from "@/components/ui";

type Form = { nama: string; username: string; no_wa: string; alamat: string; password: string; ulang: string; setuju_wa: boolean };

export default function Daftar() {
  const router = useRouter();
  const [f, setF] = useState<Form>({ nama: "", username: "", no_wa: "", alamat: "", password: "", ulang: "", setuju_wa: true });
  const [galat, setGalat] = useState<Partial<Record<keyof Form | "umum", string>>>({});
  const [proses, setProses] = useState(false);
  const set = (k: keyof Form, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));

  function validasi() {
    const g: typeof galat = {};
    if (f.nama.trim().length < 3) g.nama = "Isi nama lengkap sesuai Buku KIA.";
    if (!/^[a-z0-9_.]{3,30}$/.test(f.username.trim().toLowerCase())) g.username = "3–30 karakter: huruf kecil, angka, titik, atau garis bawah.";
    if (!/^(\+?62|0)8[0-9]{7,12}$/.test(f.no_wa.replace(/[\s-]/g, ""))) g.no_wa = "Contoh nomor yang benar: 081234567890.";
    if (f.password.length < 8) g.password = "Password minimal 8 karakter.";
    if (f.ulang !== f.password) g.ulang = "Ulangi password dengan sama persis.";
    setGalat(g);
    return Object.keys(g).length === 0;
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (!validasi()) return;
    setProses(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("daftar_orang_tua", {
      p_username: f.username.trim().toLowerCase(),
      p_password: f.password,
      p_nama: f.nama,
      p_no_wa: f.no_wa.replace(/[\s-]/g, ""),
      p_alamat: f.alamat,
      p_setuju_wa: f.setuju_wa,
    });
    if (error) {
      setGalat({ umum: error.message });
      setProses(false);
      return;
    }
    await supabase.auth.signInWithPassword({ email: usernameKeEmail(f.username), password: f.password });
    router.replace("/status-akun");
    router.refresh();
  }

  return (
    <Kartu className="p-6 md:p-8">
      <h1 className="text-2xl font-bold text-primary-dark">Daftar Akun Orang Tua</h1>
      <p className="text-muted mt-1 mb-6 text-[15px]">Setelah mendaftar, Kader akan memverifikasi akun dan menghubungkan data anak dari Buku KIA.</p>
      <form onSubmit={kirim} className="space-y-4" noValidate>
        <Bidang label="Nama lengkap" htmlFor="nama" galat={galat.nama}>
          <input id="nama" className="input" value={f.nama} onChange={(e) => set("nama", e.target.value)} aria-invalid={!!galat.nama} autoComplete="name" />
        </Bidang>
        <Bidang label="Username" htmlFor="username" galat={galat.username} bantuan="Dipakai untuk masuk. Contoh: bunda.zahra">
          <input id="username" className="input" value={f.username} onChange={(e) => set("username", e.target.value.toLowerCase())} aria-invalid={!!galat.username} autoCapitalize="none" />
        </Bidang>
        <Bidang label="Nomor WhatsApp" htmlFor="wa" galat={galat.no_wa}>
          <input id="wa" className="input" inputMode="tel" value={f.no_wa} onChange={(e) => set("no_wa", e.target.value)} aria-invalid={!!galat.no_wa} placeholder="08xxxxxxxxxx" />
        </Bidang>
        <Bidang label="Alamat (RT/RW)" htmlFor="alamat">
          <input id="alamat" className="input" value={f.alamat} onChange={(e) => set("alamat", e.target.value)} placeholder="RT 02/RW 03" />
        </Bidang>
        <Bidang label="Password" htmlFor="pw" galat={galat.password}>
          <input id="pw" type="password" className="input" value={f.password} onChange={(e) => set("password", e.target.value)} aria-invalid={!!galat.password} autoComplete="new-password" />
        </Bidang>
        <Bidang label="Ulangi password" htmlFor="pw2" galat={galat.ulang}>
          <input id="pw2" type="password" className="input" value={f.ulang} onChange={(e) => set("ulang", e.target.value)} aria-invalid={!!galat.ulang} autoComplete="new-password" />
        </Bidang>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 size-4 accent-[#4C91D4]" checked={f.setuju_wa} onChange={(e) => set("setuju_wa", e.target.checked)} />
          <span>Saya bersedia menerima pengingat jadwal Posyandu melalui WhatsApp.</span>
        </label>
        {galat.umum && <Pesan nada="merah">{galat.umum}</Pesan>}
        <Tombol type="submit" className="w-full" disabled={proses}>
          {proses ? "Mendaftarkan..." : "Daftar Akun"}
        </Tombol>
      </form>
      <p className="text-center text-sm text-muted mt-6">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-primary font-semibold">
          Masuk
        </Link>
      </p>
    </Kartu>
  );
}
