"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { db } from "@/lib/firebase";

const DEFAULT_HERO_NAME = "Yasin Hosaam";
const DEFAULT_HERO_TAGLINE =
  "Building high-performance, modern web experiences with Next.js & Firebase.";

const groupVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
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

  return (
    <section
      id="home"
      className="relative flex min-h-screen scroll-mt-20 items-center justify-center overflow-hidden bg-black px-6 py-24"
    >
      {/* Subtle grid pattern, faded out toward the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,0,0,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,0,0,0.09)_1px,transparent_1px)] bg-size-[64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
      />

      {/* Slowly drifting red glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/4 h-[36rem] w-[36rem] rounded-full bg-[#8B0000]/30 blur-[150px]"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [-40, 60, -40],
                y: [-20, 40, -20],
                scale: [1, 1.15, 1],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#FF0000]/10 blur-[130px]"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: [30, -40, 30],
                scale: [1, 1.2, 1],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Foreground content */}
      <motion.div
        initial={prefersReducedMotion ? false : "hidden"}
        animate="show"
        variants={groupVariants}
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center"
      >
        <motion.h1
          variants={itemVariants}
          className="text-6xl font-bold tracking-tight text-white sm:text-7xl md:text-8xl lg:text-[7.5rem] lg:leading-[1.05]"
        >
          {heroName}
        </motion.h1>

        <motion.p
          variants={itemVariants}
          dir="rtl"
          lang="ar"
          className="mt-4 font-serif text-2xl tracking-wide text-white/60 sm:text-3xl"
        >
          ياسين حسام
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="mt-9 text-lg font-semibold tracking-[0.22em] text-[#FF0000] uppercase sm:text-2xl"
        >
          Full-Stack Web Developer
        </motion.p>

        <motion.p
          variants={itemVariants}
          className="mt-6 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg"
        >
          {heroTagline}
        </motion.p>

        <motion.a
          href="#projects"
          variants={itemVariants}
          whileHover={{ scale: 1.04, transition: { duration: 0.25 } }}
          whileTap={{ scale: 0.98, transition: { duration: 0.15 } }}
          className="group mt-11 inline-flex items-center gap-3 rounded-full border border-[#8B0000] bg-[#8B0000]/25 px-8 py-4 text-sm font-semibold tracking-wide text-white transition-colors duration-300 hover:border-[#FF0000] hover:bg-[#FF0000] hover:shadow-[0_0_35px_rgba(255,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF0000]"
        >
          View My Work
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </motion.a>
      </motion.div>
    </section>
  );
}
