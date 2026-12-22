"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

const CYCLES_PER_LETTER = 2;
const SHUFFLE_TIME = 50;
const CHARS = "!@#$%^&*():{};|,.<>/?";

type EncryptButtonProps = {
  label: string;
  pendingLabel?: string;
  pending?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  variant?: "brand" | "light" | "dark";
  showLock?: boolean;
  className?: string;
};

const VARIANT_CLASSES = {
  brand: {
    button:
      "border border-brand-500 bg-brand-600 text-white hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60",
    sweep: "from-emerald-300/0 from-40% via-emerald-200/100 to-emerald-300/0 to-60%",
  },
  light: {
    button:
      "border border-slate-200 bg-white text-slate-950 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60",
    sweep: "from-indigo-400/0 from-40% via-indigo-400/100 to-indigo-400/0 to-60%",
  },
  dark: {
    button:
      "border border-slate-600 bg-slate-800 font-mono uppercase text-slate-200 hover:text-indigo-300 disabled:cursor-not-allowed disabled:opacity-60",
    sweep: "from-indigo-400/0 from-40% via-indigo-400/100 to-indigo-400/0 to-60%",
  },
} as const;

function LockIcon() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function EncryptButton({
  label,
  pendingLabel,
  pending = false,
  type = "button",
  onClick,
  disabled = false,
  variant = "brand",
  showLock = false,
  className,
}: EncryptButtonProps) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const targetText = pending ? (pendingLabel ?? label) : label;
  const [text, setText] = useState(targetText);

  useEffect(() => {
    setText(targetText);
  }, [targetText]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const stopScramble = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setText(targetText);
  };

  const scramble = () => {
    if (disabled || pending) {
      return;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    let pos = 0;

    intervalRef.current = setInterval(() => {
      const scrambled = targetText
        .split("")
        .map((char, index) => {
          if (char === " " || pos / CYCLES_PER_LETTER > index) {
            return char;
          }

          const randomChar = CHARS[Math.floor(Math.random() * CHARS.length)];
          return randomChar;
        })
        .join("");

      setText(scrambled);
      pos++;

      if (pos >= targetText.length * CYCLES_PER_LETTER) {
        stopScramble();
      }
    }, SHUFFLE_TIME);
  };

  const variantClasses = VARIANT_CLASSES[variant];

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || pending}
      whileHover={disabled || pending ? undefined : { scale: 1.025 }}
      whileTap={disabled || pending ? undefined : { scale: 0.975 }}
      onMouseEnter={scramble}
      onMouseLeave={stopScramble}
      onFocus={scramble}
      onBlur={stopScramble}
      className={cn(
        "group relative inline-flex min-h-11 items-center justify-center overflow-hidden rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2",
        variantClasses.button,
        className,
      )}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {showLock ? <LockIcon /> : null}
        <span>{text}</span>
      </span>

      <motion.span
        aria-hidden="true"
        initial={{ y: "100%" }}
        animate={{ y: "-100%" }}
        transition={{ repeat: Infinity, repeatType: "mirror", duration: 1, ease: "linear" }}
        className={cn(
          "pointer-events-none absolute inset-0 z-0 scale-125 bg-gradient-to-t opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100",
          variantClasses.sweep,
        )}
      />
    </motion.button>
  );
}
