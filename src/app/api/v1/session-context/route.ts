import { cookies } from "next/headers";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { requireSession } from "@/lib/auth";
import { listFarms } from "@/lib/farm-repository";
import { verifyMutationRequest } from "@/lib/request-security";
import { FARM_CONTEXT_COOKIE, ORGANISATION_CONTEXT_COOKIE, validateWorkspaceContext } from "@/lib/workspace-context";

const contextSchema = z.object({ organisationId: z.string().min(1).max(80), farmId: z.string().min(1).max(80).nullable().optional() });

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const cookieStore = await cookies();
    const farms = await listFarms(session.organisationId);
    const selectedFarm = cookieStore.get(FARM_CONTEXT_COOKIE)?.value;
    const context = validateWorkspaceContext(
      { organisationId: cookieStore.get(ORGANISATION_CONTEXT_COOKIE)?.value ?? session.organisationId, farmId: selectedFarm },
      [session.organisationId],
      farms.map((farm) => farm.id),
    );
    if (!context.ok) return apiError(403, context.code, "The selected workspace is outside your access.", request);
    return apiSuccess({ context: context.context, farms: farms.map(({ id, name }) => ({ id, name })) }, request);
  } catch {
    return apiError(401, "UNAUTHENTICATED", "Sign in is required.", request);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const verification = verifyMutationRequest(request);
    if (!verification.ok) return apiError(403, verification.code, verification.message, request);
    const parsed = contextSchema.safeParse(await request.json());
    if (!parsed.success) return apiError(400, "VALIDATION_ERROR", "Choose a valid organisation and farm.", request);
    const farms = await listFarms(session.organisationId);
    const context = validateWorkspaceContext(parsed.data, [session.organisationId], farms.map((farm) => farm.id));
    if (!context.ok) return apiError(403, context.code, "The selected workspace is outside your access.", request);

    const response = apiSuccess({ context: context.context }, request);
    const secure = process.env.NODE_ENV === "production";
    response.cookies.set(ORGANISATION_CONTEXT_COOKIE, context.context.organisationId, { httpOnly: true, sameSite: "strict", secure, path: "/", maxAge: 60 * 60 * 12 });
    if (context.context.farmId) {
      response.cookies.set(FARM_CONTEXT_COOKIE, context.context.farmId, { httpOnly: true, sameSite: "strict", secure, path: "/", maxAge: 60 * 60 * 12 });
    } else {
      response.cookies.delete(FARM_CONTEXT_COOKIE);
    }
    return response;
  } catch {
    return apiError(401, "UNAUTHENTICATED", "Sign in is required.", request);
  }
}
