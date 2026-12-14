"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { GrupWa } from "@/lib/wa";
import { Bidang, JudulKartu, Kartu, Pesan, Tombol } from "@/components/ui";

/** Kader menyimpan grup WhatsApp orang tua yang menjadi acuan semua pengingat. */
export default function PengaturanGrupWa({ grup, bisaUbah }: { grup: GrupWa | null; bisaUbah: boolean }) {
  const router = useRouter();
  const [ubah, setUbah] = useState(false);
  const [f, setF] = useState({ nama: grup?.wa_grup_nama ?? "", link: grup?.wa_grup_link ?? "" });
  const [galat, setGalat] = useState<string | null>(null);
  const [proses, setProses] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    const link = f.link.trim();
    if (!f.nama.trim()) { setGalat("Nama grup wajib diisi."); return; }
    if (link && !/^https:\/\/chat\.whatsapp\.com\//i.test(link)) { setGalat("Link harus link undangan grup, diawali https://chat.whatsapp.com/"); return; }
    setProses(true);
    const { error } = await createClient().from("pengaturan").upsert({ id: 1, wa_grup_nama: f.nama.trim(), wa_grup_link: link || null });
    setProses(false);
    if (error) { setGalat(error.message); return; }
    setUbah(false); setGalat(null); router.refresh();
  }

  return (
    <Kartu className="p-5 mb-5">
      <JudulKartu aksi={bisaUbah && !ubah && <Tombol varian="ghost" className="!min-h-9 !text-sm" onClick={() => setUbah(true)}><Pencil className="size-4" /> Ubah</Tombol>}>
        Grup WhatsApp Orang Tua
      </JudulKartu>
      {!ubah ? (
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-teal-soft grid place-items-center"><Users className="size-5 text-[#2c8a5a]" /></div>
          <div className="min-w-0">
            <div className="font-semibold">{grup?.wa_grup_nama || "Belum diatur"}</div>
            <div className="text-sm text-muted truncate">{grup?.wa_grup_link || "Pengingat dikirim ke grup ini, bukan ke tiap orang tua."}</div>
          </div>
        </div>
      ) : (
        <form onSubmit={simpan} className="grid md:grid-cols-2 gap-4" noValidate>
          <Bidang label="Nama grup" htmlFor="gn"><input id="gn" className="input" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} placeholder="Contoh: Orang Tua Posyandu Cilukba" /></Bidang>
          <Bidang label="Link undangan grup" htmlFor="gl" bantuan="Di WhatsApp: info grup → Undang lewat tautan → salin."><input id="gl" className="input" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} placeholder="https://chat.whatsapp.com/..." /></Bidang>
          {galat && <div className="md:col-span-2"><Pesan nada="merah">{galat}</Pesan></div>}
          <div className="md:col-span-2 flex justify-end gap-2">
            <Tombol type="button" varian="secondary" onClick={() => setUbah(false)}>Batal</Tombol>
            <Tombol type="submit" disabled={proses}>{proses ? "Menyimpan..." : "Simpan Grup"}</Tombol>
          </div>
        </form>
      )}
    </Kartu>
  );
}
