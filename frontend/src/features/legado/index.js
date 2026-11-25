import { hydrateIcons, initNav, initNewsletter, observeReveals, initCounters, initMagnets } from '../../core/index.js';
import { initHitos, initLineaTiempo, initBarras } from './secciones.js';
import { initStackCards } from './stackCards.js';
import { initProyectos } from './proyectos.js';

initNav();
observeReveals();
initCounters();
initHitos();
initStackCards();
initLineaTiempo();
initBarras();
initProyectos();
initMagnets();
initNewsletter();
hydrateIcons();
