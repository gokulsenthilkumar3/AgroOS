import { NextResponse } from "next/server";
import { CSRF_COOKIE, SESSION_COOKIE } from "@/lib/auth";
export async function POST() { const response = new NextResponse(null, { status: 303, headers: { Location: "/login" } }); response.cookies.delete(SESSION_COOKIE); response.cookies.delete(CSRF_COOKIE); return response; }
