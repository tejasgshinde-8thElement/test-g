import { withAuth } from "next-auth/middleware";

// Signed-out requests are sent to /sign-in with a callbackUrl. Must stay free of
// Prisma and identity server code: it only checks the session token.
export default withAuth({
  pages: { signIn: "/sign-in" },
});

export const config = {
  matcher: ["/((?!sign-in|api/auth|_next/static|_next/image|favicon.ico).*)"],
};
