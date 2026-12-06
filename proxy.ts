import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";
import { ROUTES } from "@/constants/routes";

/**
 * Optimistic session cookie check for protected routes.
 * Secure database verification is still enforced in the DAL (`lib/auth/session.ts`)
 * on every Server Component and Server Action.
 */
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    return NextResponse.redirect(new URL(ROUTES.auth.signIn, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/products/:path*",
    "/suppliers/:path*",
    "/quotations/:path*",
    "/admin/:path*",
  ],
};
