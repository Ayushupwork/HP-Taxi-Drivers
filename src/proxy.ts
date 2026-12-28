import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_BOTS = [
  "googlebot",
  "google-inspectiontool",
  "googleother",
  "bingbot",
  "duckduckbot",
  "slurp",
  "applebot",
  "yandexbot",
  "whatsapp",
  "facebookexternalhit",
  "twitterbot",
  "linkedinbot",
  "telegrambot",
];

const BLOCKED_CLONERS = [
  "httrack",
  "webcopier",
  "sitesucker",
  "wget",
  "curl",
  "python-requests",
  "python-urllib",
  "scrapy",
  "go-http-client",
  "java/",
  "libwww-perl",
  "cyotek",
  "teleport",
  "offline explorer",
  "webzip",
  "saveweb2zip",
  "grabber",
  "nikto",
  "sqlmap",
  "masscan",
];

export function proxy(request: NextRequest) {
  const ua = (request.headers.get("user-agent") || "").toLowerCase();

  // 1. Explicitly allow legitimate search engine & social preview bots first
  if (ua && ALLOWED_BOTS.some((bot) => ua.includes(bot))) {
    return NextResponse.next();
  }

  // 2. Block known website cloners, offline downloaders & automated scrapers
  if (ua && BLOCKED_CLONERS.some((sig) => ua.includes(sig))) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|images/|icons/|sw\\.js|favicon\\.ico|robots\\.txt|sitemap\\.xml|opengraph-image|icon|apple-icon|manifest\\.webmanifest).*)",
  ],
};
