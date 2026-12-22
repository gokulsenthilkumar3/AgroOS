import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { requireSession } from "@/lib/auth";
import { deleteRecord, updateRecord } from "@/lib/record-repository";
import { canWriteModule } from "@/lib/module-policy";
import { parseIfMatch, verifyMutationRequest } from "@/lib/request-security";
import type { Role } from "@/lib/roles";

const input = z.object({
  module: z.string().regex(/^[a-z-]{2,40}$/),
  title: z.string().trim().min(2).max(100),
  detail: z.string().trim().max(500),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]),
  metadata: z.record(z.string(), z.string().trim().max(200)).optional(),
});

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession();
    const verification = verifyMutationRequest(request);
    if (!verification.ok) return apiError(403, verification.code, verification.message, request);
    const parsed = input.safeParse(await request.json());
    if (!parsed.success) return apiError(400, "VALIDATION_ERROR", "Provide valid record values.", request);
    if (!canWriteModule(user.role as Role, parsed.data.module)) return apiError(403, "FORBIDDEN", "Your role cannot change this module.", request);
    const expectedVersion = parseIfMatch(request) ?? undefined;
    const item = await updateRecord(user.organisationId, (await params).id, { ...parsed.data, expectedVersion }, user.id);
    return item ? apiSuccess({ item }, request) : apiError(expectedVersion ? 409 : 404, expectedVersion ? "VERSION_CONFLICT" : "NOT_FOUND", expectedVersion ? "This record changed. Refresh and try again." : "Record not found.", request);
  } catch {
    return apiError(401, "UNAUTHENTICATED", "Sign in is required.", request);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireSession();
    const verification = verifyMutationRequest(request);
    if (!verification.ok) return apiError(403, verification.code, verification.message, request);
    const module = new URL(request.url).searchParams.get("module") ?? "";
    if (!canWriteModule(user.role as Role, module)) return apiError(403, "FORBIDDEN", "Your role cannot archive this record.", request);
    return await deleteRecord(user.organisationId, (await params).id, user.id)
      ? new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } })
      : apiError(404, "NOT_FOUND", "Record not found.", request);
  } catch {
    return apiError(401, "UNAUTHENTICATED", "Sign in is required.", request);
  }
}
