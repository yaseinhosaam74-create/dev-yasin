import type { Metadata } from "next";
import type { ReactNode } from "react";
import { doc, getDoc } from "firebase/firestore";
import AnalyticsProvider from "@/components/AnalyticsProvider";
import CustomCursor from "@/components/CustomCursor";
import Footer from "@/components/Footer";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import Navbar from "@/components/Navbar";
import Preloader from "@/components/Preloader";
import SEOHandler from "@/components/SEOHandler";
import SmoothScroll from "@/components/SmoothScroll";
import { db } from "@/lib/firebase";

const DEFAULT_SITE_TITLE = "Yasin Hosaam";
const DEFAULT_SITE_DESCRIPTION =
  "A modern portfolio website built with Next.js and Firebase.";
const DEFAULT_FAVICON_URL = "/favicon.ico";

const readString = (value: unknown, fallback: string) =>
  typeof value === "string" && value.trim() ? value : fallback;

async function readSettingsDocument(id: "global" | "main") {
  try {
    const snapshot = await getDoc(doc(db, "settings", id));
    return snapshot.data() ?? {};
  } catch (error) {
    console.error(`Error fetching settings/${id} for metadata: `, error);
    return {};
  }
}

export async function generateMetadata(): Promise<Metadata> {
  "use cache";

  const [globalSettings, mainSettings] = await Promise.all([
    readSettingsDocument("global"),
    readSettingsDocument("main"),
  ]);

  return {
    title: readString(mainSettings.siteTitle, DEFAULT_SITE_TITLE),
    description: readString(
      globalSettings.siteDescription,
      readString(mainSettings.siteDescription, DEFAULT_SITE_DESCRIPTION),
    ),
    icons: {
      icon: readString(mainSettings.faviconUrl, DEFAULT_FAVICON_URL),
    },
  };
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SEOHandler />
      <Preloader />
      <CustomCursor />
      <SmoothScroll />
      <MaintenanceGuard>
        <Navbar />
        {children}
        <Footer />
      </MaintenanceGuard>
      <AnalyticsProvider />
    </>
  );
}
