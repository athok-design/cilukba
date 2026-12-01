import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { waktu } from "@/lib/format";
import type { Notifikasi } from "@/lib/types";
import { JudulHalaman, Kartu, Kosong } from "@/components/ui";
import TandaiDibaca from "@/components/tandai-dibaca";

export default async function DaftarNotifikasi() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = await supabase.from("notifikasi").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(100);
  const list = (data ?? []) as Notifikasi[];
  const ada = list.some((n) => !n.dibaca);
  return (
    <>
      <JudulHalaman judul="Notifikasi" sub="Kabar terbaru tentang jadwal, hasil pemeriksaan, dan akun." aksi={ada ? <TandaiDibaca semua /> : null} />
      <Kartu className="divide-y divide-line">
        {list.length === 0 && <Kosong judul="Belum ada notifikasi" />}
        {list.map((n) => (
          <div key={n.id} className={`flex gap-3 p-4 ${n.dibaca ? "" : "bg-[#f5f9ff]"}`}>
            <div className={`size-10 shrink-0 rounded-xl grid place-items-center ${n.dibaca ? "bg-bg text-muted" : "bg-primary-soft text-primary"}`}>
              <Bell className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className={`text-[15px] ${n.dibaca ? "font-medium" : "font-semibold text-primary-dark"}`}>
                  {n.judul}
                  {!n.dibaca && <span className="sr-only"> (belum dibaca)</span>}
                </p>
                {!n.dibaca && <span className="text-[11px] font-semibold text-primary shrink-0">Baru</span>}
              </div>
              {n.isi && <p className="text-sm text-muted mt-0.5">{n.isi}</p>}
              <div className="flex items-center gap-3 mt-1.5 text-xs text-muted">
                <span>{waktu(n.created_at)}</span>
                {n.tautan && <Link href={n.tautan} className="text-primary font-semibold">Buka</Link>}
                {!n.dibaca && <TandaiDibaca id={n.id} />}
              </div>
            </div>
          </div>
        ))}
      </Kartu>
    </>
  );
}
