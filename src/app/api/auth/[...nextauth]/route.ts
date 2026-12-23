import NextAuth from "next-auth";

import { authOptions } from "@/features/identity/server";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
