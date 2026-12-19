import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { CSRF_COOKIE, isOriginAllowed, SESSION_COOKIE } from "@/lib/auth";
import { getDemoIdentityByRole, isDemoAuthEnabled } from "@/lib/demo-auth";

const DEMO_SESSION_SECONDS = 60 * 60 * 8;

export async function POST(request: Request) {
  if (!isDemoAuthEnabled()) return apiError(404, "NOT_FOUND", "Not found.");
  if (!isOriginAllowed(request)) return apiError(403, "ORIGIN_REJECTED", "The sign-in request was rejected.");

  const form = await request.formData();
  const identity = getDemoIdentityByRole(String(form.get("role") ?? "manager"));
  if (!identity) return apiError(400, "INVALID_DEMO_ROLE", "Select an available demo role.");

  const response = new NextResponse(null, { status: 303, headers: { Location: "/dashboard" } });
  const secure = new URL(request.url).protocol === "https:";
  response.cookies.set(SESSION_COOKIE, identity.sessionValue, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: DEMO_SESSION_SECONDS });
  response.cookies.set(CSRF_COOKIE, crypto.randomUUID(), { httpOnly: false, secure, sameSite: "strict", path: "/", maxAge: DEMO_SESSION_SECONDS });
  return response;
}
