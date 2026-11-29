"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";

const DEFAULT_ABOUT_BIO =
  "I'm a full-stack developer who loves turning ambitious ideas into fast, polished products. I work primarily with Next.js, TypeScript and Firebase — from designing responsive interfaces to building secure, scalable backends. I care about the details: clean architecture, smooth interactions, and experiences that feel instant on every device.\n\nWhen I'm not shipping code, I'm exploring new tools, refining my craft, and looking for the next problem worth solving.";

const skills = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Firebase",
  "Cloudinary",
  "Git",
];

const textVariants = {
  hidden: { opacity: 0, x: -50 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function About() {
  const [aboutBio, setAboutBio] = useState(DEFAULT_ABOUT_BIO);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        const data = snapshot.data();
        const savedBio = data?.aboutBio;

        setAboutBio(
          typeof savedBio === "string" && savedBio.trim()
            ? savedBio
            : DEFAULT_ABOUT_BIO,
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
      id="about"
      className="relative scroll-mt-20 overflow-hidden bg-black px-6 pt-32 pb-24 sm:pt-40"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 md:grid-cols-2 md:gap-20">
        {/* Left column: copy */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
          }}
        >
          <motion.div variants={textVariants} className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-[#FF0000]" />
            <span className="text-xs font-semibold tracking-[0.35em] text-[#FF0000] uppercase">
              Introduction
            </span>
          </motion.div>

          <motion.h2
            variants={textVariants}
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl"
          >
            About Me
          </motion.h2>

          <motion.p
            variants={textVariants}
            className="mt-7 max-w-xl text-base leading-relaxed whitespace-pre-line text-white/60 sm:text-lg"
          >
            {aboutBio}
          </motion.p>

          <motion.div variants={textVariants} className="mt-10">
            <h3 className="text-sm font-semibold tracking-[0.2em] text-white uppercase">
              My Tech Stack
            </h3>
            <div className="mt-5 flex flex-wrap gap-3">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[#8B0000] bg-[#8B0000]/10 px-4 py-2 text-sm font-medium text-white transition-colors duration-300 hover:border-[#FF0000] hover:bg-[#FF0000]/20"
                >
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Right column: portrait placeholder */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="relative mx-auto w-full max-w-md"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-10 rounded-full bg-[#8B0000]/25 blur-[100px]"
          />

          <div className="relative aspect-[4/5] rounded-3xl border border-white/10 bg-gradient-to-br from-[#1a0505] via-[#0a0a0a] to-black p-2 shadow-2xl">
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[1.4rem] border border-white/5 bg-[linear-gradient(to_right,rgba(255,0,0,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,0,0,0.07)_1px,transparent_1px)] bg-size-[40px_40px]">
              <div className="absolute h-64 w-64 rounded-full border border-[#8B0000]/50" />
              <div className="absolute h-80 w-80 rounded-full border border-[#FF0000]/15" />
              <div className="absolute h-96 w-96 rounded-full border border-white/5" />
              <span className="relative text-8xl font-bold tracking-tighter text-white/90">
                YH
              </span>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 rounded-xl border border-[#8B0000] bg-black/80 px-5 py-3 backdrop-blur-md">
            <span className="text-[10px] font-semibold tracking-[0.2em] text-white/50 uppercase">
              Built with
            </span>
            <p className="text-sm font-semibold text-white">Next.js &amp; Firebase</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
