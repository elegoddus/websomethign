"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type PerformanceLevel = "high" | "low" | "off";

interface PerformanceContextType {
  level: PerformanceLevel;
  setLevel: (level: PerformanceLevel) => void;
}

const PerformanceContext = createContext<PerformanceContextType | undefined>(undefined);

export function PerformanceProvider({ children }: { children: React.ReactNode }) {
  const [level, setLevel] = useState<PerformanceLevel>("high");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("perfLevel") as PerformanceLevel;
    if (saved && ["high", "low", "off"].includes(saved)) {
      setLevel(saved);
    }
    setMounted(true);
  }, []);

  const handleSetLevel = (newLevel: PerformanceLevel) => {
    setLevel(newLevel);
    localStorage.setItem("perfLevel", newLevel);
  };

  return (
    <PerformanceContext.Provider value={{ level, setLevel: handleSetLevel }}>
      {children}
    </PerformanceContext.Provider>
  );
}

export function usePerformance() {
  const context = useContext(PerformanceContext);
  if (context === undefined) {
    throw new Error("usePerformance must be used within a PerformanceProvider");
  }
  return context;
}
