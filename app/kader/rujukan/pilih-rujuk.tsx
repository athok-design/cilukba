"use client";

import { useState } from "react";
import { Bidang } from "@/components/ui";
import BuatRujukan from "@/components/buat-rujukan";

export default function PilihRujuk({ anak, terbuka }: { anak: { id: string; nama: string }[]; terbuka: string[] }) {
  const [id, setId] = useState("");
  const a = anak.find((x) => x.id === id);
  return (
    <div className="space-y-4">
      <Bidang label="Pilih anak" htmlFor="anak-rujuk">
        <select id="anak-rujuk" className="input" value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Pilih anak…</option>
          {anak.map((x) => <option key={x.id} value={x.id}>{x.nama}{terbuka.includes(x.id) ? " (ada rujukan berjalan)" : ""}</option>)}
        </select>
      </Bidang>
      {a ? <BuatRujukan key={a.id} anakId={a.id} nama={a.nama} adaTerbuka={terbuka.includes(a.id)} /> : <p className="text-sm text-muted">Pilih anak dulu, lalu tekan Buat Rujukan.</p>}
    </div>
  );
}
