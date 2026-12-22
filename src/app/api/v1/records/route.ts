import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { requireSession } from "@/lib/auth";
import { createRecord, listRecords } from "@/lib/record-repository";
import { allowRequest } from "@/lib/rate-limit";
import { verifyMutationRequest } from "@/lib/request-security";
import { canReadModule, canWriteModule } from "@/lib/module-policy";
import type { Role } from "@/lib/roles";

const input = z.object({
  module: z.string().regex(/^[a-z-]{2,40}$/),
  title: z.string().trim().min(2).max(100),
  detail: z.string().trim().max(500),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]).default("ACTIVE"),
  metadata: z.record(z.string(), z.string().trim().max(200)).optional(),
});

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const module = new URL(request.url).searchParams.get("module") ?? "";
    if (!/^[a-z-]{2,40}$/.test(module)) return apiError(400, "VALIDATION_ERROR", "Select a valid module.", request);
    if (!canReadModule(user.role as Role, module)) return apiError(403, "FORBIDDEN", "Your role cannot view this module.", request);
    return apiSuccess({ items: await listRecords(user.organisationId, module) }, request);
  } catch {
    return apiError(401, "UNAUTHENTICATED", "Sign in is required.", request);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    const verification = verifyMutationRequest(request);
    if (!verification.ok) return apiError(403, verification.code, verification.message, request);
    if (!allowRequest(`records:${user.id}`, 30, 60_000)) return apiError(429, "RATE_LIMITED", "Please wait before trying again.", request);
    const parsed = input.safeParse(await request.json());
    if (!parsed.success) return apiError(400, "VALIDATION_ERROR", "Provide valid record values.", request);
    if (!canWriteModule(user.role as Role, parsed.data.module)) return apiError(403, "FORBIDDEN", "Your role cannot change this module.", request);
    const item = await createRecord({ ...parsed.data, organisationId: user.organisationId }, user.id);
    console.info(JSON.stringify({ event: "workspace_record.created", recordId: item.id, module: item.module, actorId: user.id }));
    return apiSuccess({ item }, request, { status: 201 });
  } catch {
    return apiError(401, "UNAUTHENTICATED", "Sign in is required.", request);
  }
}
