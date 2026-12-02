"use client";

import { motion } from "framer-motion";
import { useState } from "react";

type TextHoverEffectProps = {
  text: string;
  className?: string;
};

export function TextHoverEffect({ text, className = "" }: TextHoverEffectProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <span
      className={`relative inline-block cursor-default ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="relative z-10">{text}</span>
      <motion.span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[0.35em] bg-[#FF4D4D]/20"
        initial={false}
        animate={{ scaleX: hovered ? 1 : 0, originX: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      />
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 text-[#FF4D4D]"
        initial={false}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        style={{ clipPath: hovered ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
      >
        {text}
      </motion.span>
    </span>
  );
}
