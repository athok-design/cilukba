"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, ChevronDown, Check } from "lucide-react";
import { umurTeks } from "@/lib/format";
import { Avatar } from "@/components/ilustrasi";

type A = { id: string; nama: string; tanggal_lahir: string; jenis_kelamin: string; aktif: boolean };

export default function PemilihAnak({ daftar, aktif }: { daftar: A[]; aktif: A }) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  function pilih(id: string) {
    document.cookie = `anak_aktif=${id}; path=/; max-age=31536000; samesite=lax`;
    setBuka(false);
    router.refresh();
  }
  const bisa = daftar.length > 1;
  return (
    <div className="relative">
      <div className="kartu w-full p-3.5 pr-4 flex items-center gap-3.5">
        <Avatar jenis="anak" className="size-[62px]" />
        <Link href="/orang-tua/anak" className="flex-1 min-w-0">
          <div className="text-[19px] font-extrabold text-primary-dark truncate">{aktif.nama}</div>
          <div className="text-[15px] text-primary-dark/75 font-medium">{umurTeks(aktif.tanggal_lahir)}{!aktif.aktif && " · nonaktif"}</div>
        </Link>
        {bisa ? (
          <button onClick={() => setBuka(!buka)} className="flex items-center gap-1 rounded-full bg-primary-soft px-3 py-1.5 text-sm text-primary font-bold" aria-expanded={buka} aria-haspopup="listbox">
            Ganti <ChevronDown className="size-4" />
          </button>
        ) : (
          <Link href="/orang-tua/anak" aria-label="Lihat profil anak"><ChevronRight className="size-6 text-primary-dark" /></Link>
        )}
      </div>
      {buka && (
        <ul role="listbox" className="absolute z-20 mt-2 inset-x-0 kartu p-1.5">
          {daftar.map((a) => (
            <li key={a.id}>
              <button role="option" aria-selected={a.id === aktif.id} onClick={() => pilih(a.id)} className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-primary-soft text-left">
                <Avatar jenis="anak" className="size-9" />
                <div className="flex-1"><div className="font-bold text-primary-dark">{a.nama}</div><div className="text-sm text-muted">{umurTeks(a.tanggal_lahir)}{!a.aktif && " · nonaktif"}</div></div>
                {a.id === aktif.id && <Check className="size-5 text-primary" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
