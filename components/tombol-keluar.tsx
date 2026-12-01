"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Tombol } from "@/components/ui";

export default function TombolKeluar() {
  const router = useRouter();
  return (
    <Tombol
      varian="secondary"
      onClick={async () => {
        await createClient().auth.signOut();
        router.replace("/login");
        router.refresh();
      }}
    >
      <LogOut className="size-4" /> Keluar
    </Tombol>
  );
}
