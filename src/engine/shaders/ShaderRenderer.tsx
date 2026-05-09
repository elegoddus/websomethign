"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { usePerformance } from "@/context/PerformanceProvider";
import { OceanSpaceTheme } from "@/components/themes/OceanSpaceTheme";
import { useShader, useResourcePack } from "@/engine/MinecraftEngine";

export function ShaderRenderer() {
  const { level } = usePerformance();
  const { activeShader, activePack } = useShader(); // Wait, activePack is from useResourcePack
  // let me check the hook, yes useResourcePack
  const { activePack: pack } = useResourcePack();

  if (pack === "sketch") {
    return null;
  }

  if (activeShader === "off" || level === "off") {
    // If shader is off, just show a static fallback or nothing (transparent so ResourcePack background shows)
    return (
      <div className="fixed inset-0 -z-10 pointer-events-none opacity-20 bg-gradient-to-br from-background to-[var(--color-brand-primary)]" />
    );
  }

  if (activeShader === "ocean") {
    return (
      <div className="fixed inset-0 -z-10 pointer-events-auto">
        <Canvas
          style={{ pointerEvents: "none" }}
          eventSource={typeof document !== "undefined" ? document.body : undefined}
          eventPrefix="client"
          camera={{ position: [0, 0, 10], fov: 50 }}
          dpr={level === "high" ? [1, 2] : 1}
          gl={{ powerPreference: "high-performance", antialias: level === "high" }}
        >
          <Suspense fallback={null}>
            <OceanSpaceTheme />
          </Suspense>
        </Canvas>
      </div>
    );
  }

  if (activeShader === "matrix") {
    return (
      <div className="fixed inset-0 -z-10 pointer-events-none flex items-center justify-center opacity-30 text-green-500 font-mono text-2xl">
        MATRIX SHADER COMING SOON...
      </div>
    );
  }

  return null;
}
