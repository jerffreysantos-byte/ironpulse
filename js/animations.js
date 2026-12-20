// ============================================================================
// IRONPULSE — Motor de Animações Biomecânicas em Movimento (SVG Articulado HD)
// 100% offline, instantâneo, dark-mode nativo, músculo-alvo pulsante
// ============================================================================

const ANIM_MAP = {
  // Peitoral
  supino_inclinado_halter:   'incline_press',
  supino_inclinado_smith:    'incline_press',
  crucifixo_inclinado_polia: 'cable_fly',
  supino_reto_barra:         'flat_press',
  supino_maquina_articulado: 'flat_press',
  flexao_solo_peso:          'pushup',
  peck_deck_voador:          'cable_fly',
  // Costas
  puxada_alta_pronada:       'lat_pulldown',
  barra_fixa_pronada:        'pullup',
  pulldown_corda:            'lat_pulldown',
  remada_curvada_barra:      'bent_row',
  remada_baixa_triangulo:    'seated_row',
  remada_serrote_halter:     'bent_row',
  // Ombros
  desenvolvimento_halter:    'shoulder_press',
  desenvolvimento_maquina:   'shoulder_press',
  elevacao_lateral_halter:   'lateral_raise',
  elevacao_lateral_polia:    'lateral_raise',
  // Bíceps
  rosca_direta_barra_w:      'bicep_curl',
  rosca_alternada_halter:    'bicep_curl',
  rosca_martelo_halter:      'bicep_curl',
  // Tríceps
  triceps_corda_polia:       'triceps_pushdown',
  triceps_testa_barra:       'triceps_overhead',
  triceps_frances_polia:     'triceps_overhead',
  // Pernas & Glúteos
  agachamento_livre:         'squat',
  leg_press_45:              'leg_press',
  agachamento_bulgaro:       'squat',
  cadeira_extensora:         'leg_extension',
  stiff_barra:               'stiff_rdl',
  mesa_flexora:              'leg_curl',
  cadeira_flexora:           'leg_curl',
  elevacao_pelvica:          'hip_thrust',
  // Panturrilha & Core
  panturrilha_em_pe:         'calf_raise',
  abdominal_cabo_crunch:     'ab_crunch',
  prancha_abdominal:         'ab_crunch'
};

export function renderExerciseAnimation(exerciseId, { size = 'thumb', speed = 1, paused = false } = {}) {
  const type = ANIM_MAP[exerciseId] || 'flat_press';
  const dur = (2.6 / speed).toFixed(2) + 's';
  const cls = `ex-anim-svg ${size === 'hd' ? 'ex-anim-hd' : 'ex-anim-thumb'} ${paused ? 'anim-paused' : ''}`;

  const scenes = {
    // 1. SUPINO INCLINADO (Banco 35° + halteres/barra subindo e descendo)
    incline_press: `
      <line x1="22" y1="106" x2="178" y2="106" stroke="#222C3C" stroke-width="3" stroke-linecap="round"/>
      <!-- Banco inclinado -->
      <line x1="50" y1="90" x2="112" y2="54" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
      <line x1="56" y1="88" x2="56" y2="106" stroke="#334155" stroke-width="5"/>
      <line x1="102" y1="62" x2="102" y2="106" stroke="#334155" stroke-width="5"/>
      <!-- Atleta -->
      <circle cx="116" cy="40" r="8" fill="#CBD5E1"/>
      <line x1="108" y1="48" x2="66" y2="75" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <!-- Músculo alvo Peitoral Superior pulsando -->
      <ellipse cx="95" cy="54" rx="11" ry="6" transform="rotate(-32 95 54)" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <line x1="66" y1="76" x2="48" y2="96" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
      <!-- Braço + Carga em movimento vertical -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,12; 0,-20; 0,12" dur="${dur}" keyTimes="0;0.45;1" calcMode="spline" keySplines="0.4 0 0.2 1; 0.4 0 0.2 1" repeatCount="indefinite"/>
        <line x1="96" y1="54" x2="96" y2="30" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <rect x="76" y="21" width="40" height="6" rx="3" fill="#B8FF3B"/>
        <rect x="72" y="15" width="7" height="18" rx="2.5" fill="#B8FF3B"/>
        <rect x="113" y="15" width="7" height="18" rx="2.5" fill="#B8FF3B"/>
      </g>
    `,

    // 2. SUPINO RETO
    flat_press: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3" stroke-linecap="round"/>
      <!-- Banco reto -->
      <rect x="44" y="78" width="96" height="8" rx="4" fill="#334155"/>
      <line x1="58" y1="86" x2="58" y2="106" stroke="#334155" stroke-width="5"/>
      <line x1="126" y1="86" x2="126" y2="106" stroke="#334155" stroke-width="5"/>
      <!-- Atleta deitado -->
      <circle cx="144" cy="70" r="8" fill="#CBD5E1"/>
      <line x1="132" y1="73" x2="72" y2="73" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="114" cy="69" rx="13" ry="5" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <polyline points="72,73 48,78 44,104" fill="none" stroke="#64748B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Barra + Braços -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,18; 0,-20; 0,18" dur="${dur}" keyTimes="0;0.45;1" calcMode="spline" keySplines="0.4 0 0.2 1; 0.4 0 0.2 1" repeatCount="indefinite"/>
        <line x1="114" y1="68" x2="114" y2="38" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <line x1="88" y1="36" x2="140" y2="36" stroke="#F8FAFC" stroke-width="4" stroke-linecap="round"/>
        <rect x="84" y="24" width="9" height="24" rx="3" fill="#B8FF3B"/>
        <rect x="135" y="24" width="9" height="24" rx="3" fill="#B8FF3B"/>
      </g>
    `,

    // 3. CRUCIFIXO / PECK DECK (Abertura e fechamento dos braços)
    cable_fly: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <!-- Torres polia -->
      <rect x="24" y="18" width="8" height="88" rx="3" fill="#334155"/>
      <rect x="168" y="18" width="8" height="88" rx="3" fill="#334155"/>
      <!-- Atleta de frente -->
      <circle cx="100" cy="28" r="8" fill="#CBD5E1"/>
      <path d="M84 42 L116 42 L111 76 L89 76 Z" fill="#64748B"/>
      <ellipse cx="100" cy="52" rx="14" ry="8" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <line x1="92" y1="76" x2="88" y2="105" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
      <line x1="108" y1="76" x2="112" y2="105" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
      <!-- Braço esquerdo abrindo/fechando -->
      <g>
        <animateTransform attributeName="transform" type="rotate" values="35 84 46; -28 84 46; 35 84 46" dur="${dur}" repeatCount="indefinite"/>
        <line x1="84" y1="46" x2="48" y2="54" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <circle cx="48" cy="54" r="5" fill="#B8FF3B"/>
      </g>
      <!-- Braço direito abrindo/fechando -->
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-35 116 46; 28 116 46; -35 116 46" dur="${dur}" repeatCount="indefinite"/>
        <line x1="116" y1="46" x2="152" y2="54" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <circle cx="152" cy="54" r="5" fill="#B8FF3B"/>
      </g>
    `,

    // 4. FLEXÃO DE BRAÇOS
    pushup: `
      <line x1="18" y1="104" x2="182" y2="104" stroke="#222C3C" stroke-width="3" stroke-linecap="round"/>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="14 42 100; -5 42 100; 14 42 100" dur="${dur}" repeatCount="indefinite"/>
        <circle cx="150" cy="64" r="8" fill="#CBD5E1"/>
        <line x1="140" y1="68" x2="42" y2="98" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
        <ellipse cx="122" cy="75" rx="12" ry="5" transform="rotate(-17 122 75)" fill="#B8FF3B">
          <animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/>
        </ellipse>
      </g>
      <line x1="136" y1="74" x2="136" y2="103" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
    `,

    // 5. PUXADA ALTA / PULLEY
    lat_pulldown: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <!-- Estrutura Pulley -->
      <line x1="100" y1="8" x2="100" y2="16" stroke="#475569" stroke-width="4"/>
      <rect x="78" y="84" width="44" height="7" rx="3" fill="#334155"/>
      <!-- Atleta sentado -->
      <circle cx="100" cy="46" r="8" fill="#CBD5E1"/>
      <path d="M84 56 L116 56 L110 86 L90 86 Z" fill="#64748B"/>
      <!-- Dorsal pulsando -->
      <path d="M84 58 L94 82 L88 82 Z M116 58 L106 82 L112 82 Z" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </path>
      <!-- Barra + Cabo + Braços puxando para baixo -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,-20; 0,16; 0,-20" dur="${dur}" repeatCount="indefinite"/>
        <line x1="100" y1="0" x2="100" y2="34" stroke="#64748B" stroke-width="2" stroke-dasharray="3 2"/>
        <line x1="58" y1="34" x2="142" y2="34" stroke="#B8FF3B" stroke-width="5" stroke-linecap="round"/>
        <line x1="68" y1="34" x2="84" y2="58" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="132" y1="34" x2="116" y2="58" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>
      </g>
    `,

    // 6. BARRA FIXA
    pullup: `
      <line x1="40" y1="16" x2="160" y2="16" stroke="#B8FF3B" stroke-width="5" stroke-linecap="round"/>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,24; 0,-8; 0,24" dur="${dur}" repeatCount="indefinite"/>
        <circle cx="100" cy="34" r="8" fill="#CBD5E1"/>
        <path d="M84 44 L116 44 L110 76 L90 76 Z" fill="#64748B"/>
        <ellipse cx="100" cy="58" rx="13" ry="8" fill="#B8FF3B">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
        </ellipse>
        <line x1="93" y1="76" x2="90" y2="104" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
        <line x1="107" y1="76" x2="110" y2="104" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>
        <line x1="84" y1="46" x2="66" y2="18" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="116" y1="46" x2="134" y2="18" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>
      </g>
    `,

    // 7. REMADA CURVADA / SERROTE
    bent_row: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <!-- Tronco inclinado 45° -->
      <circle cx="136" cy="36" r="8" fill="#CBD5E1"/>
      <line x1="128" y1="42" x2="84" y2="66" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="108" cy="51" rx="14" ry="5" transform="rotate(-28 108 51)" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <polyline points="84,66 74,86 78,105" fill="none" stroke="#64748B" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Braço + Barra puxando até o umbigo -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,18; -10,-12; 0,18" dur="${dur}" repeatCount="indefinite"/>
        <line x1="118" y1="48" x2="118" y2="78" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <circle cx="118" cy="80" r="11" fill="none" stroke="#B8FF3B" stroke-width="4"/>
        <circle cx="118" cy="80" r="4" fill="#B8FF3B"/>
      </g>
    `,

    // 8. REMADA BAIXA SENTADA
    seated_row: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="24" y="20" width="10" height="86" rx="3" fill="#334155"/>
      <rect x="86" y="88" width="54" height="8" rx="4" fill="#334155"/>
      <!-- Atleta sentado -->
      <circle cx="122" cy="36" r="8" fill="#CBD5E1"/>
      <line x1="122" y1="46" x2="122" y2="84" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <ellipse cx="122" cy="60" rx="6" ry="12" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <line x1="120" y1="84" x2="62" y2="90" stroke="#64748B" stroke-width="7.5" stroke-linecap="round"/>
      <!-- Cabo + Puxada horizontal -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="-22,0; 18,0; -22,0" dur="${dur}" repeatCount="indefinite"/>
        <line x1="34" y1="68" x2="94" y2="68" stroke="#64748B" stroke-width="2.2" stroke-dasharray="3 2"/>
        <polygon points="94,61 102,68 94,75" fill="#B8FF3B"/>
        <line x1="98" y1="68" x2="122" y2="56" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
      </g>
    `,

    // 9. DESENVOLVIMENTO DE OMBROS
    shoulder_press: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="76" y="84" width="48" height="8" rx="4" fill="#334155"/>
      <circle cx="100" cy="42" r="8" fill="#CBD5E1"/>
      <path d="M84 54 L116 54 L111 86 L89 86 Z" fill="#64748B"/>
      <circle cx="82" cy="55" r="7" fill="#B8FF3B"><animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/></circle>
      <circle cx="118" cy="55" r="7" fill="#B8FF3B"><animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/></circle>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,12; 0,-22; 0,12" dur="${dur}" repeatCount="indefinite"/>
        <line x1="74" y1="54" x2="70" y2="32" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <line x1="126" y1="54" x2="130" y2="32" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <rect x="58" y="25" width="22" height="8" rx="3" fill="#B8FF3B"/>
        <rect x="120" y="25" width="22" height="8" rx="3" fill="#B8FF3B"/>
      </g>
    `,

    // 10. ELEVAÇÃO LATERAL
    lateral_raise: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <circle cx="100" cy="26" r="8" fill="#CBD5E1"/>
      <path d="M86 38 L114 38 L110 74 L90 74 Z" fill="#64748B"/>
      <line x1="93" y1="74" x2="90" y2="105" stroke="#64748B" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="107" y1="74" x2="110" y2="105" stroke="#64748B" stroke-width="6.5" stroke-linecap="round"/>
      <circle cx="84" cy="40" r="6.5" fill="#B8FF3B"><animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/></circle>
      <circle cx="116" cy="40" r="6.5" fill="#B8FF3B"><animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/></circle>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="68 84 40; -6 84 40; 68 84 40" dur="${dur}" repeatCount="indefinite"/>
        <line x1="84" y1="40" x2="46" y2="42" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="38" y="37" width="12" height="10" rx="3" fill="#B8FF3B"/>
      </g>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-68 116 40; 6 116 40; -68 116 40" dur="${dur}" repeatCount="indefinite"/>
        <line x1="116" y1="40" x2="154" y2="42" stroke="#E2E8F0" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="150" y="37" width="12" height="10" rx="3" fill="#B8FF3B"/>
      </g>
    `,

    // 11. ROSCA BÍCEPS
    bicep_curl: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <circle cx="96" cy="24" r="8" fill="#CBD5E1"/>
      <line x1="96" y1="34" x2="96" y2="72" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <line x1="96" y1="72" x2="96" y2="105" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
      <!-- Braço superior fixo + Bíceps pulsando -->
      <line x1="98" y1="40" x2="98" y2="62" stroke="#E2E8F0" stroke-width="6.5" stroke-linecap="round"/>
      <ellipse cx="102" cy="51" rx="5.5" ry="9" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <!-- Antebraço pivotando no cotovelo -->
      <g>
        <animateTransform attributeName="transform" type="rotate" values="70 98 62; -52 98 62; 70 98 62" dur="${dur}" repeatCount="indefinite"/>
        <line x1="98" y1="62" x2="124" y2="62" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <circle cx="126" cy="62" r="8" fill="#B8FF3B"/>
      </g>
    `,

    // 12. TRÍCEPS CORDA POLIA ALTA
    triceps_pushdown: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="148" y="14" width="10" height="92" rx="3" fill="#334155"/>
      <circle cx="90" cy="26" r="8" fill="#CBD5E1"/>
      <line x1="90" y1="36" x2="88" y2="72" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <line x1="88" y1="72" x2="86" y2="105" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
      <line x1="92" y1="42" x2="94" y2="62" stroke="#E2E8F0" stroke-width="6.5" stroke-linecap="round"/>
      <ellipse cx="88" cy="52" rx="5" ry="9" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-38 94 62; 68 94 62; -38 94 62" dur="${dur}" repeatCount="indefinite"/>
        <line x1="94" y1="62" x2="122" y2="62" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <circle cx="122" cy="62" r="5" fill="#B8FF3B"/>
      </g>
      <line x1="148" y1="18" x2="120" y2="54" stroke="#64748B" stroke-width="2" stroke-dasharray="3 2"/>
    `,

    // 13. TRÍCEPS FRANCÊS / TESTA
    triceps_overhead: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <circle cx="96" cy="40" r="8" fill="#CBD5E1"/>
      <line x1="96" y1="50" x2="96" y2="82" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
      <line x1="96" y1="82" x2="96" y2="105" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
      <line x1="96" y1="52" x2="96" y2="26" stroke="#E2E8F0" stroke-width="6.5" stroke-linecap="round"/>
      <ellipse cx="91" cy="39" rx="5" ry="9" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-115 96 26; -10 96 26; -115 96 26" dur="${dur}" repeatCount="indefinite"/>
        <line x1="96" y1="26" x2="120" y2="20" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <rect x="116" y="13" width="12" height="12" rx="3" fill="#B8FF3B"/>
      </g>
    `,

    // 14. AGACHAMENTO LIVRE / BÚLGARO
    squat: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <!-- Pés fixos -->
      <line x1="86" y1="104" x2="112" y2="104" stroke="#94A3B8" stroke-width="5" stroke-linecap="round"/>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,24; 0,0" dur="${dur}" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.4 0 0.2 1; 0.4 0 0.2 1" repeatCount="indefinite"/>
        <circle cx="100" cy="20" r="8" fill="#CBD5E1"/>
        <!-- Barra nas costas -->
        <line x1="68" y1="28" x2="132" y2="28" stroke="#F8FAFC" stroke-width="4" stroke-linecap="round"/>
        <rect x="64" y="18" width="8" height="20" rx="2.5" fill="#B8FF3B"/>
        <rect x="128" y="18" width="8" height="20" rx="2.5" fill="#B8FF3B"/>
        <!-- Tronco -->
        <line x1="100" y1="30" x2="94" y2="62" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
        <!-- Quadríceps pulsando -->
        <ellipse cx="104" cy="70" rx="13" ry="6" transform="rotate(24 104 70)" fill="#B8FF3B">
          <animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/>
        </ellipse>
        <polyline points="94,62 114,76 98,84" fill="none" stroke="#E2E8F0" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    `,

    // 15. LEG PRESS 45°
    leg_press: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <!-- Trilho 45° -->
      <line x1="60" y1="98" x2="164" y2="18" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
      <!-- Banco encosto -->
      <line x1="34" y1="68" x2="66" y2="96" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
      <circle cx="42" cy="60" r="7.5" fill="#CBD5E1"/>
      <line x1="48" y1="68" x2="72" y2="88" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="88" cy="76" rx="13" ry="6" transform="rotate(-35 88 76)" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.35;1;0.35" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <!-- Plataforma deslizando no trilho 45° -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="-16,13; 18,-14; -16,13" dur="${dur}" repeatCount="indefinite"/>
        <line x1="72" y1="88" x2="116" y2="54" stroke="#E2E8F0" stroke-width="7.5" stroke-linecap="round"/>
        <line x1="110" y1="42" x2="132" y2="68" stroke="#B8FF3B" stroke-width="8" stroke-linecap="round"/>
        <circle cx="134" cy="44" r="10" fill="none" stroke="#B8FF3B" stroke-width="4"/>
      </g>
    `,

    // 16. CADEIRA EXTENSORA
    leg_extension: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="52" y="72" width="46" height="8" rx="4" fill="#334155"/>
      <line x1="56" y1="36" x2="56" y2="76" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
      <circle cx="66" cy="34" r="8" fill="#CBD5E1"/>
      <line x1="66" y1="44" x2="66" y2="70" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
      <line x1="66" y1="70" x2="98" y2="70" stroke="#94A3B8" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="84" cy="67" rx="13" ry="5" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <!-- Canela estendendo a partir do joelho -->
      <g>
        <animateTransform attributeName="transform" type="rotate" values="78 98 70; 2 98 70; 78 98 70" dur="${dur}" repeatCount="indefinite"/>
        <line x1="98" y1="70" x2="134" y2="70" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
        <circle cx="132" cy="70" r="6" fill="#B8FF3B"/>
      </g>
    `,

    // 17. STIFF / RDL
    stiff_rdl: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <line x1="90" y1="68" x2="90" y2="105" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="86" cy="84" rx="5" ry="13" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <!-- Tronco articulando no quadril -->
      <g>
        <animateTransform attributeName="transform" type="rotate" values="72 90 68; 4 90 68; 72 90 68" dur="${dur}" repeatCount="indefinite"/>
        <line x1="90" y1="68" x2="90" y2="30" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
        <circle cx="90" cy="20" r="8" fill="#CBD5E1"/>
        <line x1="92" y1="36" x2="102" y2="68" stroke="#E2E8F0" stroke-width="6" stroke-linecap="round"/>
        <circle cx="104" cy="72" r="9" fill="none" stroke="#B8FF3B" stroke-width="4"/>
      </g>
    `,

    // 18. MESA / CADEIRA FLEXORA
    leg_curl: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="40" y="74" width="90" height="8" rx="4" fill="#334155"/>
      <circle cx="48" cy="64" r="7.5" fill="#CBD5E1"/>
      <line x1="56" y1="69" x2="112" y2="69" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="96" cy="65" rx="14" ry="5" fill="#B8FF3B">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
      </ellipse>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="0 114 69; -96 114 69; 0 114 69" dur="${dur}" repeatCount="indefinite"/>
        <line x1="114" y1="69" x2="148" y2="69" stroke="#E2E8F0" stroke-width="7" stroke-linecap="round"/>
        <circle cx="144" cy="66" r="6" fill="#B8FF3B"/>
      </g>
    `,

    // 19. ELEVAÇÃO PÉLVICA (HIP THRUST)
    hip_thrust: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="34" y="66" width="28" height="40" rx="4" fill="#334155"/>
      <circle cx="52" cy="54" r="8" fill="#CBD5E1"/>
      <line x1="138" y1="74" x2="138" y2="105" stroke="#64748B" stroke-width="7.5" stroke-linecap="round"/>
      <!-- Quadril subindo e descendo -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,18; 0,-4; 0,18" dur="${dur}" repeatCount="indefinite"/>
        <line x1="60" y1="64" x2="102" y2="70" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
        <line x1="102" y1="70" x2="138" y2="70" stroke="#E2E8F0" stroke-width="9" stroke-linecap="round"/>
        <ellipse cx="100" cy="72" rx="12" ry="7" fill="#B8FF3B">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
        </ellipse>
        <circle cx="102" cy="60" r="10" fill="none" stroke="#B8FF3B" stroke-width="4"/>
      </g>
    `,

    // 20. PANTURRILHA EM PÉ
    calf_raise: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="76" y="96" width="48" height="10" rx="3" fill="#334155"/>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,5; 0,-12; 0,5" dur="${dur}" repeatCount="indefinite"/>
        <circle cx="100" cy="20" r="8" fill="#CBD5E1"/>
        <line x1="100" y1="30" x2="100" y2="66" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
        <line x1="100" y1="66" x2="100" y2="96" stroke="#E2E8F0" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="95" cy="84" rx="5.5" ry="10" fill="#B8FF3B">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
        </ellipse>
      </g>
    `,

    // 21. ABDOMINAL CRUNCH
    ab_crunch: `
      <line x1="20" y1="106" x2="180" y2="106" stroke="#222C3C" stroke-width="3"/>
      <rect x="148" y="14" width="10" height="92" rx="3" fill="#334155"/>
      <line x1="78" y1="102" x2="104" y2="102" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>
      <line x1="98" y1="100" x2="98" y2="72" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="10 98 72; 58 98 72; 10 98 72" dur="${dur}" repeatCount="indefinite"/>
        <line x1="98" y1="72" x2="98" y2="40" stroke="#94A3B8" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="103" cy="57" rx="5.5" ry="11" fill="#B8FF3B">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="${dur}" repeatCount="indefinite"/>
        </ellipse>
        <circle cx="98" cy="30" r="8" fill="#CBD5E1"/>
        <line x1="102" y1="36" x2="114" y2="32" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
      </g>
      <line x1="148" y1="18" x2="116" y2="34" stroke="#B8FF3B" stroke-width="2" stroke-dasharray="3 2"/>
    `
  };

  return `
    <svg class="${cls}" viewBox="0 0 200 116" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Demonstração em movimento do exercício">
      <defs>
        <radialGradient id="glow_${type}" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#B8FF3B" stop-opacity="0.10"/>
          <stop offset="100%" stop-color="#0D121B" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="200" height="116" rx="12" fill="#0D121B"/>
      <rect width="200" height="116" rx="12" fill="url(#glow_${type})"/>
      ${scenes[type] || scenes.flat_press}
    </svg>
  `;
}
