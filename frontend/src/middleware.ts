import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = [
  "/dashboard",
  "/analytics",
  "/results",
  "/leaderboard",
  "/profile",
  "/admin",
  "/quizzes/create",
  "/live"
];

const guestRoutes = ["/login", "/signup"];

export function middleware(request: NextRequest) {
  const token = request.cookies.get("quizzy_token")?.value;
  const { pathname } = request.nextUrl;
  const isProtectedQuizEdit = pathname.startsWith("/quizzes/") && pathname.endsWith("/edit");

  if ((protectedRoutes.some((route) => pathname.startsWith(route)) || isProtectedQuizEdit) && !token) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (guestRoutes.includes(pathname) && token) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"]
};
