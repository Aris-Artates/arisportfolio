import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/env/server";

const isUnder = (path: string, root: string) => path === root || path.startsWith(`${root}/`);

function decode(path: string) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/** Serves the admin panel at ADMIN_PATH and hides its real folder. Pages check the session too. */
export function proxy(request: NextRequest) {
  const path = decode(request.nextUrl.pathname);
  const root = `/${env.ADMIN_PATH}`;
  const url = request.nextUrl.clone();

  if (isUnder(path, "/admin")) {
    url.pathname = "/not-a-page";
    return NextResponse.rewrite(url);
  }
  if (!isUnder(path, root)) return NextResponse.next();

  const page = path.slice(root.length);
  if (page !== "/sign-in" && !getSessionCookie(request)) {
    return NextResponse.redirect(new URL(`${root}/sign-in`, request.url));
  }
  url.pathname = `/admin${page}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/((?!_next/|api/).*)"] };
