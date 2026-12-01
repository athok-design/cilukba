"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Tombol } from "@/components/ui";

type O = { id: string; nama: string; username: string };

export default function KelolaOrtu({ anakId, terhubung, pilihan }: { anakId: string; terhubung: O[]; pilihan: O[] }) {
  const router = useRouter();
  const [pilih, setPilih] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const tersedia = pilihan.filter((p) => !terhubung.some((t) => t.id === p.id));

  async function hubungkan() {
    if (!pilih) return;
    const { error } = await createClient().from("anak_orang_tua").insert({ anak_id: anakId, orang_tua_id: pilih });
    if (error) setGalat(error.message); else { setPilih(""); router.refresh(); }
  }
  async function putus(id: string) {
    if (!confirm("Putuskan hubungan akun ini dengan anak? Orang tua tidak bisa melihat data anak ini lagi.")) return;
    await createClient().from("anak_orang_tua").delete().eq("anak_id", anakId).eq("orang_tua_id", id);
    router.refresh();
  }
  return (
    <div className="space-y-3">
      {terhubung.length === 0 && <p className="text-sm text-muted">Belum terhubung ke akun orang tua.</p>}
      {terhubung.map((o) => (
        <div key={o.id} className="flex items-center justify-between gap-2 text-sm py-1.5">
          <div><div className="font-semibold">{o.nama}</div><div className="text-muted">@{o.username}</div></div>
          <button onClick={() => putus(o.id)} className="text-[#b44b4b] font-semibold text-sm px-2 py-2">Putuskan</button>
        </div>
      ))}
      <div className="flex gap-2 pt-2">
        <select className="input" value={pilih} onChange={(e) => setPilih(e.target.value)} aria-label="Pilih akun orang tua">
          <option value="">Pilih akun orang tua…</option>
          {tersedia.map((o) => <option key={o.id} value={o.id}>{o.nama} (@{o.username})</option>)}
        </select>
        <Tombol varian="secondary" onClick={hubungkan} disabled={!pilih}>Hubungkan</Tombol>
      </div>
      {galat && <p className="text-sm text-[#b44b4b]">{galat}</p>}
    </div>
  );
}
