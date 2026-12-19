import { can, type Role } from "./roles";

const financeModules = new Set(["finance", "analytics"]);
const commerceModules = new Set(["marketplace", "eggs"]);
const administrationModules = new Set(["administration"]);

export function canReadModule(role: Role, module: string) {
  if (role === "PLATFORM_ADMIN" || role === "SUPPORT_AGENT") return true;
  if (administrationModules.has(module)) return role === "OWNER";
  if (financeModules.has(module)) return can(role, "finance:read") || can(role, "farm:read");
  if (commerceModules.has(module)) return can(role, "market:read") || can(role, "orders:read") || can(role, "farm:read");
  return can(role, "farm:read");
}

export function canWriteModule(role: Role, module: string) {
  if (role === "PLATFORM_ADMIN") return true;
  if (role === "SUPPORT_AGENT" || role === "VIEWER" || role === "CUSTOMER") return false;
  if (administrationModules.has(module)) return role === "OWNER";
  if (financeModules.has(module)) return can(role, "finance:write") || role === "MANAGER";
  if (commerceModules.has(module)) return can(role, "orders:manage");
  return can(role, "farm:write");
}
