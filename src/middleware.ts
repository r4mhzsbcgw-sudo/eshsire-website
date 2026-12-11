import { NextRequest, NextResponse } from "next/server";
import {
  detectLocaleFromAcceptLanguage,
  isLocale,
  locales,
  type Locale,
} from "@/i18n/locales";
import { shouldRedirectToPublishedEnglishQueuePost } from "@/content/blog/queue-redirects";
import { RUSSIAN_REVIEW_HEADER, RUSSIAN_REVIEW_PARAM } from "@/content/blog/russian-daily-schedule.mjs";
import { previewRobotsTag } from "@/lib/robots";

const MIXED_CONTAINER_REDIRECT_LOCALES = new Set([
  "zh",
  "en",
  "es",
  "fr",
  "ar",
  "ru",
]);

const ENGLISH_BLOG_FALLBACK_LOCALES = new Set(["zh", "es", "fr", "ar", "ru"]);

function englishBlogFallbackRedirect(pathname: string): string | null {
  const match = pathname.match(/^\/([^/]+)\/blog\/([^/]+)\/?$/);
  const locale = match?.[1];
  const slug = match?.[2];
  if (
    !locale ||
    !slug ||
    !ENGLISH_BLOG_FALLBACK_LOCALES.has(locale) ||
    !shouldRedirectToPublishedEnglishQueuePost(slug)
  ) {
    return null;
  }
  return `/en/blog/${slug}`;
}

function mixedContainerRedirect(pathname: string): string | null {
  const match = pathname.match(
    /^\/([^/]+)\/applications\/mixed-container-spc-wall-panels$/
  );
  const locale = match?.[1];
  if (!locale || !MIXED_CONTAINER_REDIRECT_LOCALES.has(locale)) return null;
  return `/${locale}/mixed-container-spc-flooring-wall-panels`;
}

function localeFromPathname(pathname: string): Locale | null {
  const segment = pathname.split("/")[1];
  return segment && isLocale(segment) ? segment : null;
}

function withSeoHeaders(
  request: NextRequest,
  response?: NextResponse,
  requestHeaders = new Headers(request.headers)
) {
  const { pathname } = request.nextUrl;
  const locale = localeFromPathname(pathname) ?? "en";
  requestHeaders.set("x-locale", locale);
  requestHeaders.set("x-pathname", pathname);
  const nextResponse =
    response ??
    NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  nextResponse.headers.set("x-locale", locale);
  nextResponse.headers.set("x-pathname", pathname);
  if (locale === "ru") nextResponse.headers.set("Referrer-Policy", "no-referrer");
  if (process.env.VERCEL_ENV === "preview") {
    nextResponse.headers.set("X-Robots-Tag", previewRobotsTag);
  }
  return nextResponse;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (process.env.VERCEL_ENV === "preview" && pathname === "/robots.txt") {
    return withSeoHeaders(request, new NextResponse("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    }));
  }

  if (process.env.VERCEL_ENV === "preview" && pathname === "/yandex_c5327cb1c1ee64c2.html") {
    return withSeoHeaders(request, new NextResponse("Not Found", {
      status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" },
    }));
  }

  if (pathname === "/sitemap.xml" || pathname === "/ru/blog" || pathname.startsWith("/ru/blog/")) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete(RUSSIAN_REVIEW_HEADER);
    if (process.env.VERCEL_ENV === "preview") {
      const reviewTime = request.nextUrl.searchParams.get(RUSSIAN_REVIEW_PARAM);
      if (reviewTime) requestHeaders.set(RUSSIAN_REVIEW_HEADER, reviewTime);
      return withSeoHeaders(request, undefined, requestHeaders);
    }
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return withSeoHeaders(request);
  }

  if (pathname === "/") {
    return withSeoHeaders(request);
  }

  const mixedContainerDestination = mixedContainerRedirect(pathname);
  if (mixedContainerDestination) {
    const url = request.nextUrl.clone();
    url.pathname = mixedContainerDestination;
    return withSeoHeaders(request, NextResponse.redirect(url, 301));
  }

  const englishBlogDestination = englishBlogFallbackRedirect(pathname);
  if (englishBlogDestination) {
    const url = request.nextUrl.clone();
    url.pathname = englishBlogDestination;
    return withSeoHeaders(request, NextResponse.redirect(url, 301));
  }

  const pathnameHasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );

  if (pathnameHasLocale) {
    return withSeoHeaders(request);
  }

  const acceptLang = request.headers.get("accept-language") ?? "";
  const locale = detectLocaleFromAcceptLanguage(acceptLang);

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname}`;
  return withSeoHeaders(request, NextResponse.redirect(url));
}

export const config = {
  matcher: ["/robots.txt", "/((?!_next|api|favicon.ico|robots.txt).*)"],
};
