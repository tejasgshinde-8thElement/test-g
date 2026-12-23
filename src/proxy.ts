import { withAuth } from "next-auth/middleware";

// Signed-out requests are sent to /sign-in with a callbackUrl. Must stay free of
// Prisma and identity server code: it only checks the session token.
// Server-action POSTs (never API routes) are let through without a token so authActionClient can
// answer "Please sign in to continue." instead of a redirect the action can't show.
export default withAuth({
  pages: { signIn: "/sign-in" },
  callbacks: {
    authorized: ({ token, req }) =>
      !!token ||
      (req.method === "POST" &&
        req.headers.has("next-action") &&
        !req.nextUrl.pathname.startsWith("/api/")),
  },
});

export const config = {
  matcher: ["/((?!sign-in|api/auth|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
