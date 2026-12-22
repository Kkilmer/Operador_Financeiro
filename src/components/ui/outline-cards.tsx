"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { PropsWithChildren, useEffect, useState } from "react";

type OutlineSize = {
  width: number;
  height: number;
  radius: number;
  opacity: number;
};

const IDLE_OUTLINE: OutlineSize = {
  width: 24,
  height: 24,
  radius: 32,
  opacity: 0,
};

export function OutlineCards({ children }: PropsWithChildren) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const [size, setSize] = useState<OutlineSize>(IDLE_OUTLINE);

  useEffect(() => {
    let activeCard: HTMLElement | null = null;

    function syncCardRect(card: HTMLElement) {
      const rect = card.getBoundingClientRect();
      const radius = Number.parseFloat(getComputedStyle(card).borderTopLeftRadius) || 16;

      animate(x, rect.left, { duration: 0.18, ease: "easeOut" });
      animate(y, rect.top, { duration: 0.18, ease: "easeOut" });
      setSize({
        width: rect.width,
        height: rect.height,
        radius,
        opacity: 1,
      });
    }

    function handlePointerMove(event: PointerEvent) {
      const target =
        event.target instanceof Element
          ? (event.target.closest("[data-outline-card]") as HTMLElement | null)
          : null;

      if (!target) {
        if (activeCard !== null) {
          activeCard = null;
          setSize(IDLE_OUTLINE);
        }
        animate(x, event.clientX - 12, { duration: 0.12, ease: "easeOut" });
        animate(y, event.clientY - 12, { duration: 0.12, ease: "easeOut" });
        return;
      }

      if (target !== activeCard) {
        activeCard = target;
        syncCardRect(target);
      }
    }

    function handleViewportChange() {
      if (activeCard) {
        syncCardRect(activeCard);
      }
    }

    function handlePointerLeave() {
      activeCard = null;
      setSize(IDLE_OUTLINE);
    }

    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("scroll", handleViewportChange, { passive: true });
    window.addEventListener("resize", handleViewportChange);

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("scroll", handleViewportChange);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [x, y]);

  return (
    <>
      {children}
      <motion.div
        aria-hidden="true"
        style={{
          x,
          y,
          width: size.width,
          height: size.height,
          borderRadius: size.radius,
          opacity: size.opacity,
        }}
        className="pointer-events-none fixed left-0 top-0 z-30 border-[1.5px] border-indigo-400/90 shadow-[0_0_24px_rgba(129,140,248,0.18)] transition-[width,height,border-radius,opacity] duration-300 ease-out"
      />
    </>
  );
}
