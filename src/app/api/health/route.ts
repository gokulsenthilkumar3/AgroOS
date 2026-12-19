import { NextResponse } from "next/server";
const AGROOS_SERVICE_FINGERPRINT = "agroos-web-v1";
export function GET() { return NextResponse.json({ status: "ok", service: "agroos", fingerprint: AGROOS_SERVICE_FINGERPRINT, timestamp: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } }); }
