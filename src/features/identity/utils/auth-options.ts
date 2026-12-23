import 'server-only';
import bcrypt from 'bcryptjs';
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { logger } from '@/lib/logger';
import { SIGN_IN_SERVER_ERROR } from '../constants/sign-in-errors';
import { findUserByEmail } from '../queries/find-user-by-email';
import { signInSchema } from '../schemas/sign-in';

// A valid bcrypt cost-12 hash (same cost as the seed) of a throwaway value.
// Compared against when the email is unknown.
const DUMMY_HASH = '$2b$12$fJFs3c6Zf5bIERxAtu2/geyvSt7L7JSA0MPRRoWciOZ.l6M1aDbmG';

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
      // Only the fixed SIGN_IN_SERVER_ERROR code is ever thrown, because next-auth
      // sends the thrown message to the browser.
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        try {
          const user = await findUserByEmail(parsed.data.email);
          if (!user) {
            // Same bcrypt work as a known email, so timing does not reveal which emails exist.
            await bcrypt.compare(parsed.data.password, DUMMY_HASH);
            return null;
          }

          const matches = await bcrypt.compare(parsed.data.password, user.passwordHash);
          if (!matches) return null;

          return { id: user.id, email: user.email, role: user.role };
        } catch (error) {
          logger.error('Sign-in failed', error);
          throw new Error(SIGN_IN_SERVER_ERROR);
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
