"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";

type Project = {
  title: string;
  description: string;
  techStack: string[];
  link: string;
};

const mockProjects: Project[] = [
  {
    title: "Nova Commerce",
    description:
      "A lightning-fast storefront with real-time inventory, secure checkout and a beautifully tuned product search experience.",
    techStack: ["Next.js", "TypeScript", "Firebase", "Tailwind CSS"],
    link: "#",
  },
  {
    title: "Pulse Analytics",
    description:
      "A live dashboard that turns raw event streams into clear, actionable insights with customizable charts and reports.",
    techStack: ["Next.js", "Firebase", "Recharts", "TypeScript"],
    link: "#",
  },
  {
    title: "Studio Portfolio",
    description:
      "An editorial-style portfolio for a creative studio, built with buttery page transitions and a custom content workflow.",
    techStack: ["Next.js", "Framer Motion", "Cloudinary", "Git"],
    link: "#",
  },
  {
    title: "CloudVault",
    description:
      "A private file vault with drag-and-drop uploads, signed links and role-based access control powered by the cloud.",
    techStack: ["React", "Firebase", "Cloudinary", "TypeScript"],
    link: "#",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Projects() {
  return (
    <section
      id="projects"
      className="relative scroll-mt-20 overflow-hidden bg-black px-6 py-24 sm:py-32"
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

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
          }}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {mockProjects.map((project, index) => (
            <motion.a
              key={project.title}
              href={project.link}
              variants={cardVariants}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.99 }}
              className="group relative flex h-full flex-col rounded-2xl border border-white/10 bg-zinc-900/80 p-6 transition-colors duration-300 hover:border-[#FF0000] hover:shadow-[0_0_40px_rgba(255,0,0,0.25)] focus-visible:border-[#FF0000] focus-visible:shadow-[0_0_40px_rgba(255,0,0,0.25)] focus-visible:outline-none"
            >
              <div className="mb-6 flex items-start justify-between">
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
                    key={tech}
                    className="rounded-full border border-[#8B0000]/70 bg-[#8B0000]/10 px-3 py-1 text-xs font-medium text-white/85"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
