import fs from 'node:fs';
import path from 'node:path';
import { MAP_OBRAS, MAP_CATS } from '../frontend/src/features/mapa/map.data.js';

const outDir = path.resolve('frontend/assets/img/obras');
fs.mkdirSync(outDir, { recursive: true });

const xmlEsc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

function wrapLines(text, maxChars = 24) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

function calloutTag(x, y, tx, ty, label) {
  const w = Math.max(120, label.length * 9.2 + 28);
  return `
    <g filter="url(#shadowSm)">
      <line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="#1F5216" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="${x}" cy="${y}" r="6.5" fill="#1F5216" stroke="#FFFFFF" stroke-width="2.5"/>
      <rect x="${tx - w / 2}" y="${ty - 19}" width="${w}" height="36" rx="12" fill="#FFFFFF" stroke="#1F5216" stroke-width="2.5"/>
      <text x="${tx}" y="${ty + 5}" text-anchor="middle" font-family="Poppins, Arial, sans-serif" font-weight="700" font-size="14" fill="#0F2A1F">${xmlEsc(label)}</text>
    </g>`;
}

function isoSlab() {
  return `
    <!-- Sombra proyectada del bloque isométrico 3D -->
    <polygon points="480,585 835,710 1170,515 815,395" fill="rgba(15,23,42,0.22)" filter="url(#blurShadow)"/>
    <!-- Cara frontal izquierda del estrato de terreno -->
    <polygon points="470,515 825,655 825,702 470,562" fill="url(#earthLeft)"/>
    <!-- Cara frontal derecha del estrato de terreno -->
    <polygon points="825,655 1155,465 1155,512 825,702" fill="url(#earthRight)"/>
    <!-- Superficie superior base del bloque 3D -->
    <polygon points="470,515 800,330 1155,465 825,655" fill="#E2E8F0"/>`;
}

function sceneByKind(o) {
  const k = o.tipo3d || 'vial';
  if (k === 'puente-arco' || k === 'puente-modular') {
    return `
      ${isoSlab()}
      <!-- Cauce del río Rímac en 3D -->
      <polygon points="620,430 740,362 1085,500 965,568" fill="url(#waterGrad)"/>
      <path d="M675,435 Q835,495 1005,535" stroke="#BAE6FD" stroke-width="4" stroke-dasharray="14 10" fill="none" opacity="0.8"/>
      <!-- Enrocado ribereño -->
      <polygon points="590,446 625,426 970,564 935,584" fill="#94A3B8"/>
      <polygon points="735,365 770,345 1115,483 1080,503" fill="#64748B"/>
      <!-- Tablero asfaltado 3D de doble vía que cruza el río -->
      <polygon points="525,530 955,285 1035,318 605,563" fill="#1E293B"/>
      <polygon points="525,530 605,563 605,578 525,545" fill="#475569"/>
      <polygon points="605,563 1035,318 1035,333 605,578" fill="#334155"/>
      <!-- Doble línea amarilla central -->
      <line x1="565" y1="544" x2="995" y2="300" stroke="#FACC15" stroke-width="4" stroke-dasharray="14 9"/>
      <!-- Arcos parabólicos 3D de acero verde y péndolas -->
      <path d="M590,492 Q760,210 950,290" stroke="#1F5216" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M650,522 Q820,240 1010,320" stroke="#2E7D32" stroke-width="11" fill="none" stroke-linecap="round"/>
      <line x1="680" y1="365" x2="680" y2="444" stroke="#E2E8F0" stroke-width="3"/>
      <line x1="755" y1="318" x2="755" y2="402" stroke="#E2E8F0" stroke-width="3"/>
      <line x1="830" y1="296" x2="830" y2="360" stroke="#E2E8F0" stroke-width="3"/>
      <line x1="740" y1="395" x2="740" y2="474" stroke="#CBD5E1" stroke-width="3"/>
      <line x1="815" y1="348" x2="815" y2="432" stroke="#CBD5E1" stroke-width="3"/>
      <!-- Vehículos 3D -->
      <g transform="translate(715,435)">
        <polygon points="0,12 28,-4 46,4 18,20" fill="#E09F3E"/>
        <polygon points="6,4 24,-6 36,0 18,10" fill="#38BDF8"/>
      </g>
      ${calloutTag(780, 315, 695, 225, 'Arco Metálico 94.5 m')}
      ${calloutTag(750, 445, 975, 255, 'Doble Vía Asfaltada')}
      ${calloutTag(895, 520, 995, 615, 'Defensa y Cauce Río Rímac')}
    `;
  }
  if (k === 'defensa') {
    const isCanal = o.nombre.toLowerCase().includes('canal') || o.nombre.toLowerCase().includes('bocatoma');
    return `
      ${isoSlab()}
      <!-- Canal / Río canalizado con muros de concreto y enrocado 3D -->
      <polygon points="555,485 865,305 1065,382 755,562" fill="#94A3B8"/>
      <polygon points="595,500 905,320 1025,368 715,548" fill="url(#waterGrad)"/>
      <path d="M645,512 L945,338" stroke="#E0F2FE" stroke-width="4" stroke-dasharray="16 10"/>
      <path d="M685,528 L985,354" stroke="#BAE6FD" stroke-width="3" stroke-dasharray="12 12"/>
      <!-- Muros laterales de contención / gaviones escalonados -->
      <polygon points="535,475 845,295 875,307 565,487" fill="#CBD5E1"/>
      <polygon points="735,554 1045,374 1080,388 770,568" fill="#64748B"/>
      <!-- Compuerta Bocatoma / Dique transversal 3D -->
      <polygon points="730,368 890,432 890,468 730,404" fill="#334155"/>
      <polygon points="725,352 895,420 895,368 725,300" fill="none" stroke="#1F5216" stroke-width="8"/>
      <!-- Áreas verdes ribereñas / agrícolas -->
      <polygon points="475,514 555,468 745,546 665,592" fill="#65A30D"/>
      <polygon points="765,566 1075,386 1152,464 825,652" fill="#4D7C0F"/>
      <circle cx="855" cy="565" r="26" fill="#265813"/>
      <circle cx="945" cy="512" r="24" fill="#3B7327"/>
      <circle cx="1030" cy="462" r="25" fill="#265813"/>
      ${calloutTag(815, 395, 675, 235, isCanal ? 'Bocatoma y Compuerta 3D' : 'Enrocado y Muro Ribereño')}
      ${calloutTag(780, 465, 1015, 280, isCanal ? 'Canal Revestido en Concreto' : 'Cauce Descolmatado (29 Ptos)')}
      ${calloutTag(915, 540, 965, 630, isCanal ? 'Riego Agrícola y Áreas Verdes' : 'Defensa y Malecón Seguro')}
    `;
  }
  if (k === 'muro') {
    return `
      ${isoSlab()}
      <!-- Terraza superior en ladera con viviendas protegidas -->
      <polygon points="470,425 800,240 985,312 655,497" fill="#D6D3D1"/>
      <polygon points="470,425 655,497 655,585 470,515" fill="#A8A29E"/>
      <!-- Muro de contención de concreto armado 3D con contrafuertes -->
      <polygon points="645,488 975,303 995,312 665,497" fill="#F8FAFC"/>
      <polygon points="665,497 995,312 995,412 665,597" fill="url(#concreteWall)"/>
      <!-- Baranda de seguridad verde y oro sobre coronación del muro -->
      <line x1="658" y1="482" x2="988" y2="297" stroke="#1F5216" stroke-width="6"/>
      <line x1="658" y1="490" x2="988" y2="305" stroke="#E09F3E" stroke-width="3"/>
      <!-- Contrafuertes estructurales 3D -->
      <polygon points="710,515 730,504 742,555 722,566" fill="#94A3B8"/>
      <polygon points="795,467 815,456 827,507 807,518" fill="#94A3B8"/>
      <polygon points="880,419 900,408 912,459 892,470" fill="#94A3B8"/>
      <!-- Viviendas 3D en terraza superior -->
      <g>
        <polygon points="560,380 635,338 695,362 620,404" fill="#F59E0B"/>
        <polygon points="560,380 620,404 620,462 560,438" fill="#D97706"/>
        <polygon points="620,404 695,362 695,420 620,462" fill="#B45309"/>
        <polygon points="710,295 785,253 845,277 770,319" fill="#E2E8F0"/>
        <polygon points="710,295 770,319 770,377 710,353" fill="#CBD5E1"/>
        <polygon points="770,319 845,277 845,335 770,377" fill="#94A3B8"/>
      </g>
      <!-- Vía inferior protegida -->
      <polygon points="665,597 995,412 1155,465 825,655" fill="#1E293B"/>
      <line x1="745" y1="620" x2="1075" y2="435" stroke="#F8FAFC" stroke-width="3" stroke-dasharray="14 10"/>
      ${calloutTag(825, 455, 675, 225, 'Muro de Concreto Armado')}
      ${calloutTag(815, 495, 1020, 290, 'Contrafuertes y Drenaje')}
      ${calloutTag(640, 395, 965, 615, 'Viviendas y Vía Protegidas')}
    `;
  }
  if (k === 'escalera') {
    let steps = '';
    for (let i = 0; i < 9; i++) {
      const x = 610 + i * 32;
      const y = 545 - i * 26;
      steps += `
        <polygon points="${x},${y} ${x + 85},${y - 48} ${x + 112},${y - 38} ${x + 27},${y + 10}" fill="${i % 3 === 0 ? '#CBD5E1' : '#F8FAFC'}" stroke="#94A3B8" stroke-width="1"/>
        <polygon points="${x},${y} ${x + 27},${y + 10} ${x + 27},${y + 24} ${x},${y + 14}" fill="#64748B"/>`;
    }
    return `
      ${isoSlab()}
      <!-- Ladera andina lateral -->
      <polygon points="470,515 800,330 1155,465 825,655" fill="#D6D3D1"/>
      <polygon points="510,490 795,332 855,356 570,514" fill="#65A30D"/>
      <polygon points="755,585 1040,427 1120,458 835,616" fill="#65A30D"/>
      <!-- Tramos escalonados 3D -->
      ${steps}
      <!-- Barandas metálicas de seguridad verde/oro a ambos lados -->
      <line x1="615" y1="520" x2="885" y2="305" stroke="#1F5216" stroke-width="6" stroke-linecap="round"/>
      <line x1="615" y1="513" x2="885" y2="298" stroke="#E09F3E" stroke-width="3" stroke-linecap="round"/>
      <line x1="705" y1="472" x2="975" y2="257" stroke="#1F5216" stroke-width="6" stroke-linecap="round"/>
      <line x1="705" y1="465" x2="975" y2="250" stroke="#E09F3E" stroke-width="3" stroke-linecap="round"/>
      <!-- Viviendas laterales en ladera -->
      <polygon points="525,405 595,365 650,388 580,428" fill="#F59E0B"/>
      <polygon points="525,405 580,428 580,482 525,459" fill="#D97706"/>
      <polygon points="580,428 650,388 650,442 580,482" fill="#B45309"/>
      ${calloutTag(775, 415, 675, 225, 'Gradas de Concreto y Descansos')}
      ${calloutTag(850, 330, 1020, 265, 'Barandas Metálicas Seguras')}
      ${calloutTag(895, 515, 975, 615, 'Iluminación y Áreas Verdes')}
    `;
  }
  if (k === 'planta') {
    return `
      ${isoSlab()}
      <!-- Plataforma industrial hidráulica -->
      <polygon points="510,505 805,340 1115,460 820,625" fill="#CBD5E1"/>
      <!-- Reservorio Elevado Cilíndrico RAE 3D -->
      <ellipse cx="675" cy="445" rx="68" ry="36" fill="#64748B"/>
      <rect x="607" y="315" width="136" height="130" fill="url(#concreteWall)"/>
      <ellipse cx="675" cy="445" rx="68" ry="36" fill="#94A3B8"/>
      <ellipse cx="675" cy="315" rx="70" ry="37" fill="#1F5216"/>
      <ellipse cx="675" cy="312" rx="60" ry="31" fill="#3B7327"/>
      <!-- Sedimentador y Floculador con agua tratada azul -->
      <polygon points="775,455 895,388 995,428 875,495" fill="#475569"/>
      <polygon points="788,455 895,395 982,428 875,488" fill="url(#waterGrad)"/>
      <!-- Caseta de Bombeo y Válvulas -->
      <polygon points="735,535 815,490 885,518 805,563" fill="#F8FAFC"/>
      <polygon points="735,535 805,563 805,605 735,577" fill="#E2E8F0"/>
      <polygon points="805,563 885,518 885,560 805,605" fill="#CBD5E1"/>
      <!-- Tuberías de impulsión y aducción -->
      <path d="M740,425 L825,472 L815,525" stroke="#0284C7" stroke-width="10" fill="none" stroke-linejoin="round"/>
      <path d="M885,485 L1035,545" stroke="#E09F3E" stroke-width="8" fill="none"/>
      ${calloutTag(675, 315, 650, 215, 'Reservorio y Almacenamiento')}
      ${calloutTag(885, 440, 1015, 285, 'Tratamiento / Sedimentación')}
      ${calloutTag(815, 548, 975, 625, 'Caseta de Bombeo e Impulsión')}
    `;
  }
  if (k === 'estadio') {
    const isColiseo = o.nombre.toLowerCase().includes('coliseo');
    return `
      ${isoSlab()}
      <!-- Plataforma perimetral deportiva -->
      <polygon points="505,510 805,342 1120,462 820,630" fill="#475569"/>
      <!-- Cancha de grass sintético con franjas bicolor -->
      <polygon points="565,505 815,365 1055,458 805,598" fill="#4D7C0F"/>
      <polygon points="605,482 815,365 865,384 655,501" fill="#65A30D"/>
      <polygon points="705,521 915,404 965,423 755,540" fill="#65A30D"/>
      <!-- Líneas reglamentarias blancas y círculo central -->
      <polygon points="585,502 815,374 1035,459 805,587" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
      <line x1="700" y1="438" x2="920" y2="523" stroke="#FFFFFF" stroke-width="2.5"/>
      <ellipse cx="810" cy="480" rx="42" ry="23" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
      <!-- Tribunas escalonadas con techo / cubierta -->
      <polygon points="535,445 785,305 825,320 575,460" fill="#CBD5E1"/>
      <polygon points="520,425 770,285 815,302 565,442" fill="#1F5216"/>
      ${isColiseo ? '<path d="M555,445 Q795,210 1055,445" stroke="#1F5216" stroke-width="14" fill="rgba(151,209,63,0.18)"/>' : ''}
      <!-- Torres de iluminación LED -->
      <line x1="565" y1="505" x2="565" y2="385" stroke="#64748B" stroke-width="5"/>
      <rect x="553" y="375" width="24" height="12" rx="3" fill="#FEF08A" stroke="#1E293B"/>
      <line x1="1045" y1="455" x2="1045" y2="335" stroke="#64748B" stroke-width="5"/>
      <rect x="1033" y="325" width="24" height="12" rx="3" fill="#FEF08A" stroke="#1E293B"/>
      ${calloutTag(670, 355, 665, 220, isColiseo ? 'Cubierta y Graderías Techadas' : 'Tribunas y Cerco Perimétrico')}
      ${calloutTag(810, 480, 1020, 275, 'Cancha Reglamentaria Renovada')}
      ${calloutTag(1045, 340, 975, 620, 'Iluminación Deportiva LED')}
    `;
  }
  if (k === 'parque') {
    return `
      ${isoSlab()}
      <!-- Pradera verde del parque -->
      <polygon points="495,512 802,338 1130,464 823,638" fill="#65A30D"/>
      <!-- Caminerías peatonales cruzadas en adoquín claro -->
      <polygon points="635,432 675,410 982,536 942,558" fill="#F1F5F9"/>
      <polygon points="645,568 952,394 990,410 683,584" fill="#F1F5F9"/>
      <!-- Glorieta / Pérgola central octogonal 3D -->
      <ellipse cx="812" cy="486" rx="54" ry="29" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      <line x1="775" y1="486" x2="775" y2="425" stroke="#78350F" stroke-width="5"/>
      <line x1="849" y1="486" x2="849" y2="425" stroke="#78350F" stroke-width="5"/>
      <line x1="812" y1="508" x2="812" y2="445" stroke="#78350F" stroke-width="5"/>
      <polygon points="750,428 812,390 874,428 812,456" fill="#1F5216"/>
      <!-- Zona de juegos infantiles inclusivos -->
      <ellipse cx="665" cy="512" rx="38" ry="20" fill="#FACC15"/>
      <rect x="650" y="478" width="30" height="24" rx="5" fill="#EF4444"/>
      <ellipse cx="945" cy="458" rx="36" ry="19" fill="#38BDF8"/>
      <!-- Árboles florales de Chosica -->
      <g>
        <rect x="652" y="385" width="8" height="32" fill="#78350F"/>
        <circle cx="656" cy="372" r="28" fill="#265813"/>
        <circle cx="666" cy="364" r="18" fill="#649552"/>
        <circle cx="648" cy="362" r="8" fill="#FACC15"/>
        <rect x="822" y="545" width="8" height="32" fill="#78350F"/>
        <circle cx="826" cy="532" r="28" fill="#265813"/>
        <circle cx="836" cy="524" r="18" fill="#649552"/>
        <circle cx="818" cy="522" r="8" fill="#EF4444"/>
      </g>
      ${calloutTag(812, 415, 675, 220, 'Pérgola y Caminerías Peatonales')}
      ${calloutTag(665, 495, 1015, 275, 'Juegos Infantiles Inclusivos')}
      ${calloutTag(826, 532, 975, 620, 'Áreas Verdes e Iluminación LED')}
    `;
  }
  if (k === 'educacion') {
    return `
      ${isoSlab()}
      <!-- Campus escolar -->
      <polygon points="495,512 802,338 1130,464 823,638" fill="#E2E8F0"/>
      <!-- Pabellón de aulas de 2 pisos -->
      <polygon points="535,445 775,310 835,334 595,469" fill="#1F5216"/>
      <polygon points="535,445 595,469 595,542 535,518" fill="#F8FAFC"/>
      <polygon points="595,469 835,334 835,407 595,542" fill="#E2E8F0"/>
      <!-- Ventanas escolares -->
      <polygon points="620,468 705,420 705,445 620,493" fill="#38BDF8"/>
      <polygon points="730,406 815,358 815,383 730,431" fill="#38BDF8"/>
      <!-- Losa / Cancha sintética escolar -->
      <polygon points="675,525 895,400 1055,462 835,587" fill="#4D7C0F" stroke="#FFFFFF" stroke-width="2.5"/>
      <!-- Cobertura solar arqueada (Malla Raschel) sobre el patio -->
      <path d="M675,455 Q785,355 895,330 L1055,392 Q945,417 835,517 Z" fill="rgba(2,132,199,0.76)" stroke="#0369A1" stroke-width="3"/>
      <line x1="675" y1="525" x2="675" y2="455" stroke="#475569" stroke-width="4"/>
      <line x1="835" y1="587" x2="835" y2="517" stroke="#475569" stroke-width="4"/>
      <line x1="1055" y1="462" x2="1055" y2="392" stroke="#475569" stroke-width="4"/>
      ${calloutTag(685, 385, 665, 220, 'Aulas y Servicios Higiénicos')}
      ${calloutTag(865, 415, 1020, 275, 'Cobertura Solar Malla Raschel')}
      ${calloutTag(865, 515, 975, 620, 'Losa y Grass Sintético Escolar')}
    `;
  }
  if (k === 'seguridad') {
    return `
      ${isoSlab()}
      <!-- Explanada táctica -->
      <polygon points="495,512 802,338 1130,464 823,638" fill="#1E293B"/>
      <!-- Edificio Centro de Videovigilancia Ñaña -->
      <polygon points="625,405 795,310 905,352 735,447" fill="#1F5216"/>
      <polygon points="625,405 735,447 735,538 625,496" fill="#F8FAFC"/>
      <polygon points="735,447 905,352 905,443 735,538" fill="#CBD5E1"/>
      <polygon points="750,455 890,376 890,422 750,501" fill="#0284C7"/>
      <!-- Torre antena radio troncalizado TETRA / GPS -->
      <line x1="795" y1="335" x2="795" y2="205" stroke="#64748B" stroke-width="6"/>
      <circle cx="795" cy="198" r="9" fill="#EF4444"/>
      <circle cx="795" cy="198" r="18" fill="none" stroke="#EF4444" stroke-width="2" opacity="0.6"/>
      <!-- Caseta de seguridad y Camionetas de Serenazgo -->
      <polygon points="535,495 595,462 640,480 580,513" fill="#265813"/>
      <polygon points="535,495 580,513 580,555 535,537" fill="#FFFFFF"/>
      <g transform="translate(825,510)">
        <polygon points="0,16 42,-8 68,2 26,26" fill="#1D4ED8"/>
        <polygon points="10,6 36,-8 52,-2 26,12" fill="#BAE6FD"/>
        <rect x="24" y="-8" width="12" height="5" rx="2" fill="#EF4444"/>
      </g>
      ${calloutTag(795, 235, 650, 215, 'Antena Radio TETRA y GPS')}
      ${calloutTag(815, 425, 1025, 275, 'Centro de Videovigilancia 24/7')}
      ${calloutTag(855, 525, 975, 620, 'Flota Serenazgo y 55 Casetas')}
    `;
  }
  // Default: 'vial' (Pistas, Veredas y Áreas Verdes estilo Las Praderas img_17)
  return `
    ${isoSlab()}
    <!-- Viviendas vecinales en el borde izquierdo de la vía -->
    <g>
      <polygon points="485,375 585,318 665,350 565,407" fill="#D97706"/>
      <polygon points="485,375 565,407 565,498 485,466" fill="#F59E0B"/>
      <polygon points="565,407 665,350 665,441 565,498" fill="#B45309"/>
      <polygon points="585,425 645,390 645,425 585,460" fill="#1E293B"/>
      <!-- Tanque de agua en azotea -->
      <ellipse cx="555" cy="345" rx="14" ry="7" fill="#0F172A"/>
      <rect x="541" y="325" width="28" height="20" fill="#1E293B"/>
      <ellipse cx="555" cy="325" rx="14" ry="7" fill="#334155"/>
      <!-- Segunda vivienda -->
      <polygon points="620,300 715,246 790,276 695,330" fill="#CBD5E1"/>
      <polygon points="620,300 695,330 695,418 620,388" fill="#F8FAFC"/>
      <polygon points="695,330 790,276 790,364 695,418" fill="#E2E8F0"/>
      <polygon points="715,342 770,310 770,342 715,374" fill="#1E293B"/>
    </g>
    <!-- Vereda izquierda de concreto -->
    <polygon points="535,540 865,355 910,372 580,557" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
    <!-- Calzada asfaltada negra 3D en corte transversal -->
    <polygon points="580,557 910,372 1005,408 675,593" fill="#1E293B"/>
    <polygon points="580,557 675,593 675,607 580,571" fill="#0F172A"/>
    <line x1="630" y1="572" x2="955" y2="390" stroke="#FACC15" stroke-width="4" stroke-dasharray="16 11"/>
    <!-- Vereda derecha de concreto -->
    <polygon points="675,593 1005,408 1055,427 725,612" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
    <polygon points="675,593 725,612 725,625 675,606" fill="#CBD5E1"/>
    <!-- Berma jardín y áreas verdes a la derecha -->
    <polygon points="725,612 1055,427 1155,465 825,655" fill="#65A30D"/>
    <!-- Árboles florales y luminaria LED en la vía -->
    <g>
      <line x1="875" y1="475" x2="875" y2="335" stroke="#64748B" stroke-width="5"/>
      <path d="M875,335 Q850,325 835,335" stroke="#64748B" stroke-width="4" fill="none"/>
      <ellipse cx="832" cy="336" rx="10" ry="4" fill="#FEF08A"/>
      <rect x="830" y="520" width="10" height="42" fill="#78350F"/>
      <circle cx="835" cy="500" r="34" fill="#265813"/>
      <circle cx="848" cy="490" r="24" fill="#649552"/>
      <circle cx="825" cy="488" r="9" fill="#FACC15"/>
      <circle cx="850" cy="502" r="8" fill="#EF4444"/>
      <rect x="975" y="438" width="10" height="38" fill="#78350F"/>
      <circle cx="980" cy="420" r="30" fill="#265813"/>
      <circle cx="990" cy="412" r="20" fill="#649552"/>
      <circle cx="972" cy="410" r="8" fill="#FACC15"/>
    </g>
    ${calloutTag(725, 515, 645, 505, 'Pistas Asfaltadas')}
    ${calloutTag(785, 560, 775, 625, 'Veredas Peatonales')}
    ${calloutTag(915, 555, 1025, 610, 'Áreas Verdes y Ornato')}
  `;
}

function buildSvg(o) {
  const cat = MAP_CATS[o.eje] || MAP_CATS.infraestructura;
  const titleLines = wrapLines(o.nombre, 23);
  const invText = `S/ ${o.inversion.toFixed(2)} millones`;
  const cuiMatch = `${o.ubicacionExacta} ${o.resumen}`.match(/CUI\s*\d+/i);
  const badgeRight = cuiMatch ? cuiMatch[0].toUpperCase() : `SECTOR ${o.sector.toUpperCase()}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FDFBF7"/>
      <stop offset="55%" stop-color="#F4F8F2"/>
      <stop offset="100%" stop-color="#E6EFE3"/>
    </linearGradient>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#FDFBF7" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="earthLeft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#D97706"/>
      <stop offset="100%" stop-color="#92400E"/>
    </linearGradient>
    <linearGradient id="earthRight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#B45309"/>
      <stop offset="100%" stop-color="#78350F"/>
    </linearGradient>
    <linearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0284C7"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
    <linearGradient id="concreteWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E2E8F0"/>
      <stop offset="100%" stop-color="#94A3B8"/>
    </linearGradient>
    <filter id="shadowSm" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.18"/>
    </filter>
    <filter id="blurShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
  </defs>

  <!-- Fondo editorial crema + cielo andino -->
  <rect width="1200" height="750" fill="url(#bgGrad)"/>
  <rect x="420" y="0" width="780" height="360" fill="url(#skyGrad)"/>

  <!-- Cerros andinos de Lurigancho-Chosica al fondo -->
  <polygon points="430,330 610,135 795,255 965,115 1200,265 1200,395 430,395" fill="#E7D5C0" opacity="0.72"/>
  <polygon points="560,340 755,165 920,275 1095,145 1200,235 1200,395 560,395" fill="#D6BFA6" opacity="0.65"/>

  <!-- Escena arquitectónica 3D isométrica según tipología de la obra -->
  ${sceneByKind(o)}

  <!-- Columna editorial izquierda (estilo infografía Las Praderas) -->
  <g transform="translate(52, 54)">
    <text x="0" y="24" font-family="Poppins, Arial, sans-serif" font-weight="800" font-size="22" fill="#0F2A1F" letter-spacing="1.5">CHOSICA EN CIFRAS · ${xmlEsc(badgeRight)}</text>
    <rect x="0" y="38" width="295" height="9" rx="4.5" fill="#A3E635"/>

    ${titleLines.map((ln, idx) => `<text x="0" y="${105 + idx * 52}" font-family="Poppins, Arial, sans-serif" font-weight="800" font-size="44" fill="#0F2A1F">${xmlEsc(ln)}</text>`).join('\n    ')}

    <!-- Bloque Beneficiarios -->
    <g transform="translate(0, 335)">
      <rect x="0" y="0" width="380" height="78" rx="10" fill="#A3E635"/>
      <text x="18" y="54" font-family="Poppins, Arial, sans-serif" font-weight="800" font-size="44" fill="#0F2A1F">Más de ${xmlEsc(o.benef)}</text>
      <text x="4" y="114" font-family="Poppins, Arial, sans-serif" font-weight="600" font-size="30" fill="#0F2A1F">vecinos beneficiados</text>
    </g>

    <!-- Bloque Inversión -->
    <g transform="translate(0, 485)">
      <rect x="0" y="0" width="380" height="78" rx="10" fill="#A3E635"/>
      <text x="18" y="54" font-family="Poppins, Arial, sans-serif" font-weight="800" font-size="42" fill="#0F2A1F">${xmlEsc(invText)}</text>
      <text x="4" y="114" font-family="Poppins, Arial, sans-serif" font-weight="600" font-size="30" fill="#0F2A1F">de inversión (${o.anio})</text>
    </g>
  </g>

  <!-- Pie de lámina oficial -->
  <line x1="48" y1="686" x2="1152" y2="686" stroke="#1F5216" stroke-width="2.5"/>
  <text x="52" y="722" font-family="Poppins, Arial, sans-serif" font-weight="800" font-size="25" fill="#0F2A1F">Sector ${xmlEsc(o.sector)} · ${xmlEsc(cat.titulo)} · Lurigancho-Chosica</text>
  <text x="1148" y="722" text-anchor="end" font-family="Poppins, Arial, sans-serif" font-weight="600" font-size="18" fill="#1F5216">Memoria de Gestión Municipal 2023–2026 · Vista 3D</text>
</svg>`;
}

let count = 0;
for (const o of MAP_OBRAS) {
  const file = path.join(outDir, `obra-${o.id}.svg`);
  fs.writeFileSync(file, buildSvg(o), 'utf8');
  count += 1;
}
console.log(`Generated ${count} 3D architectural SVG illustrations in ${outDir}`);
