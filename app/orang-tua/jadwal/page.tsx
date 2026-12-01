import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { jam, statusJadwal } from "@/lib/jadwal";
import { tglPanjang } from "@/lib/format";
import type { Jadwal } from "@/lib/types";
import { JudulHalaman, JudulKartu, Kartu, Kosong, StatusLencana } from "@/components/ui";
import KartuJadwal, { UbinKalender } from "@/components/kartu-jadwal";

export default async function JadwalOrtu() {
  const { data } = await (await createClient()).from("jadwal").select("*").order("tanggal", { ascending: false }).limit(30);
  const list = (data ?? []) as Jadwal[];
  const datang = list.filter((j) => ["akan_datang", "berlangsung"].includes(statusJadwal(j))).reverse();
  const riwayat = list.filter((j) => !["akan_datang", "berlangsung"].includes(statusJadwal(j)));
  return (
    <>
      <JudulHalaman judul="Jadwal Posyandu" sub="Pengingat juga dikirim lewat WhatsApp jika Anda menyetujuinya." />
      <div className="grid md:grid-cols-2 gap-4 md:gap-5">
        <Kartu className="p-5">
          <JudulKartu>Akan datang</JudulKartu>
          {datang.length === 0 ? <Kosong judul="Belum ada jadwal mendatang" /> : <div className="space-y-5">{datang.map((j) => <KartuJadwal key={j.id} j={j} />)}</div>}
        </Kartu>
        <Kartu className="p-5">
          <JudulKartu>Riwayat</JudulKartu>
          {riwayat.length === 0 ? <Kosong judul="Belum ada riwayat" /> : (
            <ul className="space-y-2">
              {riwayat.map((j) => (
                <li key={j.id}>
                  <Link href={`/orang-tua/jadwal/${j.id}`} className="flex items-center gap-4 rounded-2xl p-2.5 -mx-2.5 hover:bg-primary-soft/60 transition">
                    <UbinKalender tanggal={j.tanggal} className="scale-[0.8] origin-left -mr-3" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-primary-dark truncate">{j.judul}</p>
                      <p className="text-sm text-muted">{tglPanjang(j.tanggal)} · {jam(j.jam_mulai)} WIB</p>
                      <div className="mt-1"><StatusLencana status={statusJadwal(j)} /></div>
                    </div>
                    <ChevronRight className="size-5 text-muted shrink-0" aria-label="Lihat detail" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}
