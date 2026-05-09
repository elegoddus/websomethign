"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

// --- RESOURCE PACKS ---
export type ResourcePack = "default" | "sketch";

interface ResourcePackContextType {
  activePack: ResourcePack;
  setActivePack: (pack: ResourcePack) => void;
}

const ResourcePackContext = createContext<ResourcePackContextType>({
  activePack: "default",
  setActivePack: () => {},
});

// --- SHADERS ---
export type ShaderConfig = "ocean" | "matrix" | "off";

interface ShaderContextType {
  activeShader: ShaderConfig;
  setActiveShader: (shader: ShaderConfig) => void;
}

const ShaderContext = createContext<ShaderContextType>({
  activeShader: "ocean",
  setActiveShader: () => {},
});

// --- AUDIO ---
export interface AudioConfig {
  master: number;
  music: number;
  sfx: number;
}

interface AudioContextType {
  audio: AudioConfig;
  setAudio: (config: AudioConfig) => void;
}

const AudioContext = createContext<AudioContextType>({
  audio: { master: 100, music: 100, sfx: 100 },
  setAudio: () => {},
});

// --- SKETCH CONFIG ---
export interface SketchConfig {
  wiggleStrength: number;
  borderWidth: number;
}

interface SketchContextType {
  sketchConfig: SketchConfig;
  setSketchConfig: (config: SketchConfig) => void;
}

const SketchContext = createContext<SketchContextType>({
  sketchConfig: { wiggleStrength: 1.5, borderWidth: 3 },
  setSketchConfig: () => {},
});

// --- UI CONFIG ---
interface UIContextType {
  globalFontSize: number;
  setGlobalFontSize: (size: number) => void;
}

const UIContext = createContext<UIContextType>({
  globalFontSize: 16,
  setGlobalFontSize: () => {},
});

// --- PROVIDER ---
export function MinecraftEngineProvider({ children }: { children: React.ReactNode }) {
  const [activePack, setPackState] = useState<ResourcePack>("default");
  const [activeShader, setShaderState] = useState<ShaderConfig>("ocean");
  const [audioConfig, setAudioConfigState] = useState<AudioConfig>({ master: 100, music: 100, sfx: 100 });
  const [sketchConfig, setSketchConfigState] = useState<SketchConfig>({ wiggleStrength: 1.5, borderWidth: 3 });
  const [globalFontSize, setGlobalFontSizeState] = useState<number>(16);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Load from local storage
    const savedPack = localStorage.getItem("mc-resource-pack") as ResourcePack;
    if (savedPack && (savedPack === "default" || savedPack === "sketch")) {
      setPackState(savedPack);
      document.body.setAttribute("data-resource-pack", savedPack);
    } else {
      document.body.setAttribute("data-resource-pack", "default");
    }

    const savedShader = localStorage.getItem("mc-shader") as ShaderConfig;
    if (savedShader && (savedShader === "ocean" || savedShader === "matrix" || savedShader === "off")) {
      setShaderState(savedShader);
    }

    const savedAudio = localStorage.getItem("mc-audio");
    if (savedAudio) {
      try {
        setAudioConfigState(JSON.parse(savedAudio));
      } catch (e) { }
    }

    const savedSketch = localStorage.getItem("mc-sketch");
    if (savedSketch) {
      try {
        const parsed = JSON.parse(savedSketch);
        setSketchConfigState({
          wiggleStrength: parsed.wiggleStrength ?? 1.5,
          borderWidth: parsed.borderWidth ?? 3,
        });
        if (parsed.fontSize) {
          // Migrate old font size
          setGlobalFontSizeState(parsed.fontSize);
        }
      } catch (e) { }
    }
    
    const savedFontSize = localStorage.getItem("mc-font-size");
    if (savedFontSize) {
      setGlobalFontSizeState(parseInt(savedFontSize));
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    // Sync sketch config to CSS variables on HTML
    if (mounted && activePack === "sketch") {
      document.documentElement.style.setProperty('--sketch-border-width', `${sketchConfig.borderWidth}px`);
      document.documentElement.style.setProperty('--sketch-after-border', `${sketchConfig.borderWidth - 1}px`);
    } else if (mounted) {
      document.documentElement.style.removeProperty('--sketch-border-width');
      document.documentElement.style.removeProperty('--sketch-after-border');
    }
  }, [sketchConfig, activePack, mounted]);

  useEffect(() => {
    if (mounted) {
      document.documentElement.style.setProperty('--base-font-size', `${globalFontSize}px`);
    }
  }, [globalFontSize, mounted]);

  const setActivePack = (pack: ResourcePack) => {
    setPackState(pack);
    localStorage.setItem("mc-resource-pack", pack);
    document.body.setAttribute("data-resource-pack", pack);
  };

  const setActiveShader = (shader: ShaderConfig) => {
    setShaderState(shader);
    localStorage.setItem("mc-shader", shader);
  };

  const setAudioConfig = (config: AudioConfig) => {
    setAudioConfigState(config);
    localStorage.setItem("mc-audio", JSON.stringify(config));
  };

  const setSketchConfig = (config: SketchConfig) => {
    setSketchConfigState(config);
    localStorage.setItem("mc-sketch", JSON.stringify(config));
  };

  const setGlobalFontSize = (size: number) => {
    setGlobalFontSizeState(size);
    localStorage.setItem("mc-font-size", size.toString());
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <UIContext.Provider value={{ globalFontSize, setGlobalFontSize }}>
      <ResourcePackContext.Provider value={{ activePack, setActivePack }}>
        <ShaderContext.Provider value={{ activeShader, setActiveShader }}>
          <AudioContext.Provider value={{ audio: audioConfig, setAudio: setAudioConfig }}>
            <SketchContext.Provider value={{ sketchConfig, setSketchConfig }}>
              {activePack === "sketch" && (
                <svg style={{ position: "absolute", width: 0, height: 0 }}>
                  <defs>
                    <filter id="squiggly-0">
                      <feTurbulence id="turbulence" baseFrequency="0.008" numOctaves="3" result="noise" seed="0" />
                      <feDisplacementMap id="displacement" in="SourceGraphic" in2="noise" scale={sketchConfig.wiggleStrength} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                    <filter id="squiggly-1">
                      <feTurbulence id="turbulence" baseFrequency="0.008" numOctaves="3" result="noise" seed="1" />
                      <feDisplacementMap in="SourceGraphic" in2="noise" scale={sketchConfig.wiggleStrength + 0.5} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                    <filter id="squiggly-2">
                      <feTurbulence id="turbulence" baseFrequency="0.008" numOctaves="3" result="noise" seed="2" />
                      <feDisplacementMap in="SourceGraphic" in2="noise" scale={sketchConfig.wiggleStrength} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                    <filter id="squiggly-3">
                      <feTurbulence id="turbulence" baseFrequency="0.008" numOctaves="3" result="noise" seed="3" />
                      <feDisplacementMap in="SourceGraphic" in2="noise" scale={sketchConfig.wiggleStrength + 0.5} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                    <filter id="squiggly-4">
                      <feTurbulence id="turbulence" baseFrequency="0.008" numOctaves="3" result="noise" seed="4" />
                      <feDisplacementMap in="SourceGraphic" in2="noise" scale={sketchConfig.wiggleStrength} xChannelSelector="R" yChannelSelector="G" />
                    </filter>
                  </defs>
                </svg>
              )}
              {children}
            </SketchContext.Provider>
          </AudioContext.Provider>
        </ShaderContext.Provider>
      </ResourcePackContext.Provider>
    </UIContext.Provider>
  );
}

// --- HOOKS ---
export const useResourcePack = () => useContext(ResourcePackContext);
export const useShader = () => useContext(ShaderContext);
export const useAudio = () => useContext(AudioContext);
export const useSketchConfig = () => useContext(SketchContext);
export const useUI = () => useContext(UIContext);
