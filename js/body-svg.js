// ============================================================================
// IRONPULSE — Mapa Corporal Anatômico Interativo (Frente & Costas SVG)
// Suporta modo Heatmap de Fadiga (Verde/Amarelo/Vermelho) e Seleção de Prioridades
// ============================================================================

export function renderBodyMapSVG({ mode = 'heatmap', recoveryMap = {}, selectedPriorities = [], compact = false }) {
  const fillFor = (mKey) => {
    if (mode === 'priority') {
      return selectedPriorities.includes(mKey) ? '#B8FF3B' : '#263042';
    }
    const info = recoveryMap[mKey];
    return info ? info.color : '#22C55E';
  };

  const clsFor = (mKey) => {
    const base = 'muscle-zone';
    if (mode === 'priority' && selectedPriorities.includes(mKey)) return `${base} selected-priority`;
    return base;
  };

  const titleFor = (mKey) => {
    const info = recoveryMap[mKey];
    if (!info) return mKey;
    return `${info.name}: ${info.recoveryPct}% (${info.label})`;
  };

  const maxW = compact ? '132px' : '168px';

  return `
    <div class="body-map-wrap">
      <div>
        <div class="body-side-lbl">Frente</div>
        <svg class="body-svg" style="max-width:${maxW}" viewBox="0 0 180 340" xmlns="http://www.w3.org/2000/svg">
          <!-- Silhueta cabeça / pescoço -->
          <circle cx="90" cy="26" r="16" fill="#1E2534" stroke="#334155" stroke-width="1.5"/>
          <rect x="82" y="42" width="16" height="12" rx="4" fill="#1E2534"/>

          <!-- Ombros (Deltoides Frente) -->
          <path data-muscle="shoulders" class="${clsFor('shoulders')}" fill="${fillFor('shoulders')}"
            d="M44 62 Q48 52 63 54 L63 78 Q46 80 42 72 Z"><title>${titleFor('shoulders')}</title></path>
          <path data-muscle="shoulders" class="${clsFor('shoulders')}" fill="${fillFor('shoulders')}"
            d="M136 62 Q132 52 117 54 L117 78 Q134 80 138 72 Z"><title>${titleFor('shoulders')}</title></path>

          <!-- Peitoral -->
          <path data-muscle="chest" class="${clsFor('chest')}" fill="${fillFor('chest')}"
            d="M64 56 L89 58 L89 96 Q70 98 62 84 Z"><title>${titleFor('chest')}</title></path>
          <path data-muscle="chest" class="${clsFor('chest')}" fill="${fillFor('chest')}"
            d="M116 56 L91 58 L91 96 Q110 98 118 84 Z"><title>${titleFor('chest')}</title></path>

          <!-- Bíceps -->
          <path data-muscle="biceps" class="${clsFor('biceps')}" fill="${fillFor('biceps')}"
            d="M42 78 L58 80 L55 128 L39 124 Z"><title>${titleFor('biceps')}</title></path>
          <path data-muscle="biceps" class="${clsFor('biceps')}" fill="${fillFor('biceps')}"
            d="M138 78 L122 80 L125 128 L141 124 Z"><title>${titleFor('biceps')}</title></path>

          <!-- Antebraços neutros -->
          <path d="M39 130 L54 132 L48 176 L35 174 Z" fill="#1E2534" stroke="#090B10" stroke-width="1.5"/>
          <path d="M141 130 L126 132 L132 176 L145 174 Z" fill="#1E2534" stroke="#090B10" stroke-width="1.5"/>

          <!-- Abdômen / Core -->
          <rect data-muscle="abs" class="${clsFor('abs')}" fill="${fillFor('abs')}" x="68" y="99" width="44" height="64" rx="10">
            <title>${titleFor('abs')}</title>
          </rect>
          <line x1="90" y1="101" x2="90" y2="161" stroke="#090B10" stroke-width="1.5" pointer-events="none"/>
          <line x1="70" y1="120" x2="110" y2="120" stroke="#090B10" stroke-width="1.3" pointer-events="none"/>
          <line x1="70" y1="140" x2="110" y2="140" stroke="#090B10" stroke-width="1.3" pointer-events="none"/>

          <!-- Quadríceps -->
          <path data-muscle="quads" class="${clsFor('quads')}" fill="${fillFor('quads')}"
            d="M62 169 L88 169 L85 248 L64 246 Q56 208 62 169 Z"><title>${titleFor('quads')}</title></path>
          <path data-muscle="quads" class="${clsFor('quads')}" fill="${fillFor('quads')}"
            d="M118 169 L92 169 L95 248 L116 246 Q124 208 118 169 Z"><title>${titleFor('quads')}</title></path>

          <!-- Panturrilha Frontal / Tibial -->
          <path data-muscle="calves" class="${clsFor('calves')}" fill="${fillFor('calves')}"
            d="M65 256 L84 256 L81 316 L68 316 Q61 286 65 256 Z"><title>${titleFor('calves')}</title></path>
          <path data-muscle="calves" class="${clsFor('calves')}" fill="${fillFor('calves')}"
            d="M115 256 L96 256 L99 316 L112 316 Q119 286 115 256 Z"><title>${titleFor('calves')}</title></path>
        </svg>
      </div>

      <div>
        <div class="body-side-lbl">Costas</div>
        <svg class="body-svg" style="max-width:${maxW}" viewBox="0 0 180 340" xmlns="http://www.w3.org/2000/svg">
          <!-- Cabeça / Pescoço -->
          <circle cx="90" cy="26" r="16" fill="#1E2534" stroke="#334155" stroke-width="1.5"/>
          <rect x="82" y="42" width="16" height="12" rx="4" fill="#1E2534"/>

          <!-- Ombros Posterior -->
          <path data-muscle="shoulders" class="${clsFor('shoulders')}" fill="${fillFor('shoulders')}"
            d="M44 62 Q48 52 63 54 L63 78 Q46 80 42 72 Z"><title>${titleFor('shoulders')}</title></path>
          <path data-muscle="shoulders" class="${clsFor('shoulders')}" fill="${fillFor('shoulders')}"
            d="M136 62 Q132 52 117 54 L117 78 Q134 80 138 72 Z"><title>${titleFor('shoulders')}</title></path>

          <!-- Costas / Dorsal & Trapézio -->
          <path data-muscle="back" class="${clsFor('back')}" fill="${fillFor('back')}"
            d="M64 54 L90 48 L116 54 L120 112 L106 152 L74 152 L60 112 Z"><title>${titleFor('back')}</title></path>
          <line x1="90" y1="52" x2="90" y2="150" stroke="#090B10" stroke-width="1.6" pointer-events="none"/>

          <!-- Tríceps -->
          <path data-muscle="triceps" class="${clsFor('triceps')}" fill="${fillFor('triceps')}"
            d="M42 78 L58 80 L55 128 L39 124 Z"><title>${titleFor('triceps')}</title></path>
          <path data-muscle="triceps" class="${clsFor('triceps')}" fill="${fillFor('triceps')}"
            d="M138 78 L122 80 L125 128 L141 124 Z"><title>${titleFor('triceps')}</title></path>

          <!-- Antebraços neutros -->
          <path d="M39 130 L54 132 L48 176 L35 174 Z" fill="#1E2534" stroke="#090B10" stroke-width="1.5"/>
          <path d="M141 130 L126 132 L132 176 L145 174 Z" fill="#1E2534" stroke="#090B10" stroke-width="1.5"/>

          <!-- Glúteos -->
          <path data-muscle="glutes" class="${clsFor('glutes')}" fill="${fillFor('glutes')}"
            d="M63 155 L89 155 L89 194 Q68 198 61 180 Z"><title>${titleFor('glutes')}</title></path>
          <path data-muscle="glutes" class="${clsFor('glutes')}" fill="${fillFor('glutes')}"
            d="M117 155 L91 155 L91 194 Q112 198 119 180 Z"><title>${titleFor('glutes')}</title></path>

          <!-- Posterior de Coxa (Isquiotibiais) -->
          <path data-muscle="hamstrings" class="${clsFor('hamstrings')}" fill="${fillFor('hamstrings')}"
            d="M63 196 L88 196 L85 250 L65 248 Z"><title>${titleFor('hamstrings')}</title></path>
          <path data-muscle="hamstrings" class="${clsFor('hamstrings')}" fill="${fillFor('hamstrings')}"
            d="M117 196 L92 196 L95 250 L115 248 Z"><title>${titleFor('hamstrings')}</title></path>

          <!-- Panturrilhas -->
          <path data-muscle="calves" class="${clsFor('calves')}" fill="${fillFor('calves')}"
            d="M65 256 L84 256 L81 316 L68 316 Q59 282 65 256 Z"><title>${titleFor('calves')}</title></path>
          <path data-muscle="calves" class="${clsFor('calves')}" fill="${fillFor('calves')}"
            d="M115 256 L96 256 L99 316 L112 316 Q121 282 115 256 Z"><title>${titleFor('calves')}</title></path>
        </svg>
      </div>
    </div>
  `;
}
