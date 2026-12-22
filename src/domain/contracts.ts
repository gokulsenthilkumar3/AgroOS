import { z } from "zod";
import { permissionConstants, roles } from "@/lib/roles";

export const apiVersion = "v1" as const;

export const apiProblemSchema = z.object({
  type: z.string().default("about:blank"),
  title: z.string().min(1),
  status: z.number().int().min(400).max(599),
  detail: z.string().min(1),
  instance: z.string().optional(),
  code: z.string().regex(/^[A-Z0-9_]+$/),
  correlationId: z.string().uuid(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

export type ApiProblem = z.infer<typeof apiProblemSchema>;

export const cursorRequestSchema = z.object({
  cursor: z.string().min(1).max(512).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  search: z.string().trim().max(120).optional(),
  status: z.string().trim().max(40).optional(),
});

export const idempotencyKeySchema = z.string().trim().min(16).max(128).regex(/^[A-Za-z0-9._:-]+$/);
export const entityVersionSchema = z.coerce.number().int().positive();

export const sessionContextSchema = z.object({
  userId: z.string().min(1),
  organisationId: z.string().min(1),
  farmId: z.string().min(1).optional(),
  unitId: z.string().min(1).optional(),
  role: z.enum(roles),
  permissions: z.array(z.enum(permissionConstants)),
});

export const providerMetadataSchema = z.object({
  provider: z.string().min(1),
  observedAt: z.string().datetime(),
  mode: z.enum(["live", "sandbox"]),
  stale: z.boolean().default(false),
});

export function providerEnvelope<TSchema extends z.ZodTypeAny>(schema: TSchema) {
  return z.object({ data: schema, provider: providerMetadataSchema });
}

export const resourceGroups = [
  "session-context", "organisations", "memberships", "invitations", "farms", "units", "subjects",
  "cycles", "activities", "health-events", "production", "inventory", "products", "carts", "orders",
  "payments", "subscriptions", "cooperatives", "storage", "devices", "telemetry", "alerts", "finance",
  "reports", "weather", "prices", "news", "community", "conversations", "predictions", "notifications",
  "integrations", "administration",
] as const;

export type ResourceGroup = (typeof resourceGroups)[number];
