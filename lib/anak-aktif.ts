import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { Anak } from "@/lib/types";

/** Anak yang terhubung ke akun (dibatasi RLS) dan anak yang sedang dipilih. */
export async function anakSaya(paksa?: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("anak").select("*").order("tanggal_lahir");
  const daftar = (data ?? []) as Anak[];
  const pilihanCookie = (await cookies()).get("anak_aktif")?.value;
  const urut = [...daftar.filter((a) => a.aktif), ...daftar.filter((a) => !a.aktif)];
  const aktif = urut.find((a) => a.id === paksa) ?? urut.find((a) => a.id === pilihanCookie) ?? urut[0] ?? null;
  return { supabase, daftar: urut, aktif };
}
