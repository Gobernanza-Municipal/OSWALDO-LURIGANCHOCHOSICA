/**
 * Studio FX: animaciones, transiciones y efectos nuevos para el editor (Playground).
 *
 * Cada efecto se define con keyframes de Web Animations API (serializables), así el MISMO dato sirve para:
 *  - la Página interactiva (runElementEffect),
 *  - la página conectada por URL (se envía a bridge.js dentro de `play-effect`),
 *  - la miniatura animada del panel izquierdo,
 *  - y el código copiable.
 *
 * Las partes `transform` se reproducen con `composite: "add"` (ver playStudioFx), así no borran
 * los cambios de posición, tamaño o rotación que el usuario ya hizo sobre el elemento.
 */

export const STUDIO_FX_CATEGORIES = [
  { id: "studio-entradas", label: "★ Nuevas Entradas" },
  { id: "studio-transiciones", label: "★ Nuevas Transiciones" },
  { id: "studio-bucle", label: "★ Efectos en Bucle" },
  { id: "studio-texto", label: "★ Texto Studio FX" },
  { id: "studio-imagen", label: "★ Imagen Studio FX" },
];

const ALL = ["boton", "letra", "numero", "imagen", "tarjeta", "scroll"];
const BLOCKS = ["boton", "imagen", "tarjeta", "scroll"];
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const SMOOTH = "cubic-bezier(0.22, 1, 0.36, 1)";
const SINE = "ease-in-out";

const RAW = [
  // ---------- Entradas (una vez + al hacer scroll) ----------
  {
    id: "studio-rise-blur", category: "studio-entradas", title: "Subir con desenfoque", kinds: ALL, sample: "Subir",
    description: "Aparece subiendo desde abajo mientras se enfoca. Ideal para títulos y tarjetas.",
    frames: [
      { opacity: 0, transform: "translateY(30px)", filter: "blur(10px)" },
      { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" },
    ],
  },
  {
    id: "studio-zoom-far", category: "studio-entradas", title: "Zoom desde lejos", kinds: ALL, sample: "Zoom",
    description: "Entra desde un tamaño grande y difuminado hasta su lugar.",
    frames: [
      { opacity: 0, transform: "scale(1.35)", filter: "blur(6px)" },
      { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
    ],
  },
  {
    id: "studio-flip-up", category: "studio-entradas", title: "Volteo 3D hacia arriba", kinds: BLOCKS.concat("letra"), sample: "Flip",
    description: "Gira en el eje X con perspectiva, como una carta que se levanta.",
    frames: [
      { opacity: 0, transform: "perspective(800px) rotateX(80deg)" },
      { opacity: 1, transform: "perspective(800px) rotateX(0deg)" },
    ],
    easing: SPRING,
  },
  {
    id: "studio-swing-in", category: "studio-entradas", title: "Balanceo de entrada", kinds: ALL, sample: "Swing",
    description: "Entra desde la izquierda con un pequeño balanceo y rebote final.",
    frames: [
      { opacity: 0, transform: "translateX(-40px) rotate(-12deg)" },
      { opacity: 1, transform: "translateX(6px) rotate(3deg)", offset: 0.7 },
      { opacity: 1, transform: "translateX(0px) rotate(0deg)" },
    ],
  },
  {
    id: "studio-elastic-drop", category: "studio-entradas", title: "Caída elástica", kinds: ALL, sample: "Caída",
    description: "Cae desde arriba y rebota dos veces antes de quedarse quieto.",
    frames: [
      { opacity: 0, transform: "translateY(-60px)" },
      { opacity: 1, transform: "translateY(0px)", offset: 0.5 },
      { transform: "translateY(-14px)", offset: 0.68 },
      { transform: "translateY(0px)", offset: 0.82 },
      { transform: "translateY(-4px)", offset: 0.92 },
      { opacity: 1, transform: "translateY(0px)" },
    ],
    easing: "ease-out",
  },
  {
    id: "studio-curtain-down", category: "studio-entradas", title: "Cortina hacia abajo", kinds: ALL, sample: "Cortina",
    description: "Se revela de arriba hacia abajo con una máscara (clip-path).",
    frames: [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }],
  },
  {
    id: "studio-diagonal-wipe", category: "studio-entradas", title: "Barrido diagonal", kinds: BLOCKS.concat("letra"), sample: "Wipe",
    description: "Revela el elemento con un corte diagonal de izquierda a derecha.",
    frames: [
      { clipPath: "polygon(0 0, 0 0, 0 100%, 0 100%)" },
      { clipPath: "polygon(0 0, 130% 0, 100% 100%, 0 100%)" },
    ],
  },
  {
    id: "studio-circle-reveal", category: "studio-entradas", title: "Revelado circular", kinds: BLOCKS, sample: "Círculo",
    description: "Un círculo crece desde el centro y descubre el contenido.",
    frames: [{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }],
  },
  {
    id: "studio-roll-in", category: "studio-entradas", title: "Rodar hacia dentro", kinds: ["boton", "imagen", "tarjeta"], sample: "Rodar",
    description: "Entra rodando desde la izquierda.",
    frames: [
      { opacity: 0, transform: "translateX(-120%) rotate(-120deg)" },
      { opacity: 1, transform: "translateX(0%) rotate(0deg)" },
    ],
  },
  {
    id: "studio-skew-slide", category: "studio-entradas", title: "Deslizar inclinado", kinds: ALL, sample: "Skew",
    description: "Llega desde la derecha inclinado y se endereza.",
    frames: [
      { opacity: 0, transform: "translateX(60px) skewX(-15deg)" },
      { opacity: 1, transform: "translateX(-4px) skewX(3deg)", offset: 0.75 },
      { opacity: 1, transform: "translateX(0px) skewX(0deg)" },
    ],
  },
  {
    id: "studio-unfold-left", category: "studio-entradas", title: "Desplegar como puerta", kinds: BLOCKS, sample: "Puerta",
    description: "Se abre como una puerta con bisagra a la izquierda.",
    frames: [
      { opacity: 0, transform: "perspective(900px) rotateY(-90deg)", transformOrigin: "left center" },
      { opacity: 1, transform: "perspective(900px) rotateY(0deg)", transformOrigin: "left center" },
    ],
  },
  {
    id: "studio-glitch-in", category: "studio-entradas", title: "Entrada glitch", kinds: ALL, sample: "Glitch",
    description: "Aparece con saltos digitales y separación de color.",
    frames: [
      { opacity: 0, transform: "translateX(-8px)", filter: "hue-rotate(90deg) saturate(3)" },
      { opacity: 1, transform: "translateX(6px) skewX(8deg)", offset: 0.25 },
      { opacity: 0.4, transform: "translateX(-4px)", offset: 0.4 },
      { opacity: 1, transform: "translateX(3px) skewX(-4deg)", offset: 0.6 },
      { opacity: 1, transform: "translateX(0px)", filter: "hue-rotate(0deg) saturate(1)" },
    ],
    easing: "steps(1, end)",
    stepped: true,
  },

  // ---------- Transiciones (cambio de estado, vuelve a su lugar) ----------
  {
    id: "studio-morph-squash", category: "studio-transiciones", title: "Aplastar y estirar", kinds: ALL, sample: "Squash",
    description: "Transición tipo dibujo animado: se aplasta, se estira y vuelve.",
    frames: [
      { transform: "scale(1, 1)" },
      { transform: "scale(1.25, 0.75)", offset: 0.3 },
      { transform: "scale(0.85, 1.15)", offset: 0.55 },
      { transform: "scale(1.05, 0.95)", offset: 0.78 },
      { transform: "scale(1, 1)" },
    ],
  },
  {
    id: "studio-slide-swap", category: "studio-transiciones", title: "Salir y volver (swap)", kinds: ALL, sample: "Swap",
    description: "Sale por la izquierda y vuelve a entrar por la derecha, como un cambio de slide.",
    frames: [
      { opacity: 1, transform: "translateX(0px)" },
      { opacity: 0, transform: "translateX(-40px)", offset: 0.45 },
      { opacity: 0, transform: "translateX(40px)", offset: 0.55 },
      { opacity: 1, transform: "translateX(0px)" },
    ],
  },
  {
    id: "studio-page-turn", category: "studio-transiciones", title: "Pasar página", kinds: BLOCKS, sample: "Página",
    description: "Gira como una página de libro y vuelve con el nuevo contenido.",
    frames: [
      { transform: "perspective(900px) rotateY(0deg)", transformOrigin: "left center" },
      { transform: "perspective(900px) rotateY(-88deg)", offset: 0.5, transformOrigin: "left center" },
      { transform: "perspective(900px) rotateY(0deg)", transformOrigin: "left center" },
    ],
  },
  {
    id: "studio-blur-swap", category: "studio-transiciones", title: "Desenfoque cruzado", kinds: ALL, sample: "Blur",
    description: "Se desenfoca y vuelve a enfocar, ideal para cambiar textos o imágenes.",
    frames: [
      { filter: "blur(0px)", opacity: 1, transform: "scale(1)" },
      { filter: "blur(12px)", opacity: 0.3, transform: "scale(0.96)", offset: 0.5 },
      { filter: "blur(0px)", opacity: 1, transform: "scale(1)" },
    ],
  },
  {
    id: "studio-spin-swap", category: "studio-transiciones", title: "Giro con encogimiento", kinds: ["boton", "imagen", "tarjeta", "numero"], sample: "Spin",
    description: "Da una vuelta completa encogiéndose a la mitad del giro.",
    frames: [
      { transform: "rotate(0deg) scale(1)" },
      { transform: "rotate(180deg) scale(0.6)", offset: 0.5 },
      { transform: "rotate(360deg) scale(1)" },
    ],
  },
  {
    id: "studio-lift-drop", category: "studio-transiciones", title: "Levantar y soltar", kinds: BLOCKS, sample: "Lift",
    description: "Se eleva con sombra profunda y vuelve a apoyarse.",
    frames: [
      { transform: "translateY(0px)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
      { transform: "translateY(-18px)", boxShadow: "0 24px 40px rgba(0,0,0,0.25)", offset: 0.45 },
      { transform: "translateY(0px)", boxShadow: "0 0 0 rgba(0,0,0,0)" },
    ],
  },
  {
    id: "studio-shutter", category: "studio-transiciones", title: "Obturador", kinds: BLOCKS.concat("letra"), sample: "Shutter",
    description: "Se cierra al centro como un obturador y se vuelve a abrir.",
    frames: [
      { clipPath: "inset(0 0% 0 0%)" },
      { clipPath: "inset(0 50% 0 50%)", offset: 0.5 },
      { clipPath: "inset(0 0% 0 0%)" },
    ],
  },
  {
    id: "studio-color-flash", category: "studio-transiciones", title: "Destello de color", kinds: ALL, sample: "Flash",
    description: "Un destello de brillo y saturación para marcar un cambio.",
    frames: [
      { filter: "brightness(1) saturate(1)" },
      { filter: "brightness(1.6) saturate(1.8)", offset: 0.35 },
      { filter: "brightness(1) saturate(1)" },
    ],
  },

  // ---------- Efectos en bucle (se quedan activos) ----------
  {
    id: "studio-float-loop", category: "studio-bucle", title: "Flotar suave", kinds: BLOCKS.concat("numero"), sample: "Flotar", loop: true, loopMs: 3200,
    description: "Sube y baja suavemente sin parar.",
    frames: [{ transform: "translateY(0px)" }, { transform: "translateY(-8px)", offset: 0.5 }, { transform: "translateY(0px)" }],
    easing: SINE,
  },
  {
    id: "studio-breathe-loop", category: "studio-bucle", title: "Respirar", kinds: ALL, sample: "Respira", loop: true, loopMs: 2800,
    description: "Crece y se encoge muy poco, como si respirara.",
    frames: [{ transform: "scale(1)" }, { transform: "scale(1.045)", offset: 0.5 }, { transform: "scale(1)" }],
    easing: SINE,
  },
  {
    id: "studio-heartbeat-loop", category: "studio-bucle", title: "Latido", kinds: ["boton", "numero", "imagen", "tarjeta"], sample: "Latido", loop: true, loopMs: 1500,
    description: "Doble pulso como un corazón. Perfecto para CTAs.",
    frames: [
      { transform: "scale(1)" },
      { transform: "scale(1.12)", offset: 0.14 },
      { transform: "scale(1)", offset: 0.28 },
      { transform: "scale(1.08)", offset: 0.42 },
      { transform: "scale(1)", offset: 0.7 },
      { transform: "scale(1)" },
    ],
  },
  {
    id: "studio-wobble-loop", category: "studio-bucle", title: "Balanceo continuo", kinds: ALL, sample: "Wobble", loop: true, loopMs: 2400,
    description: "Se inclina a un lado y al otro, suave y constante.",
    frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(-3deg)", offset: 0.25 }, { transform: "rotate(3deg)", offset: 0.75 }, { transform: "rotate(0deg)" }],
    easing: SINE,
  },
  {
    id: "studio-glow-loop", category: "studio-bucle", title: "Aura brillante", kinds: ["boton", "tarjeta", "imagen"], sample: "Aura", loop: true, loopMs: 2200,
    description: "Un halo de luz de color que pulsa alrededor del elemento.",
    frames: [
      { boxShadow: "0 0 0 0 rgba(99,102,241,0.0)" },
      { boxShadow: "0 0 24px 6px rgba(99,102,241,0.55)", offset: 0.5 },
      { boxShadow: "0 0 0 0 rgba(99,102,241,0.0)" },
    ],
    easing: SINE,
  },
  {
    id: "studio-hue-loop", category: "studio-bucle", title: "Ciclo arcoíris", kinds: ["boton", "imagen", "tarjeta", "scroll"], sample: "Hue", loop: true, loopMs: 6000,
    description: "Recorre todos los colores del arcoíris sin parar.",
    frames: [{ filter: "hue-rotate(0deg)" }, { filter: "hue-rotate(360deg)" }],
    easing: "linear",
  },
  {
    id: "studio-attention-shake", category: "studio-bucle", title: "Llamar la atención", kinds: ["boton", "numero", "imagen"], sample: "Shake", loop: true, loopMs: 3000,
    description: "Se sacude cada pocos segundos para atraer la mirada.",
    frames: [
      { transform: "translateX(0px)" },
      { transform: "translateX(-6px) rotate(-2deg)", offset: 0.04 },
      { transform: "translateX(6px) rotate(2deg)", offset: 0.08 },
      { transform: "translateX(-4px)", offset: 0.12 },
      { transform: "translateX(4px)", offset: 0.16 },
      { transform: "translateX(0px)", offset: 0.2 },
      { transform: "translateX(0px)" },
    ],
    easing: "linear",
  },
  {
    id: "studio-orbit-loop", category: "studio-bucle", title: "Órbita pequeña", kinds: ["boton", "imagen", "tarjeta"], sample: "Órbita", loop: true, loopMs: 4000,
    description: "Describe un pequeño círculo, como si orbitara.",
    frames: [
      { transform: "translate(0px, -6px)" },
      { transform: "translate(6px, 0px)", offset: 0.25 },
      { transform: "translate(0px, 6px)", offset: 0.5 },
      { transform: "translate(-6px, 0px)", offset: 0.75 },
      { transform: "translate(0px, -6px)" },
    ],
    easing: "linear",
  },
  {
    id: "studio-tada-loop", category: "studio-bucle", title: "¡Tada! repetido", kinds: ["boton", "numero", "imagen", "tarjeta"], sample: "Tada", loop: true, loopMs: 3200,
    description: "Crece, se sacude y vuelve. Se repite con una pausa.",
    frames: [
      { transform: "scale(1) rotate(0deg)" },
      { transform: "scale(0.92) rotate(-3deg)", offset: 0.06 },
      { transform: "scale(1.1) rotate(3deg)", offset: 0.12 },
      { transform: "scale(1.1) rotate(-3deg)", offset: 0.18 },
      { transform: "scale(1.1) rotate(3deg)", offset: 0.24 },
      { transform: "scale(1) rotate(0deg)", offset: 0.32 },
      { transform: "scale(1) rotate(0deg)" },
    ],
  },
  {
    id: "studio-swing-hang", category: "studio-bucle", title: "Colgando (péndulo)", kinds: ["imagen", "tarjeta", "boton"], sample: "Péndulo", loop: true, loopMs: 2600,
    description: "Se balancea como un cartel colgado desde arriba.",
    frames: [
      { transform: "rotate(5deg)", transformOrigin: "top center" },
      { transform: "rotate(-5deg)", offset: 0.5, transformOrigin: "top center" },
      { transform: "rotate(5deg)", transformOrigin: "top center" },
    ],
    easing: SINE,
  },

  // ---------- Texto ----------
  {
    id: "studio-text-neon", category: "studio-texto", title: "Neón pulsante", kinds: ["letra", "numero", "boton"], sample: "Neón", loop: true, loopMs: 2000,
    description: "El texto brilla como un letrero de neón.",
    frames: [
      { textShadow: "0 0 2px rgba(56,189,248,0.4)" },
      { textShadow: "0 0 8px #38bdf8, 0 0 20px rgba(56,189,248,0.8)", offset: 0.5 },
      { textShadow: "0 0 2px rgba(56,189,248,0.4)" },
    ],
    easing: SINE,
  },
  {
    id: "studio-text-rainbow", category: "studio-texto", title: "Color arcoíris", kinds: ["letra", "numero"], sample: "Color", loop: true, loopMs: 5000,
    description: "El color del texto recorre una paleta vibrante.",
    frames: [
      { color: "#ef4444" }, { color: "#f59e0b", offset: 0.2 }, { color: "#22c55e", offset: 0.4 },
      { color: "#06b6d4", offset: 0.6 }, { color: "#8b5cf6", offset: 0.8 }, { color: "#ef4444" },
    ],
    easing: "linear",
  },
  {
    id: "studio-text-spread", category: "studio-texto", title: "Letras que se abren", kinds: ["letra", "numero", "boton"], sample: "Abrir",
    description: "El espacio entre letras se abre desde muy junto hasta normal.",
    frames: [
      { letterSpacing: "-0.4em", opacity: 0 },
      { letterSpacing: "0.12em", opacity: 1, offset: 0.7 },
      { letterSpacing: "0em", opacity: 1 },
    ],
  },
  {
    id: "studio-text-underline", category: "studio-texto", title: "Subrayado que crece", kinds: ["letra", "boton"], sample: "Subraya",
    description: "Una línea de color se dibuja debajo del texto.",
    frames: [
      { backgroundImage: "linear-gradient(currentColor, currentColor)", backgroundRepeat: "no-repeat", backgroundPosition: "0 100%", backgroundSize: "0% 3px" },
      { backgroundImage: "linear-gradient(currentColor, currentColor)", backgroundRepeat: "no-repeat", backgroundPosition: "0 100%", backgroundSize: "100% 3px" },
    ],
    keepEnd: true,
  },
  {
    id: "studio-text-bounce", category: "studio-texto", title: "Salto de título", kinds: ["letra", "numero"], sample: "Salto",
    description: "El texto salta con fuerza y cae con rebote.",
    frames: [
      { transform: "translateY(0px) scale(1)" },
      { transform: "translateY(-16px) scale(1.04, 0.96)", offset: 0.35 },
      { transform: "translateY(0px) scale(1.06, 0.92)", offset: 0.6 },
      { transform: "translateY(-4px) scale(1)", offset: 0.8 },
      { transform: "translateY(0px) scale(1)" },
    ],
  },

  // ---------- Imagen ----------
  {
    id: "studio-img-kenburns-loop", category: "studio-imagen", title: "Ken Burns en bucle", kinds: ["imagen", "tarjeta", "scroll"], sample: "Ken", loop: true, loopMs: 12000,
    description: "Zoom y desplazamiento lento y continuo, estilo documental.",
    frames: [
      { transform: "scale(1) translate(0px, 0px)" },
      { transform: "scale(1.1) translate(-10px, -6px)", offset: 0.5 },
      { transform: "scale(1) translate(0px, 0px)" },
    ],
    easing: SINE,
  },
  {
    id: "studio-img-develop", category: "studio-imagen", title: "Revelado de foto", kinds: ["imagen", "tarjeta"], sample: "Foto",
    description: "La imagen pasa de blanco y negro sobreexpuesto a color, como una foto revelándose.",
    frames: [
      { filter: "grayscale(1) brightness(1.8) contrast(0.6)", opacity: 0.4 },
      { filter: "grayscale(0) brightness(1) contrast(1)", opacity: 1 },
    ],
  },
  {
    id: "studio-img-pixel-in", category: "studio-imagen", title: "Enfoque por pasos", kinds: ["imagen", "tarjeta"], sample: "Pixel",
    description: "Pasa de muy borroso a nítido en saltos, como una imagen cargando.",
    frames: [
      { filter: "blur(16px)" }, { filter: "blur(10px)", offset: 0.25 }, { filter: "blur(5px)", offset: 0.5 },
      { filter: "blur(2px)", offset: 0.75 }, { filter: "blur(0px)" },
    ],
    easing: "steps(4, end)",
  },
  {
    id: "studio-img-tilt-loop", category: "studio-imagen", title: "Inclinación 3D en bucle", kinds: ["imagen", "tarjeta"], sample: "Tilt", loop: true, loopMs: 5000,
    description: "La imagen se inclina en 3D lentamente de un lado a otro.",
    frames: [
      { transform: "perspective(700px) rotateY(-10deg) rotateX(4deg)" },
      { transform: "perspective(700px) rotateY(10deg) rotateX(-4deg)", offset: 0.5 },
      { transform: "perspective(700px) rotateY(-10deg) rotateX(4deg)" },
    ],
    easing: SINE,
  },
  {
    id: "studio-img-shadow-pop", category: "studio-imagen", title: "PNG con sombra que salta", kinds: ["imagen"], sample: "Pop",
    description: "Un PNG se eleva con sombra proyectada siguiendo su silueta.",
    frames: [
      { transform: "translateY(0px)", filter: "drop-shadow(0 0 0 rgba(0,0,0,0))" },
      { transform: "translateY(-12px)", filter: "drop-shadow(0 18px 14px rgba(0,0,0,0.35))", offset: 0.5 },
      { transform: "translateY(0px)", filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.2))" },
    ],
    keepEnd: true,
  },
];

function buildCode(fx) {
  const frames = JSON.stringify(fx.frames, null, 2);
  const opts = fx.loop
    ? `{ duration: ${fx.loopMs}, iterations: Infinity, easing: "${fx.easing || SMOOTH}" }`
    : `{ duration: 700, easing: "${fx.easing || SMOOTH}"${fx.keepEnd ? ', fill: "forwards"' : ""} }`;
  return `// ${fx.title} — Web Animations API (sin dependencias)
const el = document.querySelector(".mi-elemento");
el.animate(${frames}, ${opts});`;
}

export const STUDIO_FX_DATA = RAW.map((fx) => ({
  id: fx.id,
  category: fx.category,
  tag: fx.loop ? "Bucle" : fx.category === "studio-transiciones" ? "Transición" : "Entrada",
  api: "element.animate()",
  title: fx.title,
  description: fx.description,
  sample: fx.sample,
  replayable: true,
  reactCode: buildCode(fx),
  jsCode: buildCode(fx),
  studioFx: {
    frames: fx.frames,
    easing: fx.easing || SMOOTH,
    loop: Boolean(fx.loop),
    loopMs: fx.loopMs || 0,
    keepEnd: Boolean(fx.keepEnd),
    kinds: fx.kinds,
  },
}));

const BY_ID = new Map(STUDIO_FX_DATA.map((e) => [e.id, e.studioFx]));

export function getStudioFx(effectId) {
  return BY_ID.get(effectId) || null;
}

/**
 * Reproduce un Studio FX sobre `el`.
 * Separa las partes `transform` (compuestas con "add" para respetar mover/tamaño/rotación del usuario)
 * del resto de propiedades. Devuelve una función que cancela la animación.
 */
export function playStudioFx(el, fx, durationSec = 0.7, { replay = false, once = false } = {}) {
  if (!el || !fx || typeof el.animate !== "function") return () => {};
  if (replay && fx.loop) return () => {}; // un bucle ya está corriendo; el scroll no lo duplica
  const dur = fx.loop
    ? Math.round(fx.loopMs * Math.max(0.4, Math.min(2.5, (durationSec || 0.7) / 0.7)))
    : Math.max(220, Math.round((durationSec || 0.7) * 1000));
  const tf = [];
  const rest = [];
  fx.frames.forEach((f) => {
    const { transform, offset, ...others } = f;
    if (transform !== undefined) tf.push(offset !== undefined ? { transform, offset } : { transform });
    if (Object.keys(others).length) rest.push(offset !== undefined ? { ...others, offset } : others);
  });
  const opts = {
    duration: dur,
    easing: fx.easing,
    iterations: fx.loop && !once ? Infinity : 1,
    fill: fx.keepEnd ? "forwards" : "none",
  };
  const anims = [];
  try {
    if (tf.length >= 2) anims.push(el.animate(tf, { ...opts, composite: "add" }));
  } catch {
    if (tf.length >= 2) anims.push(el.animate(tf, opts));
  }
  if (rest.length >= 2) anims.push(el.animate(rest, opts));
  anims.forEach((a) => {
    a.id = "ms-studio-fx";
  });
  return () => anims.forEach((a) => a.cancel());
}
