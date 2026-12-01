import { createClient } from "@/lib/supabase/server";
import type { Materi } from "@/lib/types";
import { Gambar, Hati, Kilau } from "@/components/ilustrasi";
import KelolaMateri from "./kelola-materi";

export default async function P() {
  const { data } = await (await createClient()).from("materi").select("*").order("created_at", { ascending: false });
  return (
    <div className="relative">
      {/* Spanduk bergambar bayi */}
      <div className="relative overflow-hidden rounded-[28px] mb-6 min-h-[170px] md:min-h-[200px] bg-[linear-gradient(120deg,#dcecff_0%,#eaf3ff_45%,#fdf1f6_100%)] ring-1 ring-white shadow-[0_10px_30px_-18px_rgba(29,58,102,0.45)]">
        <Hati className="absolute left-[46%] top-5 w-5 opacity-80" />
        <Hati className="absolute left-[38%] bottom-6 w-4 opacity-70" />
        <Kilau className="absolute left-[55%] top-10 w-4" warna="#F7CE5B" />
        <Kilau className="absolute left-[30%] top-6 w-3" />
        <Gambar nama="anak-boneka" className="absolute right-[150px] md:right-[190px] bottom-0 h-[130px] md:h-[175px] w-auto opacity-95 hidden sm:block" />
        <Gambar nama="anak-melambai" className="absolute -right-2 bottom-0 h-[150px] md:h-[200px] w-auto" />
        <div className="relative z-10 p-6 md:p-8 max-w-[60%] sm:max-w-[48%]">
          <p className="text-sm font-bold text-primary uppercase tracking-wide">Penyuluhan</p>
          <h2 className="text-xl md:text-2xl font-extrabold text-primary-dark leading-snug mt-1">Bagikan ilmu sehat untuk si kecil</h2>
          <p className="text-sm md:text-[15px] text-primary-dark/75 mt-1.5">Materi di sini tampil di aplikasi orang tua dan jadi pilihan topik di Meja 4.</p>
        </div>
      </div>

      {/* Hiasan bayi samar di latar */}
      <div className="pointer-events-none absolute inset-x-0 top-[240px] bottom-0 -z-0 overflow-hidden" aria-hidden>
        <Gambar nama="avatar-anak" className="absolute -left-6 top-[30%] w-28 opacity-[0.12] rotate-[-8deg]" />
        <Gambar nama="anak-boneka" className="absolute right-0 top-[8%] w-36 opacity-[0.10]" />
        <Gambar nama="anak-melambai" className="absolute left-[40%] bottom-0 w-44 opacity-[0.10]" />
      </div>

      <div className="relative z-10">
        <KelolaMateri data={(data ?? []) as Materi[]} />
      </div>
    </div>
  );
}
