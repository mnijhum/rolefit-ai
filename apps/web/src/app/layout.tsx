import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";

import { AuthSessionProvider } from "@/components/providers/session-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteDescription =
  "Tailor your resume to the role with AI-powered resume tailoring, an editable A4 resume editor, and private PDF export.";

const socialDescription =
  "Upload your resume, paste a job description, and get a polished, truthful, ATS-friendly resume draft you can edit and export as PDF.";

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.AUTH_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000"
  );
}

export async function generateMetadata(): Promise<Metadata> {
  await connection();

  const siteUrl = getSiteUrl();
  const metadataBase = new URL(siteUrl);
  const thumbnailUrl = new URL("/thumbnail.png", metadataBase).href;

  return {
    metadataBase,
    title: "RoleFit",
    description: siteDescription,
    openGraph: {
      title: "RoleFit | Tailor your resume to the role",
      description: socialDescription,
      url: metadataBase.href,
      siteName: "RoleFit",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: thumbnailUrl,
          width: 1729,
          height: 910,
          alt: "RoleFit — Tailor your resume to the role",
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "RoleFit | Tailor your resume to the role",
      description: socialDescription,
      images: [thumbnailUrl],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
