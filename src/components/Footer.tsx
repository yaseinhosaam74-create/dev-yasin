"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import AnimatedText from "@/components/AnimatedText";
import TextFlip from "@/components/TextFlip";
import { getSocialIcon } from "@/lib/constants";
import { db } from "@/lib/firebase";

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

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
        id:
          asString(item.id) ||
          `${index}-${platform.toLowerCase().replace(/\s+/g, "-")}`,
        platform,
        url: asString(item.url).trim(),
        isVisible: item.isVisible === true,
      };
    })
    .filter(
      (link) => link.isVisible && link.platform !== "" && link.url !== "",
    );
}

const reveal = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
};

const metaContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const metaItem = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export default function Footer() {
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

  return (
    <footer className="relative w-full overflow-hidden bg-[#F5F5F5] px-5 pt-20 pb-6 sm:px-10 sm:pt-24">
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div className="grid gap-14 border-b border-gray-200 pb-16 lg:grid-cols-[1.5fr_0.75fr_1fr]">
          <motion.div
            {...reveal}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <p className="text-xs font-semibold tracking-[0.3em] text-[#FF4D4D] uppercase">
              Available for collaborations
            </p>
            <Link
              href="/contact"
              className="relative z-10 mt-6 block max-w-full break-words font-syne text-5xl leading-[0.95] font-bold tracking-[-0.04em] text-light-text uppercase sm:text-6xl md:text-7xl"
            >
              <TextFlip className="block" text="Let's build" />
              <span className="block text-gray-300">something.</span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-gray-500">
              Have an idea, a project, or just want to say hello? My inbox is
              always open.
            </p>
          </motion.div>

          <motion.nav
            aria-label="Footer navigation"
            {...reveal}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          >
            <h2 className="text-xs font-semibold tracking-[0.3em] text-light-text uppercase">
              Explore
            </h2>
            <ul className="mt-6 space-y-3">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <motion.a
                    href={href}
                    whileHover={{ x: 5, color: "#FF4D4D" }}
                    transition={{ duration: 0.2 }}
                    className="group relative z-10 flex items-center gap-2 text-base text-gray-600"
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-[#FF4D4D] opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 group-hover:animate-pulse transition-all duration-300"
                    />
                    <TextFlip text={label} />
                  </motion.a>
                </li>
              ))}
            </ul>
          </motion.nav>

          <motion.div
            {...reveal}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          >
            <h2 className="text-xs font-semibold tracking-[0.3em] text-light-text uppercase">
              Elsewhere
            </h2>
            {socialLinks.length > 0 ? (
              <ul className="mt-6 flex flex-col gap-3">
                {socialLinks.map(({ id, platform, url }) => {
                  const icon = getSocialIcon(platform);
                  const isExternal = /^https?:\/\//i.test(url);

                  return (
                    <li key={id}>
                      <motion.a
                        href={url}
                        aria-label={platform}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        whileHover={{ x: 5, color: "#FF4D4D" }}
                        transition={{ duration: 0.2 }}
                        className="relative z-10 inline-flex items-center gap-3 text-gray-600"
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-5 w-5 items-center justify-center text-xl"
                        >
                          {icon}
                        </span>
                        <span className="text-sm font-medium tracking-[0.08em] uppercase">
                          {platform}
                        </span>
                      </motion.a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-gray-500">
                Social links coming soon.
              </p>
            )}
          </motion.div>
        </div>

        <motion.div
          variants={metaContainer}
          initial="hidden"
          animate="visible"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="flex flex-col gap-3 pt-8 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between"
        >
          <motion.p variants={metaItem} transition={{ duration: 0.5 }}>
            <AnimatedText text="© 2026 Yasin Hosaam. All rights reserved." />
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5 }}
            className="tracking-[0.2em] uppercase"
          >
            <TextFlip text="Designed & built with care" />
          </motion.p>
        </motion.div>
      </div>

      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="group relative z-0 -mx-5 mt-8 flex justify-center overflow-hidden sm:mx-0 sm:mt-10"
      >
        <p className="pointer-events-auto relative z-0 cursor-default font-syne text-[13vw] leading-[0.85] font-bold tracking-[-0.05em] whitespace-nowrap text-gray-200 uppercase select-none transition-colors duration-700 group-hover:text-[#FF4D4D] md:text-[14vw]">
          GET IN TOUCH
        </p>
      </motion.div>
    </footer>
  );
}
