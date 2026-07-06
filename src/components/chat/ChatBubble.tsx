"use client";

import { motion, useReducedMotion } from "framer-motion";
import LionMascot from "@/components/mascot/LionMascot";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ChatBubble({
  isOpen,
  onClick,
}: {
  isOpen: boolean;
  onClick: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={isOpen ? "Close chat" : "Ask about Dawson"}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      initial={false}
      animate={{ scale: 1 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="fixed bottom-6 right-6 z-[70] flex h-14 w-14 items-center justify-center rounded-full border border-hairline-strong bg-surface-2 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] transition-colors duration-200 ease-linear-out hover:border-primary-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
    >
      <LionMascot className="h-[42px] w-[46px]" />
    </motion.button>
  );
}
