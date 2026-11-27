import { esc } from '/shared/index.js';
import { bindDialogLightDismiss } from './dialog.js';

function resolveEmbed(url) {
  if (!url) return null;
  if (url.endsWith('.mp4') || url.endsWith('.webm')) {
    return { src: url, vertical: false, isVideoFile: true };
  }
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      return { src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1&rel=0`, vertical: false };
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return { src: `https://www.youtube-nocookie.com${u.pathname}?autoplay=1&rel=0`, vertical: false };
      if (u.pathname.startsWith('/shorts/')) return { src: `https://www.youtube-nocookie.com/embed/${u.pathname.split('/')[2]}?autoplay=1&rel=0`, vertical: true };
      const id = u.searchParams.get('v');
      if (id) return { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, vertical: false };
    }
    if (u.hostname.includes('tiktok.com')) {
      const m = u.pathname.match(/\/video\/(\d+)/);
      if (m) return { src: `https://www.tiktok.com/player/v1/${m[1]}?autoplay=1`, vertical: true };
      if (u.pathname.startsWith('/player/v1/')) return { src: url, vertical: true };
    }
    if (u.hostname.includes('dailymotion.com')) {
      const m = u.pathname.match(/\/video\/([a-zA-Z0-9]+)/);
      if (m) return { src: `https://geo.dailymotion.com/player.html?video=${m[1]}`, vertical: false };
    }
  } catch {
    return null;
  }
  return null;
}

export function initMediaModal() {
  const dlg = document.getElementById('media-modal');
  const body = document.getElementById('modal-body');
  const title = document.getElementById('modal-title');
  if (!dlg || !body || !title) return null;

  const open = (t, url) => {
    title.textContent = t || 'Video';
    const info = url ? resolveEmbed(url) : null;
    body.className = info && info.vertical ? 'bg-slate-950 flex justify-center py-4' : 'aspect-video bg-slate-900';
    body.innerHTML = info
      ? (info.isVideoFile
          ? `<video class="h-full w-full bg-black object-contain" src="${esc(info.src)}" controls autoplay playsinline></video>`
          : info.vertical
          ? `<iframe class="w-[340px] max-w-full aspect-[9/16] max-h-[76vh] rounded-xl" src="${esc(info.src)}" title="${esc(t)}" allow="autoplay; fullscreen; picture-in-picture; web-share; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`
          : `<iframe class="h-full w-full" src="${esc(info.src)}" title="${esc(t)}" allow="autoplay; fullscreen; picture-in-picture; web-share; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`)
      : `<div class="grid h-full place-items-center p-8 text-center text-white/90"><div>
           <p class="font-display text-xl font-bold">Video externo</p>
           ${url ? `<a class="mt-4 inline-block rounded-full bg-oro-light px-5 py-2 text-sm font-semibold text-bosque" href="${esc(url)}" target="_blank" rel="noopener">Abrir enlace original ↗</a>` : ''}
         </div></div>`;
    dlg.showModal();
  };

  const close = () => dlg.close();
  dlg.addEventListener('close', () => { body.innerHTML = ''; });
  bindDialogLightDismiss(dlg);
  document.getElementById('modal-close')?.addEventListener('click', close);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-media]');
    if (b) open(b.dataset.title, b.dataset.url);
  });

  return { open, close };
}
