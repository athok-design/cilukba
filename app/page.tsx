import { redirect } from "next/navigation";
import { profilSaya, BERANDA } from "@/lib/auth";

export default async function Akar() {
  const p = await profilSaya();
  if (!p) redirect("/login");
  if (p.status !== "aktif") redirect("/status-akun");
  redirect(BERANDA[p.role]);
}
