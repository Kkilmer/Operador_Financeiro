"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

export type StaggeredDropdownOption = {
  value: string;
  label: string;
};

type StaggeredDropdownProps = {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options: StaggeredDropdownOption[];
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
  buttonClassName?: string;
  submitFormOnChange?: boolean;
};

const wrapperVariants = {
  open: {
    scaleY: 1,
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.03,
      duration: 0.16,
    },
  },
  closed: {
    scaleY: 0,
    opacity: 0,
    transition: {
      when: "afterChildren",
      staggerChildren: 0.02,
      staggerDirection: -1,
      duration: 0.12,
    },
  },
};

const itemVariants = {
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.14 },
  },
  closed: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.1 },
  },
};

export function StaggeredDropdown({
  name,
  value,
  defaultValue = "",
  onChange,
  options,
  placeholder = "Selecione",
  ariaLabel,
  disabled = false,
  compact = false,
  className,
  buttonClassName,
  submitFormOnChange = false,
}: StaggeredDropdownProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();

  useEffect(() => {
    if (!isControlled) {
      setInternalValue(defaultValue);
    }
  }, [defaultValue, isControlled]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const currentValue = isControlled ? value : internalValue;
  const selectedOption = options.find((opt) => opt.value === currentValue);
  const displayLabel = selectedOption?.label ?? placeholder;

  function selectValue(nextValue: string) {
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue);
    setOpen(false);

    if (submitFormOnChange && hiddenInputRef.current?.form) {
      const form = hiddenInputRef.current.form;
      hiddenInputRef.current.value = nextValue;
      form.requestSubmit();
    }
  }

  return (
    <motion.div
      ref={rootRef}
      animate={open ? "open" : "closed"}
      initial={false}
      className={cn("relative w-full min-w-0", className)}
    >
      {name ? (
        <input ref={hiddenInputRef} type="hidden" name={name} value={currentValue} />
      ) : null}

      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex w-full min-w-0 items-center justify-between gap-2 border border-slate-300 bg-white text-left text-slate-900 transition hover:border-blue-500/60 focus-visible:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60",
          compact
            ? "h-9 rounded-xl px-3 text-xs font-medium"
            : "min-h-12 rounded-2xl px-4 py-3 text-sm",
          !selectedOption && "text-slate-500",
          buttonClassName,
        )}
      >
        <span className="truncate">{displayLabel}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.16 }}
          className="inline-flex shrink-0 text-slate-500"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={compact ? "size-3.5" : "size-4"}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </motion.span>
      </button>

      <motion.ul
        id={listId}
        role="listbox"
        variants={wrapperVariants}
        style={{ originY: "top" }}
        className={cn(
          "absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-60 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-950/15",
          !open && "pointer-events-none",
        )}
      >
        {options.map((option) => {
          const selected = option.value === currentValue;
          return (
            <motion.li key={option.value} variants={itemVariants} role="none">
              <button
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => selectValue(option.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition",
                  selected
                    ? "bg-indigo-500/15 font-semibold text-indigo-300"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <span className="truncate">{option.label}</span>
                {selected ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : null}
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
    </motion.div>
  );
}
