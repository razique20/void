import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/", 
  "/early-access",
  "/sign-in(.*)", 
  "/sign-up(.*)",
  "/share/(.*)",
  "/api/public/(.*)",
  "/api/webhooks/(.*)",
  "/api/stripe/(.*)",
  "/api/cron/(.*)",
  "/api/news(.*)",
  "/api/blog(.*)",
  "/api/test/(.*)",
  "/__clerk(.*)"
]);

export const proxy = clerkMiddleware((auth, request) => {
  if (!isPublicRoute(request)) {
    auth.protect();
  }
});

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
