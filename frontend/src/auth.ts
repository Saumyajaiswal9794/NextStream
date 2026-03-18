import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const adminEmail = process.env.NEXTSTREAM_ADMIN_EMAIL ?? "admin@nextstream.local";
const adminPassword = process.env.NEXTSTREAM_ADMIN_PASSWORD ?? "dev-password";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");

        if (email !== adminEmail.toLowerCase()) return null;
        if (password !== adminPassword) return null;

        return {
          id: "nextstream-admin",
          name: "NextStream Admin",
          email: adminEmail,
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
  },
};
