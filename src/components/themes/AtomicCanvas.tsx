"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

class Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    this.originX = x;
    this.originY = y;
    this.vx = 0;
    this.vy = 0;
    this.size = 1.5;
    this.color = color;
  }

  update(mouseX: number, mouseY: number) {
    let dx = mouseX - this.x;
    let dy = mouseY - this.y;
    let dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 150) {
      let force = (150 - dist) / 150;
      let dirX = dx / dist;
      let dirY = dy / dist;
      let orbitX = -dirY;
      let orbitY = dirX;

      this.vx += (-dirX * 1.2 + orbitX * 4) * force;
      this.vy += (-dirY * 1.2 + orbitY * 4) * force;
    }

    this.vx *= 0.92;
    this.vy *= 0.92;
    this.x += this.vx;
    this.y += this.vy;

    this.x += (this.originX - this.x) * 0.05;
    this.y += (this.originY - this.y) * 0.05;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x | 0, this.y | 0, this.size, this.size);
  }
}

export function AtomicCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let mouse = { x: -1000, y: -1000 };
    let animationFrameId: number;
    let timeouts: NodeJS.Timeout[] = [];

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    window.addEventListener("mousemove", handleMouseMove);

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    const scramble = (el: HTMLElement) => {
      let iteration = 0;
      const original = el.getAttribute("data-value") || el.innerText;
      if (!el.getAttribute("data-value")) el.setAttribute("data-value", original);

      const interval = setInterval(() => {
        el.innerText = original
          .split("")
          .map((letter, index) => {
            if (index < iteration) return original[index];
            if (original[index] === " ") return " ";
            return letters[Math.floor(Math.random() * 36)];
          })
          .join("");
        if (iteration >= original.length) clearInterval(interval);
        iteration += 1 / 3;
      }, 30);
      timeouts.push(interval as any);
    };

    const wrapText = (context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) => {
      const words = text.split(" ");
      let line = "";
      for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + " ";
        let metrics = context.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
          context.fillText(line, x, y);
          line = words[n] + " ";
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      context.fillText(line, x, y);
    };

    const initParticles = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = [];

      const targets = document.querySelectorAll(".atomic-target");
      const isDark = document.documentElement.classList.contains("dark");
      const textColor = isDark ? "white" : "black";

      targets.forEach((target) => {
        const el = target as HTMLElement;
        const rect = el.getBoundingClientRect();
        
        // Skip if not visible
        if (rect.width === 0 || rect.height === 0 || rect.top > window.innerHeight || rect.bottom < 0) return;

        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");
        if (!tempCtx) return;

        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;

        tempCtx.fillStyle = textColor;
        const style = window.getComputedStyle(el);
        tempCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        tempCtx.textBaseline = "top";

        wrapText(
          tempCtx,
          el.getAttribute("data-value") || el.innerText,
          rect.left,
          rect.top,
          rect.width,
          parseInt(style.lineHeight) || parseInt(style.fontSize) * 1.2
        );

        const imageData = tempCtx.getImageData(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < canvas.height; y += 4) {
          for (let x = 0; x < canvas.width; x += 4) {
            if (imageData.data[(y * canvas.width + x) * 4 + 3] > 128) {
              particles.push(new Particle(x, y, textColor));
            }
          }
        }
        el.style.opacity = "0"; // Hide the real text
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let p of particles) {
        p.update(mouse.x, mouse.y);
        p.draw(ctx);
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    // Start effect
    const startEffect = () => {
      document.querySelectorAll(".atomic-target").forEach((el) => {
        (el as HTMLElement).style.opacity = "1";
        scramble(el as HTMLElement);
      });

      const timeout = setTimeout(() => {
        initParticles();
        animate();
      }, 1000);
      timeouts.push(timeout);
    };

    // Need a tiny delay for DOM to settle
    const initialDelay = setTimeout(startEffect, 100);
    timeouts.push(initialDelay);

    window.addEventListener("resize", initParticles);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", initParticles);
      cancelAnimationFrame(animationFrameId);
      timeouts.forEach(clearTimeout);
      document.querySelectorAll(".atomic-target").forEach((el) => {
        (el as HTMLElement).style.opacity = "1";
      });
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      id="atomic-canvas"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
}
