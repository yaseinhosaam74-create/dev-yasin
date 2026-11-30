import type { Metadata } from "next";
import type { ReactNode } from "react";
import { doc, getDoc } from "firebase/firestore";
import { Space_Grotesk } from "next/font/google";
import Navbar from "@/components/Navbar";
import SEOHandler from "@/components/SEOHandler";
import { db } from "@/lib/firebase";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const readString = (value: unknown, fallback: string) =>
  typeof value === "string" && value.trim() ? value : fallback;

export async function generateMetadata(): Promise<Metadata> {
  "use cache";

  let settings: Record<string, unknown> = {};

  try {
    const snapshot = await getDoc(doc(db, "settings", "main"));
    settings = snapshot.data() ?? {};
  } catch (error) {
    console.error("Error fetching site settings for metadata: ", error);
  }

  return {
    title: readString(settings.siteTitle, "Yasin Hosaam"),
    description: readString(settings.siteDescription, "Portfolio"),
    icons: { icon: readString(settings.faviconUrl, "/favicon.ico") },
  };
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-text">
        <SEOHandler />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
