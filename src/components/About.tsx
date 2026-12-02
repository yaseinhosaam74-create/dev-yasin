"use client";

import { useEffect, useRef, useState } from "react";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TextFlip from "@/components/TextFlip";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import {
  SKILLS_MAP,
  getFallbackSkillIcon,
  getSkillIcon,
} from "@/lib/constants";
import { db } from "@/lib/firebase";

const DEFAULT_ABOUT_TITLE = "About Me";
const DEFAULT_ABOUT_BIO =
  "I'm a full-stack developer who loves turning ambitious ideas into fast, polished products. I work primarily with Next.js, TypeScript and Firebase — from designing responsive interfaces to building secure, scalable backends. I care about the details: clean architecture, smooth interactions, and experiences that feel instant on every device.\n\nWhen I'm not shipping code, I'm exploring new tools, refining my craft, and looking for the next problem worth solving.";
const DEFAULT_TECH_STACK = ["Next.js", "TypeScript", "Firebase"];

type ProjectSkills = {
  title: string;
  techStack: string[];
};

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

function readRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function About() {
  const rootRef = useRef<HTMLElement>(null);
  const [generalData, setGeneralData] = useState<Record<string, unknown>>({});
  const [mainData, setMainData] = useState<Record<string, unknown>>({});
  const [pagesData, setPagesData] = useState<Record<string, unknown>>({});
  const [techStack, setTechStack] = useState<string[]>([]);
  const [projects, setProjects] = useState<ProjectSkills[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [hoveredSkill, setHoveredSkill] = useState("");
  const [showProjectsForSkill, setShowProjectsForSkill] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  const generalDataRef = useRef<Record<string, unknown>>({});
  const mainDataRef = useRef<Record<string, unknown>>({});
  const pagesDataRef = useRef<Record<string, unknown>>({});

  useEffect(() => {
    const syncTechStack = () => {
      const aboutPageContent = readRecord(
        readRecord(pagesDataRef.current.about).content,
      );
      const fromPages = asStringArray(aboutPageContent.techStack);
      const fromGeneral = asStringArray(generalDataRef.current.techStack);
      const fromMain = asStringArray(mainDataRef.current.techStack);

      setTechStack(
        [fromPages, fromGeneral, fromMain].find((list) => list.length > 0) ??
          [],
      );
    };

    const unsubscribeGeneral = onSnapshot(
      doc(db, "settings", "general"),
      (snapshot) => {
        const data = snapshot.data() ?? {};
        generalDataRef.current = data;
        setGeneralData(data);
        syncTechStack();
      },
      (error) => console.error("Error fetching general settings: ", error),
    );

    const unsubscribeMain = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        const data = snapshot.data() ?? {};
        mainDataRef.current = data;
        setMainData(data);
        syncTechStack();
      },
      (error) => console.error("Error fetching site settings: ", error),
    );

    const unsubscribePages = onSnapshot(
      doc(db, "settings", "pages"),
      (snapshot) => {
        const data = snapshot.data() ?? {};
        pagesDataRef.current = data;
        setPagesData(data);
        syncTechStack();
      },
      (error) => console.error("Error fetching page settings: ", error),
    );

    return () => {
      unsubscribeGeneral();
      unsubscribeMain();
      unsubscribePages();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "projects"),
      (snapshot) => {
        setProjects(
          snapshot.docs.map((projectDoc) => {
            const data = projectDoc.data();
            const stack = data?.techStack;

            return {
              title:
                typeof data?.title === "string" && data.title.trim()
                  ? data.title
                  : "Untitled",
              techStack: Array.isArray(stack)
                ? stack.filter(
                    (item): item is string => typeof item === "string",
                  )
                : [],
            };
          }),
        );
      },
      (error) =>
        console.error("Error fetching project tech stacks: ", error),
    );

    return () => unsubscribe();
  }, []);

  useEffect(
    () => () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    },
    [],
  );

  useScrollReveal(rootRef, {
    selector: ".about-reveal",
    y: 64,
    duration: 1,
    start: "top 85%",
  });

  const handleSkillEnter = (skill: string) => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }

    setHoveredSkill(skill);
    setShowProjectsForSkill(false);
    hoverTimerRef.current = window.setTimeout(() => {
      setShowProjectsForSkill(true);
      hoverTimerRef.current = null;
    }, 500);
  };

  const handleSkillLeave = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }

    setHoveredSkill("");
    setShowProjectsForSkill(false);
  };

  const aboutPageContent = readRecord(readRecord(pagesData.about).content);

  const aboutTitle =
    asString(generalData.aboutTitle || mainData.aboutTitle).trim() ||
    asString(aboutPageContent.title).trim() ||
    DEFAULT_ABOUT_TITLE;
  const aboutBio =
    asString(generalData.aboutBio || mainData.aboutBio).trim() ||
    asString(aboutPageContent.bio).trim() ||
    DEFAULT_ABOUT_BIO;

  const configuredImages = asStringArray(
    generalData.aboutImages ?? mainData.aboutImages,
  );
  const aboutImages =
    configuredImages.length > 0
      ? configuredImages
      : asStringArray(aboutPageContent.images);
  const activeIndex =
    aboutImages.length === 0 ? 0 : activeImageIndex % aboutImages.length;
  const activeImage = aboutImages[activeIndex];

  const displayedTechStack =
    techStack.length > 0 ? techStack : DEFAULT_TECH_STACK;

  const normalizedHoveredSkill = hoveredSkill.trim().toLowerCase();
  const projectsForHoveredSkill = projects.filter((project) =>
    project.techStack
      .map((tech) => tech.trim().toLowerCase())
      .includes(normalizedHoveredSkill),
  );

  const showPrevious = () => {
    if (aboutImages.length === 0) return;
    setActiveImageIndex((current) =>
      (current - 1 + aboutImages.length) % aboutImages.length,
    );
  };

  const showNext = () => {
    if (aboutImages.length === 0) return;
    setActiveImageIndex((current) => (current + 1) % aboutImages.length);
  };

  return (
    <section
      id="about"
      ref={rootRef}
      className="relative scroll-mt-20 overflow-hidden bg-light-bg px-6 py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 md:grid-cols-2 md:gap-24">
        <div className="about-reveal">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px w-14 bg-brand-accent" />
            <span className="text-xs font-semibold tracking-[0.4em] text-brand-accent uppercase">
              Introduction
            </span>
          </div>

          <h2 className="font-syne text-5xl font-bold leading-none tracking-[-0.03em] text-light-text uppercase sm:text-6xl md:text-7xl">
            <TextFlip text={aboutTitle} />
          </h2>

          <p className="mt-8 max-w-xl text-base leading-relaxed whitespace-pre-line text-light-text/70 sm:text-lg">
            {aboutBio}
          </p>

          <div className="mt-12">
            <h3 className="text-xs font-semibold tracking-[0.3em] text-light-text uppercase">
              Toolkit
            </h3>
            <div className="mt-5 flex flex-wrap gap-3">
              {displayedTechStack.map((skill) => {
                const icon =
                  getSkillIcon(skill) ??
                  SKILLS_MAP[skill] ??
                  getFallbackSkillIcon();

                const isExpanded =
                  showProjectsForSkill && hoveredSkill === skill;

                return (
                  <motion.span
                    key={skill}
                    initial={false}
                    whileHover={{ scale: 1.1, borderColor: "#FF4D4D" }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    onMouseEnter={() => handleSkillEnter(skill)}
                    onMouseLeave={handleSkillLeave}
                    role="button"
                    tabIndex={0}
                    onFocus={() => handleSkillEnter(skill)}
                    onBlur={handleSkillLeave}
                    className="relative inline-flex cursor-default items-center gap-2 border border-light-text/10 px-4 py-2 text-xs font-medium tracking-[0.12em] text-light-text/70 uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    <span
                      aria-hidden="true"
                      className="flex items-center text-base text-brand-accent"
                    >
                      {icon}
                    </span>

                    <span className="relative inline-flex min-w-0 items-center">
                      <AnimatePresence mode="wait" initial={false}>
                        {isExpanded ? (
                          <motion.span
                            key="projects"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                            className="text-[10px] tracking-normal whitespace-nowrap text-brand-accent normal-case"
                            title={projectsForHoveredSkill
                              .map((project) => project.title)
                              .join(", ")}
                          >
                            {projectsForHoveredSkill.length > 0
                              ? projectsForHoveredSkill
                                  .map((project) => project.title)
                                  .join(", ")
                              : "No projects yet"}
                          </motion.span>
                        ) : (
                          <motion.span
                            key="skill"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25 }}
                          >
                            {skill}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </motion.span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="about-reveal relative mx-auto w-full max-w-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-12 bg-brand-accent/10 blur-[120px]"
          />

          {aboutImages.length > 0 ? (
            <div className="group relative aspect-[4/5] border border-light-text/10 bg-light-bg p-2">
              <div className="relative h-full w-full overflow-hidden border border-light-text/10 bg-light-bg">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeIndex}
                    src={activeImage}
                    alt={`About image ${activeIndex + 1}`}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0"
                  />
                </AnimatePresence>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-light-bg/70 via-transparent to-transparent"
                />

                <div className="absolute top-4 left-4 z-20 flex gap-1.5">
                  {aboutImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`Go to about image ${index + 1}`}
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={`h-1.5 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                        index === activeIndex
                          ? "w-8 bg-brand-accent"
                          : "w-3 bg-light-text/20 hover:bg-light-text/50"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous about image"
                  className="absolute top-1/2 left-4 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-light-text/10 bg-light-bg text-light-text transition-colors hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next about image"
                  className="absolute top-1/2 right-4 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-light-text/10 bg-light-bg text-light-text transition-colors hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>

                <span className="absolute bottom-4 left-4 z-20 text-xs font-semibold tracking-[0.25em] text-light-muted">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(aboutImages.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          ) : (
            <div className="relative aspect-[4/5] border border-light-text/10 bg-light-bg p-2">
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden border border-light-text/10 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-brand-accent)_7%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--color-brand-accent)_7%,transparent)_1px,transparent_1px)] bg-size-[40px_40px]">
                <div className="absolute h-64 w-64 border border-brand-accent/40" />
                <div className="absolute h-80 w-80 border border-light-text/10" />
                <span className="relative font-syne text-8xl font-bold tracking-tighter text-light-text">
                  YH
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
