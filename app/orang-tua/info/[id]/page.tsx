import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { tgl } from "@/lib/format";
import type { Materi } from "@/lib/types";
import { Kartu } from "@/components/ui";

export default async function Baca({ params }: { params: Promise<{ id: string }> }) {
  const { data } = await (await createClient()).from("materi").select("*").eq("id", (await params).id).single<Materi>();
  if (!data) notFound();
  return (
    <>
      <Link href="/orang-tua/info" className="inline-flex items-center gap-1.5 text-sm text-muted mb-3"><ArrowLeft className="size-4" /> Info & Tips</Link>
      <Kartu className="p-6 md:p-8">
        <h1 className="text-2xl font-bold text-primary-dark">{data.judul}</h1>
        <p className="text-sm text-muted mt-1">{tgl(data.created_at)}</p>
        {data.ringkasan && <p className="mt-4 font-medium">{data.ringkasan}</p>}
        <div className="mt-4 text-[16px] leading-relaxed whitespace-pre-line">{data.isi}</div>
      </Kartu>
    </>
  );
}
