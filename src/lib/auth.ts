import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { supabase } from "@/lib/db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role;
        token.clientId = (user as { clientId?: string }).clientId;
        token.projectName = (user as { projectName?: string }).projectName;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { clientId?: string }).clientId = token.clientId as string;
        (session.user as { projectName?: string }).projectName = token.projectName as string;
      }
      return session;
    },
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        password: { label: "Password", type: "password" },
        loginType: { label: "Login Type", type: "text" }, // "admin" | "client"
        username: { label: "Username", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.password) return null;

        // Login admin
        if (credentials.loginType === "admin") {
          const isValid =
            credentials.username === process.env.ADMIN_USERNAME &&
            credentials.password === process.env.ADMIN_PASSWORD;
          if (!isValid) return null;
          return {
            id: "admin",
            name: "Admin",
            email: "admin@clientbrief.internal",
            role: "admin",
          };
        }

        // Login klien — cek password ke tabel clients
        if (credentials.loginType === "client") {
          const { data: clients } = await supabase
            .from("clients")
            .select("id, name, project_name, password_hash");

          if (!clients) return null;

          for (const client of clients) {
            const match = await bcrypt.compare(
              credentials.password as string,
              client.password_hash
            );
            if (match) {
              return {
                id: client.id,
                name: client.name,
                email: `${client.id}@clientbrief.internal`,
                role: "client",
                clientId: client.id,
                projectName: client.project_name,
              };
            }
          }
        }

        return null;
      },
    }),
  ],
});
