"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";

const PRIMARY_TEXT = "YASIN";
const SECONDARY_TEXT = "HOSAAM";
const VISITED_KEY = "hasVisited";
const PRELOADER_DURATION_MS = 2500;

const containerVariants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.1 },
  },
};

const letterVariants = {
  initial: { y: -100, opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 100 },
  },
} as const;

// sessionStorage is a read-only snapshot here; the write happens on mount.
// The server snapshot assumes a returning visitor so hydration stays clean.
const subscribe = () => () => {};
const getVisitedSnapshot = () =>
  window.sessionStorage.getItem(VISITED_KEY) === "true";
const getServerSnapshot = () => true;

function AnimatedWord({
  text,
  className,
}: {
  text: string;
  className: string;
}) {
  return (
    <motion.span
      aria-label={text}
      variants={containerVariants}
      initial="initial"
      animate="animate"
      className={className}
    >
      {text.split("").map((letter, index) => (
        <motion.span
          key={`${letter}-${index}`}
          aria-hidden="true"
          variants={letterVariants}
          className="inline-block"
        >
          {letter}
        </motion.span>
      ))}
    </motion.span>
  );
}

export default function Preloader() {
  const alreadyVisited = useSyncExternalStore(
    subscribe,
    getVisitedSnapshot,
    getServerSnapshot,
  );
  const [dismissed, setDismissed] = useState(false);
  const visible = !alreadyVisited && !dismissed;

  useEffect(() => {
    if (alreadyVisited) return;

    window.sessionStorage.setItem(VISITED_KEY, "true");
    const timer = window.setTimeout(
      () => setDismissed(true),
      PRELOADER_DURATION_MS,
    );

    return () => window.clearTimeout(timer);
  }, [alreadyVisited]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          animate={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-light-bg"
        >
          <AnimatedWord
            text={PRIMARY_TEXT}
            className="flex font-syne text-[18vw] leading-none font-bold tracking-tighter text-light-text uppercase md:text-[14rem]"
          />
          <AnimatedWord
            text={SECONDARY_TEXT}
            className="mt-2 flex font-syne text-[7vw] leading-none font-semibold tracking-[0.35em] text-brand-accent uppercase md:text-[3.5rem]"
          />

          <motion.div
            aria-hidden="true"
            initial={{ width: 0 }}
            animate={{ width: "12rem" }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="mt-10 h-px bg-brand-accent"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
