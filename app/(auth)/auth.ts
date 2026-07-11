import type { DefaultSession } from "next-auth";
import NextAuth from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import { loginToDeployBuddyBackend } from "@/lib/deploybuddy/backend";
import { authConfig } from "./auth.config";

export type UserType = "guest" | "regular";

declare module "next-auth" {
  interface Session extends DefaultSession {
    backendToken?: string;
    user: {
      id: string;
      type: UserType;
      backendToken?: string;
      username?: string;
    } & DefaultSession["user"];
  }

  interface User {
    id?: string;
    email?: string | null;
    name?: string | null;
    backendToken?: string;
    username?: string;
    type: UserType;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    type: UserType;
    backendToken?: string;
    username?: string;
  }
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const identifier = String(credentials?.email ?? "");
        const password = String(credentials?.password ?? "");

        if (!identifier || !password) {
          return null;
        }

        const { token, user } = await loginToDeployBuddyBackend({
          identifier,
          password,
        });

        return {
          id: user.user_id ?? user.email ?? identifier,
          email: user.email ?? identifier,
          name: user.full_name ?? user.username ?? identifier,
          username: user.username,
          backendToken: token,
          type: "regular" as UserType,
        };
      },
    }),
    Credentials({
      id: "guest",
      credentials: {},
      async authorize() {
        // DEV MODE: bypass createGuestUser(), no query to database
        return {
          id: `guest-${Date.now()}`,
          email: "guest@local.test",
          type: "guest" as UserType,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.type = user.type;
        token.backendToken = user.backendToken;
        token.username = user.username;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.type = token.type;
        session.user.backendToken = token.backendToken;
        session.user.username = token.username;
      }
      session.backendToken = token.backendToken;
      return session;
    },
  },
});
