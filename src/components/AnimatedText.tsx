"use client";

import { motion } from "framer-motion";

type AnimatedTextProps = {
  text: string;
  className?: string;
};

export function AnimatedText({ text, className = "" }: AnimatedTextProps) {
  return (
    <motion.span
      initial={{ color: "#111111" }}
      whileHover={{ color: "#FF4D4D", y: -2 }}
      transition={{ duration: 0.3 }}
      className={`inline-block ${className}`}
    >
      {text}
    </motion.span>
  );
}

export default AnimatedText;
