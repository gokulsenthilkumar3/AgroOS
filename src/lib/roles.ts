export const roles = [
  "PLATFORM_ADMIN",
  "SUPPORT_AGENT",
  "OWNER",
  "MANAGER",
  "SPECIALIST",
  "OPERATOR",
  "ACCOUNTANT",
  "CUSTOMER",
  "VIEWER",
] as const;

export type Role = (typeof roles)[number];

export const platformRoles = ["PLATFORM_ADMIN", "SUPPORT_AGENT"] as const;
export const organisationRoles = ["OWNER", "MANAGER", "SPECIALIST", "OPERATOR", "ACCOUNTANT", "CUSTOMER", "VIEWER"] as const;
export type OrganisationRole = (typeof organisationRoles)[number];

export const roleLabels: Record<Role, string> = {
  PLATFORM_ADMIN: "Platform administrator",
  SUPPORT_AGENT: "Support agent",
  OWNER: "Organisation owner",
  MANAGER: "Farm manager",
  SPECIALIST: "Veterinarian / agronomist",
  OPERATOR: "Farm operator",
  ACCOUNTANT: "Accountant",
  CUSTOMER: "Customer",
  VIEWER: "Read-only viewer",
};

export const permissionConstants = [
  "platform:manage",
  "support:read",
  "support:impersonate",
  "content:moderate",
  "audit:read",
  "organisation:read",
  "organisation:manage",
  "team:manage",
  "farm:read",
  "farm:write",
  "farm:delete",
  "health:write",
  "advisory:write",
  "inventory:read",
  "inventory:write",
  "orders:read",
  "orders:manage",
  "finance:read",
  "finance:write",
  "billing:manage",
  "market:read",
  "order:read",
  "order:create",
  "storage:book",
  "reports:export",
] as const;

export type Permission = (typeof permissionConstants)[number];

const permissions: Record<Role, readonly Permission[]> = {
  PLATFORM_ADMIN: ["platform:manage", "support:read", "support:impersonate", "content:moderate", "audit:read"],
  SUPPORT_AGENT: ["support:read", "support:impersonate", "audit:read"],
  OWNER: [
    "organisation:read", "organisation:manage", "team:manage", "farm:read", "farm:write", "farm:delete",
    "health:write", "advisory:write", "inventory:read", "inventory:write", "orders:read", "orders:manage",
    "finance:read", "finance:write", "billing:manage", "market:read", "reports:export",
  ],
  MANAGER: [
    "organisation:read", "team:manage", "farm:read", "farm:write", "health:write", "advisory:write",
    "inventory:read", "inventory:write", "orders:read", "orders:manage", "finance:read", "market:read",
    "reports:export",
  ],
  SPECIALIST: ["organisation:read", "farm:read", "health:write", "advisory:write", "inventory:read", "reports:export"],
  OPERATOR: ["organisation:read", "farm:read", "farm:write", "inventory:read", "inventory:write"],
  ACCOUNTANT: [
    "organisation:read", "farm:read", "inventory:read", "orders:read", "finance:read", "finance:write",
    "billing:manage", "reports:export",
  ],
  CUSTOMER: ["market:read", "order:read", "order:create", "storage:book"],
  VIEWER: ["organisation:read", "farm:read", "inventory:read", "orders:read", "finance:read"],
};

export function isRole(value: string): value is Role {
  return roles.includes(value as Role);
}

export function isOrganisationRole(value: string): value is OrganisationRole {
  return organisationRoles.includes(value as OrganisationRole);
}

export function can(role: Role, permission: Permission | string) {
  return permissions[role].includes(permission as Permission);
}

export function permissionsFor(role: Role): readonly Permission[] {
  return permissions[role];
}
