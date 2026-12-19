import { cookies } from "next/headers";
import { getDemoIdentityBySession, isDemoAuthEnabled } from "@/lib/demo-auth";
import { ORGANISATION_CONTEXT_COOKIE } from "@/lib/workspace-context";
export const SESSION_COOKIE = "agroos_demo_session";
export const CSRF_COOKIE = "agroos_csrf";
export async function getSession() {
  if (process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    const [{ auth }, { db }] = await Promise.all([import("@clerk/nextjs/server"), import("./db")]);
    const identity = await auth();
    if (!identity.userId) return null;
    const selectedOrganisationId = (await cookies()).get(ORGANISATION_CONTEXT_COOKIE)?.value;
    const membership = await db.membership.findFirst({
      where: {
        user: { clerkId: identity.userId },
        status: "ACTIVE",
        ...(selectedOrganisationId
          ? { organisationId: selectedOrganisationId }
          : identity.orgId
            ? { organisation: { clerkOrgId: identity.orgId } }
            : {}),
      },
      include: { user: true },
      orderBy: { id: "asc" },
    });
    if (!membership) return null;
    return {
      id: membership.user.id,
      name: membership.user.name,
      email: membership.user.email,
      organisationId: membership.organisationId,
      role: membership.user.platformRole ?? membership.role,
    };
  }
  if (!isDemoAuthEnabled()) return null;
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return getDemoIdentityBySession(value);
}
export async function requireSession() { const session = await getSession(); if (!session) throw new Error("UNAUTHENTICATED"); return session; }
export function isOriginAllowed(request: Request) { const origin = request.headers.get("origin"); const host = request.headers.get("host"); return !origin || (host && new URL(origin).host === host); }
