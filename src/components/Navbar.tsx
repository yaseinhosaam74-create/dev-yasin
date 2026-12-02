"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import FullScreenMenu from "@/components/FullScreenMenu";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-50 w-full ${
          scrolled
            ? "border-b border-light-text/10 bg-light-bg backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link
            href="/"
            onClick={() => setIsMenuOpen(false)}
            className="group inline-flex items-baseline text-2xl font-bold tracking-tight text-light-text"
          >
            <TextHoverEffect className="text-hover-effect" text="Yasin" />
            <motion.span
              aria-hidden="true"
              className="ml-[0.02em] text-light-text/40 transition-colors duration-300 group-hover:text-brand-accent"
              whileHover={{ y: -2 }}
            >
              .
            </motion.span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={isMenuOpen}
            aria-controls="full-screen-menu"
            className="bg-light-surface text-light-text flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full border border-light-text/10 px-2 py-2 pr-4 shadow-sm transition-colors hover:border-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent sm:gap-3 sm:pr-6"
          >
            <span className="bg-brand-accent flex h-10 w-10 flex-col items-center justify-center rounded-full">
              <span className="mb-1 h-[2px] w-4 bg-light-surface" />
              <span className="h-[2px] w-4 bg-light-surface" />
            </span>
            <span className="text-light-text text-base font-bold whitespace-nowrap sm:text-lg">
              Menu
            </span>
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {isMenuOpen && <FullScreenMenu onClose={() => setIsMenuOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
