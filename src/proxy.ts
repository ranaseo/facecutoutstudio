import { NextResponse, type NextRequest } from "next/server";

/**
 * Quick redirect to the login page when there's no session cookie at all.
 * This is only a convenience: every admin and portal page and action checks the session itself.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (request.cookies.has("fcs_s")) return NextResponse.next();
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    return NextResponse.redirect(new URL("/admin/login/", request.url));
  }
  if (pathname.startsWith("/portal") && !pathname.startsWith("/portal/login")) {
    return NextResponse.redirect(new URL("/portal/login/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
};
