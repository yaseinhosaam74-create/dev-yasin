"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Marquee from "react-fast-marquee";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { ArrowUpRight, createLucideIcon } from "lucide-react";
import TextFlip from "@/components/TextFlip";
import { db } from "@/lib/firebase";

// lucide-react v1 removed brand icons, so build the same Github icon with
// lucide's own icon factory and expose it under the expected `Github` name.
const Github = createLucideIcon("Github", [
  [
    "path",
    {
      d: "M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.091-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10Z",
      key: "github-mark",
    },
  ],
]);

type Project = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link: string;
  githubRepo: string;
  imageUrl: string;
};

const DEFAULT_MARQUEE_WORDS = [
  "Selected Work",
  "Digital Experiences",
  "Creative Development",
  "2026",
];

function readMarqueeWords(value: unknown): string[] {
  if (typeof value !== "string") return [];

  return value
    .split(/[\n,]/)
    .map((word) => word.trim())
    .filter(Boolean);
}

function ProjectRow({
  project,
  index,
  tagClass,
}: {
  project: Project;
  index: number;
  tagClass: string;
}) {
  const isExternalLink = /^https?:\/\//i.test(project.link);

  return (
    <article className="project-reveal group relative border-b border-gray-200 py-8 transition-colors duration-500 hover:bg-white sm:py-10 md:min-h-60">
      <div className="relative z-0 md:grid md:grid-cols-[4rem_1fr] md:items-start md:gap-6">
        <span className="hidden font-syne text-sm font-semibold tracking-[0.2em] text-gray-400 md:block">
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="flex min-w-0 flex-col md:block md:pr-72 lg:pr-96">
          <a
            href={project.link}
            target={isExternalLink ? "_blank" : undefined}
            rel={isExternalLink ? "noopener noreferrer" : undefined}
            aria-label={`View project ${project.title}`}
            className="block max-w-full"
          >
            <h3 className="break-words font-syne text-4xl leading-[1.02] font-bold tracking-[-0.04em] text-gray-900 uppercase sm:text-5xl md:text-6xl lg:text-7xl">
              <TextFlip text={project.title} />
            </h3>
          </a>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base">
            {project.description}
          </p>

          {project.techStack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 md:mt-5">
              {project.techStack.map((tech) => (
                <span key={`${project.id}-${tech}`} className={tagClass}>
                  {tech}
                </span>
              ))}
            </div>
          )}

          <div className="relative w-full h-auto mb-4 mt-4 block overflow-hidden rounded-xl border border-gray-200 bg-gray-50 shadow-lg md:hidden">
            <Image
              src={project.imageUrl || "/project-placeholder.svg"}
              alt={`${project.title} preview`}
              width={1200}
              height={800}
              sizes="100vw"
              className="h-auto w-full object-cover"
            />
          </div>

          <div className="mt-4 flex items-center gap-3 md:mt-6">
            {project.githubRepo && (
              <a
                href={project.githubRepo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-colors hover:border-[#FF4D4D] hover:text-[#FF4D4D]"
              >
                <Github className="h-4 w-4" />
              </a>
            )}

            <a
              href={project.link}
              target={isExternalLink ? "_blank" : undefined}
              rel={isExternalLink ? "noopener noreferrer" : undefined}
              aria-label={`Open ${project.title}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-colors hover:border-[#FF4D4D] hover:bg-[#FF4D4D] hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="hidden md:block absolute top-0 right-0 h-48 w-64 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 opacity-0 shadow-lg transition-opacity duration-500 group-hover:opacity-100 lg:h-56 lg:w-80">
        <Image
          src={project.imageUrl || "/project-placeholder.svg"}
          alt=""
          fill
          sizes="(max-width: 1024px) 256px, 320px"
          className="object-cover"
        />
      </div>
    </article>
  );
}

export default function Projects() {
  const rootRef = useRef<HTMLElement>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [marqueeText, setMarqueeText] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const marqueeWords = useMemo(() => {
    const configured = readMarqueeWords(marqueeText);
    return configured.length > 0 ? configured : DEFAULT_MARQUEE_WORDS;
  }, [marqueeText]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "projects"),
      (snapshot) => {
        setProjects(
          snapshot.docs.map((projectDoc) => {
            const data = projectDoc.data();
            return {
              id: projectDoc.id,
              title: typeof data.title === "string" ? data.title : "Untitled",
              description:
                typeof data.description === "string" ? data.description : "",
              techStack: Array.isArray(data.techStack)
                ? data.techStack.filter(
                    (tech): tech is string => typeof tech === "string",
                  )
                : [],
              link: typeof data.link === "string" ? data.link : "#",
              githubRepo:
                typeof data.githubRepo === "string" ? data.githubRepo : "",
              imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : "",
            };
          }),
        );
        setFetchError("");
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching projects: ", error);
        setFetchError("Unable to load projects. Please try again later.");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "general"),
      (snapshot) => {
        const data = snapshot.data();
        setMarqueeText(
          typeof data?.marqueeText === "string"
            ? data.marqueeText
            : typeof data?.MarqueeText === "string"
              ? data.MarqueeText
              : "",
        );
      },
      (error) => {
        console.error("Error fetching marquee settings: ", error);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const rows = gsap.utils.toArray<HTMLElement>(".project-reveal", root);

      rows.forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 56 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 90%",
              once: true,
            },
          },
        );
      });

      ScrollTrigger.refresh();
    }, rootRef);

    return () => context.revert();
  }, [projects, loading, fetchError]);

  const tagClass =
    "rounded-full bg-[#F5F5F5] px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-gray-600 uppercase";

  return (
    <section
      id="projects"
      ref={rootRef}
      className="relative w-full scroll-mt-20 bg-[#FAFAFA] py-20 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 lg:px-10">
        <header className="mb-12 grid gap-8 sm:mb-14 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-6 flex items-center gap-4">
              <span className="h-px w-14 bg-[#FF4D4D]" />
              <span className="text-xs font-semibold tracking-[0.35em] text-[#FF4D4D] uppercase">
                Selected Work
              </span>
            </div>
            <h2 className="break-words font-syne text-5xl font-bold leading-none tracking-[-0.04em] text-gray-900 uppercase sm:text-6xl md:text-7xl">
              <TextFlip text="Projects" />
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-gray-500">
            A collection of digital products and interfaces, built with care and
            attention to detail.
          </p>
        </header>
      </div>

      <Marquee
        speed={50}
        pauseOnHover
        gradient={false}
        autoFill
        className="mb-16 border-y border-gray-200 py-5"
      >
        {marqueeWords.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="mx-6 inline-flex items-center gap-6 font-syne text-xl font-bold tracking-tight text-gray-300 uppercase sm:text-2xl"
          >
            {word}
            <span className="text-[#FF4D4D]" aria-hidden="true">
              ✳
            </span>
          </span>
        ))}
      </Marquee>

      <div className="mx-auto w-full max-w-[1600px] px-5 sm:px-6 lg:px-10">
        {loading && (
          <div aria-live="polite" className="border-b border-gray-200 py-10">
            <p className="text-sm tracking-widest text-gray-400 uppercase">
              Loading projects...
            </p>
          </div>
        )}

        {!loading && fetchError && (
          <div role="alert" className="border-b border-gray-200 py-10">
            <p className="text-sm text-[#FF4D4D]">{fetchError}</p>
          </div>
        )}

        {!loading && !fetchError && projects.length === 0 && (
          <div className="border-b border-gray-200 py-10">
            <p className="text-sm tracking-widest text-gray-400 uppercase">
              No projects added yet. Check back soon!
            </p>
          </div>
        )}

        {!loading && !fetchError && projects.length > 0 && (
          <div className="border-t border-gray-200">
            {projects.map((project, index) => (
              <ProjectRow
                key={project.id}
                project={project}
                index={index}
                tagClass={tagClass}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
