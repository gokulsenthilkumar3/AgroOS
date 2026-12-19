import type { Role } from "@/lib/roles";

export type DemoRoleKey =
  | "platform-admin"
  | "support-agent"
  | "owner"
  | "manager"
  | "specialist"
  | "operator"
  | "accountant"
  | "customer"
  | "viewer";

export type DemoIdentity = {
  id: string;
  name: string;
  email: string;
  organisationId: string;
  role: Role;
  roleKey: DemoRoleKey;
  sessionValue: string;
};

const organisationId = "org-hydrogrow";

export const demoIdentities: readonly DemoIdentity[] = [
  { id: "demo-platform-admin", name: "Meera Krishnan", email: "meera@agroos.demo", organisationId, role: "PLATFORM_ADMIN", roleKey: "platform-admin", sessionValue: "demo-platform-admin" },
  { id: "demo-support-agent", name: "Arjun Rao", email: "arjun@agroos.demo", organisationId, role: "SUPPORT_AGENT", roleKey: "support-agent", sessionValue: "demo-support-agent" },
  { id: "demo-owner", name: "Anika Sharma", email: "anika@hydrogrow.demo", organisationId, role: "OWNER", roleKey: "owner", sessionValue: "demo-owner" },
  { id: "demo-manager", name: "Vikram Singh", email: "vikram@hydrogrow.demo", organisationId, role: "MANAGER", roleKey: "manager", sessionValue: "demo-farm-manager" },
  { id: "demo-specialist", name: "Dr Priya Menon", email: "priya@hydrogrow.demo", organisationId, role: "SPECIALIST", roleKey: "specialist", sessionValue: "demo-specialist" },
  { id: "demo-operator", name: "Karthik Kumar", email: "karthik@hydrogrow.demo", organisationId, role: "OPERATOR", roleKey: "operator", sessionValue: "demo-operator" },
  { id: "demo-accountant", name: "Nisha Patel", email: "nisha@hydrogrow.demo", organisationId, role: "ACCOUNTANT", roleKey: "accountant", sessionValue: "demo-accountant" },
  { id: "demo-customer", name: "Riya Kapoor", email: "riya@agroos.demo", organisationId, role: "CUSTOMER", roleKey: "customer", sessionValue: "demo-customer" },
  { id: "demo-viewer", name: "Aman Verma", email: "aman@hydrogrow.demo", organisationId, role: "VIEWER", roleKey: "viewer", sessionValue: "demo-viewer" },
] as const;

const identitiesByRole = new Map(demoIdentities.map((identity) => [identity.roleKey, identity]));
const identitiesBySession = new Map(demoIdentities.map((identity) => [identity.sessionValue, identity]));

export function isDemoAuthEnabled() {
  if (process.env.NODE_ENV === "production") return false;
  return process.env.DEMO_AUTH_ENABLED !== "false";
}

export function getDemoIdentityByRole(roleKey: string | null | undefined) {
  return identitiesByRole.get((roleKey || "manager") as DemoRoleKey) ?? null;
}

export function getDemoIdentityBySession(sessionValue: string | null | undefined) {
  if (!sessionValue) return null;
  return identitiesBySession.get(sessionValue) ?? null;
}
