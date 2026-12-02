// Carga diferida (lazy) de Three.js: 0 KB y 0 ms al abrir el mapa en Vista 2D.
const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
let loadPromise = null;

export function loadThree() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.THREE) return Promise.resolve(window.THREE);
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = THREE_CDN;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('THREE unavailable')));
    script.onerror = () => {
      loadPromise = null;
      reject(new Error('No se pudo cargar Three.js'));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}
