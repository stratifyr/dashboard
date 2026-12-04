import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PAGES = ["/", "/signin", "/auth", "/terms", "/privacy"];

const PUBLIC_FILE_PATTERN =
  /\.(?:avif|gif|jpe?g|png|svg|webp|ico|css|js|map|pdf|txt|xml|webmanifest|woff2?)$/;

function isPublicPath(pathname: string): boolean {
  if (
    pathname.startsWith("/_next/") ||
    pathname === "/opengraph-image" ||
    PUBLIC_FILE_PATTERN.test(pathname)
  ) {
    return true;
  }

  return PUBLIC_PAGES.some(
    (page) => pathname === page || pathname.startsWith(`${page}/`),
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (request.cookies.get("token")?.value) {
    return NextResponse.next();
  }

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: { message: "unauthorized" } },
      { status: 401 },
    );
  }

  return NextResponse.redirect(new URL("/signin", request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
