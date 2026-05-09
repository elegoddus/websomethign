"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Blocks, Sparkles, Volume2, PencilRuler, Monitor } from "lucide-react";
import { useResourcePack, useShader, useAudio, useSketchConfig, useUI } from "@/engine/MinecraftEngine";
import { usePerformance } from "@/context/PerformanceProvider";

export function EngineSettingsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { activePack, setActivePack } = useResourcePack();
  const { activeShader, setActiveShader } = useShader();
  const { level, setLevel } = usePerformance();
  const { audio, setAudio } = useAudio();
  const { sketchConfig, setSketchConfig } = useSketchConfig();
  const { globalFontSize, setGlobalFontSize } = useUI();

  if (!isOpen) return null;

  const isSketch = activePack === "sketch";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 font-mono transition-colors
            ${isSketch ? "glass text-foreground bg-background/90" : "bg-[#1e1e24] rounded-lg text-white border-4 border-[#3a3a45]"} 
            scrollbar-thin scrollbar-thumb-foreground/20 scrollbar-track-transparent`}
        >
          {/* Header */}
          <div className={`text-center mb-8 border-b-4 pb-4 ${isSketch ? "border-foreground/20" : "border-[#3a3a45]"}`}>
            <h2 className={`text-2xl font-bold uppercase tracking-widest ${isSketch ? "" : "text-[#f0f0f0] drop-shadow-[2px_2px_0px_#000]"}`}>
              Video Settings
            </h2>
          </div>

          <button
            onClick={onClose}
            className={`absolute top-4 right-4 transition-colors ${isSketch ? "text-foreground/50 hover:text-foreground" : "text-white/50 hover:text-white"}`}
          >
            <X className="w-6 h-6" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Resource Packs -> Chủ Đề */}
            <div className={`p-4 rounded-md border-2 ${isSketch ? "bg-foreground/5 border-foreground/20" : "bg-black/30 border-[#2a2a35]"}`}>
              <div className={`flex items-center gap-2 mb-4 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>
                <Blocks className="w-5 h-5" />
                <h3 className="uppercase font-bold tracking-wider">Chủ Đề (Theme)</h3>
              </div>
              <div className="space-y-3">
                <button 
                  onClick={() => setActivePack("default")}
                  className={`w-full text-left px-4 py-3 border-2 transition-all font-bold uppercase text-sm
                    ${activePack === "default" 
                      ? (isSketch ? "border-blue-500 bg-blue-500/10 text-blue-500" : "border-[#55ff55] bg-[#55ff55]/10 text-[#55ff55]") 
                      : (isSketch ? "border-foreground/20 hover:border-foreground/50 text-foreground/70" : "border-[#3a3a45] hover:border-[#555566] text-[#a0a0b0]")}`}
                >
                  Mặc Định (Default)
                </button>
                <button 
                  onClick={() => setActivePack("sketch")}
                  className={`w-full text-left px-4 py-3 border-2 transition-all font-bold uppercase text-sm
                    ${activePack === "sketch" 
                      ? (isSketch ? "border-blue-500 bg-blue-500/10 text-blue-500" : "border-[#55ff55] bg-[#55ff55]/10 text-[#55ff55]") 
                      : (isSketch ? "border-foreground/20 hover:border-foreground/50 text-foreground/70" : "border-[#3a3a45] hover:border-[#555566] text-[#a0a0b0]")}`}
                >
                  Vẽ Tay (Sketch)
                </button>
              </div>
            </div>

            {/* Shaders OR Sketch Effects */}
            <div className={`p-4 rounded-md border-2 ${isSketch ? "bg-foreground/5 border-foreground/20" : "bg-black/30 border-[#2a2a35]"}`}>
              {isSketch ? (
                <>
                  <div className="flex items-center gap-2 mb-4 text-foreground/70">
                    <PencilRuler className="w-5 h-5" />
                    <h3 className="uppercase font-bold tracking-wider">Hiệu ứng nét vẽ</h3>
                  </div>
                  
                  <div className="space-y-5">
                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase mb-1">
                        <span className="text-foreground/70">Độ Rung (Wiggle)</span>
                        <span className="text-blue-500">{sketchConfig.wiggleStrength.toFixed(1)}</span>
                      </div>
                      <input 
                        type="range" min="0" max="4" step="0.5"
                        value={sketchConfig.wiggleStrength} 
                        onChange={(e) => setSketchConfig({ ...sketchConfig, wiggleStrength: parseFloat(e.target.value) })}
                        className="w-full h-2 bg-foreground/20 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold uppercase mb-1">
                        <span className="text-foreground/70">Độ Dày Viền</span>
                        <span className="text-blue-500">{sketchConfig.borderWidth}px</span>
                      </div>
                      <input 
                        type="range" min="1" max="5" step="1"
                        value={sketchConfig.borderWidth} 
                        onChange={(e) => setSketchConfig({ ...sketchConfig, borderWidth: parseInt(e.target.value) })}
                        className="w-full h-2 bg-foreground/20 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-4 text-[#a0a0b0]">
                    <Sparkles className="w-5 h-5" />
                    <h3 className="uppercase font-bold tracking-wider">Shaders</h3>
                  </div>
                  
                  <div className="space-y-3">
                    <button 
                      onClick={() => setActiveShader("ocean")}
                      className={`w-full text-left px-4 py-3 border-2 transition-all font-bold uppercase text-sm
                        ${activeShader === "ocean" ? "border-[#55ff55] bg-[#55ff55]/10 text-[#55ff55]" : "border-[#3a3a45] hover:border-[#555566] text-[#a0a0b0]"}`}
                    >
                      OceanSpace 3D
                    </button>
                    <button 
                      onClick={() => setActiveShader("matrix")}
                      className={`w-full text-left px-4 py-3 border-2 transition-all font-bold uppercase text-sm
                        ${activeShader === "matrix" ? "border-[#55ff55] bg-[#55ff55]/10 text-[#55ff55]" : "border-[#3a3a45] hover:border-[#555566] text-[#a0a0b0]"}`}
                    >
                      Matrix Rain (WIP)
                    </button>
                    <button 
                      onClick={() => setActiveShader("off")}
                      className={`w-full text-left px-4 py-3 border-2 transition-all font-bold uppercase text-sm
                        ${activeShader === "off" ? "border-[#ff5555] bg-[#ff5555]/10 text-[#ff5555]" : "border-[#3a3a45] hover:border-[#555566] text-[#a0a0b0]"}`}
                    >
                      Shaders: OFF
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* General UI Settings */}
            <div className={`md:col-span-2 p-4 rounded-md border-2 ${isSketch ? "bg-foreground/5 border-foreground/20" : "bg-black/30 border-[#2a2a35]"}`}>
              <div className={`flex items-center gap-2 mb-4 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>
                <Monitor className="w-5 h-5" />
                <h3 className="uppercase font-bold tracking-wider">Hiển Thị Chung (Display)</h3>
              </div>

              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-bold uppercase mb-1">
                    <span className={`${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>Cỡ Chữ Toàn Hệ Thống</span>
                    <span className={`${isSketch ? "text-blue-500" : "text-[#55ff55]"}`}>{globalFontSize}px</span>
                  </div>
                  <input 
                    type="range" min="14" max="24" step="1"
                    value={globalFontSize} 
                    onChange={(e) => setGlobalFontSize(parseInt(e.target.value))}
                    className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${isSketch ? "bg-foreground/20 accent-blue-500" : "bg-[#3a3a45] accent-[#55ff55]"}`} 
                  />
                  <p className={`text-[10px] mt-2 uppercase tracking-wider ${isSketch ? "text-foreground/50" : "text-[#666677]"}`}>
                    Điều chỉnh kích thước tổng thể của trang web
                  </p>
                </div>
              </div>
            </div>

            {/* Graphics Quality */}
            <div className={`md:col-span-2 p-4 rounded-md border-2 ${isSketch ? "bg-foreground/5 border-foreground/20" : "bg-black/30 border-[#2a2a35]"}`}>
              <h3 className={`uppercase font-bold tracking-wider mb-4 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>Graphics Quality</h3>
              <div className="flex gap-3">
                {["high", "low", "off"].map((q) => (
                  <button
                    key={q}
                    onClick={() => setLevel(q as any)}
                    className={`flex-1 text-center py-2 border-2 transition-all font-bold uppercase text-xs
                      ${level === q 
                        ? (isSketch ? "border-blue-500 bg-blue-500/10 text-blue-500" : "border-[#ffff55] bg-[#ffff55]/10 text-[#ffff55]") 
                        : (isSketch ? "border-foreground/20 hover:border-foreground/50 text-foreground/70" : "border-[#3a3a45] hover:border-[#555566] text-[#a0a0b0]")}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <p className={`text-[10px] text-center mt-3 uppercase tracking-wider ${isSketch ? "text-foreground/50" : "text-[#666677]"}`}>
                Lower graphics if experiencing lag
              </p>
            </div>

            {/* Audio Settings */}
            <div className={`md:col-span-2 p-4 rounded-md border-2 ${isSketch ? "bg-foreground/5 border-foreground/20" : "bg-black/30 border-[#2a2a35]"}`}>
              <div className={`flex items-center gap-2 mb-4 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>
                <Volume2 className="w-5 h-5" />
                <h3 className="uppercase font-bold tracking-wider">Âm Thanh</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-bold uppercase w-24 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>Master</span>
                  <input 
                    type="range" min="0" max="100" 
                    value={audio.master} 
                    onChange={(e) => setAudio({ ...audio, master: parseInt(e.target.value) })}
                    className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer ${isSketch ? "bg-foreground/20 accent-blue-500" : "bg-[#3a3a45] accent-[#55ff55]"}`} 
                  />
                  <span className={`text-xs font-bold w-8 text-right ${isSketch ? "text-blue-500" : "text-[#55ff55]"}`}>{audio.master}%</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-bold uppercase w-24 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>Music</span>
                  <input 
                    type="range" min="0" max="100" 
                    value={audio.music} 
                    onChange={(e) => setAudio({ ...audio, music: parseInt(e.target.value) })}
                    className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer ${isSketch ? "bg-foreground/20 accent-blue-400" : "bg-[#3a3a45] accent-[#ff55ff]"}`} 
                  />
                  <span className={`text-xs font-bold w-8 text-right ${isSketch ? "text-blue-400" : "text-[#ff55ff]"}`}>{audio.music}%</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-bold uppercase w-24 ${isSketch ? "text-foreground/70" : "text-[#a0a0b0]"}`}>Effects</span>
                  <input 
                    type="range" min="0" max="100" 
                    value={audio.sfx} 
                    onChange={(e) => setAudio({ ...audio, sfx: parseInt(e.target.value) })}
                    className={`flex-1 h-2 rounded-lg appearance-none cursor-pointer ${isSketch ? "bg-foreground/20 accent-blue-300" : "bg-[#3a3a45] accent-[#55ffff]"}`} 
                  />
                  <span className={`text-xs font-bold w-8 text-right ${isSketch ? "text-blue-300" : "text-[#55ffff]"}`}>{audio.sfx}%</span>
                </div>
              </div>
            </div>

          </div>
          
          <div className="mt-8 text-center">
            <button 
              onClick={onClose}
              className={`px-12 py-3 font-bold uppercase tracking-widest rounded transition-all active:translate-y-1
                ${isSketch 
                  ? "bg-foreground text-background shadow-[0_4px_0_var(--foreground)] active:shadow-[0_0px_0_var(--foreground)] border-2 border-foreground" 
                  : "bg-[#55ff55] hover:bg-[#44ee44] text-black shadow-[0_4px_0_#22aa22] active:shadow-[0_0px_0_#22aa22]"}`}
            >
              Xong
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
