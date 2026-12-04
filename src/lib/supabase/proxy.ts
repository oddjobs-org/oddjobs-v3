import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";

const protectedPrefixes = [
  "/post",
  "/profile",
  "/messages",
  "/agreements",
  "/admin",
];

function isProtected(pathname: string) {
  return protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export async function updateSession(request: NextRequest) {
  const { url, publishableKey } = getSupabaseConfig();

  if (!url || !publishableKey) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  try {
    const supabase = createServerClient(url, publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });

          Object.entries(headers).forEach(([header, value]) => {
            response.headers.set(header, value);
          });
        },
      },
    });

    // Verify the token signature; never trust getSession() on the server.
    const { data } = await supabase.auth.getClaims();

    if (isProtected(request.nextUrl.pathname) && !data?.claims) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/auth/sign-in";
      redirectUrl.search = "";
      redirectUrl.searchParams.set(
        "next",
        `${request.nextUrl.pathname}${request.nextUrl.search}`,
      );

      const redirectResponse = NextResponse.redirect(redirectUrl);
      for (const { name, value, ...options } of response.cookies.getAll()) {
        redirectResponse.cookies.set(name, value, options);
      }

      for (const header of ["cache-control", "expires", "pragma"]) {
        const value = response.headers.get(header);
        if (value) {
          redirectResponse.headers.set(header, value);
        }
      }

      return redirectResponse;
    }
  } catch {
    // Keep the request usable if Supabase is unreachable.
  }

  return response;
}
