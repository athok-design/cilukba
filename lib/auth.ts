import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Peran, Profil } from "@/lib/types";

export const BERANDA: Record<Peran, string> = {
  kader: "/kader",
  bidan: "/bidan",
  orang_tua: "/orang-tua",
};

export async function profilSaya(): Promise<Profil | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return (data as Profil) ?? null;
}

/** Hentikan halaman bila peran tidak sesuai. Akses data tetap dijaga RLS di database. */
export async function wajibPeran(peran: Peran): Promise<Profil> {
  const p = await profilSaya();
  if (!p) redirect("/login");
  if (p.status !== "aktif") redirect("/status-akun");
  if (p.role !== peran) redirect(BERANDA[p.role]);
  return p;
}
