import { mountCanvasShader } from "./canvasShadersEngine.js?v=20261207b";
import { getStudioFx, playStudioFx } from "./studioFxData.js?v=20261207b";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const CLEANUP_MAP = new WeakMap();
const ACTIVE_TEXT_JOBS = new WeakMap();

/** Efectos de hover hechos solo con clases CSS (persistentes): relleno de color y subrayado que crece. */
const HOVER_CLASS_FX = {
  "chosica-fill-hover": { cls: "__ms-fillhover" },
  "chosica-underline-hover": { cls: "__ms-underline" },
  "skiper-link-001": { cls: "__ms-underline", origin: "left" },
  "skiper-link-003": { cls: "__ms-underline", origin: "center" },
};

let fxStylesInjected = false;

export function ensureFxStyles(doc = document) {
  if (doc === document && fxStylesInjected) return;
  if (doc.getElementById("__ms-fx-styles")) {
    if (doc === document) fxStylesInjected = true;
    return;
  }
  const style = doc.createElement("style");
  style.id = "__ms-fx-styles";
  style.textContent = `
    @keyframes __msSpinBeam { to { transform: rotate(360deg); } }
    @keyframes __msShimmer { 0% { transform: translateX(-140%) skewX(-20deg); } 100% { transform: translateX(240%) skewX(-20deg); } }
    @keyframes __msAurora { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
    @keyframes __msPulseGlow {
      0%,100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--ms-fx-accent, currentColor) 55%, transparent); }
      50% { box-shadow: 0 0 0 12px color-mix(in srgb, var(--ms-fx-accent, currentColor) 0%, transparent); }
    }
    @keyframes __msLevitate { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
    @keyframes __msRipple { from { transform: scale(0); opacity: 0.45; } to { transform: scale(3.2); opacity: 0; } }
    @keyframes __msConfetti { to { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)); opacity: 0; } }
    @keyframes __msMeteor {
      0% { transform: translate(-40px, -24px) rotate(-32deg); opacity: 0; }
      15% { opacity: 0.95; }
      85% { opacity: 0.85; }
      100% { transform: translate(220px, 130px) rotate(-32deg); opacity: 0; }
    }
    @keyframes __msShinyText {
      0% { background-position: -120% 0; }
      100% { background-position: 220% 0; }
    }
    @keyframes __msGradientFlow {
      0% { background-position: 0% 50%; }
      100% { background-position: 300% 50%; }
    }
    @keyframes __msNeonFlicker {
      0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { opacity: 1; text-shadow: 0 0 8px #38bdf8, 0 0 22px rgba(56,189,248,0.65); }
      20%, 24%, 55% { opacity: 0.48; text-shadow: none; }
    }
    @keyframes __msAmbientHalo {
      0%, 100% { box-shadow: 0 0 18px rgba(244,63,94,0.32), 0 0 38px rgba(124,58,237,0.18); }
      50% { box-shadow: 0 0 32px rgba(244,63,94,0.6), 0 0 64px rgba(56,189,248,0.36); }
    }
    @keyframes __msRadarPulse {
      0% { box-shadow: 0 0 0 0 rgba(16,185,129,0.55), 0 0 0 0 rgba(16,185,129,0.28); }
      70% { box-shadow: 0 0 0 12px rgba(16,185,129,0), 0 0 0 24px rgba(16,185,129,0); }
      100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); }
    }
    @keyframes __msLiquidBlob {
      0%, 100% { border-radius: 26% 74% 66% 34% / 38% 32% 68% 62%; }
      50% { border-radius: 62% 38% 34% 66% / 58% 64% 36% 42%; }
    }
    @keyframes __msPngGlowPulse {
      0%, 100% { filter: drop-shadow(0 6px 14px rgba(56,189,248,0.45)); }
      50% { filter: drop-shadow(0 12px 26px rgba(168,85,247,0.72)); }
    }
    @keyframes __msPngFloat {
      0%, 100% { transform: translateY(0px) rotate(-1deg); filter: drop-shadow(0 12px 16px rgba(15,23,42,0.28)); }
      50% { transform: translateY(-10px) rotate(1.5deg); filter: drop-shadow(0 22px 24px rgba(15,23,42,0.16)); }
    }
    @keyframes __msLaserScan {
      0% { transform: translateY(-100%); opacity: 0; }
      18%, 82% { opacity: 0.95; }
      100% { transform: translateY(600%); opacity: 0; }
    }
    @keyframes __ms3dOrbit {
      0%, 100% { transform: perspective(900px) rotateY(-8deg) rotateX(4deg) translateY(0px); }
      50% { transform: perspective(900px) rotateY(8deg) rotateX(-4deg) translateY(-7px); }
    }
    @keyframes __msBreathe {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.045); }
    }
    @keyframes __msPendulum {
      0%, 100% { transform: rotate(-3deg); }
      50% { transform: rotate(3deg); }
    }
    .__ms-adapted-pulse { animation: __msPulseGlow 1.9s ease-in-out infinite !important; }
    .__ms-adapted-levitate { animation: __msLevitate 2.4s ease-in-out infinite !important; }
    .__ms-adapted-mech {
      box-shadow: 0 4px 0 rgba(0, 0, 0, 0.32), 0 7px 14px rgba(0, 0, 0, 0.16) !important;
      transition: transform 0.1s ease, box-shadow 0.1s ease !important;
    }
    .__ms-adapted-mech:active {
      transform: translateY(3px) !important;
      box-shadow: 0 1px 0 rgba(0, 0, 0, 0.32), 0 2px 5px rgba(0, 0, 0, 0.14) !important;
    }
    .__ms-adapted-neumorph {
      box-shadow: -4px -4px 10px rgba(255, 255, 255, 0.45), 4px 4px 10px rgba(0, 0, 0, 0.14) !important;
      transition: transform 0.14s ease, box-shadow 0.14s ease !important;
    }
    .__ms-adapted-neumorph:active {
      transform: scale(0.98) !important;
      box-shadow: inset 2px 2px 6px rgba(0, 0, 0, 0.16), inset -2px -2px 6px rgba(255, 255, 255, 0.35) !important;
    }
    .__ms-fillhover {
      position: relative; isolation: isolate; overflow: hidden;
      transition: color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
    }
    .__ms-fillhover::before {
      content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none;
      background: linear-gradient(120deg, var(--ms-fill-a, #97D13F), var(--ms-fill-b, #C8F26B));
      transform: translate3d(0, 101%, 0); transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .__ms-fillhover:hover, .__ms-fillhover.__ms-force {
      color: var(--ms-fill-ink, #0F2A0C) !important; border-color: transparent !important;
      box-shadow: 0 14px 36px -10px rgba(151, 209, 63, 0.7) !important;
    }
    .__ms-fillhover:hover::before, .__ms-fillhover.__ms-force::before { transform: translate3d(0, 0, 0); }
    .__ms-fillhover svg { transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); }
    .__ms-fillhover:hover svg, .__ms-fillhover.__ms-force svg { transform: translate3d(4px, 0, 0); }
    .__ms-underline { position: relative; text-decoration: none !important; }
    .__ms-underline::after {
      content: ""; position: absolute; left: 0; right: 0; bottom: -2px; height: 2px; border-radius: 2px; pointer-events: none;
      background: var(--ms-underline-color, currentColor);
      transform: scaleX(0); transform-origin: var(--ms-underline-origin, left);
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .__ms-underline:hover::after, .__ms-underline.__ms-force::after { transform: scaleX(1); }
    @media (prefers-reduced-motion: reduce) {
      .__ms-fillhover::before, .__ms-underline::after { transition: none; }
    }
  `;
  doc.head.appendChild(style);
  if (doc === document) fxStylesInjected = true;
}

function cancelTextJob(el) {
  const cancel = ACTIVE_TEXT_JOBS.get(el);
  if (cancel) {
    cancel();
    ACTIVE_TEXT_JOBS.delete(el);
  }
}

function getSafeTextNodes(el, maxNodes = 4) {
  const nodes = [];
  const doc = el.ownerDocument || document;
  const walker = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.classList && parent.classList.contains("__ms-fx-layer")) return NodeFilter.FILTER_REJECT;
      if (!(node.nodeValue || "").trim()) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let n;
  while ((n = walker.nextNode()) && nodes.length < maxNodes) {
    nodes.push(n);
  }
  return nodes;
}

export function cleanupElementEffect(el) {
  if (!el) return;
  cancelTextJob(el);
  const fn = CLEANUP_MAP.get(el);
  if (fn) {
    try {
      fn();
    } catch {
      // ignore cleanup errors
    }
    CLEANUP_MAP.delete(el);
  }
}

function spawnRipple(el, clientX, clientY) {
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height, 40) * 0.6;
  const x = clientX != null ? clientX - rect.left - size / 2 : rect.width / 2 - size / 2;
  const y = clientY != null ? clientY - rect.top - size / 2 : rect.height / 2 - size / 2;
  const dot = document.createElement("span");
  dot.className = "__ms-fx-layer";
  Object.assign(dot.style, {
    position: "absolute",
    left: `${x}px`,
    top: `${y}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.48)",
    pointerEvents: "none",
    animation: "__msRipple 0.6s ease-out forwards",
    zIndex: "2",
  });
  el.appendChild(dot);
  setTimeout(() => dot.remove(), 650);
}

function spawnConfetti(el) {
  const colors = ["#f5af31", "#f43f5e", "#10b981", "#38bdf8", "#a855f7", "#fb923c"];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("span");
    p.className = "__ms-fx-layer";
    const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.4;
    const dist = 26 + Math.random() * 36;
    p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--ty", `${Math.sin(angle) * dist - 10}px`);
    p.style.setProperty("--rot", `${Math.round(Math.random() * 360)}deg`);
    Object.assign(p.style, {
      position: "absolute",
      left: "50%",
      top: "50%",
      width: "6px",
      height: "6px",
      borderRadius: i % 2 === 0 ? "50%" : "2px",
      background: colors[i % colors.length],
      pointerEvents: "none",
      animation: "__msConfetti 0.65s cubic-bezier(0.22,1,0.36,1) forwards",
      zIndex: "5",
    });
    el.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }
}

function getElementAccentColor(el) {
  if (!el) return "currentColor";
  const st = window.getComputedStyle(el);
  const bg = st.backgroundColor;
  if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") return bg;
  const border = st.borderTopColor;
  if (border && border !== "transparent" && border !== "rgba(0, 0, 0, 0)") return border;
  return st.color || "currentColor";
}

function getKeyframes(effectId, baseScale, accentColor = "currentColor") {
  const s = baseScale || 1;
  const presets = {
    "fx-text-wave": [
      { transform: "translateY(14px)", opacity: 0.2 },
      { transform: "translateY(-8px) scale(1.03)", opacity: 1, offset: 0.55 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    "fx-text-glitch": [
      { transform: "translate(0)", textShadow: "-2px 0 #06b6d4, 2px 0 #f43f5e" },
      { transform: "translate(-3px, 1px) skewX(6deg)", textShadow: "3px 0 #f43f5e, -3px 0 #06b6d4", offset: 0.25 },
      { transform: "translate(3px, -1px) skewX(-5deg)", textShadow: "-2px -1px #22c55e, 2px 1px #ec4899", offset: 0.55 },
      { transform: "translate(0)", textShadow: "none" },
    ],
    "fx-text-blur-reveal": [
      { opacity: 0, filter: "blur(12px)", transform: "translateY(12px)" },
      { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
    ],
    "fx-text-mask-up": [
      { clipPath: "inset(100% 0 0 0)", transform: "translateY(22px)", opacity: 0.2 },
      { clipPath: "inset(0 0 0 0)", transform: "translateY(0)", opacity: 1 },
    ],
    "fx-text-tracking-expand": [
      { letterSpacing: "-0.12em", opacity: 0, filter: "blur(4px)" },
      { letterSpacing: "0.05em", opacity: 1, filter: "blur(0px)" },
    ],
    "fx-text-karaoke-sweep": [
      { backgroundImage: "linear-gradient(120deg, rgba(16,185,129,0.34), rgba(16,185,129,0.34))", backgroundRepeat: "no-repeat", backgroundPosition: "0 88%", backgroundSize: "0% 38%" },
      { backgroundImage: "linear-gradient(120deg, rgba(16,185,129,0.34), rgba(16,185,129,0.34))", backgroundRepeat: "no-repeat", backgroundPosition: "0 88%", backgroundSize: "100% 38%" },
    ],
    "fx-text-3d-flip": [
      { transform: "perspective(800px) rotateX(-70deg) translateY(16px)", opacity: 0 },
      { transform: "perspective(800px) rotateX(0deg) translateY(0)", opacity: 1 },
    ],
    "fx-text-drop-stagger": [
      { transform: "translateY(-24px) scale(0.9)", opacity: 0 },
      { transform: "translateY(4px) scale(1.03)", opacity: 1, offset: 0.7 },
      { transform: "translateY(0) scale(1)", opacity: 1 },
    ],
    "fx-elastic-jelly": [
      { transform: "scale(1, 1)" },
      { transform: "scale(1.14, 0.86)", offset: 0.28 },
      { transform: "scale(0.91, 1.09)", offset: 0.56 },
      { transform: "scale(1.04, 0.97)", offset: 0.8 },
      { transform: `scale(${s}, ${s})` },
    ],
    "fx-clip-curtain-reveal": [
      { clipPath: "inset(0 100% 0 0)", opacity: 0.35 },
      { clipPath: "inset(0 0% 0 0)", opacity: 1 },
    ],
    "trans-blur-dissolve": [
      { opacity: 0, transform: "scale(0.94)", filter: "blur(10px)" },
      { opacity: 1, transform: `scale(${s})`, filter: "blur(0px)" },
    ],
    "trans-scale-spring-pop": [
      { opacity: 0, transform: "scale(0.74) translateY(16px)" },
      { opacity: 1, transform: "scale(1.05) translateY(-3px)", offset: 0.7 },
      { opacity: 1, transform: `scale(${s}) translateY(0)` },
    ],
    "trans-3d-unfold": [
      { opacity: 0, transform: "perspective(900px) rotateX(-26deg) translateY(20px)" },
      { opacity: 1, transform: "perspective(900px) rotateX(0deg) translateY(0)" },
    ],
    "trans-slide-skew-glide": [
      { opacity: 0, transform: "translateX(-38px) skewX(-8deg)" },
      { opacity: 1, transform: "translateX(0) skewX(0deg)" },
    ],
    "img-ken-burns": [
      { transform: "scale(1.14)", opacity: 0.65 },
      { transform: `scale(${s})`, opacity: 1 },
    ],
    "img-iris-reveal": [
      { clipPath: "circle(8% at 50% 50%)", opacity: 0.3, transform: "scale(1.06)" },
      { clipPath: "circle(80% at 50% 50%)", opacity: 1, transform: `scale(${s})` },
    ],
    "img-blur-focus-in": [
      { filter: "blur(14px)", transform: "scale(1.08)", opacity: 0.1 },
      { filter: "blur(0px)", transform: `scale(${s})`, opacity: 1 },
    ],
    "img-png-sticker-pop": [
      { transform: "scale(0.72) rotate(-8deg)", opacity: 0 },
      { transform: "scale(1.08) rotate(3deg)", opacity: 1, offset: 0.65 },
      { transform: `scale(${s}) rotate(0deg)`, opacity: 1 },
    ],
    "img-color-pop": [
      { filter: "grayscale(95%) contrast(0.9)", transform: "scale(0.96)" },
      { filter: "grayscale(0%) saturate(1.22) contrast(1.06)", transform: `scale(${s})` },
    ],
    "3d-fold-reveal": [
      { transform: "perspective(900px) rotateX(-62deg) scale(0.92)", opacity: 0 },
      { transform: `perspective(900px) rotateX(0deg) scale(${s})`, opacity: 1 },
    ],
    "3d-extrude-press": [
      { transform: "translate(0, 0)", boxShadow: "0 6px 0 #1e293b" },
      { transform: "translate(-3px, -5px)", boxShadow: "4px 10px 0 #1e293b", offset: 0.5 },
      { transform: "translate(0, 0)", boxShadow: "0 6px 0 #1e293b" },
    ],
    "premium-glass-sheen": [
      { filter: "brightness(1)", transform: `scale(${s})` },
      { filter: "brightness(1.22)", transform: "scale(1.03) translateY(-2px)", offset: 0.5 },
      { filter: "brightness(1)", transform: `scale(${s})` },
    ],
    "premium-float-badge": [
      { transform: "translateY(0) scale(1)", boxShadow: "0 8px 20px rgba(245,158,11,0.16)" },
      { transform: "translateY(-7px) scale(1.03)", boxShadow: "0 20px 44px rgba(245,158,11,0.38)", offset: 0.5 },
      { transform: `translateY(0) scale(${s})`, boxShadow: "0 8px 20px rgba(245,158,11,0.16)" },
    ],
    "scroll-zoom-reveal": [
      { opacity: 0, transform: "scale(0.84) translateY(24px)" },
      { opacity: 1, transform: `scale(${s}) translateY(0)` },
    ],
    "scroll-slide-left-reveal": [
      { opacity: 0, transform: "translateX(-46px)" },
      { opacity: 1, transform: "translateX(0)" },
    ],
    "scroll-rotate-rise": [
      { opacity: 0, transform: "translateY(34px) rotate(4deg)" },
      { opacity: 1, transform: "translateY(0) rotate(0deg)" },
    ],
    "gesture-shimmer-cta": [
      { transform: "translateY(0) scale(1)", filter: "brightness(1)" },
      { transform: "translateY(-3px) scale(1.05)", filter: "brightness(1.2)", offset: 0.5 },
      { transform: `translateY(0) scale(${s})`, filter: "brightness(1)" },
    ],
    "gesture-wiggle-cta": [
      { transform: "rotate(0deg)" },
      { transform: "rotate(-6deg) scale(1.05)", offset: 0.25 },
      { transform: "rotate(6deg) scale(1.05)", offset: 0.55 },
      { transform: "rotate(-3deg)", offset: 0.8 },
      { transform: "rotate(0deg)" },
    ],
    "layout-glass-lift": [
      { opacity: 0, transform: "scale(0.92) translateY(14px)", filter: "blur(6px)" },
      { opacity: 1, transform: `scale(${s}) translateY(0)`, filter: "blur(0px)" },
    ],
    "layout-bento-hover": [
      { transform: "translateY(0) scale(1)" },
      { transform: "translateY(-5px) scale(1.025)", offset: 0.5 },
      { transform: `translateY(0) scale(${s})` },
    ],
    "adv-kinetic-skew-hover": [
      { transform: "skewX(0deg) translateX(0)" },
      { transform: "skewX(-7deg) translateX(7px)", offset: 0.5 },
      { transform: "skewX(0deg) translateX(0)" },
    ],
    "phys-damped-pendulum": [
      { transform: "rotate(18deg)", transformOrigin: "top center" },
      { transform: "rotate(-12deg)", transformOrigin: "top center", offset: 0.3 },
      { transform: "rotate(7deg)", transformOrigin: "top center", offset: 0.56 },
      { transform: "rotate(-3deg)", transformOrigin: "top center", offset: 0.8 },
      { transform: "rotate(0deg)", transformOrigin: "top center" },
    ],
    "phys-rubber-slingshot": [
      { transform: "translateX(0) scaleX(1)" },
      { transform: "translateX(-22px) scaleX(0.84) scaleY(1.12)", offset: 0.3 },
      { transform: "translateX(14px) scaleX(1.12) scaleY(0.92)", offset: 0.65 },
      { transform: `translateX(0) scale(${s}, ${s})` },
    ],
    "phys-domino-3d": [
      { transform: "perspective(900px) rotateX(78deg)", transformOrigin: "bottom center", opacity: 0.1 },
      { transform: "perspective(900px) rotateX(-10deg)", transformOrigin: "bottom center", opacity: 1, offset: 0.72 },
      { transform: "perspective(900px) rotateX(0deg)", transformOrigin: "bottom center", opacity: 1 },
    ],
    "phys-gravity-squash": [
      { transform: "translateY(-48px) scale(0.92, 1.12)", opacity: 0 },
      { transform: "translateY(4px) scale(1.16, 0.82)", opacity: 1, offset: 0.52 },
      { transform: "translateY(-10px) scale(0.95, 1.06)", opacity: 1, offset: 0.76 },
      { transform: `translateY(0) scale(${s}, ${s})`, opacity: 1 },
    ],
    "aww-yuga-diagonal": [
      { clipPath: "polygon(0 0, 0 0, -25% 100%, -25% 100%)", transform: "skewX(-12deg)", opacity: 0.25 },
      { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", transform: "skewX(0deg)", opacity: 1 },
    ],
    "aww-eco-fluid": [
      { transform: "translateY(44px) scale(0.95)", borderRadius: "42px", opacity: 0 },
      { transform: `translateY(0) scale(${s})`, borderRadius: "14px", opacity: 1 },
    ],
    "aww-shadow-fold": [
      { filter: "brightness(0.32)", transform: "perspective(900px) rotateY(16deg) translateX(-26px)" },
      { filter: "brightness(1)", transform: "perspective(900px) rotateY(0deg) translateX(0)" },
    ],
    "aww-bennett-blocks": [
      { clipPath: "inset(100% 0 0 0)", transform: "scaleY(0.86)", opacity: 0.3 },
      { clipPath: "inset(0 0 0 0)", transform: "scaleY(1)", opacity: 1 },
    ],
    "aww-bot-bubbles": [
      { clipPath: "circle(14% at 50% 88%)", transform: "translateY(28px) scale(0.88)", opacity: 0.2 },
      { clipPath: "circle(85% at 50% 50%)", transform: `translateY(0) scale(${s})`, opacity: 1 },
    ],
    "aww-women-splashes": [
      { clipPath: "circle(10% at 15% 25%)", filter: "saturate(1.7)", opacity: 0.2 },
      { clipPath: "circle(95% at 50% 50%)", filter: "saturate(1)", opacity: 1 },
    ],
    "aww-paul-modules": [
      { opacity: 0, transform: "perspective(800px) scale(0.76) rotateX(-32deg)" },
      { opacity: 1, transform: `perspective(800px) scale(${s}) rotateX(0deg)` },
    ],
    "aww-dissent-zoom": [
      { transform: "scale(1.28)", opacity: 0, filter: "blur(8px)" },
      { transform: "scale(0.94)", opacity: 1, filter: "blur(0px)", offset: 0.62 },
      { transform: `scale(${s})`, opacity: 1, filter: "blur(0px)" },
    ],
    "aww-unleashing-slides": [
      { transform: "translateX(64px) scale(0.94)", opacity: 0 },
      { transform: `translateX(0) scale(${s})`, opacity: 1 },
    ],
    "aww-haritos-flood": [
      { clipPath: "inset(100% 0 0 0 round 40% 40% 0 0)", transform: "translateY(22px)" },
      { clipPath: "inset(0 0 0 0 round 0)", transform: "translateY(0)" },
    ],
    "aww-lions-flip": [
      { transform: "perspective(1100px) rotateY(-82deg)", transformOrigin: "left center", opacity: 0.2 },
      { transform: "perspective(1100px) rotateY(0deg)", transformOrigin: "left center", opacity: 1 },
    ],
    "aww-zes-crystal": [
      { clipPath: "circle(10% at 50% 50%)", transform: "scale(1.22)", filter: "brightness(1.28) saturate(1.4)" },
      { clipPath: "circle(82% at 50% 50%)", transform: `scale(${s})`, filter: "brightness(1) saturate(1)" },
    ],
    "aww-likha-melt": [
      { clipPath: "inset(0 0 100% 0 round 0 0 42% 58%)", transform: "translateY(-18px)" },
      { clipPath: "inset(0 0 0 0 round 0)", transform: "translateY(0)" },
    ],
    "aww-eumray-dissolve": [
      { opacity: 0, filter: "blur(18px) contrast(1.5)", transform: "scale(1.06)" },
      { opacity: 1, filter: "blur(0px) contrast(1)", transform: `scale(${s})` },
    ],
    "aww-homunculus-distort": [
      { transform: "scaleX(1.24) scaleY(0.8) skewX(-14deg)", filter: "blur(4px) hue-rotate(25deg)", opacity: 0.25 },
      { transform: "scaleX(0.9) scaleY(1.1) skewX(8deg)", filter: "blur(1px) hue-rotate(-10deg)", opacity: 0.9, offset: 0.52 },
      { transform: `scale(${s}) skewX(0deg)`, filter: "blur(0px) hue-rotate(0deg)", opacity: 1 },
    ],
    "aww-magnetism": [
      { transform: "scale(0.72) rotate(-6deg)", opacity: 0 },
      { transform: "scale(1.06) rotate(2deg)", opacity: 1, offset: 0.62 },
      { transform: `scale(${s}) rotate(0deg)`, opacity: 1 },
    ],
    "svg-radar-sonar": [
      { boxShadow: "0 0 0 0 rgba(16,185,129,0.55)", transform: "scale(1)" },
      { boxShadow: "0 0 0 18px rgba(16,185,129,0)", transform: "scale(1.04)", offset: 0.6 },
      { boxShadow: "0 0 0 0 rgba(16,185,129,0)", transform: `scale(${s})` },
    ],
    "svg-audio-wave": [
      { transform: "scaleY(1)" },
      { transform: "scaleY(1.12)", offset: 0.25 },
      { transform: "scaleY(0.92)", offset: 0.55 },
      { transform: "scaleY(1.06)", offset: 0.8 },
      { transform: "scaleY(1)" },
    ],
    "svg-shape-morph": [
      { borderRadius: "16px", transform: "rotate(0deg)" },
      { borderRadius: "36% 64% 62% 38% / 44% 38% 62% 56%", transform: "rotate(4deg) scale(1.05)", offset: 0.5 },
      { borderRadius: "16px", transform: "rotate(0deg)" },
    ],
    "svg-circular-gauge": [
      { opacity: 0.35, transform: "scale(0.88) rotate(-14deg)" },
      { opacity: 1, transform: `scale(${s}) rotate(0deg)` },
    ],
    "adv-biometric-scan": [
      { filter: "brightness(1)", boxShadow: "0 0 0 rgba(34,211,238,0)" },
      { filter: "brightness(1.28)", boxShadow: "0 0 24px rgba(34,211,238,0.55)", offset: 0.5 },
      { filter: "brightness(1)", boxShadow: "0 0 0 rgba(34,211,238,0)" },
    ],
    "adv-toast-stack": [
      { transform: "translateY(20px) scale(0.92)", opacity: 0 },
      { transform: "translateY(-3px) scale(1.02)", opacity: 1, offset: 0.7 },
      { transform: `translateY(0) scale(${s})`, opacity: 1 },
    ],
    "adv-hold-confirm": [
      { transform: "scale(1)" },
      { transform: "scale(0.95)", boxShadow: "inset 0 0 0 3px rgba(239,68,68,0.45)", offset: 0.55 },
      { transform: "scale(1.05)", offset: 0.8 },
      { transform: `scale(${s})` },
    ],
    "adv-holo-foil": [
      { transform: "perspective(800px) rotateY(-14deg) rotateX(8deg)", filter: "hue-rotate(0deg)" },
      { transform: "perspective(800px) rotateY(14deg) rotateX(-8deg) scale(1.04)", filter: "hue-rotate(40deg)", offset: 0.5 },
      { transform: `perspective(800px) rotateY(0deg) rotateX(0deg) scale(${s})`, filter: "hue-rotate(0deg)" },
    ],
    "spring-pop": [
      { transform: "scale(0.82)", opacity: 0.45 },
      { transform: "scale(1.08)", opacity: 1, offset: 0.65 },
      { transform: `scale(${s})`, opacity: 1 },
    ],
    "hover-tap-button": [
      { transform: `scale(${s}) translateY(0)` },
      { transform: "scale(1.07) translateY(-3px)", offset: 0.45 },
      { transform: "scale(0.95) translateY(1px)", offset: 0.72 },
      { transform: `scale(${s}) translateY(0)` },
    ],
    "spring-bounce": [
      { transform: "scale(0.85) translateY(10px)" },
      { transform: "scale(1.1) translateY(-6px)", offset: 0.45 },
      { transform: "scale(0.96) translateY(2px)", offset: 0.75 },
      { transform: `scale(${s}) translateY(0)` },
    ],
    "3d-flip": [
      { transform: "perspective(800px) rotateY(0deg)" },
      { transform: "perspective(800px) rotateY(360deg)" },
    ],
    "card-flip-3d": [
      { transform: "perspective(900px) rotateY(0deg)" },
      { transform: "perspective(900px) rotateY(180deg)", offset: 0.5 },
      { transform: "perspective(900px) rotateY(360deg)" },
    ],
    "3d-cube-rotate": [
      { transform: "perspective(800px) rotateX(0deg) rotateY(0deg)" },
      { transform: "perspective(800px) rotateX(22deg) rotateY(180deg)", offset: 0.5 },
      { transform: "perspective(800px) rotateX(0deg) rotateY(360deg)" },
    ],
    "3d-spinning-coin": [
      { transform: "perspective(800px) rotateY(0deg) scale(1)" },
      { transform: "perspective(800px) rotateY(360deg) scale(1.08)", offset: 0.5 },
      { transform: "perspective(800px) rotateY(720deg) scale(1)" },
    ],
    "3d-book-door-open": [
      { transform: "perspective(900px) rotateY(0deg)", transformOrigin: "left center" },
      { transform: "perspective(900px) rotateY(-42deg)", transformOrigin: "left center", offset: 0.5 },
      { transform: "perspective(900px) rotateY(0deg)", transformOrigin: "left center" },
    ],
    "3d-tilt": [
      { transform: "perspective(800px) rotateX(0) rotateY(0)" },
      { transform: "perspective(800px) rotateX(15deg) rotateY(-18deg) scale(1.05)" },
      { transform: `perspective(800px) rotateX(0) rotateY(0) scale(${s})` },
    ],
    "premium-tilt-spotlight": [
      { transform: "perspective(800px) rotateX(0) rotateY(0)" },
      { transform: "perspective(800px) rotateX(-12deg) rotateY(14deg) scale(1.05)" },
      { transform: `perspective(800px) rotateX(0) rotateY(0) scale(${s})` },
    ],
    "3d-holographic-layers": [
      { transform: "perspective(800px) rotateX(0) rotateY(0)", filter: "hue-rotate(0deg)" },
      { transform: "perspective(800px) rotateX(12deg) rotateY(-14deg) scale(1.05)", filter: "hue-rotate(35deg)" },
      { transform: `perspective(800px) rotateX(0) rotateY(0) scale(${s})`, filter: "hue-rotate(0deg)" },
    ],
    "3d-coverflow-carousel": [
      { transform: "perspective(800px) rotateY(-28deg) scale(0.92)" },
      { transform: "perspective(800px) rotateY(0deg) scale(1.06)", offset: 0.5 },
      { transform: `perspective(800px) rotateY(0deg) scale(${s})` },
    ],
    "3d-depth-deck": [
      { transform: "perspective(800px) translateZ(0) translateY(0)" },
      { transform: "perspective(800px) translateY(-8px) scale(1.06) rotate(-2deg)", offset: 0.5 },
      { transform: `perspective(800px) translateY(0) scale(${s}) rotate(0)` },
    ],
    "3d-mechanical-button": [
      { transform: "translateY(0)" },
      { transform: "translateY(5px) scale(0.98)", offset: 0.45 },
      { transform: "translateY(0)" },
    ],
    "3d-isometric-levitate": [
      { transform: "translateY(0)" },
      { transform: "translateY(-8px) scale(1.03)", offset: 0.5 },
      { transform: "translateY(0)" },
    ],
    "blur-in": [
      { filter: "blur(10px)", opacity: 0, transform: "translateY(12px)" },
      { filter: "blur(0)", opacity: 1, transform: `translateY(0) scale(${s})` },
    ],
    "blur-filter-reveal": [
      { filter: "blur(12px)", opacity: 0, transform: "scale(0.94)" },
      { filter: "blur(0)", opacity: 1, transform: `scale(${s})` },
    ],
    "glow-pulse": [
      { boxShadow: `0 0 0 0 color-mix(in srgb, ${accentColor} 55%, transparent)` },
      { boxShadow: `0 0 0 14px color-mix(in srgb, ${accentColor} 0%, transparent)` },
    ],
    "pulse-glow-cta": [
      { boxShadow: `0 0 0 0 color-mix(in srgb, ${accentColor} 55%, transparent)`, transform: "scale(1)" },
      { boxShadow: `0 0 0 14px color-mix(in srgb, ${accentColor} 0%, transparent)`, transform: "scale(1.03)" },
      { boxShadow: `0 0 0 0 color-mix(in srgb, ${accentColor} 0%, transparent)`, transform: `scale(${s})` },
    ],
    "focus-glow-input": [
      { boxShadow: `0 0 0 0 color-mix(in srgb, ${accentColor} 45%, transparent)`, transform: "scale(1)" },
      { boxShadow: `0 0 0 5px color-mix(in srgb, ${accentColor} 30%, transparent)`, transform: "scale(1.02)", offset: 0.5 },
      { boxShadow: `0 0 0 0 color-mix(in srgb, ${accentColor} 0%, transparent)`, transform: `scale(${s})` },
    ],
    "slide-up": [
      { transform: "translateY(24px)", opacity: 0 },
      { transform: `translateY(0) scale(${s})`, opacity: 1 },
    ],
    "clip-path-curtain": [
      { clipPath: "inset(0 100% 0 0)", opacity: 0.4 },
      { clipPath: "inset(0 0% 0 0)", opacity: 1 },
    ],
    "velocity-skew": [
      { transform: "skewX(0deg) translateX(0)" },
      { transform: "skewX(-14deg) translateX(10px)", offset: 0.35 },
      { transform: "skewX(8deg) translateX(-5px)", offset: 0.7 },
      { transform: "skewX(0deg) translateX(0)" },
    ],
    "arc-motion": [
      { transform: "translate(0, 0)" },
      { transform: "translate(10px, -14px) scale(1.04)", offset: 0.5 },
      { transform: "translate(0, 0)" },
    ],
    "orbit-use-time": [
      { transform: "translate(0, 0)" },
      { transform: "translate(8px, -6px)", offset: 0.25 },
      { transform: "translate(0, -10px)", offset: 0.5 },
      { transform: "translate(-8px, -6px)", offset: 0.75 },
      { transform: "translate(0, 0)" },
    ],
    "keyframes-loop": [
      { transform: "scale(1) rotate(0deg)" },
      { transform: "scale(1.08) rotate(-3deg)", offset: 0.33 },
      { transform: "scale(0.96) rotate(3deg)", offset: 0.66 },
      { transform: "scale(1) rotate(0deg)" },
    ],
    "fx-tinder-swipe": [
      { transform: "translateX(0) rotate(0deg)" },
      { transform: "translateX(24px) rotate(8deg)", offset: 0.45 },
      { transform: "translateX(0) rotate(0deg)" },
    ],
    "fx-morph-submit": [
      { transform: "scaleX(1)", borderRadius: "12px" },
      { transform: "scaleX(0.76) scaleY(1.04)", borderRadius: "999px", offset: 0.45 },
      { transform: "scaleX(1.04)", offset: 0.75 },
      { transform: "scaleX(1)" },
    ],
    "magnetic-button": [
      { transform: "translate(0, 0)" },
      { transform: "translate(6px, -4px) scale(1.04)", offset: 0.45 },
      { transform: "translate(-4px, 2px) scale(1.02)", offset: 0.75 },
      { transform: "translate(0, 0)" },
    ],
    "premium-macos-dock": [
      { transform: "scale(1) translateY(0)" },
      { transform: "scale(1.16) translateY(-6px)", offset: 0.5 },
      { transform: "scale(1) translateY(0)" },
    ],
    "premium-dynamic-island": [
      { transform: "scaleX(0.86) scaleY(0.92)" },
      { transform: "scaleX(1.08) scaleY(1.04)", offset: 0.55 },
      { transform: "scale(1)" },
    ],
    "fx-flip-words": [
      { transform: "translateY(14px)", opacity: 0, filter: "blur(5px)" },
      { transform: "translateY(0)", opacity: 1, filter: "blur(0)" },
    ],
    "scroll-text-highlight": [
      { filter: "brightness(0.7)", transform: "scale(0.98)" },
      { filter: "brightness(1.25)", transform: "scale(1.04)", offset: 0.5 },
      { filter: "brightness(1)", transform: "scale(1)" },
    ],
    "slide-over-drawer": [
      { transform: "translateX(28px)", opacity: 0.2 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    "in-view-reveal": [
      { transform: "translateY(22px) scale(0.96)", opacity: 0 },
      { transform: "translateY(0) scale(1)", opacity: 1 },
    ],
    "bento-stagger-reveal": [
      { transform: "translateY(18px) scale(0.94)", opacity: 0 },
      { transform: "translateY(0) scale(1)", opacity: 1 },
    ],
    "skiper-58-text-roll": [
      { transform: "translateY(0)" },
      { transform: "translateY(-8px)", opacity: 0.25, offset: 0.4 },
      { transform: "translateY(8px)", opacity: 0.25, offset: 0.55 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    "skiper-27-rolling-text": [
      { transform: "translateY(18px)", opacity: 0 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    "skiper-31-text-3d": [
      { transform: "perspective(700px) rotateX(60deg) translateY(18px)", opacity: 0 },
      { transform: "perspective(700px) rotateX(0deg) translateY(0)", opacity: 1 },
    ],
    "skiper-17-sticky-rotate": [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(-4deg) translateY(-6px) scale(1.04)", offset: 0.5 },
      { transform: "rotate(0deg) scale(1)" },
    ],
    "skiper-26-theme-circle": [
      { clipPath: "circle(0% at 50% 50%)" },
      { clipPath: "circle(120% at 50% 50%)" },
    ],
    "skiper-vertical-cut": [
      { clipPath: "inset(100% 0 0 0)", transform: "translateY(14px)" },
      { clipPath: "inset(0% 0 0 0)", transform: "translateY(0)" },
    ],
    "skiper-scroll-fade": [
      { opacity: 0, transform: "translateY(22px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    // Layout & Modales
    "animate-presence": [
      { opacity: 1, transform: "scale(1)" },
      { opacity: 0, transform: "scale(0.84) translateY(6px)", offset: 0.45 },
      { opacity: 1, transform: `scale(${s}) translateY(0)` },
    ],
    "layout-switch": [
      { transform: "translateX(0)" },
      { transform: "translateX(12px) scale(0.96)", offset: 0.45 },
      { transform: "translateX(-8px) scale(1.02)", offset: 0.78 },
      { transform: "translateX(0)" },
    ],
    "shared-tabs": [
      { transform: "translateX(-10px)", opacity: 0.7 },
      { transform: "translateX(10px)", opacity: 1, offset: 0.5 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    "expandable-card": [
      { transform: "scale(1)" },
      { transform: "scale(1.12, 1.22)", offset: 0.5 },
      { transform: `scale(${s})` },
    ],
    "poplayout-notifications": [
      { transform: "translateY(-14px) scale(0.9)", opacity: 0 },
      { transform: "translateY(3px) scale(1.03)", opacity: 1, offset: 0.65 },
      { transform: `translateY(0) scale(${s})`, opacity: 1 },
    ],
    "swipe-carousel": [
      { transform: "translateX(0) rotate(0deg)" },
      { transform: "translateX(-18px) rotate(-4deg)", offset: 0.35 },
      { transform: "translateX(14px) rotate(3deg)", offset: 0.72 },
      { transform: "translateX(0) rotate(0deg)" },
    ],
    "lightbox-shared": [
      { transform: "scale(0.68)", opacity: 0.5 },
      { transform: "scale(1.16)", opacity: 1, offset: 0.55 },
      { transform: `scale(${s})`, opacity: 1 },
    ],
    // Gestos & Físicas
    "drag-constraints": [
      { transform: "translate(0, 0)" },
      { transform: "translate(14px, -5px) rotate(4deg)", offset: 0.35 },
      { transform: "translate(-10px, 3px) rotate(-3deg)", offset: 0.7 },
      { transform: "translate(0, 0) rotate(0deg)" },
    ],
    "reorder-list": [
      { transform: "translateY(0) scale(1)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
      { transform: "translateY(-8px) scale(1.06)", boxShadow: "0 10px 20px rgba(0,0,0,0.22)", offset: 0.45 },
      { transform: "translateY(4px) scale(0.98)", offset: 0.78 },
      { transform: "translateY(0) scale(1)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
    ],
    "stagger-cascade": [
      { transform: "translateY(14px)", opacity: 0 },
      { transform: "translateY(-3px)", opacity: 1, offset: 0.65 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    "easing-curves": [
      { transform: "translateX(-14px)" },
      { transform: "translateX(14px)", offset: 0.55 },
      { transform: "translateX(0)" },
    ],
    // Reactivos & SVG
    "scroll-linked": [
      { transform: "translateY(10px) scale(0.92)" },
      { transform: "translateY(-8px) scale(1.06)", offset: 0.55 },
      { transform: `translateY(0) scale(${s})` },
    ],
    "svg-path-draw": [
      { clipPath: "inset(0 100% 0 0)", opacity: 0.3 },
      { clipPath: "inset(0 0% 0 0)", opacity: 1 },
    ],
    "motion-value-drag": [
      { transform: "translateX(0) rotate(0deg)" },
      { transform: "translateX(14px) rotate(10deg)", offset: 0.45 },
      { transform: "translateX(-10px) rotate(-8deg)", offset: 0.78 },
      { transform: "translateX(0) rotate(0deg)" },
    ],
    // Scroll & Transiciones
    "parallax-multilayer": [
      { transform: "translateY(12px) scale(0.94)" },
      { transform: "translateY(-10px) scale(1.06)", offset: 0.55 },
      { transform: `translateY(0) scale(${s})` },
    ],
    "horizontal-scroll-track": [
      { transform: "translateX(16px)" },
      { transform: "translateX(-16px)", offset: 0.55 },
      { transform: "translateX(0)" },
    ],
    "sticky-stack-cards": [
      { transform: "scale(1) translateY(0)" },
      { transform: "scale(0.88) translateY(-9px)", offset: 0.5 },
      { transform: `scale(${s}) translateY(0)` },
    ],
    "page-transitions-spa": [
      { transform: "translateX(-18px)", opacity: 0 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    "filterable-gallery": [
      { transform: "scale(0.72)", opacity: 0.25 },
      { transform: "scale(1.06)", opacity: 1, offset: 0.65 },
      { transform: `scale(${s})`, opacity: 1 },
    ],
    // Premium & UI Physics & Avanzados
    "premium-marquee": [
      { transform: "translateX(0)" },
      { transform: "translateX(-16px)", offset: 0.35 },
      { transform: "translateX(16px)", offset: 0.72 },
      { transform: "translateX(0)" },
    ],
    "premium-before-after": [
      { clipPath: "inset(0 58% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", offset: 0.6 },
      { clipPath: "inset(0 0% 0 0)" },
    ],
    "fx-radial-fab": [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(135deg) scale(1.12)", offset: 0.5 },
      { transform: "rotate(0deg) scale(1)" },
    ],
    "fx-custom-cursor": [
      { transform: "translate(0, 0)" },
      { transform: "translate(8px, -6px) scale(1.06)", offset: 0.35 },
      { transform: "translate(-7px, 5px) scale(0.98)", offset: 0.7 },
      { transform: "translate(0, 0)" },
    ],
    "imperative-timeline": [
      { transform: "translateY(0) rotate(0deg) scale(1)" },
      { transform: "translateY(-8px) rotate(-6deg) scale(1.06)", offset: 0.35 },
      { transform: "translateY(2px) rotate(5deg) scale(0.96)", offset: 0.7 },
      { transform: "translateY(0) rotate(0deg) scale(1)" },
    ],
    "use-cycle-states": [
      { borderRadius: "6px", transform: "scale(1)" },
      { borderRadius: "999px", transform: "scale(1.08, 0.92)", offset: 0.45 },
      { borderRadius: "14px", transform: "scale(0.95, 1.06)", offset: 0.75 },
      { borderRadius: "6px", transform: "scale(1)" },
    ],
    // Skiper UI & Guía Pro
    "skiper-16-sticky-stack": [
      { transform: "scale(1) translateY(0)" },
      { transform: "scale(0.9) translateY(-8px)", offset: 0.5 },
      { transform: "scale(1) translateY(0)" },
    ],
    "skiper-18-cursor-trail": [
      { transform: "translate(-10px, 6px) scale(0.92)", opacity: 0.6 },
      { transform: "translate(10px, -6px) scale(1.06)", opacity: 1, offset: 0.5 },
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
    ],
    "skiper-4-toggle-svg": [
      { transform: "translateX(0) rotate(0deg)" },
      { transform: "translateX(10px) rotate(14deg) scale(1.05)", offset: 0.5 },
      { transform: "translateX(0) rotate(0deg)" },
    ],
    "skiper-drag-snap": [
      { transform: "translate(0, 0)" },
      { transform: "translate(14px, -4px)", offset: 0.4 },
      { transform: "translate(-4px, 1px)", offset: 0.75 },
      { transform: "translate(0, 0)" },
    ],
    "skiper-gradient-card": [
      { transform: "perspective(700px) rotateX(0) rotateY(0)", filter: "brightness(1)" },
      { transform: "perspective(700px) rotateX(10deg) rotateY(-12deg) scale(1.06)", filter: "brightness(1.22)", offset: 0.5 },
      { transform: "perspective(700px) rotateX(0) rotateY(0)", filter: "brightness(1)" },
    ],
    "skiper-1-scrollbar": [
      { clipPath: "inset(0 0 80% 0)" },
      { clipPath: "inset(0 0 0% 0)" },
    ],
    "skiper-20-country-dialog": [
      { transform: "perspective(700px) scale(0.84) rotateX(12deg)", opacity: 0.3 },
      { transform: "perspective(700px) scale(1.04) rotateX(0deg)", opacity: 1, offset: 0.65 },
      { transform: "perspective(700px) scale(1) rotateX(0deg)", opacity: 1 },
    ],
    "skiper-30-oliver-parallax": [
      { transform: "translateY(14px) scale(0.95)" },
      { transform: "translateY(-6px) scale(1.04)", offset: 0.6 },
      { transform: "translateY(0) scale(1)" },
    ],
    "skiper-34-scroll-reveal": [
      { clipPath: "inset(100% 0 0 0)", transform: "translateY(12px)", opacity: 0.3 },
      { clipPath: "inset(0% 0 0 0)", transform: "translateY(0)", opacity: 1 },
    ],
    "skiper-42-morph-icons": [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(180deg) scale(0.72)", offset: 0.5 },
      { transform: "rotate(360deg) scale(1)" },
    ],
    "skiper-50-carousel-3d": [
      { transform: "perspective(800px) rotateY(-30deg) scale(0.9)" },
      { transform: "perspective(800px) rotateY(22deg) scale(1.06)", offset: 0.55 },
      { transform: "perspective(800px) rotateY(0deg) scale(1)" },
    ],
    "skiper-60-side-nav": [
      { transform: "translateX(-22px)", opacity: 0.25 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    "skiper-61-spring-cursor": [
      { transform: "translate(0, 0) scale(1)" },
      { transform: "translate(9px, -6px) scale(1.12)", offset: 0.45 },
      { transform: "translate(-3px, 2px) scale(0.96)", offset: 0.78 },
      { transform: "translate(0, 0) scale(1)" },
    ],
    "skiper-link-001": [
      { transform: "translateY(0)" },
      { transform: "translateY(-4px)", offset: 0.5 },
      { transform: "translateY(0)" },
    ],
    "skiper-link-003": [
      { transform: "translateX(0)" },
      { transform: "translateX(6px)", offset: 0.5 },
      { transform: "translateX(0)" },
    ],
    "skiper-link-004": [
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(1.06) translateY(-2px)", opacity: 0.85, offset: 0.5 },
      { transform: "scale(1)", opacity: 1 },
    ],
    "skiper-link-005": [
      { transform: "skewX(0deg) translateX(0)" },
      { transform: "skewX(-8deg) translateX(5px)", offset: 0.5 },
      { transform: "skewX(0deg) translateX(0)" },
    ],
    "uipro-glassmorphism": [
      { filter: "blur(3px)", opacity: 0.75, transform: "scale(0.96)" },
      { filter: "blur(0px)", opacity: 1, transform: "scale(1.03)", offset: 0.6 },
      { filter: "blur(0px)", opacity: 1, transform: "scale(1)" },
    ],
    "uipro-brutalism": [
      { transform: "translate(0, 0)", boxShadow: "3px 3px 0 rgba(0,0,0,0.45)" },
      { transform: "translate(3px, 3px)", boxShadow: "0px 0px 0 rgba(0,0,0,0.45)", offset: 0.45 },
      { transform: "translate(0, 0)", boxShadow: "3px 3px 0 rgba(0,0,0,0.45)" },
    ],
    "guia-touch-zone": [
      { transform: "scale(1)" },
      { transform: "scale(0.9)", offset: 0.35 },
      { transform: "scale(1.06)", offset: 0.7 },
      { transform: "scale(1)" },
    ],
    "guia-scroll-snap": [
      { transform: "translateY(14px)" },
      { transform: "translateY(-3px)", offset: 0.65 },
      { transform: "translateY(0)" },
    ],
    "guia-preloader-gpu": [
      { clipPath: "inset(0 0 0 100%)", opacity: 0.4 },
      { clipPath: "inset(0 0 0 0%)", opacity: 1 },
    ],
    "text-stagger-hero": [
      { transform: "translateY(14px)", opacity: 0, letterSpacing: "0.08em" },
      { transform: "translateY(0)", opacity: 1, letterSpacing: "0em" },
    ],
    "uipro-landing-preview": [
      { transform: "translateY(10px)", opacity: 0.35 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    "uipro-style-neumorph": [
      { transform: "scale(1)", boxShadow: "-3px -3px 7px rgba(255,255,255,0.45), 3px 3px 7px rgba(0,0,0,0.16)" },
      { transform: "scale(0.96)", boxShadow: "inset 2px 2px 5px rgba(0,0,0,0.18)", offset: 0.5 },
      { transform: "scale(1)", boxShadow: "-3px -3px 7px rgba(255,255,255,0.45), 3px 3px 7px rgba(0,0,0,0.16)" },
    ],
  };

  if (presets[effectId]) return presets[effectId];
  if (effectId.startsWith("uipro-landing-")) return presets["uipro-landing-preview"];
  if (effectId.startsWith("uipro-color-")) return presets["hover-tap-button"];
  if (effectId === "uipro-style-2" || effectId === "ref-design-2") return presets["uipro-style-neumorph"];
  if (effectId === "uipro-style-3" || effectId === "ref-design-1") return presets["uipro-glassmorphism"];
  if (effectId === "uipro-style-4" || effectId === "ref-design-3") return presets["uipro-brutalism"];
  if (effectId.startsWith("uipro-style-") || effectId.startsWith("ref-design-") || effectId.startsWith("ref-iface-")) {
    return presets["in-view-reveal"];
  }
  return null;
}

function attachAdaptedBehavior(el, effectId, durationSec, baseScale, extra = {}) {
  const cleanups = [];
  const computed = window.getComputedStyle(el);
  const origPos = el.style.position;
  const origDisplay = el.style.display;
  const origOverflow = el.style.overflow;
  const origTransform = el.style.transform;
  const origTransition = el.style.transition;
  const origAccentVar = el.style.getPropertyValue("--ms-fx-accent");
  const accentColor = getElementAccentColor(el);
  el.style.setProperty("--ms-fx-accent", accentColor);
  if (computed.display === "inline") {
    el.style.display = "inline-block";
    cleanups.push(() => {
      el.style.display = origDisplay;
    });
  }
  cleanups.push(() => {
    if (origAccentVar) el.style.setProperty("--ms-fx-accent", origAccentVar);
    else el.style.removeProperty("--ms-fx-accent");
  });

  if (extra.palette) {
    const p = extra.palette;
    const origBg = el.style.backgroundColor;
    const origColor = el.style.color;
    const origBorder = el.style.borderColor;
    if (extra.targetKind === "boton") {
      el.style.backgroundColor = p.cta;
      el.style.color = "#ffffff";
      el.style.borderColor = p.primary;
    } else if (extra.targetKind === "letra" || extra.targetKind === "numero") {
      el.style.color = p.primary;
    } else {
      el.style.backgroundColor = p.bg;
      el.style.color = p.text;
      el.style.borderColor = p.border;
    }
    cleanups.push(() => {
      el.style.backgroundColor = origBg;
      el.style.color = origColor;
      el.style.borderColor = origBorder;
    });
    CLEANUP_MAP.set(el, () => cleanups.forEach((fn) => fn()));
    return;
  }

  const ensureRelative = () => {
    if (computed.position === "static") {
      el.style.position = "relative";
      cleanups.push(() => {
        el.style.position = origPos;
      });
    }
  };

  // 1. Border Beam adapted to element's border-radius & own color
  if (effectId === "fx-border-beam") {
    ensureRelative();
    const wrap = document.createElement("span");
    wrap.className = "__ms-fx-layer";
    const radius = computed.borderRadius || "12px";
    Object.assign(wrap.style, {
      position: "absolute",
      inset: "-2px",
      borderRadius: radius,
      padding: "2px",
      pointerEvents: "none",
      overflow: "hidden",
      WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
      WebkitMaskComposite: "xor",
      maskComposite: "exclude",
      zIndex: "3",
    });
    const spinner = document.createElement("span");
    Object.assign(spinner.style, {
      position: "absolute",
      inset: "-120%",
      background: "conic-gradient(transparent 60%, var(--ms-fx-accent, currentColor), rgba(255,255,255,0.9), transparent)",
      animation: "__msSpinBeam 2.4s linear infinite",
    });
    wrap.appendChild(spinner);
    el.appendChild(wrap);
    cleanups.push(() => wrap.remove());
  }

  // 2. Shiny / Shimmer sweep adapted to element (preserves original button colors)
  else if (effectId === "fx-shiny-text" && extra.targetKind === "letra") {
    const origBgImg = el.style.backgroundImage;
    const origBgSize = el.style.backgroundSize;
    const origBgClip = el.style.backgroundClip;
    const origWebkitClip = el.style.webkitBackgroundClip;
    const origWebkitFill = el.style.webkitTextFillColor;
    const origAnim = el.style.animation;
    const baseColor = computed.color || "#0a0a0a";
    el.style.backgroundImage = `linear-gradient(110deg, ${baseColor} 35%, rgba(255,255,255,0.95) 50%, ${baseColor} 65%)`;
    el.style.backgroundSize = "240% 100%";
    el.style.backgroundClip = "text";
    el.style.webkitBackgroundClip = "text";
    el.style.webkitTextFillColor = "transparent";
    el.style.animation = "__msShinyText 2.2s linear infinite";
    cleanups.push(() => {
      el.style.backgroundImage = origBgImg;
      el.style.backgroundSize = origBgSize;
      el.style.backgroundClip = origBgClip;
      el.style.webkitBackgroundClip = origWebkitClip;
      el.style.webkitTextFillColor = origWebkitFill;
      el.style.animation = origAnim;
    });
  } else if (effectId === "fx-meteor-shower") {
    ensureRelative();
    el.style.overflow = "hidden";
    const layer = document.createElement("span");
    layer.className = "__ms-fx-layer";
    Object.assign(layer.style, {
      position: "absolute",
      inset: "0",
      pointerEvents: "none",
      overflow: "hidden",
      borderRadius: computed.borderRadius || "12px",
      zIndex: "2",
    });
    const positions = [
      { top: "12%", left: "8%", delay: "0s" },
      { top: "28%", left: "34%", delay: "0.55s" },
      { top: "8%", left: "58%", delay: "1.1s" },
      { top: "48%", left: "18%", delay: "1.65s" },
    ];
    positions.forEach((pos) => {
      const m = document.createElement("span");
      Object.assign(m.style, {
        position: "absolute",
        top: pos.top,
        left: pos.left,
        width: "54px",
        height: "2px",
        borderRadius: "99px",
        background: "linear-gradient(90deg, rgba(255,255,255,0.95), var(--ms-fx-accent, currentColor), transparent)",
        animation: `__msMeteor 2.2s linear ${pos.delay} infinite`,
      });
      layer.appendChild(m);
    });
    el.appendChild(layer);
    cleanups.push(() => {
      layer.remove();
      el.style.overflow = origOverflow;
    });
  } else if (
    effectId === "fx-shiny-text" ||
    effectId === "premium-skeleton-gpu" ||
    effectId === "fx-aurora-bg"
  ) {
    ensureRelative();
    el.style.overflow = "hidden";
    const beam = document.createElement("span");
    beam.className = "__ms-fx-layer";
    Object.assign(beam.style, {
      position: "absolute",
      top: "0",
      bottom: "0",
      left: "0",
      width: effectId === "fx-aurora-bg" ? "65%" : "45%",
      background:
        effectId === "fx-aurora-bg"
          ? "linear-gradient(110deg, transparent, rgba(255,255,255,0.28), color-mix(in srgb, var(--ms-fx-accent, currentColor) 22%, rgba(255,255,255,0.22)), transparent)"
          : "linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent)",
      pointerEvents: "none",
      animation: effectId === "fx-aurora-bg" ? "__msShimmer 3s ease-in-out infinite" : "__msShimmer 2.1s ease-in-out infinite",
      zIndex: "2",
    });
    el.appendChild(beam);
    cleanups.push(() => {
      beam.remove();
      el.style.overflow = origOverflow;
    });
  }

  // 4. Pulse glow CTA (inherits button's own color)
  else if (effectId === "pulse-glow-cta" || effectId === "glow-pulse" || effectId === "focus-glow-input") {
    el.classList.add("__ms-adapted-pulse");
    cleanups.push(() => el.classList.remove("__ms-adapted-pulse"));
  }

  // 5. Isometric levitate
  else if (effectId === "3d-isometric-levitate") {
    el.classList.add("__ms-adapted-levitate");
    cleanups.push(() => el.classList.remove("__ms-adapted-levitate"));
  }

  // 6. 3D Mechanical Button / Neo-Brutalism (tactile press, no color override)
  else if (
    effectId === "3d-mechanical-button" ||
    effectId === "uipro-brutalism" ||
    effectId === "ref-design-3" ||
    effectId === "uipro-style-4"
  ) {
    el.classList.add("__ms-adapted-mech");
    cleanups.push(() => el.classList.remove("__ms-adapted-mech"));
  }

  // 6a. Neumorphism tactile relief (preserves element colors)
  else if (effectId === "ref-design-2" || effectId === "uipro-style-2") {
    el.classList.add("__ms-adapted-neumorph");
    cleanups.push(() => el.classList.remove("__ms-adapted-neumorph"));
  }

  // 6b-0. Relleno de color al hover («Ver mi historia») y subrayado que crece (opciones / menú)
  else if (HOVER_CLASS_FX[effectId]) {
    const spec = HOVER_CLASS_FX[effectId];
    el.classList.add(spec.cls);
    if (spec.origin) el.style.setProperty("--ms-underline-origin", spec.origin);
    cleanups.push(() => {
      el.classList.remove(spec.cls, "__ms-force");
      if (spec.origin) el.style.removeProperty("--ms-underline-origin");
    });
  }

  // 6b. Skiper40 Links & Glassmorphism (functional hover/blur without forcing colors)
  else if (effectId.startsWith("skiper-link-")) {
    const origTextDec = el.style.textDecoration;
    const origOffset = el.style.textUnderlineOffset;
    el.style.transition = "transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease";
    const onEnter = () => {
      el.style.transform = "translateY(-2px)";
      el.style.textDecoration = "underline";
      el.style.textUnderlineOffset = "4px";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
      el.style.textDecoration = origTextDec;
      el.style.textUnderlineOffset = origOffset;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      onLeave();
      el.style.transition = origTransition;
    });
  } else if (
    effectId === "uipro-glassmorphism" ||
    effectId === "ref-design-1" ||
    effectId === "uipro-style-3"
  ) {
    const origBackdrop = el.style.backdropFilter;
    const origShadow = el.style.boxShadow;
    el.style.backdropFilter = "blur(12px)";
    el.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 24px rgba(0,0,0,0.08)";
    cleanups.push(() => {
      el.style.backdropFilter = origBackdrop;
      el.style.boxShadow = origShadow;
    });
  }

  // 6c. Morph submit / Dynamic Island (elastic pill compression on click/hover)
  else if (effectId === "fx-morph-submit" || effectId === "premium-dynamic-island") {
    const origRadius = el.style.borderRadius;
    el.style.transition = "transform 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), border-radius 0.24s ease";
    const onEnter = () => {
      el.style.transform = "scaleX(1.04) scaleY(1.02)";
      el.style.borderRadius = "999px";
    };
    const onDown = () => {
      el.style.transform = "scaleX(0.9) scaleY(0.96)";
    };
    const onUp = () => {
      el.style.transform = "scaleX(1.03) scaleY(1.02)";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
      el.style.borderRadius = origRadius;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mousedown", onDown);
    el.addEventListener("mouseup", onUp);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mousedown", onDown);
      el.removeEventListener("mouseup", onUp);
      el.removeEventListener("mouseleave", onLeave);
      onLeave();
      el.style.transition = origTransition;
    });
  }

  // 7. Ripple on click
  else if (effectId === "fx-ripple-button") {
    ensureRelative();
    el.style.overflow = "hidden";
    const onClick = (e) => spawnRipple(el, e.clientX, e.clientY);
    el.addEventListener("click", onClick);
    cleanups.push(() => {
      el.removeEventListener("click", onClick);
      el.style.overflow = origOverflow;
    });
  }

  // 8. Confetti on click
  else if (effectId === "fx-confetti-button") {
    ensureRelative();
    const onClick = () => spawnConfetti(el);
    el.addEventListener("click", onClick);
    cleanups.push(() => el.removeEventListener("click", onClick));
  }

  // 9. Magnetic cursor pull
  else if (effectId === "magnetic-button" || effectId === "fx-custom-cursor") {
    el.style.transition = "transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)";
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 18;
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 14;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`;
    };
    const onLeave = () => {
      el.style.transform = origTransform;
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  }

  // 10. Interactive 3D Tilt + Spotlight
  else if (
    effectId === "premium-tilt-spotlight" ||
    effectId === "3d-tilt" ||
    effectId === "3d-holographic-layers" ||
    effectId === "fx-spotlight-grid"
  ) {
    ensureRelative();
    el.style.transition = "transform 0.14s ease-out";
    const spot = document.createElement("span");
    spot.className = "__ms-fx-layer";
    Object.assign(spot.style, {
      position: "absolute",
      inset: "0",
      borderRadius: computed.borderRadius || "12px",
      pointerEvents: "none",
      opacity: "0",
      transition: "opacity 0.2s ease",
      zIndex: "2",
    });
    el.appendChild(spot);
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 18;
      const ry = (px - 0.5) * 20;
      el.style.transform = `perspective(700px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(1.04)`;
      spot.style.opacity = "1";
      spot.style.background = `radial-gradient(circle 110px at ${Math.round(px * 100)}% ${Math.round(py * 100)}%, rgba(255,255,255,0.28), transparent 75%)`;
    };
    const onLeave = () => {
      el.style.transform = origTransform;
      spot.style.opacity = "0";
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      spot.remove();
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  }

  // 11. Hover/Tap Elastic button
  else if (
    effectId === "hover-tap-button" ||
    effectId === "spring-pop" ||
    effectId === "spring-bounce" ||
    effectId === "premium-macos-dock"
  ) {
    el.style.transition = "transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)";
    const onEnter = () => {
      el.style.transform = "scale(1.07) translateY(-2px)";
    };
    const onDown = () => {
      el.style.transform = "scale(0.94) translateY(1px)";
    };
    const onUp = () => {
      el.style.transform = "scale(1.05) translateY(-2px)";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mousedown", onDown);
    el.addEventListener("mouseup", onUp);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mousedown", onDown);
      el.removeEventListener("mouseup", onUp);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  }

  // 11a. Specific interactive behaviors matching their thumbnails
  else if (effectId === "use-cycle-states") {
    const origRadius = el.style.borderRadius;
    let step = 0;
    el.style.transition = "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), border-radius 0.25s ease";
    const applyStep = () => {
      step = (step + 1) % 3;
      if (step === 1) {
        el.style.borderRadius = "999px";
        el.style.transform = "scale(1.06, 0.94)";
      } else if (step === 2) {
        el.style.borderRadius = "14px";
        el.style.transform = "scale(0.96, 1.05) rotate(-2deg)";
      } else {
        el.style.borderRadius = origRadius;
        el.style.transform = origTransform;
      }
    };
    el.addEventListener("click", applyStep);
    cleanups.push(() => {
      el.removeEventListener("click", applyStep);
      el.style.borderRadius = origRadius;
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  } else if (effectId === "expandable-card") {
    const origShadow = el.style.boxShadow;
    el.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease";
    const onEnter = () => {
      el.style.transform = "scale(1.045)";
      el.style.boxShadow = "0 18px 40px rgba(0, 0, 0, 0.18)";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
      el.style.boxShadow = origShadow;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      onLeave();
      el.style.transition = origTransition;
    });
  } else if (effectId === "3d-book-door-open") {
    const origOrigin = el.style.transformOrigin;
    el.style.transformOrigin = "left center";
    el.style.transition = "transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)";
    const onEnter = () => {
      el.style.transform = "perspective(900px) rotateY(-28deg)";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.transformOrigin = origOrigin;
      el.style.transition = origTransition;
    });
  } else if (effectId === "fx-radial-fab") {
    el.style.transition = "transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)";
    const onEnter = () => {
      el.style.transform = "rotate(12deg) scale(1.08)";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  }

  // 11a. Sistema de Diseño Completo ("Mis Diseños" con designSystem)
  else if (extra?.designSystem) {
    const ds = extra.designSystem;
    const snap = {
      fontFamily: el.style.fontFamily,
      fontWeight: el.style.fontWeight,
      letterSpacing: el.style.letterSpacing,
      background: el.style.background,
      color: el.style.color,
      border: el.style.border,
      borderRadius: el.style.borderRadius,
      boxShadow: el.style.boxShadow,
      backdropFilter: el.style.backdropFilter,
      transition: el.style.transition,
      transform: el.style.transform,
    };
    if (ds.fontFamily) el.style.fontFamily = ds.fontFamily;
    if (ds.fontWeight) el.style.fontWeight = ds.fontWeight;
    if (ds.letterSpacing) el.style.letterSpacing = ds.letterSpacing;
    if (ds.background) el.style.background = ds.background;
    if (ds.textColor) el.style.color = ds.textColor;
    if (ds.border) el.style.border = ds.border;
    if (ds.borderRadius) el.style.borderRadius = ds.borderRadius;
    if (ds.boxShadow) el.style.boxShadow = ds.boxShadow;
    if (ds.backdropFilter && ds.backdropFilter !== "none") el.style.backdropFilter = ds.backdropFilter;
    if (ds.transition) el.style.transition = ds.transition;
    const onEnter = () => {
      if (ds.hoverTransform) el.style.transform = ds.hoverTransform;
      if (ds.hoverShadow) el.style.boxShadow = ds.hoverShadow;
    };
    const onLeave = () => {
      el.style.transform = snap.transform;
      el.style.boxShadow = ds.boxShadow || snap.boxShadow;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      Object.assign(el.style, snap);
    });
  } else if (effectId === "fx-text-gradient-flow") {
    const origBg = el.style.backgroundImage;
    const origSize = el.style.backgroundSize;
    const origClip = el.style.webkitBackgroundClip;
    const origColor = el.style.color;
    const origAnim = el.style.animation;
    el.style.backgroundImage = "linear-gradient(90deg, #38bdf8, #818cf8, #ec4899, #f59e0b, #38bdf8)";
    el.style.backgroundSize = "300% 100%";
    el.style.webkitBackgroundClip = "text";
    el.style.backgroundClip = "text";
    el.style.color = "transparent";
    el.style.animation = "__msGradientFlow 3.5s linear infinite";
    cleanups.push(() => {
      el.style.backgroundImage = origBg;
      el.style.backgroundSize = origSize;
      el.style.webkitBackgroundClip = origClip;
      el.style.color = origColor;
      el.style.animation = origAnim;
    });
  } else if (effectId === "fx-text-neon-flicker") {
    const origAnim = el.style.animation;
    const origShadow = el.style.textShadow;
    el.style.textShadow = "0 0 8px #38bdf8, 0 0 22px rgba(56,189,248,0.65)";
    el.style.animation = "__msNeonFlicker 3.2s infinite";
    cleanups.push(() => {
      el.style.animation = origAnim;
      el.style.textShadow = origShadow;
    });
  } else if (effectId === "fx-ambient-halo" || effectId === "fx-radar-pulse") {
    const origAnim = el.style.animation;
    el.style.animation = effectId === "fx-ambient-halo" ? "__msAmbientHalo 3.2s ease-in-out infinite" : "__msRadarPulse 2.1s ease-out infinite";
    cleanups.push(() => {
      el.style.animation = origAnim;
    });
  } else if (effectId === "fx-mesh-liquid") {
    const origBg = el.style.background;
    const origSize = el.style.backgroundSize;
    const origAnim = el.style.animation;
    el.style.background = "linear-gradient(125deg, #0ea5e9, #6366f1, #ec4899, #f59e0b)";
    el.style.backgroundSize = "300% 300%";
    el.style.animation = "__msAurora 6s ease-in-out infinite";
    cleanups.push(() => {
      el.style.background = origBg;
      el.style.backgroundSize = origSize;
      el.style.animation = origAnim;
    });
  } else if (effectId === "fx-conic-rainbow-border") {
    const origPos = el.style.position;
    if (computed.position === "static") el.style.position = "relative";
    const wrap = document.createElement("span");
    wrap.className = "__ms-fx-layer";
    Object.assign(wrap.style, {
      position: "absolute",
      inset: "-2px",
      borderRadius: computed.borderRadius || "14px",
      padding: "2px",
      pointerEvents: "none",
      overflow: "hidden",
      WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
      WebkitMaskComposite: "xor",
      maskComposite: "exclude",
      zIndex: "3",
    });
    const spin = document.createElement("span");
    Object.assign(spin.style, {
      position: "absolute",
      inset: "-120%",
      background: "conic-gradient(#38bdf8, #818cf8, #ec4899, #f59e0b, #10b981, #38bdf8)",
      animation: "__msSpinBeam 2.6s linear infinite",
    });
    wrap.appendChild(spin);
    el.appendChild(wrap);
    cleanups.push(() => {
      wrap.remove();
      el.style.position = origPos;
    });
  } else if (effectId === "fx-prism-holo" || effectId === "fx-laser-scanline") {
    const origPos = el.style.position;
    const origOverflow = el.style.overflow;
    if (computed.position === "static") el.style.position = "relative";
    el.style.overflow = "hidden";
    const layer = document.createElement("span");
    layer.className = "__ms-fx-layer";
    if (effectId === "fx-prism-holo") {
      Object.assign(layer.style, {
        position: "absolute",
        inset: "0",
        background: "linear-gradient(115deg, transparent 22%, rgba(56,189,248,0.32) 42%, rgba(236,72,153,0.34) 52%, rgba(250,204,21,0.28) 62%, transparent 78%)",
        pointerEvents: "none",
        animation: "__msShimmer 2.8s ease-in-out infinite",
        zIndex: "3",
      });
    } else {
      Object.assign(layer.style, {
        position: "absolute",
        left: "0",
        right: "0",
        top: "0",
        height: "3px",
        background: "linear-gradient(90deg, transparent, #38bdf8, #ffffff, #38bdf8, transparent)",
        boxShadow: "0 0 14px #38bdf8",
        pointerEvents: "none",
        animation: "__msLaserScan 2.2s linear infinite",
        zIndex: "3",
      });
    }
    el.appendChild(layer);
    cleanups.push(() => {
      layer.remove();
      el.style.overflow = origOverflow;
      el.style.position = origPos;
    });
  } else if (effectId === "fx-iridescent-glass") {
    const origBg = el.style.background;
    const origBorder = el.style.border;
    const origShadow = el.style.boxShadow;
    const origBackdrop = el.style.backdropFilter;
    el.style.backdropFilter = "blur(16px) saturate(150%)";
    el.style.background = "linear-gradient(135deg, rgba(255,255,255,0.22), rgba(168,85,247,0.14), rgba(56,189,248,0.16))";
    el.style.border = "1px solid rgba(255,255,255,0.36)";
    el.style.boxShadow = "0 14px 36px rgba(15,23,42,0.18), inset 0 1px 0 rgba(255,255,255,0.45)";
    cleanups.push(() => {
      el.style.background = origBg;
      el.style.border = origBorder;
      el.style.boxShadow = origShadow;
      el.style.backdropFilter = origBackdrop;
    });
  } else if (effectId === "fx-spring-levitate" || effectId === "img-png-float-3d") {
    const origAnim = el.style.animation;
    el.style.animation = effectId === "img-png-float-3d" ? "__msPngFloat 3.4s ease-in-out infinite" : "__msLevitate 2.8s ease-in-out infinite";
    cleanups.push(() => {
      el.style.animation = origAnim;
    });
  } else if (effectId === "img-png-drop-glow") {
    const origAnim = el.style.animation;
    const origTrans = el.style.transition;
    el.style.transition = "transform 0.28s ease, filter 0.28s ease";
    el.style.animation = "__msPngGlowPulse 2.8s ease-in-out infinite";
    cleanups.push(() => {
      el.style.animation = origAnim;
      el.style.transition = origTrans;
    });
  } else if (effectId === "img-png-sticker-pop") {
    const origFilter = el.style.filter;
    const origTrans = el.style.transition;
    el.style.filter = "drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(0 10px 18px rgba(0,0,0,0.22))";
    el.style.transition = "transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)";
    const onEnter = () => { el.style.transform = "scale(1.07) rotate(-3deg)"; };
    const onLeave = () => { el.style.transform = origTransform; };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.style.filter = origFilter;
      el.style.transform = origTransform;
      el.style.transition = origTrans;
    });
  } else if (effectId === "img-png-tilt-pop") {
    el.style.transition = "transform 0.16s ease-out";
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -16;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 16;
      el.style.transform = `perspective(800px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(1.04)`;
    };
    const onLeave = () => { el.style.transform = origTransform; };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  } else if (effectId === "fx-magnetic-pull-pro") {
    el.style.transition = "transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)";
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.26;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.26;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`;
    };
    const onLeave = () => { el.style.transform = origTransform; };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.transition = origTransition;
    });
  } else if (effectId === "fx-liquid-morph-blob") {
    const origAnim = el.style.animation;
    el.style.animation = "__msLiquidBlob 5.5s ease-in-out infinite";
    cleanups.push(() => { el.style.animation = origAnim; });
  } else if (effectId.startsWith("taste-fx-")) {
    const fxId = effectId.replace("taste-fx-", "");
    const origPos = el.style.position;
    const origIso = el.style.isolation;
    const origOverflow = el.style.overflow;
    if (computed.position === "static") el.style.position = "relative";
    el.style.isolation = "isolate";
    el.style.overflow = "hidden";
    const ctrl = mountCanvasShader(
      el,
      fxId,
      extra.tastePalette || { bg: "#090d16", accent: "#38bdf8", ink: "#f8fafc" }
    );
    cleanups.push(() => {
      ctrl.destroy();
      el.style.position = origPos;
      el.style.isolation = origIso;
      el.style.overflow = origOverflow;
    });
  } else if (effectId.startsWith("taste-bg-")) {
    const cls = `fxbg-${effectId.replace("taste-bg-", "")}`;
    el.classList.add(cls);
    cleanups.push(() => el.classList.remove(cls));
  } else if (effectId === "3d-orbit-float" || effectId === "reactive-breathing-scale" || effectId === "reactive-pendulum-sway") {
    const origAnim = el.style.animation;
    el.style.animation =
      effectId === "3d-orbit-float"
        ? "__ms3dOrbit 4.2s ease-in-out infinite"
        : effectId === "reactive-breathing-scale"
          ? "__msBreathe 2.8s ease-in-out infinite"
          : "__msPendulum 3.2s ease-in-out infinite";
    cleanups.push(() => { el.style.animation = origAnim; });
  } else if (effectId === "3d-extrude-press" || effectId === "premium-float-badge" || effectId === "layout-bento-hover") {
    const origShadow = el.style.boxShadow;
    el.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease";
    if (effectId === "3d-extrude-press") el.style.boxShadow = "0 6px 0 #1e293b, 0 12px 24px rgba(15,23,42,0.2)";
    const onEnter = () => {
      if (effectId === "3d-extrude-press") {
        el.style.transform = "translate(-3px, -5px)";
        el.style.boxShadow = "4px 10px 0 #1e293b, 0 18px 34px rgba(15,23,42,0.28)";
      } else if (effectId === "premium-float-badge") {
        el.style.transform = "translateY(-7px) scale(1.02)";
        el.style.boxShadow = "0 20px 44px rgba(245,158,11,0.34)";
      } else {
        el.style.transform = "translateY(-5px) scale(1.02)";
        el.style.boxShadow = "0 18px 38px rgba(15,23,42,0.18)";
      }
    };
    const onLeave = () => {
      el.style.transform = origTransform;
      el.style.boxShadow = effectId === "3d-extrude-press" ? "0 6px 0 #1e293b, 0 12px 24px rgba(15,23,42,0.2)" : origShadow;
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.boxShadow = origShadow;
      el.style.transition = origTransition;
    });
  } else if (effectId === "premium-spotlight-border") {
    const origBgImg = el.style.backgroundImage;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.backgroundImage = `radial-gradient(circle 150px at ${x}px ${y}px, rgba(245,175,49,0.28), transparent 72%)`;
    };
    const onLeave = () => { el.style.backgroundImage = origBgImg; };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      el.style.backgroundImage = origBgImg;
    });
  } else if (effectId === "fx-tactile-press-glow") {
    const origShadow = el.style.boxShadow;
    el.style.transition = "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease";
    const onEnter = () => { el.style.transform = "translateY(-3px) scale(1.03)"; el.style.boxShadow = "0 14px 28px rgba(99,102,241,0.36)"; };
    const onDown = () => { el.style.transform = "translateY(1px) scale(0.96)"; };
    const onLeave = () => { el.style.transform = origTransform; el.style.boxShadow = origShadow; };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mousedown", onDown);
    el.addEventListener("mouseup", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mousedown", onDown);
      el.removeEventListener("mouseup", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.boxShadow = origShadow;
      el.style.transition = origTransition;
    });
  }

  // 11b. Persistent elevation + smooth hover for UI styles & reference layouts
  else if (
    effectId.startsWith("uipro-style-") ||
    effectId.startsWith("ref-design-") ||
    effectId.startsWith("ref-iface-") ||
    effectId.startsWith("uipro-landing-")
  ) {
    const origShadow = el.style.boxShadow;
    el.style.transition = "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease";
    el.style.boxShadow = "0 10px 28px rgba(0, 0, 0, 0.10)";
    const onEnter = () => {
      el.style.transform = "translateY(-4px) scale(1.015)";
      el.style.boxShadow = "0 16px 36px rgba(0, 0, 0, 0.16)";
    };
    const onLeave = () => {
      el.style.transform = origTransform;
      el.style.boxShadow = "0 10px 28px rgba(0, 0, 0, 0.10)";
    };
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    cleanups.push(() => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.style.transform = origTransform;
      el.style.boxShadow = origShadow;
      el.style.transition = origTransition;
    });
  }

  // 12. Default hover replay for any other Motion or Animate.css effect
  else {
    const onEnter = () => {
      runElementEffect(el, effectId, durationSec, baseScale, { persist: false });
    };
    el.addEventListener("mouseenter", onEnter);
    cleanups.push(() => el.removeEventListener("mouseenter", onEnter));
  }

  if (cleanups.length > 0) {
    CLEANUP_MAP.set(el, () => cleanups.forEach((fn) => fn()));
  }
}

export function runElementEffect(
  el,
  effectId,
  durationSec = 0.7,
  baseScale = 1,
  options = {}
) {
  if (!el || !effectId) return;
  const { persist = false, palette = null, targetKind = "boton", designSystem = null, tastePalette = null } = options;
  ensureFxStyles(el.ownerDocument || document);

  // Studio FX (nuevas entradas, transiciones y bucles): keyframes compartidos con bridge.js
  const studioFx = getStudioFx(effectId);
  if (studioFx) {
    if (persist) {
      cleanupElementEffect(el);
      CLEANUP_MAP.set(el, playStudioFx(el, studioFx, durationSec));
    } else {
      playStudioFx(el, studioFx, durationSec, { once: true });
    }
    return;
  }

  if (persist) {
    cleanupElementEffect(el);
    attachAdaptedBehavior(el, effectId, durationSec, baseScale, { palette, targetKind, designSystem, tastePalette });
  }

  const dur = Math.max(220, Math.round(durationSec * 1000));

  if (effectId === "text-scramble" || effectId === "fx-text-scramble") {
    cancelTextJob(el);
    const nodes = getSafeTextNodes(el, 3);
    if (nodes.length === 0) return;
    const originals = nodes.map((n) => n.nodeValue || "");
    const start = performance.now();
    let rafId = 0;
    const restore = () => {
      if (rafId) cancelAnimationFrame(rafId);
      nodes.forEach((n, idx) => { n.nodeValue = originals[idx]; });
    };
    ACTIVE_TEXT_JOBS.set(el, restore);
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      nodes.forEach((n, idx) => {
        const orig = originals[idx];
        const reveal = Math.floor(orig.length * p);
        n.nodeValue = orig
          .split("")
          .map((c, i) => (/\s/.test(c) || i < reveal ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
          .join("");
      });
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        restore();
        ACTIVE_TEXT_JOBS.delete(el);
      }
    };
    rafId = requestAnimationFrame(tick);
    return;
  }

  if (effectId === "text-typewriter" || effectId === "fx-typewriter") {
    cancelTextJob(el);
    const nodes = getSafeTextNodes(el, 3);
    if (nodes.length === 0) return;
    const originals = nodes.map((n) => n.nodeValue || "");
    const start = performance.now();
    let rafId = 0;
    const restore = () => {
      if (rafId) cancelAnimationFrame(rafId);
      nodes.forEach((n, idx) => { n.nodeValue = originals[idx]; });
    };
    ACTIVE_TEXT_JOBS.set(el, restore);
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      nodes.forEach((n, idx) => {
        const orig = originals[idx];
        n.nodeValue = orig.slice(0, Math.max(1, Math.round(orig.length * p)));
      });
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        restore();
        ACTIVE_TEXT_JOBS.delete(el);
      }
    };
    rafId = requestAnimationFrame(tick);
    return;
  }

  if (effectId === "kpi-count" || effectId === "animated-kpi-counter") {
    cancelTextJob(el);
    const nodes = getSafeTextNodes(el, 4).filter((n) => /\d+/.test(n.nodeValue || ""));
    if (nodes.length === 0) {
      el.animate(getKeyframes("spring-pop", baseScale), { duration: dur, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      return;
    }
    const originals = nodes.map((n) => n.nodeValue || "");
    const targets = originals.map((raw) => {
      const m = raw.replace(/,/g, "").match(/\d+/);
      return m ? Number(m[0]) : 0;
    });
    const start = performance.now();
    let rafId = 0;
    const restore = () => {
      if (rafId) cancelAnimationFrame(rafId);
      nodes.forEach((n, idx) => { n.nodeValue = originals[idx]; });
    };
    ACTIVE_TEXT_JOBS.set(el, restore);
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      nodes.forEach((n, idx) => {
        const val = Math.round(targets[idx] * eased).toLocaleString("es-PE");
        n.nodeValue = originals[idx].replace(/[\d,.]+/, val);
      });
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        restore();
        ACTIVE_TEXT_JOBS.delete(el);
      }
    };
    rafId = requestAnimationFrame(tick);
    return;
  }

  const OVERLAY_ONLY_EFFECTS = new Set([
    "fx-border-beam",
    "fx-shiny-text",
    "fx-text-gradient-flow",
    "fx-text-neon-flicker",
    "fx-aurora-bg",
    "fx-mesh-liquid",
    "fx-ambient-halo",
    "fx-radar-pulse",
    "fx-conic-rainbow-border",
    "fx-prism-holo",
    "fx-laser-scanline",
    "fx-iridescent-glass",
    "fx-meteor-shower",
    "fx-spotlight-grid",
    "fx-spring-levitate",
    "fx-liquid-morph-blob",
    "img-png-drop-glow",
    "img-png-float-3d",
    "premium-skeleton-gpu",
    "fx-ripple-button",
    "fx-confetti-button",
    "uipro-glassmorphism",
    "ref-design-1",
    "uipro-style-3",
    "ref-design-2",
    "uipro-style-2",
    "ref-design-3",
    "uipro-style-4",
    "uipro-brutalism",
    "3d-isometric-levitate",
    "pulse-glow-cta",
    "glow-pulse",
    "focus-glow-input",
  ]);

  if (HOVER_CLASS_FX[effectId]) {
    if (persist) return;
    // Vista previa: muestra el estado hover un momento y lo devuelve como estaba.
    const spec = HOVER_CLASS_FX[effectId];
    const had = el.classList.contains(spec.cls);
    if (!had) {
      el.classList.add(spec.cls);
      if (spec.origin) el.style.setProperty("--ms-underline-origin", spec.origin);
    }
    el.classList.add("__ms-force");
    setTimeout(() => {
      el.classList.remove("__ms-force");
      if (!had) {
        el.classList.remove(spec.cls);
        if (spec.origin) el.style.removeProperty("--ms-underline-origin");
      }
    }, dur + 500);
    return;
  }

  if (effectId === "fx-ripple-button") {
    spawnRipple(el);
    if (persist) return;
  } else if (effectId === "fx-confetti-button") {
    spawnConfetti(el);
    if (persist) return;
  }

  if (persist && (palette || designSystem || OVERLAY_ONLY_EFFECTS.has(effectId))) {
    return;
  }

  // Transient visual overlay previews when persist === false (so palette previews show the real effect!)
  if (!persist) {
    const computed = window.getComputedStyle(el);
    const accentColor = getElementAccentColor(el);
    el.style.setProperty("--ms-fx-accent", accentColor);

    if (effectId === "fx-border-beam") {
      const origPos = el.style.position;
      if (computed.position === "static") el.style.position = "relative";
      const wrap = document.createElement("span");
      wrap.className = "__ms-fx-layer";
      Object.assign(wrap.style, {
        position: "absolute",
        inset: "-2px",
        borderRadius: computed.borderRadius || "8px",
        padding: "2px",
        pointerEvents: "none",
        overflow: "hidden",
        WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
        zIndex: "4",
      });
      const spinner = document.createElement("span");
      Object.assign(spinner.style, {
        position: "absolute",
        inset: "-120%",
        background: "conic-gradient(transparent 55%, var(--ms-fx-accent, currentColor), rgba(255,255,255,0.95), transparent)",
        animation: "__msSpinBeam 1s linear forwards",
      });
      wrap.appendChild(spinner);
      el.appendChild(wrap);
      setTimeout(() => {
        wrap.remove();
        if (computed.position === "static") el.style.position = origPos;
      }, 1050);
      return;
    }

    if (
      effectId === "fx-shiny-text" ||
      effectId === "premium-skeleton-gpu" ||
      effectId === "fx-aurora-bg" ||
      effectId === "fx-meteor-shower" ||
      effectId === "fx-spotlight-grid"
    ) {
      const origPos = el.style.position;
      const origOverflow = el.style.overflow;
      if (computed.position === "static") el.style.position = "relative";
      el.style.overflow = "hidden";
      const beam = document.createElement("span");
      beam.className = "__ms-fx-layer";
      Object.assign(beam.style, {
        position: "absolute",
        top: "0",
        bottom: "0",
        left: "0",
        width: effectId === "fx-aurora-bg" ? "70%" : "50%",
        background:
          effectId === "fx-spotlight-grid"
            ? "radial-gradient(circle, rgba(255,255,255,0.7) 0%, transparent 72%)"
            : "linear-gradient(105deg, transparent, rgba(255,255,255,0.65), transparent)",
        pointerEvents: "none",
        animation: "__msShimmer 0.95s ease-in-out forwards",
        zIndex: "4",
      });
      el.appendChild(beam);
      setTimeout(() => {
        beam.remove();
        el.style.overflow = origOverflow;
        if (computed.position === "static") el.style.position = origPos;
      }, 1000);
      return;
    }
  }

  if (effectId.startsWith("animate__")) {
    el.style.setProperty("--animate-duration", `${dur}ms`);
    el.classList.remove("animate__animated", effectId);
    void el.offsetWidth;
    el.classList.add("animate__animated", effectId);
    el.addEventListener(
      "animationend",
      () => el.classList.remove("animate__animated", effectId),
      { once: true }
    );
    return;
  }

  const accentColor = getElementAccentColor(el);
  const frames = getKeyframes(effectId, baseScale, accentColor);
  if (!frames) {
    // Fallback visible: ningún efecto recomendado se queda "sin hacer nada".
    el.animate(
      [
        { transform: `scale(${baseScale})`, filter: "brightness(1)", boxShadow: "0 0 0 0 transparent", offset: 0 },
        { transform: `scale(${baseScale * 1.06}) translateY(-3px)`, filter: "brightness(1.14)", boxShadow: `0 10px 26px ${accentColor}55`, offset: 0.5 },
        { transform: `scale(${baseScale})`, filter: "brightness(1)", boxShadow: "0 0 0 0 transparent", offset: 1 },
      ],
      { duration: dur, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
    return;
  }
  el.animate(frames, {
    duration: dur,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  });
}
