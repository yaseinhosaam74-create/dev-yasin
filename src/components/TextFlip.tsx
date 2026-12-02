"use client";

type TextFlipProps = {
  text: string;
  className?: string;
};

// Shared vertical text swap, mirroring the FullScreenMenu hover treatment.
export default function TextFlip({ text, className = "" }: TextFlipProps) {
  return (
    <span className={`group relative inline-block overflow-hidden ${className}`}>
      <span
        data-flip-text
        className="block text-black transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full"
      >
        {text}
      </span>
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 block text-[#FF4D4D] translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}
