"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import SplitText from "@/components/SplitText";
import { db } from "@/lib/firebase";

const menuLinks = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "PROJECTS", href: "/projects" },
  { label: "CONTACT", href: "/contact" },
];

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

const platformLabels: Record<string, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  twitter: "Twitter",
  x: "X",
  github: "GitHub",
  youtube: "YouTube",
  facebook: "Facebook",
  tiktok: "TikTok",
  behance: "Behance",
  dribbble: "Dribbble",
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
      const platform = asString(item.platform).trim();
      return {
        id: asString(item.id) || `${index}-${platform.toLowerCase()}`,
        platform,
        url: asString(item.url).trim(),
        isVisible: item.isVisible === true,
      };
    })
    .filter(
      (link) => link.isVisible && link.platform !== "" && link.url !== "",
    );
}

const displayPlatform = (platform: string) =>
  platformLabels[platform.trim().toLowerCase()] ?? platform;

export default function FullScreenMenu({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "socials"),
      (snapshot) => {
        setSocialLinks(readSocialLinks(snapshot.data()?.links));
      },
      (error) => {
        console.error("Error listening to social links: ", error);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <>
      {/* Transparent click-outside layer over the visible page. */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-[140] cursor-default bg-black/50"
      />

      <motion.aside
        id="full-screen-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Main menu"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        data-lenis-prevent
        className="fixed top-0 right-0 z-[150] flex h-[100dvh] max-h-[100dvh] w-full max-w-full flex-col justify-between overflow-y-auto overscroll-contain border-l border-light-text/10 bg-light-bg p-6 sm:p-8 md:w-[50vw] md:p-12"
      >
        <div className="relative shrink-0">
          <span className="mb-8 inline-block bg-brand-accent px-2 py-1 text-xs font-bold text-light-text">
            Where to?
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="bg-light-surface text-light-text absolute top-0 right-0 flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-light-text/10 px-4 py-2 font-bold shadow-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            <span className="bg-brand-accent text-light-text rounded-full p-1 flex items-center justify-center">
              <X className="h-4 w-4" />
            </span>
            Close
          </button>
        </div>

        <nav className="flex flex-col items-start gap-1 py-6 md:gap-2 md:py-10">
          {menuLinks.map(({ label, href }) => {
            const isActive = pathname === href;

            return (
              <Link
                key={label}
                href={href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`max-w-full break-words text-4xl font-bold uppercase leading-[1.05] transition-colors duration-300 sm:text-5xl md:text-[5vw] md:leading-[1.1] ${
                  isActive
                    ? "text-brand-accent"
                    : "text-light-text hover:text-brand-accent"
                }`}
              >
                <SplitText as="span" reveal={false} splitTypes="chars">
                  {label}
                </SplitText>
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 shrink-0">
          <span className="mb-2 inline-block bg-brand-accent px-2 py-1 text-xs font-bold text-light-text">
            More!
          </span>
          <ul className="flex flex-col items-start gap-2">
            {socialLinks.map(({ id, platform, url }) => {
              const isExternal = /^https?:\/\//i.test(url);

              return (
                <li key={id}>
                  <div className="group flex items-center gap-2 cursor-pointer">
                    <ArrowUpRight
                      aria-hidden="true"
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-brand-accent"
                    />
                    <a
                      href={url}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="text-light-muted group-hover:text-brand-accent transition-colors font-bold"
                    >
                      {displayPlatform(platform)}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.aside>
    </>
  );
}
