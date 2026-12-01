"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { usernameKeEmail } from "@/lib/akun";
import { Bidang, Kartu, Pesan, Tombol } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [proses, setProses] = useState(false);

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    if (!username.trim() || !password) {
      setGalat("Username dan password wajib diisi.");
      return;
    }
    setProses(true);
    let error: unknown = null;
    try {
      ({ error } = await createClient().auth.signInWithPassword({ email: usernameKeEmail(username), password }));
    } catch (err) {
      console.error(err);
      setGalat("Tidak bisa terhubung ke server. Coba lagi nanti.");
      setProses(false);
      return;
    }
    if (error) {
      setGalat("Username atau password salah.");
      setProses(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <Kartu className="p-6 md:p-9 !rounded-[28px]">
      <h1 className="text-[28px] font-extrabold text-primary-dark">Masuk</h1>
      <p className="text-muted mt-1 mb-6">Gunakan akun Kader, Bidan, atau Orang Tua.</p>
      <form onSubmit={masuk} className="space-y-4" noValidate>
        <Bidang label="Username" htmlFor="username">
          <input id="username" className="input" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="contoh: bunda.zahra" />
        </Bidang>
        <Bidang label="Password" htmlFor="password">
          <div className="relative">
            <input id="password" type={lihat ? "text" : "password"} className="input pr-12" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-1 top-1/2 -translate-y-1/2 size-10 grid place-items-center text-muted" aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}>
              {lihat ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </div>
        </Bidang>
        {galat && <Pesan nada="merah">{galat}</Pesan>}
        <Tombol type="submit" className="w-full !min-h-12 text-base" disabled={proses}>
          {proses ? "Memproses..." : "Masuk"}
        </Tombol>
      </form>
      <p className="text-center text-sm text-muted mt-6">
        Orang tua belum punya akun?{" "}
        <Link href="/daftar" className="text-primary font-bold">
          Daftar di sini
        </Link>
      </p>
      <p className="text-center text-xs text-muted mt-3">Lupa password? Hubungi Kader Posyandu untuk mengatur ulang.</p>
    </Kartu>
  );
}
