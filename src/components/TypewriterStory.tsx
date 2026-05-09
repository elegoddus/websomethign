"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/i18n/I18nProvider";
import { ChevronRight } from "lucide-react";

const TYPING_SPEED = 40;
const TYPO_CHANCE = 0.05;
const ERROR_DELAY = 300;
const FIX_SPEED = 50;
const AUTO_ADVANCE_DELAY = 7000;

export function TypewriterStory() {
  const { t } = useI18n();
  
  const getSegments = () => [
    t("home.story.1"),
    t("home.story.2"),
    t("home.story.3"),
    t("home.story.4"),
    t("home.story.5"),
  ];

  const segments = getSegments();
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const autoAdvanceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let i = 0;
    let currentString = "";
    let isCanceled = false;
    const currentText = segments[segmentIndex] || "";
    
    setDisplayedText("");
    setIsTyping(true);
    
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);

    const typeChar = async () => {
      if (isCanceled) return;
      if (i >= currentText.length) {
        setIsTyping(false);
        // Start auto advance timer
        if (segmentIndex < segments.length - 1) {
          autoAdvanceRef.current = setTimeout(() => {
            setSegmentIndex(prev => prev + 1);
          }, AUTO_ADVANCE_DELAY);
        }
        return;
      }

      const char = currentText[i];
      const nextChar = currentText[i + 1] || "";
      
      if (char !== " " && Math.random() < TYPO_CHANCE && nextChar) {
        const wrongChar = "asdfghjklqwertyuiop"[Math.floor(Math.random() * 19)];
        currentString += wrongChar;
        setDisplayedText(currentString);
        
        await new Promise((r) => setTimeout(r, ERROR_DELAY));
        if (isCanceled) return;
        
        currentString = currentString.slice(0, -1);
        setDisplayedText(currentString);
        await new Promise((r) => setTimeout(r, FIX_SPEED));
        if (isCanceled) return;
      }

      currentString += char;
      setDisplayedText(currentString);
      i++;
      
      timeoutRef.current = setTimeout(typeChar, TYPING_SPEED + Math.random() * 30);
    };

    typeChar();

    return () => {
      isCanceled = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    };
  }, [segmentIndex, t]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 min-h-[140px] max-w-2xl w-full mx-auto px-4">
      <motion.p
        key={segmentIndex}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-lg md:text-xl text-foreground/80 font-medium leading-relaxed text-center"
      >
        {displayedText}
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className="inline-block w-2 h-5 bg-foreground/50 ml-1 translate-y-1"
        />
      </motion.p>

      <AnimatePresence>
        {!isTyping && segmentIndex < segments.length - 1 && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => {
              if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
              setSegmentIndex((prev) => prev + 1);
            }}
            className="flex items-center gap-1 text-sm text-[var(--color-brand-primary)] hover:text-[var(--color-brand-secondary)] transition-colors mt-2 glass px-4 py-1.5 rounded-full border border-white/10"
          >
            {t("home.story.next")} <ChevronRight className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
