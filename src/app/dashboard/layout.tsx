import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AppShell } from "@/components/farm-workspace-shell";
import "@/app/modules.css";
import "@/app/records.css";
import "@/app/ui-components.css";
import "@/app/human-workspace.css";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return <AppShell user={session}>{children}</AppShell>;
}
