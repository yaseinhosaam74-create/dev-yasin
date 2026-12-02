"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { GoogleAnalytics } from "@next/third-parties/google";
import { db } from "@/lib/firebase";

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export default function AnalyticsProvider() {
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "seo"),
      (snapshot) => {
        const savedId = snapshot.data()?.googleAnalyticsId;
        const normalizedId =
          typeof savedId === "string" ? savedId.trim().toUpperCase() : "";

        setGoogleAnalyticsId(
          GA_ID_PATTERN.test(normalizedId) ? normalizedId : "",
        );
      },
      (error) => {
        console.error(
          "Error listening to Google Analytics settings: ",
          error,
        );
        setGoogleAnalyticsId("");
      },
    );

    return () => unsubscribe();
  }, []);

  if (!googleAnalyticsId) return null;

  return <GoogleAnalytics gaId={googleAnalyticsId} />;
}
