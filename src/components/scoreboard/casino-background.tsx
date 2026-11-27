"use client";

import React, { useEffect, useRef } from "react";
import {
  Code2,
  GitBranch,
  GitMerge,
  Workflow,
  Terminal,
  CheckSquare,
  Milestone,
  Network,
  Cpu,
  Layers,
} from "lucide-react";

interface CasinoBackgroundProps {
  isCelebration?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  baseAlpha: number;
  alpha: number;
  decay: number;
  twinklePhase: number;
  twinkleSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  hasGlow: boolean;
  isBurst?: boolean;
}

function pickAmbientX(width: number): number {
  // Distribute across the entire viewport while keeping center title/podium zone sparser
  const zone = Math.random();
  if (zone < 0.36) {
    return Math.random() * width * 0.24;
  }
  if (zone < 0.72) {
    return width - Math.random() * width * 0.24;
  }
  return width * 0.24 + Math.random() * width * 0.52;
}

export const CasinoBackground = React.memo(function CasinoBackground({
  isCelebration = false,
}: CasinoBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const parallaxLayer1Ref = useRef<HTMLDivElement | null>(null);
  const parallaxLayer2Ref = useRef<HTMLDivElement | null>(null);

  // Parallax subtle depth effect on mousemove with idle convergence stop
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let animId: number | null = null;
    let isRunning = false;

    const applyTransform = (x: number, y: number) => {
      if (parallaxLayer1Ref.current) {
        parallaxLayer1Ref.current.style.transform = `translate3d(${x * 5}px, ${y * 5}px, 0)`;
      }
      if (parallaxLayer2Ref.current) {
        parallaxLayer2Ref.current.style.transform = `translate3d(${x * 10}px, ${y * 10}px, 0)`;
      }
    };

    const updateParallax = () => {
      if (document.visibilityState === "hidden") {
        isRunning = false;
        animId = null;
        return;
      }

      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) {
        currentX = targetX;
        currentY = targetY;
        applyTransform(currentX, currentY);
        isRunning = false;
        animId = null;
        return;
      }

      currentX += dx * 0.05;
      currentY += dy * 0.05;
      applyTransform(currentX, currentY);

      animId = requestAnimationFrame(updateParallax);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      targetX = (e.clientX - halfW) / halfW;
      targetY = (e.clientY - halfH) / halfH;

      if (!isRunning && document.visibilityState !== "hidden") {
        isRunning = true;
        animId = requestAnimationFrame(updateParallax);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
        isRunning = false;
      } else {
        if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
          isRunning = true;
          animId = requestAnimationFrame(updateParallax);
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    isRunning = true;
    animId = requestAnimationFrame(updateParallax);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (animId !== null) {
        cancelAnimationFrame(animId);
      }
    };
  }, []);

  // Royal floating particle system (38 ambient particles across viewport + celebration burst)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animId: number | null = null;
    let isRunning = true;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Initialize ambient particles once to preserve stable lifecycle across renders
    if (particlesRef.current.length === 0) {
      const maxAmbient = 40;
      // Weighted palette: champagne, metallic gold, crimson, and occasional warm white
      const ambientColors = [
        "#C6A15B",
        "#C6A15B",
        "#C6A15B",
        "#F0D18A",
        "#F0D18A",
        "#F0D18A",
        "#D51E3A",
        "#D51E3A",
        "#D51E3A",
        "#F7F5F2",
      ];

      for (let i = 0; i < maxAmbient; i++) {
        const color = ambientColors[Math.floor(Math.random() * ambientColors.length)];
        const isGoldOrCrimson = color === "#C6A15B" || color === "#F0D18A" || color === "#D51E3A";
        const hasGlow = isGoldOrCrimson && Math.random() < 0.6;
        const baseAlpha = 0.24 + Math.random() * 0.36; // 0.24 - 0.60
        particlesRef.current.push({
          x: pickAmbientX(width),
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.06 - Math.random() * 0.18,
          size: 1.15 + Math.random() * 0.9, // ~2.3px - 4.1px apparent diameter (+~1 CSS px)
          color,
          baseAlpha,
          alpha: baseAlpha,
          decay: 0.002,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.012 + Math.random() * 0.018,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.008 + Math.random() * 0.012,
          hasGlow,
        });
      }
    }

    const render = () => {
      if (!isRunning || document.visibilityState === "hidden") {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.isBurst) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.11;
          p.vx *= 0.985;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          p.swayPhase += p.swaySpeed;
          p.twinklePhase += p.twinkleSpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * 0.11;
          p.y += p.vy;

          // Wrap smoothly around viewport edges
          if (p.y < -10) {
            p.y = height + 10;
            p.x = pickAmbientX(width);
          } else if (p.x < -10) {
            p.x = width + 10;
          } else if (p.x > width + 10) {
            p.x = -10;
          }

          // Subtle twinkle between 68% and 100% of baseAlpha (slightly softer over center content)
          const isCenterZone = p.x > width * 0.25 && p.x < width * 0.75;
          const zoneScale = isCenterZone ? 0.72 : 1;
          const twinkle = 0.84 + 0.16 * Math.sin(p.twinklePhase);
          p.alpha = p.baseAlpha * twinkle * zoneScale;
        }

        const drawAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;

        if (p.hasGlow) {
          // Stronger soft dual-halo glow for selected gold & crimson dust motes
          ctx.globalAlpha = drawAlpha * 0.14;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = drawAlpha * 0.3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Subtle soft glow halo
          ctx.globalAlpha = drawAlpha * 0.22;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp particle core
        ctx.globalAlpha = drawAlpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      } else {
        if (animId === null && isRunning) {
          animId = requestAnimationFrame(render);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    animId = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animId !== null) {
        cancelAnimationFrame(animId);
      }
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Append celebration burst particles without resetting ambient particle lifecycle
  useEffect(() => {
    if (!isCelebration) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const celebrationColors = ["#D51E3A", "#E33B52", "#C6A15B", "#F0D18A", "#F7F5F2"];

    for (let i = 0; i < 64; i++) {
      const angle = (Math.PI * 2 * i) / 64 + (Math.random() - 0.5) * 0.35;
      const speed = 3.2 + Math.random() * 6.8;
      particlesRef.current.push({
        x: width / 2 + (Math.random() - 0.5) * 80,
        y: height * 0.3 + (Math.random() - 0.5) * 35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.0,
        size: 1.3 + Math.random() * 1.8,
        color: celebrationColors[Math.floor(Math.random() * celebrationColors.length)],
        baseAlpha: 0.92,
        alpha: 0.92,
        decay: 0.012 + Math.random() * 0.008,
        twinklePhase: 0,
        twinkleSpeed: 0,
        swayPhase: 0,
        swaySpeed: 0,
        hasGlow: false,
        isBurst: true,
      });
    }
  }, [isCelebration]);

  return (
    <div className="obsidian-background absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Layer 1: Layered Crimson Stage Architecture, Scarlet Vertical Panels & Spotlights */}
      <div ref={parallaxLayer1Ref} className="absolute inset-0 transition-transform duration-300 ease-out">
        {/* Rich Royal Crimson Breathing Glow behind Podium */}
        <div
          className="absolute inset-0 animate-obsidian-breathe"
          style={{
            background:
              "radial-gradient(ellipse 58% 46% at 50% 42%, rgba(196, 20, 50, 0.44) 0%, rgba(128, 14, 36, 0.24) 45%, transparent 78%)",
          }}
        />

        {/* Subtle Warm-White & Amber Stage Pinpoint Accent */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 36% 22% at 50% 24%, rgba(255, 240, 220, 0.06) 0%, rgba(240, 209, 138, 0.04) 45%, transparent 78%)",
          }}
        />

        {/* Clearly Distinguishable Brighter Scarlet-Red Vertical Stage Panels */}
        <div className="hidden sm:block absolute top-0 bottom-0 left-[2%] w-16 lg:w-24 obsidian-stage-panel animate-obsidian-panel-a" />
        <div className="hidden md:block absolute top-0 bottom-0 left-[8.5%] w-8 lg:w-12 obsidian-stage-panel animate-obsidian-panel-b" />

        <div className="hidden sm:block absolute top-0 bottom-0 right-[2%] w-16 lg:w-24 obsidian-stage-panel animate-obsidian-panel-b" />
        <div className="hidden md:block absolute top-0 bottom-0 right-[8.5%] w-8 lg:w-12 obsidian-stage-panel animate-obsidian-panel-a" />

        {/* Two Broad Scarlet-Crimson Spotlights Originating from Above */}
        <div
          className="absolute -top-32 left-[12%] w-80 sm:w-[420px] h-[118vh] origin-top blur-2xl animate-obsidian-spotlight-left"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 36, 62, 0.46) 0%, rgba(181, 30, 57, 0.22) 48%, transparent 86%)",
          }}
        />
        <div
          className="absolute -top-32 right-[12%] w-80 sm:w-[420px] h-[118vh] origin-top blur-2xl animate-obsidian-spotlight-right"
          style={{
            background:
              "linear-gradient(180deg, rgba(229, 36, 62, 0.46) 0%, rgba(181, 30, 57, 0.22) 48%, transparent 86%)",
          }}
        />

        {/* ============================================================
            SUBTLE LIQUID-GLASS ENGINEERING & ARCHITECTURE ICONS
            Pure SVG & Lucide vector artwork (zero typed debug text).
            Glass surface: 5–12% opacity; icon artwork: 5–15% opacity.
            Positioned strictly in safe negative spaces.
            ============================================================ */}

        {/* 1. Top-Left: Source Code Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-11 h-11 rounded-2xl obsidian-glass-tile animate-obsidian-drift"
          style={{ top: "13%", left: "3.2%", animationDelay: "0s" }}
        >
          <Code2 className="w-5 h-5 text-[#F0D18A]/15" strokeWidth={1.6} />
        </div>

        {/* 2. Upper-Left: Custom Git Branching & Merging Vector */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-14 h-16 rounded-2xl obsidian-glass-tile animate-obsidian-drift-2"
          style={{ top: "24%", left: "6%", animationDelay: "1.4s" }}
        >
          <svg viewBox="0 0 36 44" className="w-8 h-10 opacity-[0.14]" fill="none">
            <path d="M11 8 V36" stroke="#F0D18A" strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M11 16 C22 16, 25 20, 25 27"
              stroke="#E33B52"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="animate-obsidian-trace"
            />
            <circle cx="11" cy="10" r="2.6" fill="#F0D18A" />
            <circle cx="25" cy="28" r="2.8" fill="#E33B52" />
            <circle cx="11" cy="34" r="2.6" fill="#F0D18A" />
          </svg>
        </div>

        {/* 3. Upper-Left Podium Negative Space: GitMerge */}
        <div
          className="hidden xl:flex items-center justify-center absolute w-10 h-10 rounded-xl obsidian-glass-tile animate-obsidian-drift"
          style={{ top: "20%", left: "16.5%", animationDelay: "2.8s" }}
        >
          <GitMerge className="w-4 h-4 text-white/12" strokeWidth={1.6} />
        </div>

        {/* 4. Mid-Left: Terminal Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-10 h-10 rounded-xl obsidian-glass-tile animate-obsidian-drift-2"
          style={{ top: "47%", left: "2.8%", animationDelay: "3.5s" }}
        >
          <Terminal className="w-4 h-4 text-[#E33B52]/15" strokeWidth={1.6} />
        </div>

        {/* 5. Mid-Left: Workflow Nodes Vector */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-13 h-13 rounded-2xl obsidian-glass-tile animate-obsidian-drift"
          style={{ top: "58%", left: "5.5%", animationDelay: "0.9s" }}
        >
          <Workflow className="w-6 h-6 text-[#F0D18A]/14" strokeWidth={1.5} />
        </div>

        {/* 6. Lower-Left: Architecture Layers Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-10 h-10 rounded-xl obsidian-glass-tile animate-obsidian-drift-2"
          style={{ bottom: "18%", left: "3.4%", animationDelay: "4.8s" }}
        >
          <Layers className="w-4 h-4 text-white/12" strokeWidth={1.5} />
        </div>

        {/* 7. Top-Right: GitBranch Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-11 h-11 rounded-2xl obsidian-glass-tile animate-obsidian-drift-2"
          style={{ top: "13%", right: "3.2%", animationDelay: "1.1s" }}
        >
          <GitBranch className="w-5 h-5 text-[#F0D18A]/15" strokeWidth={1.6} />
        </div>

        {/* 8. Upper-Right: Custom Sprint Planning / Task Timeline Vector */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-16 h-14 rounded-2xl obsidian-glass-tile animate-obsidian-drift"
          style={{ top: "24%", right: "5.5%", animationDelay: "2.3s" }}
        >
          <svg viewBox="0 0 40 30" className="w-9 h-7 opacity-[0.14]" fill="none">
            <line x1="5" y1="9" x2="35" y2="9" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="5" y1="21" x2="35" y2="21" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
            <rect x="7" y="6" width="13" height="6" rx="2" stroke="#D1AD5E" strokeWidth="1.2" />
            <rect x="17" y="18" width="14" height="6" rx="2" stroke="#E33B52" strokeWidth="1.2" />
            <circle cx="29" cy="9" r="2" fill="#F0D18A" />
          </svg>
        </div>

        {/* 9. Upper-Right Podium Negative Space: Connected Nodes Network */}
        <div
          className="hidden xl:flex items-center justify-center absolute w-10 h-10 rounded-xl obsidian-glass-tile animate-obsidian-drift-2"
          style={{ top: "20%", right: "16.5%", animationDelay: "3.9s" }}
        >
          <Network className="w-4 h-4 text-white/12" strokeWidth={1.6} />
        </div>

        {/* 10. Mid-Right: Milestone / Sprint Planning Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-12 h-12 rounded-2xl obsidian-glass-tile animate-obsidian-drift"
          style={{ top: "47%", right: "3%", animationDelay: "1.9s" }}
        >
          <Milestone className="w-5 h-5 text-[#F0D18A]/14" strokeWidth={1.5} />
        </div>

        {/* 11. Mid-Right: Software Architecture CPU Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-10 h-10 rounded-xl obsidian-glass-tile animate-obsidian-drift-2"
          style={{ top: "60%", right: "5.5%", animationDelay: "5.2s" }}
        >
          <Cpu className="w-4 h-4 text-white/12" strokeWidth={1.5} />
        </div>

        {/* 12. Lower-Right: Project Tasks CheckSquare Icon */}
        <div
          className="hidden lg:flex items-center justify-center absolute w-10 h-10 rounded-xl obsidian-glass-tile animate-obsidian-drift"
          style={{ bottom: "18%", right: "3.4%", animationDelay: "4.1s" }}
        >
          <CheckSquare className="w-4 h-4 text-[#E33B52]/14" strokeWidth={1.5} />
        </div>
      </div>

      {/* Layer 2: Glossy Black Reflective Stage Floor & Warm Red Floor Illumination */}
      <div ref={parallaxLayer2Ref} className="absolute inset-0 transition-transform duration-300 ease-out">
        <div className="absolute inset-x-0 bottom-0 h-40 sm:h-52 obsidian-stage-floor" />
        <div
          className="absolute inset-x-0 bottom-36 sm:bottom-44 h-px opacity-65"
          style={{
            background:
              "linear-gradient(90deg, transparent 6%, rgba(209, 173, 94, 0.45) 26%, rgba(255, 240, 225, 0.42) 50%, rgba(209, 173, 94, 0.45) 74%, transparent 94%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-32 animate-obsidian-floor"
          style={{
            background:
              "radial-gradient(ellipse 68% 82% at 50% 100%, rgba(206, 36, 52, 0.44) 0%, rgba(128, 16, 34, 0.24) 48%, transparent 78%)",
          }}
        />
      </div>

      {/* Layer 3: Restrained Peripheral Ambient & Celebration Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none w-full h-full z-10" />
    </div>
  );
});
