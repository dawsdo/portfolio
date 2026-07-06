"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import ChatBubble from "./ChatBubble";
import ChatPanel from "./ChatPanel";

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <ChatBubble isOpen={isOpen} onClick={() => setIsOpen((v) => !v)} />
      <AnimatePresence>
        {isOpen && <ChatPanel onClose={() => setIsOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
