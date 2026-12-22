"use client";

import { useEffect, useState } from "react";

interface AnimatedPhraseProps {
  phrases: string[];
  intervalMs?: number;
}

export function AnimatedPhrase({
  phrases,
  intervalMs = 2800,
}: AnimatedPhraseProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [phrases.length, intervalMs]);

  return (
    <span
      key={index}
      className="inline-block animate-phrase-in text-[#FF4800]"
    >
      {phrases[index]}
    </span>
  );
}
