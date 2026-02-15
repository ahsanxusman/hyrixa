import NextAuth from "next-auth";
import type { DefaultSession } from "next-auth";
import type { JWT } from "next-auth/jwt";
import authConfig from "./auth.config";
import { db } from "./lib/db";
import { logAudit } from "./lib/audit";
import { Role } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.id) return false;

      const dbUser = await db.user.findUnique({
        where: { id: user.id },
      });

      if (!dbUser || !dbUser.isActive) {
        return false;
      }

      await logAudit("LOGIN", user.id);

      return true;
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }

      if (token.role && session.user) {
        session.user.role = token.role as Role;
      }

      if (session.user) {
        session.user.emailVerified = token.emailVerified as Date | null;
        session.user.name = token.name as string | null;
      }

      return session;
    },
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        token.role = user.role;
        token.emailVerified = user.emailVerified;
        token.name = user.name;
      }

      // Update on every request to get latest user data
      if (token.sub) {
        const dbUser = await db.user.findUnique({
          where: { id: token.sub },
          include: { profile: true },
        });

        if (dbUser) {
          token.role = dbUser.role;
          token.emailVerified = dbUser.emailVerified;
          token.name = dbUser.profile?.fullName || token.name;
        }
      }

      return token;
    },
  },
  events: {
    async signOut(message) {
      // Type guard to check if it's a JWT-based signout
      if ("token" in message && message.token?.sub) {
        await logAudit("LOGOUT", message.token.sub);
      }
    },
  },
  ...authConfig,
});
