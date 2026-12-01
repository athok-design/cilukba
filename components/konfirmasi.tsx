"use client";

import { useEffect, useRef } from "react";
import { Tombol } from "@/components/ui";

export default function Konfirmasi({
  buka, judul, isi, labelYa, varian = "primary", onYa, onBatal, proses,
}: {
  buka: boolean; judul: string; isi: React.ReactNode; labelYa: string; varian?: "primary" | "danger";
  onYa: () => void; onBatal: () => void; proses?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (buka && !d.open) d.showModal();
    if (!buka && d.open) d.close();
  }, [buka]);
  return (
    <dialog ref={ref} onCancel={onBatal} className="m-auto rounded-3xl p-0 backdrop:bg-primary-dark/35 w-[min(92vw,440px)]">
      <div className="p-6">
        <h2 className="text-lg font-bold text-primary-dark">{judul}</h2>
        <div className="text-[15px] text-ink/85 mt-2">{isi}</div>
        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <Tombol varian="secondary" onClick={onBatal} disabled={proses}>Batal</Tombol>
          <Tombol varian={varian} onClick={onYa} disabled={proses}>{proses ? "Memproses..." : labelYa}</Tombol>
        </div>
      </div>
    </dialog>
  );
}
