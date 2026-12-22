"use client";

import { motion } from "motion/react";

function PingRing({ delay }: { delay: number }) {
  return (
    <motion.span
      style={{ translateX: "-50%", translateY: "-50%" }}
      initial={{ opacity: 0, scale: 0.25 }}
      animate={{ opacity: [0, 1, 1, 0], scale: 1 }}
      transition={{
        repeat: Infinity,
        repeatType: "loop",
        times: [0, 0.5, 0.75, 1],
        duration: 4,
        ease: "linear",
        delay,
      }}
      className="pointer-events-none absolute left-1/2 top-1/2 z-0 size-56 rounded-full border border-indigo-500 bg-gradient-to-br from-indigo-500/50 to-indigo-800/20 shadow-xl shadow-indigo-500/40"
    />
  );
}

export function PingIcon() {
  return (
    <div
      role="img"
      aria-label="Operador Financeiro"
      className="relative grid size-56 place-content-center"
    >
      {[0, 1, 2, 3].map((delay) => (
        <PingRing key={delay} delay={delay} />
      ))}

      <motion.svg
        width="50"
        height="39"
        viewBox="0 0 50 39"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative z-10 fill-indigo-200"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
        <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
      </motion.svg>
    </div>
  );
}
