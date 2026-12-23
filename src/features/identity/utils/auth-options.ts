import 'server-only';
import bcrypt from 'bcryptjs';
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { logger } from '@/lib/logger';
import { findUserByEmail } from '../queries/find-user-by-email';
import { signInSchema } from '../schemas/sign-in';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/sign-in' },
  providers: [
    CredentialsProvider({
      name: 'Email and password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      // Must never throw: next-auth would send the error text to the browser.
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          const user = await findUserByEmail(parsed.data.email);
          if (!user) return null;

          const matches = await bcrypt.compare(parsed.data.password, user.passwordHash);
          if (!matches) return null;

          return { id: user.id, email: user.email, role: user.role };
        } catch (error) {
          logger.error('Sign-in failed', error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
};
