import { profilSaya } from "@/lib/auth";
import ProfilAkun from "@/components/profil-akun";
export default async function P() {
  return <ProfilAkun p={(await profilSaya())!} />;
}
