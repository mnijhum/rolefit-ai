import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Auth.js v5 reads AUTH_SECRET; we also accept NEXTAUTH_SECRET for compatibility.
// Avoid `$` in .env secrets — many loaders treat it as variable expansion.
const authSecret =
  process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? undefined;

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: authSecret,
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (profile) {
        if (profile.email) token.email = profile.email;
        if (profile.name) token.name = profile.name;
        if (profile.picture) token.picture = profile.picture;
      }
      if (account?.provider) token.provider = account.provider;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = (token.email as string) ?? session.user.email ?? "";
        session.user.name = (token.name as string | null) ?? session.user.name;
        session.user.image =
          (token.picture as string | null) ?? session.user.image;
      }
      return session;
    },
  },
});
