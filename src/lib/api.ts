import { NextResponse } from "next/server";

export function correlationId(request?: Request) {
  const supplied = request?.headers.get("x-correlation-id")?.trim();
  return supplied && /^[A-Za-z0-9._:-]{8,128}$/.test(supplied) ? supplied : crypto.randomUUID();
}

export function apiError(status: number, code: string, message: string, request?: Request) {
  const requestId = correlationId(request);
  const body = {
    type: `https://agroos.local/problems/${code.toLowerCase().replaceAll("_", "-")}`,
    title: message,
    status,
    detail: message,
    code,
    correlationId: requestId,
    // Kept during the v1 transition so older clients can display safe errors.
    error: { code, message },
  };
  return NextResponse.json(body, {
    status,
    headers: {
      "Content-Type": "application/problem+json",
      "Cache-Control": "no-store",
      "X-Correlation-Id": requestId,
    },
  });
}

export function apiSuccess<T>(data: T, request?: Request, init?: ResponseInit) {
  const requestId = correlationId(request);
  return NextResponse.json(data, {
    ...init,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Correlation-Id": requestId,
      ...init?.headers,
    },
  });
}
