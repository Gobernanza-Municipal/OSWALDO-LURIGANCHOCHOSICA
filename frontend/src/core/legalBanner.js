import { AUTHOR_SIGNATURE, LEGAL_VERSIONS } from '/shared/index.js';

const STORAGE_KEY = `ov_tech_notice_${LEGAL_VERSIONS.privacy}`;
let bannerMounted = false;

export function printAuthorSignature() {
  console.log(
    `%c🏛️ Sistema Desarrollado por ${AUTHOR_SIGNATURE}`,
    'color: #0284c7; font-weight: bold;'
  );
}

export function initLegalBanner() {
  if (bannerMounted) return;
  bannerMounted = true;
  printAuthorSignature();

  try {
    if (localStorage.getItem(STORAGE_KEY) === 'ack') return;
  } catch {
    return;
  }

  const banner = document.createElement('aside');
  banner.id = 'cookie-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Aviso de almacenamiento técnico y privacidad');
  banner.className = 'fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-4xl rounded-2xl border border-white/15 bg-bosque/95 p-4 text-white shadow-2xl backdrop-blur sm:flex sm:items-center sm:justify-between sm:gap-5 sm:px-5';
  banner.innerHTML = `
    <p class="text-xs leading-relaxed text-white/90 sm:text-sm">
      Este portal utiliza almacenamiento técnico necesario en tu navegador para recordar tus preferencias de navegación (sin rastreadores publicitarios). Consulta nuestra
      <a href="legal.html#privacidad" class="font-semibold text-oro-light underline hover:text-white">Política de Privacidad</a>,
      <a href="legal.html#cookies" class="font-semibold text-oro-light underline hover:text-white">Cookies Técnicas</a> y
      <a href="legal.html#arco" class="font-semibold text-oro-light underline hover:text-white">Derechos ARCO</a>.
    </p>
    <div class="mt-3 flex shrink-0 items-center gap-3 sm:mt-0">
      <a href="legal.html#terminos" class="inline-flex min-h-[44px] items-center rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10">Centro Legal</a>
      <button type="button" id="cookie-ack" class="inline-flex min-h-[44px] items-center rounded-full bg-oro-light px-5 py-2 text-xs font-bold text-bosque transition-colors hover:bg-white">Entendido</button>
    </div>
  `;

  document.body.appendChild(banner);
  banner.querySelector('#cookie-ack')?.addEventListener('click', () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'ack');
    } catch {
      /* almacenamiento restringido */
    }
    banner.remove();
  });
}
