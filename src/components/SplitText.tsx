"use client";

import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";

type SplitTypes = "lines,words,chars" | "words,chars" | "chars";
type SplitTag = "div" | "span" | "h1" | "h2" | "h3" | "h4" | "p";

type SplitTextProps = {
  children: string;
  as?: SplitTag;
  className?: string;
  reveal?: boolean;
  revealOnScroll?: boolean;
  delay?: number;
  splitTypes?: SplitTypes;
};

export default function SplitText({
  children,
  as = "div",
  className = "",
  reveal = true,
  revealOnScroll = false,
  delay = 0,
  splitTypes = "lines,words,chars",
}: SplitTextProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const setRef = useCallback((node: HTMLElement | null) => {
    elementRef.current = node;
  }, []);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !children) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let split: SplitType | null = null;
    let context: gsap.Context | null = null;
    let disposed = false;

    const initialize = () => {
      if (disposed || !elementRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      element.classList.add("split-hover");
      split = new SplitType(element, {
        types: splitTypes.split(",") as ("lines" | "words" | "chars")[],
        tagName: "span",
      });

      split.chars?.forEach((char, index) => {
        char.style.setProperty("--char-index", String(index));
      });

      if (!reveal) {
        ScrollTrigger.refresh();
        return;
      }

      context = gsap.context(() => {
        const words = split?.words ?? [];
        if (words.length === 0) return;

        gsap.set(words, {
          yPercent: 65,
          autoAlpha: 0,
          filter: "blur(10px)",
        });

        gsap.to(words, {
          yPercent: 0,
          autoAlpha: 1,
          filter: "blur(0px)",
          duration: 1.05,
          ease: "power4.out",
          stagger: 0.055,
          delay,
          scrollTrigger: revealOnScroll
            ? { trigger: element, start: "top 88%", once: true }
            : undefined,
        });
      }, element);

      ScrollTrigger.refresh();
    };

    // Split after the web fonts settle so line breaks are measured correctly.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(initialize));
    } else {
      requestAnimationFrame(initialize);
    }

    return () => {
      disposed = true;
      context?.revert();
      split?.revert();
      element.classList.remove("split-hover");
    };
  }, [children, reveal, revealOnScroll, delay, splitTypes]);

  const Tag = as;
  return (
    <Tag ref={setRef} className={className}>
      {children}
    </Tag>
  );
}
