"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import SocialIcon from "@/components/SocialIcon";
import { db } from "@/lib/firebase";

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

function readSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item, index) => {
      const platform = asString(item.platform);
      return {
        id:
          asString(item.id) ||
          `${index}-${platform.toLowerCase().replace(/\s+/g, "-")}`,
        platform,
        url: asString(item.url),
        isVisible: item.isVisible === true,
      };
    })
    .filter(
      (link) =>
        link.isVisible && link.platform.trim() !== "" && link.url.trim() !== "",
    );
}

export default function Footer() {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    const subscribe = () => {
      unsubscribe = onSnapshot(
        doc(db, "settings", "socials"),
        (snapshot) => {
          if (!cancelled) {
            setSocialLinks(readSocialLinks(snapshot.data()?.links));
          }
        },
        (error) => {
          console.error("Error listening to social links: ", error);
        },
      );
    };

    const loadInitialLinks = async () => {
      try {
        const snapshot = await getDoc(doc(db, "settings", "socials"));
        if (!cancelled) {
          setSocialLinks(readSocialLinks(snapshot.data()?.links));
        }
      } catch (error) {
        console.error("Error fetching social links: ", error);
      } finally {
        if (!cancelled) subscribe();
      }
    };

    void loadInitialLinks();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return (
    <footer className="border-t border-zinc-800 bg-black px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
        <p className="text-center text-sm text-white/40 sm:text-left">
          © 2024 Yasin Hosaam. All rights reserved.
        </p>

        {socialLinks.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {socialLinks.map(({ id, platform, url }) => {
              const isExternal = url.startsWith("http");

              return (
                <a
                  key={id}
                  href={url}
                  aria-label={platform}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="rounded-full border border-zinc-800 bg-zinc-900/60 p-2.5 text-white/50 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF0000] hover:text-[#FF0000] hover:shadow-[0_0_20px_rgba(255,0,0,0.3)]"
                >
                  <SocialIcon platform={platform} className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </footer>
  );
}
