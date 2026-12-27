"use client";

import { setMotion, useMotion } from "@/print/motion";

export function MotionToggle({ className }: { className?: string }) {
  const motion = useMotion();
  return (
    <button
      type="button"
      className={className}
      data-motion-toggle
      onClick={() => setMotion(motion === "on" ? "off" : "on")}
    >
      <svg
        viewBox="0 0 12 12"
        width="0.75em"
        height="0.75em"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={motion === "on" ? "M1.5 1h3v10h-3zM7.5 1h3v10h-3z" : "M2 .5v11L11.5 6z"} />
      </svg>
      <span>{motion === "on" ? "Pause motion" : "Play motion"}</span>
    </button>
  );
}
