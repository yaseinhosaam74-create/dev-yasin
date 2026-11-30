"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

const DEFAULT_SITE_TITLE = "Yasin Hosaam";
const DEFAULT_SITE_DESCRIPTION = "Portfolio";
const DEFAULT_FAVICON_URL = "/favicon.ico";

type SeoSettings = {
  homeTitle: string;
  homeDescription: string;
  homeKeywords: string;
  projectsTitle: string;
  projectsDescription: string;
  projectsKeywords: string;
  googleAnalyticsId: string;
};

const EMPTY_SEO: SeoSettings = {
  homeTitle: "",
  homeDescription: "",
  homeKeywords: "",
  projectsTitle: "",
  projectsDescription: "",
  projectsKeywords: "",
  googleAnalyticsId: "",
};

const readString = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : "";

// GA4 measurement IDs are G- followed by letters/numbers. Validating before
// interpolation keeps the inline gtag snippet safe to execute.
const normalizeGaId = (value: string) => {
  const id = value.trim();
  return /^G-[A-Z0-9]+$/i.test(id) ? id.toUpperCase() : "";
};

function upsertMeta(name: "description" | "keywords", content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);

  if (!content) {
    tag?.remove();
    return;
  }

  if (!tag) {
    tag = document.createElement("meta");
    tag.name = name;
    document.head.appendChild(tag);
  }

  tag.content = content;
}

export default function SEOHandler() {
  const pathname = usePathname();

  const [seo, setSeo] = useState<SeoSettings>(EMPTY_SEO);
  const [mainTitle, setMainTitle] = useState(DEFAULT_SITE_TITLE);
  const [mainDescription, setMainDescription] = useState(
    DEFAULT_SITE_DESCRIPTION,
  );
  const [faviconUrl, setFaviconUrl] = useState(DEFAULT_FAVICON_URL);
  const [seoLoaded, setSeoLoaded] = useState(false);
  const [mainLoaded, setMainLoaded] = useState(false);

  useEffect(() => {
    const unsubscribeSeo = onSnapshot(
      doc(db, "settings", "seo"),
      (snapshot) => {
        const data = snapshot.data();
        setSeo({
          homeTitle: readString(data?.homeTitle),
          homeDescription: readString(data?.homeDescription),
          homeKeywords: readString(data?.homeKeywords),
          projectsTitle: readString(data?.projectsTitle),
          projectsDescription: readString(data?.projectsDescription),
          projectsKeywords: readString(data?.projectsKeywords),
          googleAnalyticsId: readString(data?.googleAnalyticsId),
        });
        setSeoLoaded(true);
      },
      (error) => {
        console.error("Error fetching SEO settings: ", error);
        setSeoLoaded(true);
      },
    );

    const unsubscribeMain = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        const data = snapshot.data();
        setMainTitle(readString(data?.siteTitle) || DEFAULT_SITE_TITLE);
        setMainDescription(
          readString(data?.siteDescription) || DEFAULT_SITE_DESCRIPTION,
        );
        setFaviconUrl(readString(data?.faviconUrl) || DEFAULT_FAVICON_URL);
        setMainLoaded(true);
      },
      (error) => {
        console.error("Error fetching site settings for metadata: ", error);
        setMainLoaded(true);
      },
    );

    return () => {
      unsubscribeSeo();
      unsubscribeMain();
    };
  }, []);

  useEffect(() => {
    // Wait for both snapshots so the server-generated metadata is not briefly
    // replaced by fallback values before Firestore responds.
    if (!seoLoaded || !mainLoaded) return;

    const isProjectsPage =
      pathname === "/projects" || pathname.startsWith("/projects/");

    document.title =
      (isProjectsPage ? seo.projectsTitle : seo.homeTitle) || mainTitle;

    upsertMeta(
      "description",
      (isProjectsPage ? seo.projectsDescription : seo.homeDescription) ||
        mainDescription,
    );
    upsertMeta(
      "keywords",
      isProjectsPage ? seo.projectsKeywords : seo.homeKeywords,
    );

    let iconLink = document.querySelector<HTMLLinkElement>(
      'link[rel~="icon"]',
    );
    if (!iconLink) {
      iconLink = document.createElement("link");
      iconLink.rel = "icon";
      document.head.appendChild(iconLink);
    }
    iconLink.href = faviconUrl;
  }, [
    pathname,
    seo,
    mainTitle,
    mainDescription,
    faviconUrl,
    seoLoaded,
    mainLoaded,
  ]);

  const googleAnalyticsId = normalizeGaId(seo.googleAnalyticsId);

  if (!googleAnalyticsId) return null;

  return (
    <>
      <Script
        key={`ga-loader-${googleAnalyticsId}`}
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleAnalyticsId)}`}
        strategy="afterInteractive"
      />
      <Script
        key={`ga-config-${googleAnalyticsId}`}
        id="google-analytics-config"
        strategy="afterInteractive"
      >
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(googleAnalyticsId)});
        `}
      </Script>
    </>
  );
}
