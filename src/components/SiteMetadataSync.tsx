"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

const DEFAULT_SITE_TITLE = "Yasin Hosaam";
const DEFAULT_SITE_DESCRIPTION = "Portfolio";
const DEFAULT_FAVICON_URL = "/favicon.ico";

export default function SiteMetadataSync() {
  const pathname = usePathname();

  useEffect(() => {
    const applyMetadata = (siteTitle: string, siteDescription: string, faviconUrl: string) => {
      document.title = siteTitle;

      let descriptionTag = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]',
      );
      if (!descriptionTag) {
        descriptionTag = document.createElement("meta");
        descriptionTag.name = "description";
        document.head.appendChild(descriptionTag);
      }
      descriptionTag.content = siteDescription;

      let iconLink = document.querySelector<HTMLLinkElement>(
        'link[rel~="icon"]',
      );
      if (!iconLink) {
        iconLink = document.createElement("link");
        iconLink.rel = "icon";
        document.head.appendChild(iconLink);
      }
      iconLink.href = faviconUrl;
    };

    const unsubscribe = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        const data = snapshot.data();
        const siteTitle = data?.siteTitle;
        const siteDescription = data?.siteDescription;
        const faviconUrl = data?.faviconUrl;

        applyMetadata(
          typeof siteTitle === "string" && siteTitle.trim()
            ? siteTitle
            : DEFAULT_SITE_TITLE,
          typeof siteDescription === "string" && siteDescription.trim()
            ? siteDescription
            : DEFAULT_SITE_DESCRIPTION,
          typeof faviconUrl === "string" && faviconUrl.trim()
            ? faviconUrl
            : DEFAULT_FAVICON_URL,
        );
      },
      (error) => {
        console.error("Error fetching site settings for metadata: ", error);
      },
    );

    return () => unsubscribe();
  }, [pathname]);

  return null;
}
