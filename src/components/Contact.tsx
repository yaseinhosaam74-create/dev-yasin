"use client";

import { useEffect, useState } from "react";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import SocialIcon from "@/components/SocialIcon";
import { db } from "@/lib/firebase";

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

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
      const platform = asString(item.platform);
      return {
        id:
          asString(item.id) ||
          `${index}-${platform.toLowerCase().replace(/\s+/g, "-")}`,
        platform,
        url: asString(item.url),
        isVisible: item.isVisible === true,
      };
    })
    .filter(
      (link) =>
        link.isVisible && link.platform.trim() !== "" && link.url.trim() !== "",
    );
}

export default function Contact() {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    const subscribe = () => {
      unsubscribe = onSnapshot(
        doc(db, "settings", "socials"),
        (snapshot) => {
          if (!cancelled) {
            setSocialLinks(readSocialLinks(snapshot.data()?.links));
          }
        },
        (error) => {
          console.error("Error listening to social links: ", error);
        },
      );
    };

    const loadInitialLinks = async () => {
      try {
        const snapshot = await getDoc(doc(db, "settings", "socials"));
        if (!cancelled) {
          setSocialLinks(readSocialLinks(snapshot.data()?.links));
        }
      } catch (error) {
        console.error("Error fetching social links: ", error);
      } finally {
        if (!cancelled) subscribe();
      }
    };

    void loadInitialLinks();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-white/5 bg-black px-6 py-24 sm:py-32"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-2xl text-center"
      >
        <div className="mb-6 flex items-center justify-center gap-4">
          <span className="h-px w-12 bg-[#FF0000]" />
          <span className="text-xs font-semibold tracking-[0.35em] text-[#FF0000] uppercase">
            Let&apos;s talk
          </span>
          <span className="h-px w-12 bg-[#FF0000]" />
        </div>

        <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Get In Touch
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/55 sm:text-lg">
          I&apos;m currently looking for new opportunities and exciting
          collaborations. Have a project in mind or just want to say hello?
          Drop me a message and I&apos;ll get back to you soon.
        </p>

        <form
          onSubmit={(event) => event.preventDefault()}
          className="mt-12 text-left"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Your name"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-white placeholder:text-white/30 focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-white placeholder:text-white/30 focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                placeholder="Tell me about your project..."
                className="w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-white placeholder:text-white/30 focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="group mt-8 inline-flex items-center gap-3 rounded-full border border-[#8B0000] bg-[#8B0000]/70 px-8 py-4 text-sm font-semibold tracking-wide text-white transition-colors duration-300 hover:border-[#FF0000] hover:bg-[#FF0000] hover:shadow-[0_0_35px_rgba(255,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF0000]"
          >
            Send Message
            <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </form>

        {socialLinks.length > 0 && (
          <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
            {socialLinks.map(({ id, platform, url }) => {
              const isExternal = url.startsWith("http");

              return (
                <a
                  key={id}
                  href={url}
                  aria-label={platform}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="rounded-full border border-zinc-800 bg-zinc-900/60 p-3 text-white/60 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF0000] hover:text-[#FF0000] hover:shadow-[0_0_20px_rgba(255,0,0,0.3)]"
                >
                  <SocialIcon platform={platform} className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        )}
      </motion.div>
    </section>
  );
}
