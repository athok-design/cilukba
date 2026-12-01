"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Tombol } from "@/components/ui";

export default function TandaiDibaca({ id, semua }: { id?: string; semua?: boolean }) {
  const router = useRouter();
  async function klik() {
    const s = createClient();
    const { data: { user } } = await s.auth.getUser();
    const q = s.from("notifikasi").update({ dibaca: true });
    await (semua ? q.eq("user_id", user!.id).eq("dibaca", false) : q.eq("id", id!));
    router.refresh();
  }
  return semua ? (
    <Tombol varian="secondary" onClick={klik}>Tandai semua dibaca</Tombol>
  ) : (
    <button onClick={klik} className="text-primary-dark font-semibold">Tandai dibaca</button>
  );
}
