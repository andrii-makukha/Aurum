import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n";

export default createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: "always",
});

export const config = {
  matcher: [
    // Run middleware on all routes except:
    // - API routes
    // - Next.js internals
    // - static files in /public (e.g. /favicon.ico, /robots.txt, /images/...)
    "/((?!api|_next|.*\\..*).*)",
  ],
};