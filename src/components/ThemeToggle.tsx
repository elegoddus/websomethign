"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button
        className="p-2 rounded-full hover:bg-foreground/10 text-foreground/70 hover:text-foreground transition-colors relative flex items-center justify-center w-9 h-9"
        aria-label="Toggle theme"
        title="Đổi Chế Độ Sáng/Tối"
      >
        <div className="w-5 h-5" />
      </button>
    );
  }

  return (
    <button
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className="p-2 rounded-full hover:bg-foreground/10 text-foreground/70 hover:text-foreground transition-colors relative flex items-center justify-center w-9 h-9"
      aria-label="Toggle theme"
      title="Đổi Chế Độ Sáng/Tối"
    >
      <Moon className={`absolute h-5 w-5 transition-all ${theme === 'dark' ? 'scale-100 rotate-0' : 'scale-0 -rotate-90'}`} />
      <Sun className={`absolute h-5 w-5 transition-all ${theme === 'light' ? 'scale-100 rotate-0' : 'scale-0 rotate-90'}`} />
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}
