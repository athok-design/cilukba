import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Anak } from "@/lib/types";
import { JudulHalaman, Kartu } from "@/components/ui";
import FormAnak from "@/components/form-anak";

export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await (await createClient()).from("anak").select("*").eq("id", id).single<Anak>();
  if (!data) notFound();
  return (
    <>
      <JudulHalaman judul={`Ubah Data ${data.nama}`} sub="Perubahan data penting tercatat di riwayat perubahan." />
      <Kartu className="p-5 md:p-6"><FormAnak awal={data} /></Kartu>
    </>
  );
}
