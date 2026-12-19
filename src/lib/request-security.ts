import { CSRF_COOKIE, isOriginAllowed } from "./auth";
import { idempotencyKeySchema } from "@/domain/contracts";

function cookieValue(request: Request, name: string) {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

export type MutationVerification =
  | { ok: true; idempotencyKey?: string }
  | { ok: false; code: "ORIGIN_REJECTED" | "CSRF_REJECTED" | "IDEMPOTENCY_KEY_REQUIRED"; message: string };

export function verifyMutationRequest(request: Request, options: { requireIdempotencyKey?: boolean } = {}): MutationVerification {
  if (!isOriginAllowed(request)) {
    return { ok: false, code: "ORIGIN_REJECTED", message: "The request origin is not allowed." };
  }

  const token = request.headers.get("x-csrf-token");
  const cookieToken = cookieValue(request, CSRF_COOKIE);
  if (!token || !cookieToken || token !== cookieToken) {
    return { ok: false, code: "CSRF_REJECTED", message: "Request verification failed." };
  }

  if (!options.requireIdempotencyKey) return { ok: true };
  const parsed = idempotencyKeySchema.safeParse(request.headers.get("idempotency-key"));
  if (!parsed.success) {
    return {
      ok: false,
      code: "IDEMPOTENCY_KEY_REQUIRED",
      message: "A valid Idempotency-Key is required for this operation.",
    };
  }
  return { ok: true, idempotencyKey: parsed.data };
}

export function parseIfMatch(request: Request) {
  const raw = request.headers.get("if-match")?.replace(/^W\//, "").replaceAll('"', "");
  if (!raw || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}
