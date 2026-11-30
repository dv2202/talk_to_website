import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth/session";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const session = await getSession();
    const response = NextResponse.json(session, { headers: NO_STORE });
    // A cookie with no matching session (expired, revoked, DB reset) must be cleared,
    // otherwise proxy.ts keeps bouncing /login back to /dashboard.
    if (!session && (await cookies()).get(SESSION_COOKIE_NAME)) {
      clearSessionCookie(response);
    }
    return response;
  } catch (error) {
    console.error("[auth/session] failed to resolve session", error);
    return NextResponse.json(
      { error: "Session lookup failed" },
      { status: 503, headers: NO_STORE },
    );
  }
}
