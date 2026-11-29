"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { onSnapshot, collection } from "firebase/firestore";
import { ExternalLink } from "lucide-react";
import { db } from "@/lib/firebase";

type Project = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link: string;
  imageUrl: string;
};

const cardTransition = {
  duration: 0.6,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "projects"),
      (snapshot) => {
        setProjects(
          snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              title: typeof data.title === "string" ? data.title : "Untitled",
              description:
                typeof data.description === "string" ? data.description : "",
              techStack: Array.isArray(data.techStack)
                ? data.techStack.filter(
                    (tech): tech is string => typeof tech === "string",
                  )
                : [],
              link: typeof data.link === "string" ? data.link : "#",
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

  return (
    <section
      id="projects"
      className="relative scroll-mt-20 bg-black px-6 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14"
        >
          <div className="mb-6 flex items-center gap-4">
            <span className="h-px w-12 bg-[#FF0000]" />
            <span className="text-xs font-semibold tracking-[0.35em] text-[#FF0000] uppercase">
              Selected Works
            </span>
          </div>
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            My Projects
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/55 sm:text-lg">
            A selection of things I&apos;ve designed, built and shipped — each one
            focused on performance, polish and a great user experience.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 overflow-visible md:grid-cols-2 lg:grid-cols-3">
          {loading && (
            <div
              aria-live="polite"
              className="col-span-full rounded-2xl border border-white/10 bg-zinc-900/80 p-10 text-center"
            >
              <p className="text-sm text-white/50">Loading projects...</p>
            </div>
          )}

          {!loading && fetchError && (
            <div
              role="alert"
              className="col-span-full rounded-2xl border border-[#FF0000]/40 bg-[#8B0000]/15 p-10 text-center"
            >
              <p className="text-sm text-[#FF8A8A]">{fetchError}</p>
            </div>
          )}

          {!loading && !fetchError && projects.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/60 p-10 text-center">
              <p className="text-sm text-white/45">
                No projects added yet. Check back soon!
              </p>
            </div>
          )}

          {!loading &&
            !fetchError &&
            projects.map((project, index) => (
              <motion.a
                key={project.id}
                href={project.link}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...cardTransition, delay: index * 0.08 }}
                whileHover={{
                  scale: 1.02,
                  y: -4,
                  transition: { duration: 0.25 },
                }}
                whileTap={{ scale: 0.99, transition: { duration: 0.15 } }}
                className="group relative flex h-full flex-col rounded-2xl border border-white/10 bg-zinc-900/80 p-6 transition-colors duration-300 hover:border-[#FF0000] hover:shadow-[0_0_40px_rgba(255,0,0,0.25)] focus-visible:border-[#FF0000] focus-visible:shadow-[0_0_40px_rgba(255,0,0,0.25)] focus-visible:outline-none"
              >
                <div className="relative mb-6 aspect-video overflow-hidden rounded-xl border border-white/5 bg-zinc-800">
                  <Image
                    src={project.imageUrl || "/project-placeholder.svg"}
                    alt={`${project.title} cover`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="mb-4 flex items-start justify-between">
                  <span className="text-xs font-semibold tracking-[0.2em] text-white/30">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ExternalLink className="h-5 w-5 text-white/30 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#FF0000]" />
                </div>

                <h3 className="text-xl font-semibold tracking-tight text-white">
                  {project.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-white/55">
                  {project.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={`${project.id}-${tech}`}
                      className="rounded-full border border-[#8B0000]/70 bg-[#8B0000]/10 px-3 py-1 text-xs font-medium text-white/85"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </motion.a>
            ))}
        </div>
      </div>
    </section>
  );
}
