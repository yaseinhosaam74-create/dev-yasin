"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Options = {
  selector?: string;
  y?: number;
  duration?: number;
  stagger?: number;
  start?: string;
};

export function useScrollReveal(
  ref: RefObject<HTMLElement | null>,
  {
    selector = ".reveal-on-scroll",
    y = 48,
    duration = 0.9,
    stagger = 0.12,
    start = "top 88%",
  }: Options = {},
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const targets = gsap.utils.toArray<HTMLElement>(selector, root);
      if (targets.length === 0) return;

      gsap.fromTo(
        targets,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration,
          stagger,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start,
            once: true,
          },
        },
      );

      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, [ref, selector, y, duration, stagger, start]);
}
