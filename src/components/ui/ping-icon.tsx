"use client";

import { motion } from "motion/react";

import { BrandLogoMark } from "@/components/ui/brand-logo";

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

      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <BrandLogoMark className="size-24 text-indigo-200" />
      </motion.div>
    </div>
  );
}
