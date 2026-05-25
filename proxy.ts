import { SESSION_COOKIE_NAME } from "@/firebase/session-constants";
import { decodeJwt } from "jose";
import { NextRequest, NextResponse } from "next/server";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];
const PROTECTED_ROUTES = ["/properties", "/account", "/notes"];

function matchesPath(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function redirectTo(path: string, request: NextRequest, returnTo?: string) {
  const url = new URL(path, request.url);

  if (returnTo) {
    url.searchParams.set("returnTo", returnTo);
  }

  return NextResponse.redirect(url);
}

function getReturnTo(request: NextRequest) {
  return `${request.nextUrl.pathname}${request.nextUrl.search}`;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Proxy is only an optimistic navigation check. Server Actions and Route
  // Handlers must verify the session themselves before touching data.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthRoute = AUTH_ROUTES.some((route) => matchesPath(pathname, route));
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    matchesPath(pathname, route),
  );

  if (!sessionCookie) {
    return isAuthRoute || pathname === "/"
      ? NextResponse.next()
      : isProtectedRoute
        ? redirectTo("/login", request, getReturnTo(request))
        : NextResponse.next();
  }

  let decodedToken: ReturnType<typeof decodeJwt>;

  try {
    decodedToken = decodeJwt(sessionCookie);
  } catch {
    const response =
      isAuthRoute || pathname === "/"
        ? NextResponse.next()
        : isProtectedRoute
          ? redirectTo("/login", request, getReturnTo(request))
          : NextResponse.next();
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (decodedToken.exp && decodedToken.exp * 1000 < Date.now()) {
    const response =
      isAuthRoute || pathname === "/"
        ? NextResponse.next()
        : isProtectedRoute
          ? redirectTo("/login", request, getReturnTo(request))
          : NextResponse.next();
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (isAuthRoute) {
    return redirectTo("/properties", request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/forgot-password",
    "/account",
    "/account/:path*",
    "/properties",
    "/properties/:path*",
    "/notes",
    "/notes/:path*",
  ],
};
