import Shell from "@/components/shell";
import { wajibPeran } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Peran } from "@/lib/types";

export default async function LayoutPeran({ peran, children }: { peran: Peran; children: React.ReactNode }) {
  const p = await wajibPeran(peran);
  const supabase = await createClient();
  const { count } = await supabase.from("notifikasi").select("id", { count: "exact", head: true }).eq("user_id", p.id).eq("dibaca", false);
  return (
    <Shell peran={peran} nama={p.nama} belumDibaca={count ?? 0}>
      {children}
    </Shell>
  );
}
