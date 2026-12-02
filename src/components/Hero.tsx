"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";
import SplitType from "split-type";
import TextFlip from "@/components/TextFlip";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { db } from "@/lib/firebase";

const DEFAULT_HERO_NAME = "Yasin Hosaam";
const DEFAULT_HERO_TAGLINE =
  "Building high-performance, modern web experiences with Next.js & Firebase.";
const HERO_TITLE = "Creative Developer";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLElement>(null);
  const [heroName, setHeroName] = useState(DEFAULT_HERO_NAME);
  const [heroTagline, setHeroTagline] = useState(DEFAULT_HERO_TAGLINE);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        const data = snapshot.data();
        const savedName = data?.heroName;
        const savedTagline = data?.heroTagline;

        setHeroName(
          typeof savedName === "string" && savedName.trim()
            ? savedName
            : DEFAULT_HERO_NAME,
        );
        setHeroTagline(
          typeof savedTagline === "string" && savedTagline.trim()
            ? savedTagline
            : DEFAULT_HERO_TAGLINE,
        );
      },
      (error) => {
        console.error("Error fetching site settings: ", error);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Splitting the title into inline-block characters removes word-break
    // opportunities, which breaks the name mid-word on narrow screens.
    if (window.matchMedia("(max-width: 767px)").matches) return;

    let disposed = false;
    const splits: SplitType[] = [];
    let ctx: gsap.Context | null = null;

    const init = () => {
      if (disposed) return;
      ctx = gsap.context(() => {
        const targets = [nameRef.current, titleRef.current].filter(
          (el): el is HTMLElement => el !== null,
        );

        targets.forEach((el, i) => {
          // Only split the visible copy. Splitting the whole TextFlip wrapper
          // pulls its hidden hover copy into the layout and doubles the height.
          const splitTarget =
            el.querySelector<HTMLElement>("[data-flip-text]") ?? el;
          const split = new SplitType(splitTarget, { types: "chars" });
          splits.push(split);
          if (split.chars?.length) {
            gsap.from(split.chars, {
              y: 100,
              opacity: 0,
              stagger: 0.05,
              duration: 0.8,
              ease: "power4.out",
              delay: 0.15 + i * 0.2,
            });
          }
        });
      }, rootRef);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(init));
    } else {
      requestAnimationFrame(init);
    }

    return () => {
      disposed = true;
      ctx?.revert();
      splits.forEach((s) => s.revert());
    };
  }, [heroName]);

  useScrollReveal(rootRef, {
    selector: ".hero-reveal",
    y: 24,
    duration: 0.8,
    stagger: 0.1,
    start: "top 95%",
  });

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative flex min-h-svh w-full scroll-mt-20 items-center overflow-hidden bg-light-bg px-5 py-24 sm:px-6 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-brand-accent)_8%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-brand-accent)_8%,transparent)_1px,transparent_1px)] bg-size-[80px_80px] [mask-image:radial-gradient(ellipse_at_center,var(--color-light-bg),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-accent/10 blur-[160px]"
      />

      <div className="relative z-10 mx-auto w-full">
        <div className="hero-reveal mb-6 flex max-w-full flex-wrap items-center gap-3 sm:mb-8 sm:gap-4">
          <span className="h-px w-10 shrink-0 bg-brand-accent sm:w-14" />
          <span className="text-[10px] font-semibold tracking-[0.25em] text-brand-accent uppercase sm:text-xs sm:tracking-[0.4em]">
            Independent Creative Developer
          </span>
        </div>

        <h1
          ref={nameRef as React.RefObject<HTMLHeadingElement>}
          className="text-hover-effect w-full break-words font-syne text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-light-text uppercase md:text-[10vw]"
        >
          <TextFlip text={heroName} />
        </h1>

        <div
          ref={titleRef as React.RefObject<HTMLDivElement>}
          className="text-hover-effect mt-5 w-full max-w-full break-words font-syne text-2xl font-bold leading-[1.05] tracking-[-0.02em] text-brand-accent uppercase sm:mt-6 sm:text-4xl md:text-[6vw]"
        >
          <TextFlip text={HERO_TITLE} />
        </div>

        <motion.p
          dir="rtl"
          lang="ar"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="mt-7 font-syne text-xl tracking-wide text-light-muted sm:mt-8 sm:text-3xl"
        >
          <TextFlip text="ياسين حسام" />
        </motion.p>

        <p className="hero-reveal mt-6 max-w-2xl text-sm leading-relaxed text-light-muted sm:mt-8 sm:text-lg">
          {heroTagline}
        </p>

        <div className="hero-reveal mt-9 sm:mt-12">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-3 rounded-full border border-light-text px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-light-text uppercase transition-all hover:border-brand-accent hover:bg-brand-accent hover:text-light-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent sm:px-8 sm:py-4 sm:text-sm"
          >
            View Work
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
