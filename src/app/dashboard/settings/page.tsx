import { requireSession } from "@/lib/auth";
import { permissionsFor, type Role } from "@/lib/roles";
import { ProfileSettings } from "@/components/profile-settings";

export default async function SettingsPage() {
  const user = await requireSession();
  const permissions = permissionsFor(user.role as Role);
  return <ProfileSettings user={{ name: user.name, email: user.email, role: user.role }} permissions={permissions} />;
}
