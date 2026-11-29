import type { Metadata } from "next";
import { doc, getDoc } from "firebase/firestore";
import { Space_Grotesk } from "next/font/google";
import Navbar from "@/components/Navbar";
import SiteMetadataSync from "@/components/SiteMetadataSync";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-text">
        <SiteMetadataSync />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
