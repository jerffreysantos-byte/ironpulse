// ============================================================================
// IRONPULSE — Controlador SPA Principal (Dashboard, Treino, Dieta, Cardio, Fadiga)
// ============================================================================
import {
  EXERCISES, MUSCLES, SPLITS, FOOD_DB, FAVORITE_MEALS, CARDIO_MODALITIES, SET_TYPES, GOAL_PHASES, ACTIVITY_LEVELS
} from './data.js?v=8';
import {
  getExerciseById, getPhaseById, calculateMetabolics, getDailyNutritionTargets,
  getSmartSwaps, getProgressionSuggestion, computeMuscleRecovery,
  getMuscleBalanceAlerts, getExerciseStats, calculateCardioMetrics, calculateBarbellPlates
} from './engine.js?v=8';
import { renderExerciseAnimation } from './animations.js?v=8';
import { mountViewer3D, disposeViewer3D, disposeAllViewers3D } from './viewer3d.js?v=8';
import { renderBodyMapSVG } from './body-svg.js?v=8';
import { drawRadarChart, drawProgressionChart } from './charts.js?v=8';
import {
  playTickBeep, playRestFinishedAlert, requestNotificationPermission,
  acquireWakeLock, releaseWakeLock
} from './audio.js?v=8';
import { analyzeMealWithAI, calcItemMacros } from './ai.js?v=8';
import {
  loadState, saveState, todayISO, createActiveSessionFromPlan, resetDemoState
} from './store.js?v=8';

const FALLBACK_MEDIA_3D = {
  image: './assets/3d/incline_press.jpg',
  tempo: { ecc: 3, pause: 1, con: 1, peak: 1, label: '3-1-1-1' },
  breathing: 'Inspire na fase excêntrica (descida) e expire na fase concêntrica (força).',
  pins: [
    { num: 1, x: 48, y: 40, color: '#EF4444', target: 'kin-1', title: 'Músculo Primário' },
    { num: 2, x: 40, y: 44, color: '#F59E0B', target: 'kin-2', title: 'Secundário' },
    { num: 3, x: 52, y: 52, color: '#22C55E', target: 'kin-3', title: 'Estabilizador' }
  ]
};

function safeMedia3d(ex) {
  return (ex && ex.media3d && ex.media3d.image) ? ex.media3d : FALLBACK_MEDIA_3D;
}

let state = loadState();
let currentTab = 'dashboard';
let workoutMode = 'focus';      // 'focus' (1 exercício por tela) | 'list'
let focusExIdx = 0;
let focusSetIdx = 0;
let focusStageTab = 'hd';       // 'hd' | '360'
let focusShowSteps = false;
let focusViewer = null;
let selectedChartExercise = 'supino_inclinado_halter';
let selectedChartMetric = 'maxKg';
let selectedMuscleDetail = null;
let pendingMealDraft = null;
let deferredInstallPrompt = null;
let guidePlayerState = { exerciseId: null, speed: 1, viewer: null };
let profileDraftGoal = null;
let activeBodyViewer = null;

// Coach de Cadência ao Vivo (Metrônomo Visual + Sonoro 3-1-1-1)
const cadenceCoach = {
  running: false,
  intervalId: null,
  rep: 1,
  phaseIdx: 0,
  elapsedMs: 0,
  phases: []
};

function stopCadenceCoach() {
  clearInterval(cadenceCoach.intervalId);
  cadenceCoach.intervalId = null;
  cadenceCoach.running = false;
}

function updateCadenceDOM() {
  const box = $('#cadenceBox');
  if (!box) { stopCadenceCoach(); return; }
  const ph = cadenceCoach.phases[cadenceCoach.phaseIdx];
  if (!ph) return;
  const pct = Math.min(100, Math.round((cadenceCoach.elapsedMs / Math.max(200, ph.durMs)) * 100));
  const remS = Math.max(0.1, (ph.durMs - cadenceCoach.elapsedMs) / 1000).toFixed(1);
  const lbl = $('#cadenceLiveLabel');
  const repEl = $('#cadenceLiveRep');
  const bar = $('#cadenceLiveBar');
  if (lbl) { lbl.textContent = `${ph.icon} ${ph.name} (${remS}s)`; lbl.style.color = ph.color; }
  if (repEl) repEl.textContent = `Rep ${cadenceCoach.rep}`;
  if (bar) { bar.style.width = `${pct}%`; bar.style.background = ph.color; }
}

function startCadenceCoach(tempo) {
  stopCadenceCoach();
  const ecc = Number(String(tempo?.ecc || 3).replace(/\D/g, '')) || 3;
  const pause = Number(String(tempo?.pause || 0).replace(/\D/g, '')) || 0;
  const con = Number(String(tempo?.con || 1).replace(/\D/g, '')) || 1;
  const peak = Number(String(tempo?.peak || 0).replace(/\D/g, '')) || 0;

  const phases = [
    { name: 'DESÇA CONTROLANDO', icon: '⬇️', durMs: ecc * 1000, color: '#38BDF8', freq: 440 }
  ];
  if (pause > 0) phases.push({ name: 'SEGURE EMBAIXO', icon: '⏸️', durMs: pause * 1000, color: '#FBBF24', freq: 520 });
  phases.push({ name: 'EMPURRE / PUXE FORTE!', icon: '⬆️', durMs: con * 1000, color: '#B8FF3B', freq: 780 });
  if (peak > 0) phases.push({ name: 'CONTRAIA NO PICO!', icon: '💥', durMs: peak * 1000, color: '#EF4444', freq: 660 });

  cadenceCoach.running = true;
  cadenceCoach.rep = 1;
  cadenceCoach.phaseIdx = 0;
  cadenceCoach.elapsedMs = 0;
  cadenceCoach.phases = phases;
  playTickBeep(phases[0].freq, 0.06);

  cadenceCoach.intervalId = setInterval(() => {
    if (!cadenceCoach.running) return;
    cadenceCoach.elapsedMs += 100;
    const cur = cadenceCoach.phases[cadenceCoach.phaseIdx];
    if (cadenceCoach.elapsedMs >= cur.durMs) {
      cadenceCoach.elapsedMs = 0;
      cadenceCoach.phaseIdx++;
      if (cadenceCoach.phaseIdx >= cadenceCoach.phases.length) {
        cadenceCoach.phaseIdx = 0;
        cadenceCoach.rep++;
      }
      const next = cadenceCoach.phases[cadenceCoach.phaseIdx];
      playTickBeep(next.freq, 0.06);
    }
    updateCadenceDOM();
  }, 100);
}

function renderPlateLoaderHTML(weightKg, equipment) {
  const info = calculateBarbellPlates(weightKg, equipment);
  if (info.mode === 'dumbbell') {
    return `
      <div class="plate-box">
        <div>
          <div style="font-size:11.5px;font-weight:800;color:var(--text)">🏋️ Halteres: ${info.perHand} kg cada mão</div>
          <div style="font-size:10.5px;color:var(--text-dim)">Carga total combinada: ${info.total} kg</div>
        </div>
        <span class="badge badge-lime">${info.perHand} kg / lado</span>
      </div>
    `;
  }
  if (info.mode === 'barbell') {
    const discs = info.plates.length
      ? info.plates.map((p) => `<div class="plate-disc plate-${String(p)}">${p >= 5 ? p : ''}</div>`).join('')
      : '<span style="font-size:10.5px;color:var(--text-muted)">Só a barra</span>';
    return `
      <div class="plate-box">
        <div>
          <div style="font-size:11.5px;font-weight:800;color:var(--text)">⚖️ Anilhas por lado: <span class="text-lime">${info.perSide} kg</span></div>
          <div style="font-size:10.5px;color:var(--text-dim)">Barra ${info.barKg}kg ${info.plates.length ? '+ [' + info.plates.join(' + ') + '] kg/lado' : ''}</div>
        </div>
        <div class="plate-visual" aria-label="Anilhas por lado">
          <div class="plate-bar-stub"></div>
          <div class="plate-collar"></div>
          ${discs}
        </div>
      </div>
    `;
  }
  if (info.mode === 'stack') {
    return `
      <div class="plate-box">
        <div>
          <div style="font-size:11.5px;font-weight:800;color:var(--text)">⚙️ Máquina / Polia: ${info.total} kg</div>
          <div style="font-size:10.5px;color:var(--text-dim)">Ajuste o pino ou anilhas totais da máquina</div>
        </div>
        <span class="badge badge-cyan">${info.total} kg</span>
      </div>
    `;
  }
  return '';
}

function getWorkoutGroups(aw) {
  const split = SPLITS[aw.splitKey];
  const day = split?.days?.[aw.dayIndex];
  if (day && day.groups) return day.groups;
  const counts = {};
  aw.exercises.forEach((item) => {
    const ex = getExerciseById(item.exerciseId);
    const lbl = (MUSCLES[ex.muscle]?.label || ex.muscle).split('/')[0].trim();
    counts[lbl] = (counts[lbl] || 0) + 1;
  });
  const palette = ['#EF4444', '#F59E0B', '#A78BFA', '#38BDF8', '#22C55E'];
  return Object.entries(counts).map(([label, count], i) => ({
    label, count, color: palette[i % palette.length]
  }));
}

function syncFocusSetToNextPending() {
  const aw = state.activeWorkout;
  if (!aw?.exercises?.length) return;
  if (focusExIdx >= aw.exercises.length) focusExIdx = 0;
  const item = aw.exercises[focusExIdx];
  const nextUndone = item.sets.findIndex((s) => !s.done);
  focusSetIdx = nextUndone >= 0 ? nextUndone : Math.max(0, item.sets.length - 1);
}

// Cronômetro baseado em timestamp real (preciso mesmo se a tela bloquear)
const restTimer = {
  endAt: 0,
  intervalId: null,
  exerciseName: ''
};

// ---------- Helpers de UI ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (m) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
  ));
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2800);
}

function openSheet(html) {
  $('#sheetContent').innerHTML = `<div class="sheet-handle"></div>${html}`;
  $('#sheetBackdrop').classList.remove('hidden');
}

function closeSheet() {
  disposeViewer3D('guide3DStage');
  guidePlayerState.viewer = null;
  $('#sheetBackdrop').classList.add('hidden');
  $('#sheetContent').innerHTML = '';
}

function getTodayMeals() {
  const t = todayISO();
  return (state.meals || []).filter((m) => m.date === t);
}

function getTodayCardio() {
  const t = todayISO();
  return (state.cardioLogs || []).filter((c) => c.date === t);
}

function getTodayTotals() {
  const meals = getTodayMeals();
  const cardio = getTodayCardio();
  const consumed = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + Number(m.kcal || 0),
      p: acc.p + Number(m.p || 0),
      c: acc.c + Number(m.c || 0),
      f: acc.f + Number(m.f || 0)
    }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );
  const cardioKcal = cardio.reduce((a, c) => a + Number(c.kcal || 0), 0);
  const cardioSteps = cardio.reduce((a, c) => a + Number(c.steps || 0), 0);
  const waterMl = Number((state.waterByDate || {})[todayISO()] || 0);
  const targets = getDailyNutritionTargets(state.profile, state.dayMode, cardioKcal);

  return { consumed, cardioKcal, cardioSteps, waterMl, targets };
}

// ---------- Cronômetro de Descanso ----------
function startRestTimer(seconds, exerciseName = '') {
  requestNotificationPermission();
  acquireWakeLock();
  restTimer.endAt = Date.now() + seconds * 1000;
  restTimer.exerciseName = exerciseName;
  $('#restBar').classList.remove('hidden');
  $('#restLabel').textContent = exerciseName ? `Descanso • ${exerciseName}` : 'Descanso automático';
  clearInterval(restTimer.intervalId);

  const tick = () => {
    const remMs = restTimer.endAt - Date.now();
    const remSec = Math.max(0, Math.ceil(remMs / 1000));
    const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
    const ss = String(remSec % 60).padStart(2, '0');
    $('#restDisplay').textContent = `${mm}:${ss}`;

    if (remSec <= 3 && remSec > 0) playTickBeep(620, 0.06);
    if (remSec <= 0) {
      stopRestTimer();
      playRestFinishedAlert();
      showToast('⏱️ Descanso finalizado! Hora da próxima série!');
    }
  };
  tick();
  restTimer.intervalId = setInterval(tick, 500);
}

function adjustRestTimer(deltaSec) {
  if (!restTimer.endAt) return;
  restTimer.endAt = Math.max(Date.now() + 3000, restTimer.endAt + deltaSec * 1000);
  const remSec = Math.max(0, Math.ceil((restTimer.endAt - Date.now()) / 1000));
  $('#restDisplay').textContent = `${String(Math.floor(remSec / 60)).padStart(2, '0')}:${String(remSec % 60).padStart(2, '0')}`;
}

function stopRestTimer() {
  clearInterval(restTimer.intervalId);
  restTimer.intervalId = null;
  restTimer.endAt = 0;
  $('#restBar').classList.add('hidden');
  releaseWakeLock();
}

// ============================================================================
// VIEW 1: DASHBOARD DIÁRIO (Resumo Completo em 1 Tela)
// ============================================================================
function renderDashboard() {
  const { consumed, cardioKcal, cardioSteps, waterMl, targets } = getTodayTotals();
  const remKcal = Math.round(targets.targetCalories - consumed.kcal);
  const kcalPct = Math.min(100, Math.round((consumed.kcal / Math.max(1, targets.targetCalories)) * 100));
  const ringCircum = 2 * Math.PI * 46;
  const ringOffset = ringCircum * (1 - kcalPct / 100);

  const aw = state.activeWorkout;
  const totalWorkingSets = aw.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.setType !== 'warmup').length, 0
  );
  const doneWorkingSets = aw.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.setType !== 'warmup' && s.done).length, 0
  );
  const targetMuscles = [...new Set(aw.exercises.map((e) => MUSCLES[getExerciseById(e.exerciseId).muscle]?.label))];
  const workoutGroups = getWorkoutGroups(aw);
  const recoveryMap = computeMuscleRecovery(state.workoutHistory);
  const recValues = Object.values(recoveryMap).map((r) => r.recoveryPct);
  const avgReadiness = Math.round(recValues.reduce((a, b) => a + b, 0) / Math.max(1, recValues.length));
  const readinessColor = avgReadiness >= 80 ? '#22C55E' : avgReadiness >= 55 ? '#F59E0B' : '#EF4444';
  const rCirc = 2 * Math.PI * 24;
  const rOff = rCirc * (1 - avgReadiness / 100);
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, targets.waterMl)) * 100));

  const pct = (v, t) => Math.min(100, Math.round((v / Math.max(1, t)) * 100));
  const phase = targets.phase;

  return `
    <!-- Card Profissional Estilo Whoop: Prontidão, Fase Atual & Biometria -->
    <section class="card" style="padding:14px">
      <div class="row-between">
        <div class="readiness-row">
          <div class="readiness-ring" title="Prontidão muscular média">
            <svg width="58" height="58" viewBox="0 0 58 58">
              <circle cx="29" cy="29" r="24" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="5"/>
              <circle cx="29" cy="29" r="24" fill="none" stroke="${readinessColor}" stroke-width="5"
                stroke-linecap="round" stroke-dasharray="${rCirc}" stroke-dashoffset="${rOff}"
                transform="rotate(-90 29 29)"/>
            </svg>
            <div class="readiness-ring-val" style="color:${readinessColor}">
              ${avgReadiness}%
              <small>Pronto</small>
            </div>
          </div>
          <div>
            <div style="font-size:15px;font-weight:800;letter-spacing:-0.01em">Olá, ${esc(state.profile.name)} 👋</div>
            <div class="card-subtitle" style="margin-top:1px">${phase.icon} <strong style="color:${phase.color}">${esc(phase.label)}</strong></div>
            <div class="card-subtitle" style="font-size:11px">${esc(phase.tag)}</div>
          </div>
        </div>
        <button class="btn btn-secondary btn-xs" id="btnOpenProfileCard">⚙️ Dados</button>
      </div>

      <!-- Troca Rápida de Fase (1 Toque) -->
      <div class="phase-quick-grid">
        ${['lean_bulk', 'off_season', 'cutting'].map((gid) => {
          const g = getPhaseById(gid);
          const isAct = phase.id === gid;
          return `
            <button class="phase-pill ${isAct ? 'active' : ''}" data-quick-phase="${gid}">
              <span>${g.icon} ${esc(g.short)}</span>
              <small>${g.kcalDelta > 0 ? '+' + g.kcalDelta : g.kcalDelta} kcal</small>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Biometria Resumida -->
      <div class="bio-strip">
        <div class="bio-chip">
          <strong>${state.profile.weightKg}kg</strong>
          <span>Meta ${state.profile.targetWeightKg}kg</span>
        </div>
        <div class="bio-chip">
          <strong>${targets.bmi}</strong>
          <span>IMC</span>
        </div>
        <div class="bio-chip">
          <strong style="color:var(--accent)">${targets.leanMassKg ? targets.leanMassKg + 'kg' : '—'}</strong>
          <span>${targets.bodyFatPct ? 'M.Magra (' + targets.bodyFatPct + '%)' : 'Defina BF%'}</span>
        </div>
        <div class="bio-chip">
          <strong style="color:var(--cyan)">${targets.tdee}</strong>
          <span>GET kcal</span>
        </div>
      </div>

      <!-- Ciclagem de Carboidratos do Dia -->
      <div class="seg-control mt-12">
        <button class="seg-btn ${state.dayMode === 'heavy' ? 'active' : ''}" data-day-mode="heavy">🔥 Pesado (+Carb)</button>
        <button class="seg-btn ${state.dayMode === 'normal' ? 'active' : ''}" data-day-mode="normal">⚡ Normal</button>
        <button class="seg-btn ${state.dayMode === 'rest' ? 'active' : ''}" data-day-mode="rest">🧘 Descanso</button>
      </div>
    </section>

    <!-- Card Hero: Treino do Dia (4+2+2) + 8 Imagens 3D Exclusivas -->
    <section class="card card-hero">
      <div class="card-header">
        <span class="badge badge-lime">TREINO ${esc(aw.code)} • ${esc(aw.splitKey)} PRO</span>
        <button class="btn btn-secondary btn-xs" data-open-library-3d="all">🧬 Atlas 3D</button>
      </div>
      <div style="font-size:17px;font-weight:900;letter-spacing:-0.02em;margin-bottom:8px">${esc(aw.title)}</div>

      <div class="group-summary-pills">
        ${workoutGroups.map((g) => `
          <span class="group-pill"><i class="dot" style="background:${g.color};margin-right:2px"></i>${g.count} ${esc(g.label)}</span>
        `).join('')}
      </div>

      <!-- Carrossel Visual 3D (Todas as imagens exclusivas — toque para treinar direto no exercício) -->
      <div class="dash-3d-strip">
        ${aw.exercises.map((item, idx) => {
          const ex = getExerciseById(item.exerciseId);
          const m3d = safeMedia3d(ex);
          return `
            <button class="dash-3d-tile" data-jump-ex="${idx}" title="Ir para ${esc(ex.name)} no Modo Foco">
              <img src="${m3d.image}" alt="${esc(ex.name)}" loading="lazy" />
              <span class="dash-3d-tile-tag">${idx + 1}/${aw.exercises.length} • ${esc(MUSCLES[ex.muscle]?.label.split('/')[0].trim() || '3D')}</span>
              <span class="dash-3d-tile-name">${esc(ex.name)}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${doneWorkingSets > 0 ? `
        <div class="row-between text-dim" style="margin-bottom:6px">
          <span>Progresso atual</span>
          <strong class="text-lime">${doneWorkingSets}/${totalWorkingSets} séries</strong>
        </div>
        <div class="bar-track" style="margin-bottom:12px">
          <div class="bar-fill" style="width:${Math.round((doneWorkingSets / Math.max(1, totalWorkingSets)) * 100)}%;background:var(--accent)"></div>
        </div>
      ` : ''}
      <button class="btn btn-primary btn-full" data-goto="workout">
        ${doneWorkingSets > 0 ? '▶ CONTINUAR EM MODO FOCO' : '▶ INICIAR TREINO (MODO FOCO)'}
      </button>
    </section>

    <!-- Card Calorias & Macros -->
    <section class="card">
      <div class="card-header">
        <div class="card-title">🍽️ Calorias & Macros</div>
        <button class="btn btn-secondary btn-xs" data-open-photo-ai>+ Foto IA</button>
      </div>
      <div class="kcal-grid">
        <div class="ring-wrap">
          <svg width="116" height="116" viewBox="0 0 116 116">
            <circle cx="58" cy="58" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
            <circle cx="58" cy="58" r="46" fill="none" stroke="${remKcal < 0 ? '#EF4444' : '#B8FF3B'}" stroke-width="10"
              stroke-linecap="round" stroke-dasharray="${ringCircum}" stroke-dashoffset="${ringOffset}"
              transform="rotate(-90 58 58)"/>
          </svg>
          <div class="ring-center">
            <div class="ring-val" style="color:${remKcal < 0 ? '#F87171' : '#F4F7FB'}">${remKcal}</div>
            <div class="ring-lbl">${remKcal < 0 ? 'kcal acima' : 'kcal restam'}</div>
          </div>
        </div>

        <div class="macro-stack">
          <div>
            <div class="macro-row-top">
              <strong style="color:var(--protein)">Proteína</strong>
              <span>${Math.round(consumed.p)} / ${targets.proteinG}g</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.p, targets.proteinG)}%;background:var(--protein)"></div></div>
          </div>
          <div>
            <div class="macro-row-top">
              <strong style="color:var(--carbs)">Carboidrato</strong>
              <span>${Math.round(consumed.c)} / ${targets.carbsG}g</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.c, targets.carbsG)}%;background:var(--carbs)"></div></div>
          </div>
          <div>
            <div class="macro-row-top">
              <strong style="color:var(--fat)">Gordura</strong>
              <span>${Math.round(consumed.f)} / ${targets.fatG}g</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.f, targets.fatG)}%;background:var(--fat)"></div></div>
          </div>
        </div>
      </div>
      <div class="row-between text-dim mt-12" style="font-size:11.5px;border-top:1px solid var(--border);padding-top:9px">
        <span>Meta: ${targets.targetCalories} kcal</span>
        <span>Consumido: ${Math.round(consumed.kcal)} kcal</span>
        <span style="color:var(--cyan)">Cardio: +${targets.cardioBonus} kcal</span>
      </div>
    </section>

    <!-- Hidratação + Cardio lado a lado -->
    <div class="stats-2">
      <section class="card" style="padding:14px">
        <div class="card-title" style="font-size:13px;margin-bottom:6px">💧 Água</div>
        <div style="font-size:20px;font-weight:800;color:var(--cyan)">${(waterMl / 1000).toFixed(2)}L</div>
        <div class="text-dim" style="font-size:11px;margin-bottom:8px">Meta ${(targets.waterMl / 1000).toFixed(1)}L (${waterPct}%)</div>
        <div class="bar-track" style="margin-bottom:10px">
          <div class="bar-fill" style="width:${waterPct}%;background:var(--cyan)"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <button class="btn btn-cyan btn-xs" data-add-water="250">+250</button>
          <button class="btn btn-cyan btn-xs" data-add-water="500">+500</button>
        </div>
      </section>

      <section class="card" style="padding:14px">
        <div class="card-title" style="font-size:13px;margin-bottom:6px">🏃 Cardio Hoje</div>
        <div style="font-size:20px;font-weight:800;color:var(--accent)">${cardioKcal} kcal</div>
        <div class="text-dim" style="font-size:11px;margin-bottom:10px">~${cardioSteps.toLocaleString('pt-BR')} passos • ${getTodayCardio().length} sessão</div>
        <button class="btn btn-secondary btn-xs btn-full" data-goto="cardio">+ Registrar Cardio</button>
      </section>
    </div>

    <!-- Mapa 3D Interativo de Recuperação Muscular (Three.js 360°) -->
    <section class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🧬 Corpo Anatômico 3D (360°)</div>
          <div class="card-subtitle">Arraste para girar • Toque no músculo para ver fadiga</div>
        </div>
        <button class="btn btn-ghost btn-xs" data-goto="analytics">Radar →</button>
      </div>
      <div class="stage-3d-shell">
        <span class="stage-3d-badge">🔄 3D Interativo • Arraste 360°</span>
        <div class="stage-3d-canvas" id="dash3DStage" style="height:260px"></div>
        <div class="stage-3d-controls">
          <div class="stage-3d-btn-group">
            <button class="btn btn-secondary btn-xs" data-cam3d="body:front">Frente</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="body:back">Costas</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="body:spin">360°</button>
          </div>
          <div class="legend-row" style="margin:0;gap:9px">
            <span><i class="dot" style="background:var(--ok)"></i>Pronto</span>
            <span><i class="dot" style="background:var(--warn)"></i>Mod.</span>
            <span><i class="dot" style="background:var(--danger)"></i>Fadiga</span>
          </div>
        </div>
      </div>
    </section>
  `;
}

// ============================================================================
// VIEW 2: MODO ACADEMIA (Treino com Uma Mão, Técnicas, Timer, Troca Inteligente)
// ============================================================================
function renderWorkout() {
  const aw = state.activeWorkout;
  const split = SPLITS[aw.splitKey] || SPLITS.ABC;
  const groups = getWorkoutGroups(aw);

  if (focusExIdx >= aw.exercises.length) focusExIdx = 0;
  const curItem = aw.exercises[focusExIdx];
  if (focusSetIdx >= curItem.sets.length) focusSetIdx = Math.max(0, curItem.sets.length - 1);

  const totalVolume = aw.exercises.reduce((acc, ex) => (
    acc + ex.sets.reduce((sAcc, s) => sAcc + (s.done && s.setType !== 'warmup' ? s.weightKg * s.reps : 0), 0)
  ), 0);
  const doneCount = aw.exercises.reduce((a, ex) => a + ex.sets.filter((s) => s.done && s.setType !== 'warmup').length, 0);
  const totalCount = aw.exercises.reduce((a, ex) => a + ex.sets.filter((s) => s.setType !== 'warmup').length, 0);

  const topShell = `
    <!-- Painel Superior Inteligente: Divisão, Dias e Alternância Modo Foco / Lista -->
    <div class="card" style="padding:12px 13px">
      <div class="row-between" style="margin-bottom:8px">
        <select class="select" id="selSplit" style="min-height:34px;padding:4px 10px;font-size:12px;font-weight:700;flex:1">
          ${Object.entries(SPLITS).map(([k, v]) => `<option value="${k}" ${k === aw.splitKey ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}
        </select>
        <button class="btn btn-secondary btn-xs" data-open-library-3d="all">🧬 Atlas</button>
      </div>

      <div class="split-chips" style="margin-bottom:8px">
        ${split.days.map((d, idx) => `
          <button class="chip ${idx === aw.dayIndex ? 'active' : ''}" data-select-day="${idx}">
            ${esc(d.code)} • ${esc(d.title.split('—')[1]?.trim() || d.title)}
          </button>
        `).join('')}
      </div>

      <div class="row-between" style="gap:8px">
        <div class="group-summary-pills" style="margin:0">
          ${groups.map((g) => `<span class="group-pill" style="padding:3px 8px;font-size:10.5px"><i class="dot" style="background:${g.color};margin-right:2px"></i>${g.count} ${esc(g.label)}</span>`).join('')}
        </div>
        <div class="seg-control" style="grid-template-columns:1fr 1fr;width:136px;padding:3px;flex-shrink:0">
          <button class="seg-btn ${workoutMode === 'focus' ? 'active' : ''}" style="min-height:28px;font-size:10.5px" data-workout-mode="focus">🎯 Foco</button>
          <button class="seg-btn ${workoutMode === 'list' ? 'active' : ''}" style="min-height:28px;font-size:10.5px" data-workout-mode="list">📋 Lista</button>
        </div>
      </div>

      <!-- Barra de Progresso do Dia -->
      <div class="row-between text-dim" style="font-size:11px;margin-top:8px">
        <span>Séries: <strong class="text-lime">${doneCount}/${totalCount}</strong></span>
        <span>Volume: <strong>${Math.round(totalVolume).toLocaleString('pt-BR')} kg</strong></span>
        <span>Exerc.: <strong style="color:var(--cyan)">${focusExIdx + 1}/${aw.exercises.length}</strong></span>
      </div>
      <div class="bar-track" style="margin-top:5px;height:6px">
        <div class="bar-fill" style="width:${Math.round((doneCount / Math.max(1, totalCount)) * 100)}%;background:var(--accent)"></div>
      </div>
    </div>
  `;

  // ---------- MODO FOCO IMERSIVO (1 Exercício por Tela — Limpo, Inovador, 1 Mão) ----------
  if (workoutMode === 'focus') {
    const item = curItem;
    const ex = getExerciseById(item.exerciseId);
    const k = ex.kinesiology;
    const m3d = safeMedia3d(ex);
    const prog = getProgressionSuggestion(ex.id, state.workoutHistory);
    const s = item.sets[focusSetIdx] || item.sets[0];
    const allWorkDone = item.sets.filter((x) => x.setType !== 'warmup').every((x) => x.done);
    const hasNextEx = focusExIdx < aw.exercises.length - 1;
    const nextExName = hasNextEx ? getExerciseById(aw.exercises[focusExIdx + 1].exerciseId).name : '';

    let workCounter = 0;
    const setLabels = item.sets.map((st) => {
      if (st.setType === 'warmup') return 'Aquec.';
      workCounter++;
      return `Série ${workCounter}`;
    });

    const effortOptions = [
      { rpe: 7, label: '😌 Fácil' },
      { rpe: 8, label: '💪 Ideal' },
      { rpe: 9, label: '🔥 Pesado' },
      { rpe: 10, label: '💀 Falha' }
    ];

    return `
      ${topShell}

      <!-- Stepper Rápido dos 8 Exercícios do Dia (1 Toque para Pular) -->
      <div class="focus-stepper">
        ${aw.exercises.map((it, idx) => {
          const eMeta = getExerciseById(it.exerciseId);
          const doneEx = it.sets.filter((x) => x.setType !== 'warmup').every((x) => x.done);
          const shortM = (MUSCLES[eMeta.muscle]?.label || '').split('/')[0].trim().slice(0, 5);
          return `
            <button class="focus-dot ${idx === focusExIdx ? 'active' : ''} ${doneEx ? 'completed' : ''}" data-focus-ex="${idx}" title="${esc(eMeta.name)}">
              <strong>${doneEx ? '✓' : idx + 1}</strong>
              <span>${esc(shortM)}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Palco 3D Cinematográfico do Exercício Atual -->
      <article class="focus-card">
        <!-- Seletor 3-em-1: 3D Anatômico Exclusivo | 360° Vivo | Atlas 7 Blocos -->
        <div class="focus-stage-tabs">
          <button class="focus-tab-btn ${focusStageTab === 'hd' ? 'active' : ''}" data-focus-stage="hd">🖼️ 3D Anatômico</button>
          <button class="focus-tab-btn ${focusStageTab === '360' ? 'active' : ''}" data-focus-stage="360">🔄 360° Vivo</button>
          <button class="focus-tab-btn" data-ex-guide="${ex.id}">🧬 Atlas 7 Blocos</button>
        </div>

        ${focusStageTab === 'hd' ? `
          <div class="ex-3d-hero" style="cursor:default">
            <img class="ex-3d-img" src="${m3d.image}" alt="${esc(ex.name)} em 3D anatômico" />
            <div class="ex-3d-vignette"></div>
            ${m3d.pins.map((p, pIdx) => `
              <button
                type="button"
                class="anat-pin ${pIdx === 0 ? 'active' : ''}"
                style="left:${p.x}%;top:${p.y}%;background:${p.color}"
                data-focus-pin="${p.num} • ${esc(p.title)}"
                title="${esc(p.title)}"
              >${p.num}</button>
            `).join('')}
            <div class="ex-3d-top">
              <span class="ex-3d-focus-pill">🔴 ${esc(ex.subLabel)}</span>
              <span class="ex-3d-cta-pill" id="focusPinLabel">1 • ${esc(m3d.pins[0]?.title || ex.subLabel)}</span>
            </div>
            <div class="ex-3d-bottom">
              <div class="ex-3d-title">${focusExIdx + 1}. ${esc(ex.name)}</div>
              <div class="ex-3d-subrow">
                <span>🏋️ ${esc(ex.equipment)}</span>
                <span>• 🎯 ${ex.repRange[0]}–${ex.repRange[1]} reps</span>
                <span>• ⏱️ ${item.restSec}s desc.</span>
              </div>
            </div>
          </div>
        ` : `
          <div class="stage-3d-shell crimson-border">
            <span class="stage-3d-badge">🔄 360° em Movimento • Arraste</span>
            <div class="stage-3d-canvas" id="focus3DStage" style="height:230px"></div>
            <div class="stage-3d-controls">
              <div class="stage-3d-btn-group">
                <button class="btn btn-secondary btn-xs" data-cam3d="focus:front">Frente</button>
                <button class="btn btn-secondary btn-xs" data-cam3d="focus:side">Perfil</button>
                <button class="btn btn-secondary btn-xs" data-cam3d="focus:back">Costas</button>
                <button class="btn btn-secondary btn-xs" data-cam3d="focus:spin">360°</button>
              </div>
              <button class="btn btn-primary btn-xs" data-ex-guide="${ex.id}">7 Blocos →</button>
            </div>
          </div>
        `}

        <!-- ⚡ INOVADOR 1: Coach de Cadência ao Vivo (Metrônomo 3-1-1-1) -->
        <div class="cadence-box ${cadenceCoach.running ? 'running' : ''}" id="cadenceBox">
          <div class="row-between">
            <div>
              <div style="font-size:12px;font-weight:800;color:var(--text)">🎵 Coach de Cadência (${esc(m3d.tempo.label)})</div>
              <div style="font-size:10.5px;color:var(--text-dim)">${cadenceCoach.running ? 'Siga o ritmo sonoro e visual da repetição' : 'Guia em tempo real: descida, pausa e explosão'}</div>
            </div>
            <button class="btn ${cadenceCoach.running ? 'btn-danger' : 'btn-cyan'} btn-xs" data-toggle-cadence="${ex.id}">
              ${cadenceCoach.running ? '⏹ Parar' : '▶ Guiar'}
            </button>
          </div>
          ${cadenceCoach.running ? `
            <div class="cadence-live-phase">
              <span id="cadenceLiveLabel" style="color:var(--cyan)">⬇️ DESÇA CONTROLANDO</span>
              <span class="badge badge-lime" id="cadenceLiveRep">Rep ${cadenceCoach.rep}</span>
            </div>
            <div class="cadence-bar-track">
              <div class="cadence-bar-fill" id="cadenceLiveBar" style="width:20%;background:var(--cyan)"></div>
            </div>
          ` : ''}
        </div>

        <!-- ⚡ INOVADOR 2: Montador Visual de Anilhas / Carga por Lado -->
        ${renderPlateLoaderHTML(s.weightKg, ex.equipment)}

        <!-- Sugestão de Progressão IA (se disponível) -->
        ${prog.shouldIncrease ? `
          <div class="prog-banner">
            <span>⚡ ${esc(prog.message)}</span>
            <button class="btn btn-primary btn-xs" data-apply-prog="${focusExIdx}" data-prog-kg="${prog.suggestedKg}">Aplicar</button>
          </div>
        ` : ''}

        <!-- Seletor Limpo de Séries (1 Linha, Zero Poluição) -->
        <div class="set-pill-strip">
          ${item.sets.map((st, sIdx) => `
            <button class="set-pill ${sIdx === focusSetIdx ? 'active' : ''} ${st.done ? 'done' : ''} ${st.setType === 'warmup' ? 'warmup' : ''}" data-focus-set="${sIdx}">
              <strong>${st.done ? '✓ ' : ''}${setLabels[sIdx]}</strong>
              <span>${st.weightKg}kg × ${st.reps}</span>
            </button>
          `).join('')}
          <button class="set-pill" style="min-width:44px;flex:0 0 44px" data-add-set="${focusExIdx}:working" title="Adicionar série">
            <strong>+</strong><span>Série</span>
          </button>
        </div>

        <!-- Painel Único da Série Selecionada (Ergonomia 1 Mão) -->
        <div class="set-card ${s.done ? 'done' : ''} ${s.setType === 'warmup' ? 'warmup' : ''}" style="margin:0">
          <div class="set-top">
            <span class="set-num" style="color:var(--text)">${setLabels[focusSetIdx].toUpperCase()}</span>
            <div class="row-gap">
              <select class="select" data-set-type="${focusExIdx}:${focusSetIdx}" style="min-height:28px;padding:2px 8px;font-size:11px;width:auto">
                ${SET_TYPES.map((t) => `<option value="${t.id}" ${t.id === s.setType ? 'selected' : ''}>${t.label}</option>`).join('')}
              </select>
              ${item.sets.length > 1 ? `<button class="btn btn-ghost btn-xs" style="min-height:28px;padding:0 8px" data-del-set="${focusExIdx}:${focusSetIdx}" title="Remover série">✕</button>` : ''}
            </div>
          </div>

          <div class="stepper-grid">
            <div class="stepper">
              <button class="step-btn" data-step="${focusExIdx}:${focusSetIdx}:weightKg:-2.5">−</button>
              <div class="step-val">
                <strong>${s.weightKg}</strong>
                <span>kg ${ex.equipment === 'Halteres' ? '/mão' : ''}</span>
              </div>
              <button class="step-btn" data-step="${focusExIdx}:${focusSetIdx}:weightKg:2.5">+</button>
            </div>
            <div class="stepper">
              <button class="step-btn" data-step="${focusExIdx}:${focusSetIdx}:reps:-1">−</button>
              <div class="step-val">
                <strong>${s.reps}</strong>
                <span>reps (${ex.repRange[0]}-${ex.repRange[1]})</span>
              </div>
              <button class="step-btn" data-step="${focusExIdx}:${focusSetIdx}:reps:1">+</button>
            </div>
          </div>

          <!-- Esforço Intuitivo (Fácil / Ideal / Pesado / Falha) -->
          <div class="effort-grid">
            ${effortOptions.map((opt) => `
              <button class="effort-pill ${Number(s.rpe) === opt.rpe ? 'active' : ''}" data-set-rpe="${focusExIdx}:${focusSetIdx}:${opt.rpe}">${opt.label}</button>
            `).join('')}
          </div>

          <!-- Botão Principal 1-Toque -->
          <button class="set-complete-btn" data-toggle-set="${focusExIdx}:${focusSetIdx}">
            ${s.done ? '✓ SÉRIE CONCLUÍDA (TOCAR P/ DESMARCAR)' : `✓ CONCLUIR ${setLabels[focusSetIdx].toUpperCase()}  •  ⏱️ ${s.setType === 'warmup' ? 45 : item.restSec}s`}
          </button>
        </div>

        ${allWorkDone && hasNextEx ? `
          <button class="btn btn-primary btn-full" data-focus-ex="${focusExIdx + 1}">
            ➡ PRÓXIMO EXERCÍCIO: ${esc(nextExName)}
          </button>
        ` : ''}

        <!-- Dica de Ouro + Ações Rápidas (Limpo e Expansível) -->
        <div class="ex-inline-gold">
          <strong>⭐ Dica de Ouro:</strong> ${esc(k.dicaOuro)}
        </div>

        ${focusShowSteps ? `
          <div class="quick-steps-box">
            <div style="font-size:11.5px;font-weight:800;color:#4ADE80;margin-bottom:5px">✅ Execução Passo a Passo</div>
            <ol class="ex-inline-steps">${ex.steps.map((st) => `<li>${esc(st)}</li>`).join('')}</ol>
            <div class="ex-inline-mistake mt-8"><strong>✕ Evite:</strong> ${esc(ex.mistakes.join(' • '))}</div>
          </div>
        ` : ''}

        <div class="ex-inline-actions">
          <button class="btn btn-secondary btn-sm" data-toggle-steps>${focusShowSteps ? '▲ Ocultar Passos' : '📖 Passo a Passo & Erros'}</button>
          <button class="btn btn-ghost btn-sm" style="border-color:rgba(184,255,59,0.4);color:var(--accent)" data-ex-swap="${focusExIdx}">🔄 Aparelho Ocupado</button>
        </div>

        <!-- Navegação Anterior / Próximo -->
        <div class="focus-nav-footer">
          <button class="btn btn-ghost btn-sm" ${focusExIdx === 0 ? 'disabled style="opacity:0.4"' : `data-focus-ex="${focusExIdx - 1}"`}>← Anterior</button>
          <button class="btn btn-secondary btn-sm" ${!hasNextEx ? 'disabled style="opacity:0.4"' : `data-focus-ex="${focusExIdx + 1}"`}>Próximo (${focusExIdx + 2}/${aw.exercises.length}) →</button>
        </div>
      </article>

      <!-- Finalizar Sessão -->
      <button class="btn btn-primary btn-full" id="btnFinishWorkout" style="min-height:52px;font-size:15px">
        🏆 FINALIZAR E SALVAR TREINO (${doneCount}/${totalCount} séries)
      </button>
    `;
  }

  // ---------- MODO LISTA COMPLETA (Opcional — Todos os 8 Exercícios com Imagens 3D Exclusivas) ----------
  return `
    ${topShell}
    ${aw.exercises.map((item, exIdx) => {
      const ex = getExerciseById(item.exerciseId);
      const k = ex.kinesiology;
      const m3d = safeMedia3d(ex);
      const doneEx = item.sets.filter((s) => s.setType !== 'warmup' && s.done).length;
      const totEx = item.sets.filter((s) => s.setType !== 'warmup').length;

      return `
        <article class="exercise-card ${doneEx < totEx ? 'active-ex' : ''}">
          <div class="ex-3d-hero" data-jump-ex="${exIdx}" role="button" tabindex="0">
            <img class="ex-3d-img" src="${m3d.image}" alt="${esc(ex.name)} em 3D anatômico" loading="lazy" />
            <div class="ex-3d-vignette"></div>
            <div class="ex-3d-top">
              <span class="ex-3d-focus-pill">🔴 ${esc(ex.subLabel)}</span>
              <span class="ex-3d-cta-pill">${doneEx}/${totEx} séries • Abrir Foco ↗</span>
            </div>
            <div class="ex-3d-bottom">
              <div class="ex-3d-title">${exIdx + 1}. ${esc(ex.name)}</div>
              <div class="ex-3d-subrow">
                <span>🏋️ ${esc(ex.equipment)}</span>
                <span>• 🎯 ${ex.repRange[0]}–${ex.repRange[1]} reps</span>
              </div>
            </div>
          </div>
          <div class="ex-inline-gold"><strong>⭐ Dica:</strong> ${esc(k.dicaOuro)}</div>
          <div class="ex-inline-actions">
            <button class="btn btn-primary btn-sm" data-jump-ex="${exIdx}">🎯 Treinar Este Exercício</button>
            <button class="btn btn-secondary btn-sm" data-ex-guide="${ex.id}">🧬 Atlas 3D</button>
          </div>
        </article>
      `;
    }).join('')}

    <button class="btn btn-primary btn-full" id="btnFinishWorkout" style="min-height:52px;font-size:15px">
      🏆 FINALIZAR E SALVAR TREINO
    </button>
  `;
}

// ============================================================================
// VIEW 3: NUTRIÇÃO, MACROS, FOTO IA & CICLAGEM
// ============================================================================
function renderNutrition() {
  const { consumed, waterMl, targets } = getTodayTotals();
  const meals = getTodayMeals();
  const pct = (v, t) => Math.min(100, Math.round((v / Math.max(1, t)) * 100));

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🍽️ Meta Nutricional de Hoje</div>
          <div class="card-subtitle">
            ${state.dayMode === 'heavy' ? 'Treino Pesado (+15% Carbo)' : state.dayMode === 'rest' ? 'Dia de Descanso (-15% Carbo)' : 'Dia de Treino Normal'}
            ${targets.cardioBonus > 0 ? ` • +${targets.cardioBonus} kcal Cardio` : ''}
          </div>
        </div>
        <button class="btn btn-ghost btn-xs" id="btnToggleCarbCycle">
          ${state.profile.carbCycling ? '⚡ Ciclagem ON' : 'Ciclagem OFF'}
        </button>
      </div>

      <div class="stats-3" style="margin-bottom:12px">
        <div class="mini-stat">
          <div class="val text-lime">${Math.round(consumed.kcal)}</div>
          <div class="lbl">de ${targets.targetCalories} kcal</div>
        </div>
        <div class="mini-stat">
          <div class="val" style="color:var(--protein)">${Math.round(consumed.p)}g</div>
          <div class="lbl">Prot. / ${targets.proteinG}g</div>
        </div>
        <div class="mini-stat">
          <div class="val" style="color:var(--carbs)">${Math.round(consumed.c)}g</div>
          <div class="lbl">Carb. / ${targets.carbsG}g</div>
        </div>
      </div>

      <div class="macro-stack">
        <div>
          <div class="macro-row-top"><strong style="color:var(--fat)">Gorduras</strong><span>${Math.round(consumed.f)} / ${targets.fatG}g</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.f, targets.fatG)}%;background:var(--fat)"></div></div>
        </div>
        <div>
          <div class="macro-row-top"><strong style="color:var(--cyan)">Hidratação</strong><span>${waterMl} / ${targets.waterMl} ml</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct(waterMl, targets.waterMl)}%;background:var(--cyan)"></div></div>
        </div>
      </div>

      <div class="water-actions">
        <button class="btn btn-cyan btn-sm" data-add-water="250">💧 +250 ml</button>
        <button class="btn btn-cyan btn-sm" data-add-water="500">💧 +500 ml</button>
        <button class="btn btn-ghost btn-sm" data-add-water="-250" title="Remover 250ml">−250</button>
      </div>

      <!-- Prova Real 100% Exata dos Cálculos (4/4/9) -->
      <div class="math-proof">
        <div class="math-proof-row"><span>TMB (${esc(targets.formulaUsed)})</span><strong>${targets.bmr} kcal</strong></div>
        <div class="math-proof-row"><span>× Atividade (${esc(targets.activity.label.split('(')[0].trim())} ×${targets.activity.factor})</span><strong>${targets.tdee} kcal (GET)</strong></div>
        <div class="math-proof-row"><span>Fase ${esc(targets.phase.short)} (${targets.phase.kcalDelta >= 0 ? '+' : ''}${targets.phase.kcalDelta})</span><strong>${targets.baseTargetCalories} kcal</strong></div>
        ${targets.cyclingDeltaKcal !== 0 ? `<div class="math-proof-row"><span>Ciclagem (${state.dayMode === 'heavy' ? 'Pesado' : 'Descanso'})</span><strong>${targets.cyclingDeltaKcal >= 0 ? '+' : ''}${targets.cyclingDeltaKcal} kcal</strong></div>` : ''}
        ${targets.cardioBonus > 0 ? `<div class="math-proof-row"><span>+ Cardio Sincronizado Hoje</span><strong style="color:var(--cyan)">+${targets.cardioBonus} kcal</strong></div>` : ''}
        <div class="math-proof-row math-proof-total">
          <span>✓ Prova Real: ${targets.proteinG}P×4 + ${targets.carbsG}C×4 + ${targets.fatG}G×9</span>
          <span>${targets.targetCalories} kcal</span>
        </div>
      </div>
    </section>

    <!-- Ações Rápidas: Foto IA + Alimento Rápido -->
    <div class="stats-2">
      <button class="btn btn-primary btn-full" data-open-photo-ai>📸 Foto do Prato (IA)</button>
      <button class="btn btn-secondary btn-full" id="btnOpenQuickFood">➕ Alimento Rápido</button>
    </div>

    <!-- Refeições Favoritas (1 Toque) -->
    <section class="card">
      <div class="card-header">
        <div class="card-title">⭐ Refeições Favoritas (1 toque)</div>
      </div>
      <div class="list-stack">
        ${FAVORITE_MEALS.map((fav) => {
          const calc = fav.items.reduce((acc, it) => {
            const food = FOOD_DB.find((x) => x.id === it.foodId);
            if (!food) return acc;
            const m = calcItemMacros(food, it.grams);
            return { kcal: acc.kcal + m.kcal, p: acc.p + m.p, c: acc.c + m.c, f: acc.f + m.f };
          }, { kcal: 0, p: 0, c: 0, f: 0 });
          return `
            <div class="list-item">
              <div class="list-item-main">
                <div class="list-item-title">${esc(fav.title)}</div>
                <div class="list-item-sub">${Math.round(calc.kcal)} kcal • P ${Math.round(calc.p)}g • C ${Math.round(calc.c)}g • G ${Math.round(calc.f)}g</div>
              </div>
              <button class="btn btn-secondary btn-xs" data-log-fav="${fav.id}">+ Somar</button>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <!-- Diário de Refeições de Hoje -->
    <section class="card">
      <div class="card-header">
        <div class="card-title">📒 Diário de Hoje (${meals.length})</div>
      </div>
      <div class="list-stack">
        ${meals.length === 0 ? '<div class="text-dim">Nenhuma refeição registrada hoje ainda.</div>' : meals.map((m) => `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">${esc(m.title)} ${m.aiAnalyzed ? '<span class="badge badge-purple" style="margin-left:4px">IA</span>' : ''}</div>
              <div class="list-item-sub">${Math.round(m.kcal)} kcal • P ${Math.round(m.p)}g • C ${Math.round(m.c)}g • G ${Math.round(m.f)}g</div>
            </div>
            <button class="btn btn-ghost btn-xs" data-del-meal="${m.id}">✕</button>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

// ============================================================================
// VIEW 4: CARDIO & GASTO CALÓRICO REAL
// ============================================================================
function renderCardio() {
  const logs = getTodayCardio();
  const totalKcal = logs.reduce((a, c) => a + Number(c.kcal || 0), 0);
  const totalMin = logs.reduce((a, c) => a + Number(c.durationMin || 0), 0);
  const totalKm = logs.reduce((a, c) => a + Number(c.distanceKm || 0), 0);

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🏃 Cardio & Gasto Real</div>
          <div class="card-subtitle">Integrado automaticamente à sua meta calórica</div>
        </div>
        <button class="btn btn-xs ${state.profile.syncCardioToDiet ? 'btn-primary' : 'btn-ghost'}" id="btnToggleCardioSync">
          ${state.profile.syncCardioToDiet ? '🔗 Soma na Dieta' : 'Off na Dieta'}
        </button>
      </div>
      <div class="stats-3">
        <div class="mini-stat"><div class="val text-lime">${totalKcal}</div><div class="lbl">kcal hoje</div></div>
        <div class="mini-stat"><div class="val" style="color:var(--cyan)">${totalMin}m</div><div class="lbl">Tempo</div></div>
        <div class="mini-stat"><div class="val">${totalKm.toFixed(1)}</div><div class="lbl">km</div></div>
      </div>
    </section>

    <section class="card">
      <div class="card-title" style="margin-bottom:12px">➕ Registrar Sessão de Cardio</div>
      <form id="formCardio">
        <div class="field">
          <label>Modalidade</label>
          <select class="select" name="modality" id="cardioMod">
            ${CARDIO_MODALITIES.map((m) => `<option value="${m.id}">${m.icon} ${esc(m.label)}</option>`).join('')}
          </select>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>Tempo (minutos)</label>
            <input class="input" type="number" name="durationMin" id="cardioMin" value="30" min="5" max="240" required />
          </div>
          <div class="field">
            <label>Distância (km)</label>
            <input class="input" type="number" step="0.1" name="distanceKm" id="cardioKm" value="3.5" min="0" max="100" />
          </div>
        </div>
        <div class="mini-stat" id="cardioPreview" style="margin-bottom:12px"></div>
        <button class="btn btn-primary btn-full" type="submit">🔥 SALVAR CARDIO E ATUALIZAR META</button>
      </form>
    </section>

    <section class="card">
      <div class="card-title" style="margin-bottom:10px">🗓️ Histórico de Hoje</div>
      <div class="list-stack">
        ${logs.length === 0 ? '<div class="text-dim">Nenhum cardio registrado hoje.</div>' : logs.map((c) => `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">${c.icon} ${esc(c.label)} • ${c.durationMin} min</div>
              <div class="list-item-sub">${c.distanceKm > 0 ? `${c.distanceKm} km • Pace ${c.paceStr} • ` : ''}<strong style="color:var(--accent)">${c.kcal} kcal</strong></div>
            </div>
            <button class="btn btn-ghost btn-xs" data-del-cardio="${c.id}">✕</button>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

// ============================================================================
// VIEW 5: FADIGA, MAPA MUSCULAR, RADAR DE EQUILÍBRIO & HISTÓRICO DE PRs
// ============================================================================
function renderAnalytics() {
  const recoveryMap = computeMuscleRecovery(state.workoutHistory);
  const alerts = getMuscleBalanceAlerts(recoveryMap);
  const stats = getExerciseStats(selectedChartExercise, state.workoutHistory);
  const detail = selectedMuscleDetail ? recoveryMap[selectedMuscleDetail] : null;

  return `
    <!-- Mapa Muscular 3D Interativo de Recuperação (Three.js 360°) -->
    <section class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🧬 Mapa Anatômico 3D de Fadiga</div>
          <div class="card-subtitle">Arraste em 360° e toque em qualquer músculo</div>
        </div>
      </div>
      <div class="stage-3d-shell">
        <span class="stage-3d-badge">🔄 Modelo 3D • Clique no músculo</span>
        <div class="stage-3d-canvas" id="analytics3DStage" style="height:310px"></div>
        <div class="stage-3d-controls">
          <div class="stage-3d-btn-group">
            <button class="btn btn-secondary btn-xs" data-cam3d="body:front">Frente</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="body:side">Perfil</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="body:back">Costas</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="body:spin">360°</button>
          </div>
          <div class="legend-row" style="margin:0;gap:9px">
            <span><i class="dot" style="background:var(--ok)"></i>≥80%</span>
            <span><i class="dot" style="background:var(--warn)"></i>45–79%</span>
            <span><i class="dot" style="background:var(--danger)"></i>&lt;45%</span>
          </div>
        </div>
      </div>

      ${detail ? `
        <div class="mini-stat mt-12" style="border-color:${detail.color}">
          <div class="row-between">
            <strong>${esc(detail.name)}</strong>
            <span class="badge ${detail.status === 'recovered' ? 'badge-green' : detail.status === 'moderate' ? 'badge-amber' : 'badge-red'}">${detail.recoveryPct}% • ${esc(detail.label)}</span>
          </div>
          <div class="text-dim mt-8">
            Séries nos últimos 7 dias: <strong>${detail.weeklySets} / ${detail.idealWeeklySets}</strong>
            ${detail.hoursSince !== null ? ` • Último estímulo há <strong>${detail.hoursSince}h</strong>` : ' • Sem estímulo nos últimos 7 dias'}
            ${detail.hoursToFull > 0 ? ` • 100% em ~${detail.hoursToFull}h` : ''}
          </div>
        </div>
      ` : ''}
    </section>

    <!-- Radar de Equilíbrio Muscular -->
    <section class="card">
      <div class="card-header">
        <div>
          <div class="card-title">🕸️ Radar de Equilíbrio Semanal</div>
          <div class="card-subtitle">Volume realizado vs. volume ideal (séries/semana)</div>
        </div>
      </div>
      <div class="chart-box">
        <canvas id="radarCanvas"></canvas>
      </div>
      ${alerts.length ? `
        <div class="prog-banner mt-12" style="background:rgba(239,68,68,0.12);border-color:rgba(239,68,68,0.35);color:#FECACA">
          <span>⚠️ <strong>Ficando para trás:</strong> ${alerts.slice(0, 3).map((a) => `${a.name} (${a.weeklySets}/${a.idealWeeklySets} sér.)`).join(', ')}</span>
        </div>
      ` : '<div class="badge badge-green mt-8">✅ Equilíbrio muscular semanal em dia!</div>'}
    </section>

    <!-- Histórico por Exercício & PRs -->
    <section class="card">
      <div class="card-header">
        <div class="card-title">📈 Evolução & Recordes (PR)</div>
      </div>
      <div class="field">
        <select class="select" id="selChartEx">
          ${EXERCISES.map((e) => `<option value="${e.id}" ${e.id === selectedChartExercise ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
        </select>
      </div>

      <div class="stats-3" style="margin-bottom:12px">
        <div class="mini-stat"><div class="val text-lime">${stats.prWeightKg}kg</div><div class="lbl">PR Carga</div></div>
        <div class="mini-stat"><div class="val" style="color:var(--purple)">${stats.pr1RM}kg</div><div class="lbl">1RM Est.</div></div>
        <div class="mini-stat"><div class="val" style="color:var(--cyan)">${stats.prVolumeKg}</div><div class="lbl">Melhor Vol.</div></div>
      </div>

      <div class="seg-control" style="grid-template-columns:1fr 1fr;margin-bottom:10px">
        <button class="seg-btn ${selectedChartMetric === 'maxKg' ? 'active' : ''}" data-chart-metric="maxKg">Carga Máx (kg)</button>
        <button class="seg-btn ${selectedChartMetric === 'volumeKg' ? 'active' : ''}" data-chart-metric="volumeKg">Volume Total (kg)</button>
      </div>

      <div class="chart-box">
        <canvas id="progressCanvas"></canvas>
      </div>
    </section>
  `;
}

// ============================================================================
// MODAIS (BOTTOM SHEETS): TROCA INTELIGENTE, GUIA, FOTO IA, ALIMENTO, PERFIL
// ============================================================================
function openSwapSheet(exIdx) {
  const item = state.activeWorkout.exercises[exIdx];
  const orig = getExerciseById(item.exerciseId);
  const firstWork = item.sets.find((s) => s.setType !== 'warmup') || item.sets[0];
  const curKg = firstWork ? firstWork.weightKg : orig.defaultKg;
  const swaps = getSmartSwaps(orig.id, state.profile.gymType, curKg);

  openSheet(`
    <div class="card-header">
      <div>
        <div class="card-title">🔄 Aparelho Ocupado — Troca Inteligente</div>
        <div class="card-subtitle">Substituindo: <strong>${esc(orig.name)}</strong> (${esc(orig.subLabel)})</div>
      </div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>
    <div class="list-stack">
      ${swaps.map((s) => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${esc(s.exercise.name)}</div>
            <div class="list-item-sub">
              ${s.exactPortion ? '<span class="badge badge-lime">Mesma porção</span>' : '<span class="badge badge-slate">Mesmo grupo</span>'}
              <span> • ${esc(s.exercise.equipment)} • Carga equiv.: <strong style="color:var(--text)">${s.suggestedKg} kg</strong></span>
            </div>
          </div>
          <button class="btn btn-primary btn-xs" data-confirm-swap="${exIdx}:${s.exercise.id}:${s.suggestedKg}">Trocar</button>
        </div>
      `).join('')}
    </div>
  `);
}

function openExerciseGuideSheet(exerciseId, speed = 1, activeTab = 'hd') {
  const ex = getExerciseById(exerciseId);
  const k = ex.kinesiology;
  const m3d = safeMedia3d(ex);
  disposeViewer3D('guide3DStage');
  guidePlayerState = { exerciseId: ex.id, speed, viewer: null, tab: activeTab };

  openSheet(`
    <div class="card-header">
      <div>
        <div class="card-title">🧬 ${esc(ex.name)}</div>
        <div class="card-subtitle">Atlas Cinesiológico 3D • ${esc(ex.subLabel)} • ${esc(ex.equipment)}</div>
      </div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>

    <!-- Seletor de Modo 3D: Ilustração 3D Anatômica HD vs Modelo 360° em Movimento -->
    <div class="seg-control" style="grid-template-columns:1fr 1fr;margin-bottom:10px">
      <button class="seg-btn ${activeTab === 'hd' ? 'active' : ''}" data-guide-tab="hd">🖼️ 3D Anatômico HD</button>
      <button class="seg-btn ${activeTab === '360' ? 'active' : ''}" data-guide-tab="360">🔄 Modelo 3D 360°</button>
    </div>

    <!-- Aba 1: Render 3D Anatômico HD com Pontos Interativos 1-2-3 -->
    <div id="guidePaneHD" class="${activeTab === 'hd' ? '' : 'hidden'}">
      <div class="atlas-hd-stage">
        <img src="${m3d.image}" alt="${esc(ex.name)} em 3D anatômico" />
        ${m3d.pins.map((p, idx) => `
          <button
            type="button"
            class="anat-pin ${idx === 0 ? 'active' : ''}"
            style="left:${p.x}%;top:${p.y}%;background:${p.color}"
            data-atlas-pin="${p.target}"
            data-pin-label="${p.num} • ${esc(p.title)}"
            title="${esc(p.title)}"
          >${p.num}</button>
        `).join('')}
        <div class="anat-pin-tooltip" id="atlasPinTooltip">
          👆 Toque nos pontos 1, 2 ou 3 • ${esc(m3d.pins[0].num)} • ${esc(m3d.pins[0].title)}
        </div>
      </div>
    </div>

    <!-- Aba 2: Simulador 3D WebGL 360° em Movimento -->
    <div id="guidePane360" class="${activeTab === '360' ? '' : 'hidden'}">
      <div class="stage-3d-shell crimson-border">
        <span class="stage-3d-badge">🎬 3D em Movimento • Arraste 360°</span>
        <div class="stage-3d-canvas" id="guide3DStage" style="height:265px"></div>
        <div class="stage-3d-controls">
          <div class="stage-3d-btn-group">
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:front">Frente</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:side">Perfil</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:back">Costas</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:spin">360°</button>
          </div>
          <div class="stage-3d-btn-group">
            <button class="btn btn-secondary btn-xs" data-anim-speed="0.5">0.5×</button>
            <button class="btn btn-primary btn-xs" data-anim-speed="1">1×</button>
            <button class="btn btn-secondary btn-xs" data-anim-speed="1.5">1.5×</button>
            <button class="btn btn-ghost btn-xs" id="btnPause3D">⏯</button>
          </div>
        </div>
      </div>
    </div>

    <div class="legend-row" style="margin-top:8px">
      <span><i class="dot" style="background:#EF4444"></i>1. Primários</span>
      <span><i class="dot" style="background:#F59E0B"></i>2. Secundários</span>
      <span><i class="dot" style="background:#22C55E"></i>3. Estabilizadores</span>
    </div>

    <!-- Cadência (Tempo) & Respiração Correta -->
    <div class="tempo-bar">
      <div class="tempo-cell"><strong>${esc(m3d.tempo.ecc)}s</strong><span>⬇️ Excêntrica</span></div>
      <div class="tempo-cell"><strong>${esc(m3d.tempo.pause)}s</strong><span>⏸️ Pausa</span></div>
      <div class="tempo-cell"><strong>${esc(m3d.tempo.con)}s</strong><span>⬆️ Concêntrica</span></div>
      <div class="tempo-cell"><strong>${esc(m3d.tempo.peak)}s</strong><span>💥 Pico</span></div>
    </div>
    <div class="breath-box">
      <strong>🫁 Respiração:</strong> ${esc(m3d.breathing)}
    </div>

    <!-- Mapa Mental de Cinesiologia Completo (7 Blocos Profissionais) -->
    <div class="kin-grid">
      <div class="kin-card c-red" id="kin-1">
        <div class="kin-title" style="color:#F87171">1 • Músculos Primários</div>
        <ul class="kin-list">${k.primarios.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="kin-card c-orange" id="kin-2">
        <div class="kin-title" style="color:#FBBF24">2 • Secundários</div>
        <ul class="kin-list">${k.secundarios.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="kin-card c-green" id="kin-3">
        <div class="kin-title" style="color:#4ADE80">3 • Estabilizadores</div>
        <ul class="kin-list">${k.estabilizadores.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="kin-card c-cyan" id="kin-4">
        <div class="kin-title" style="color:#38BDF8">4 • Movimento Articular</div>
        <ul class="kin-list">${k.movimentos.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="kin-card c-purple full" id="kin-5">
        <div class="kin-title" style="color:#C4B5FD">5 • Plano Anatômico & Cadeia</div>
        <div style="font-size:12px;color:#DCE4F0">${esc(k.plano)}</div>
      </div>
      <div class="kin-card c-green full" id="kin-6">
        <div class="kin-title" style="color:#4ADE80">6 • Execução Passo a Passo & Postura</div>
        <ol class="kin-list">${ex.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <ul class="kin-list" style="margin-top:6px;color:#94A3B8">${ex.posture.map((s) => `<li>✓ ${esc(s)}</li>`).join('')}</ul>
      </div>
      <div class="kin-card c-gold full">
        <div class="kin-title" style="color:#FCD34D">⭐ Dica de Ouro do Treinador</div>
        <div style="font-size:12.5px;color:#FEF3C7;font-weight:600">${esc(k.dicaOuro)}</div>
      </div>
      <div class="kin-card c-red full" id="kin-7">
        <div class="kin-title" style="color:#FCA5A5">7 • Erros Comuns a Evitar</div>
        <ul class="kin-list" style="color:#FECACA">${ex.mistakes.map((s) => `<li>✕ ${esc(s)}</li>`).join('')}</ul>
      </div>
    </div>
  `);

  if (activeTab === '360') {
    mountViewer3D('guide3DStage', {
      mode: 'exercise',
      exercise: ex,
      height: 265,
      speed,
      autoRotate: false
    }).then((v) => { guidePlayerState.viewer = v; });
  }
}

function openLibrary3DSheet(muscleFilter = 'all') {
  const list = muscleFilter === 'all'
    ? EXERCISES
    : EXERCISES.filter((e) => e.muscle === muscleFilter);

  openSheet(`
    <div class="card-header">
      <div>
        <div class="card-title">🧬 Biblioteca 3D de Cinesiologia</div>
        <div class="card-subtitle">${list.length} exercícios com ilustração 3D anatômica e mapa de 7 blocos</div>
      </div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>

    <div class="split-chips">
      <button class="chip ${muscleFilter === 'all' ? 'active' : ''}" data-lib-filter="all">Todos (${EXERCISES.length})</button>
      ${Object.values(MUSCLES).map((m) => `
        <button class="chip ${muscleFilter === m.id ? 'active' : ''}" data-lib-filter="${m.id}">${esc(m.label.split('/')[0].trim())}</button>
      `).join('')}
    </div>

    <div class="lib3d-grid">
      ${list.map((base) => {
        const ex = getExerciseById(base.id);
        const m3d = safeMedia3d(ex);
        return `
          <button class="lib3d-card" data-ex-guide="${ex.id}">
            <div class="lib3d-thumb">
              <img src="${m3d.image}" alt="${esc(ex.name)}" loading="lazy" />
            </div>
            <div class="lib3d-body">
              <div class="lib3d-name">${esc(ex.name)}</div>
              <div class="lib3d-sub">🔴 ${esc(ex.subLabel)}</div>
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `);
}

function openPhotoAISheet() {
  pendingMealDraft = { imageDataUrl: '', items: [], note: '' };
  openSheet(`
    <div class="card-header">
      <div class="card-title">📸 Análise de Prato por Foto (IA)</div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>

    <label class="photo-drop" style="display:block;margin-bottom:12px">
      <input type="file" accept="image/*" capture="environment" id="inpMealPhoto" style="display:none" />
      <div style="font-size:24px">📷</div>
      <div style="font-weight:700;font-size:13.5px;margin-top:4px">Tirar foto ou escolher da galeria</div>
      <div class="text-dim" style="font-size:11.5px">A IA estima os alimentos e você pode editar cada grama</div>
      <img id="mealPhotoPreview" class="photo-preview hidden" alt="Prévia do prato" />
    </label>

    <div class="field">
      <label>Descrição rápida (opcional — ex.: "200g arroz, 180g frango, feijão e salada")</label>
      <input class="input" id="inpMealDesc" placeholder="Ex.: 200g arroz, 180g frango, 100g feijão" />
    </div>

    <button class="btn btn-primary btn-full" id="btnRunPhotoAI">✨ ANALISAR REFEIÇÃO COM IA</button>

    <div id="aiMealResultBox" class="mt-12"></div>
  `);
}

function renderAIMealDraftResult() {
  const box = $('#aiMealResultBox');
  if (!box || !pendingMealDraft) return;
  const items = pendingMealDraft.items || [];
  if (!items.length) {
    box.innerHTML = '<div class="text-dim">Envie uma foto ou digite os alimentos e clique em Analisar.</div>';
    return;
  }
  const tot = items.reduce(
    (a, i) => ({ kcal: a.kcal + i.kcal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );

  box.innerHTML = `
    <div class="text-dim" style="margin-bottom:8px;font-size:11.5px">${esc(pendingMealDraft.note)}</div>
    <div class="list-stack" style="margin-bottom:12px">
      ${items.map((it, idx) => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${esc(it.name)}</div>
            <div class="list-item-sub">${Math.round(it.kcal)} kcal • P ${it.p}g • C ${it.c}g • G ${it.f}g</div>
          </div>
          <div class="row-gap">
            <input class="input" type="number" min="5" max="1500" value="${it.grams}" data-edit-draft-g="${idx}"
              style="width:74px;min-height:36px;padding:4px 8px;text-align:center;font-weight:700" />
            <span class="text-dim">g</span>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="mini-stat" style="margin-bottom:10px">
      <div class="row-between">
        <strong>Total Estimado</strong>
        <strong class="text-lime">${Math.round(tot.kcal)} kcal</strong>
      </div>
      <div class="text-dim">Proteína ${Math.round(tot.p)}g • Carbo ${Math.round(tot.c)}g • Gordura ${Math.round(tot.f)}g</div>
    </div>
    <button class="btn btn-primary btn-full" id="btnConfirmAIMeal">✅ ABATER DA META DE HOJE</button>
  `;
}

function openQuickFoodSheet() {
  const allFoods = [...(state.customFoods || []), ...FOOD_DB];
  openSheet(`
    <div class="card-header">
      <div class="card-title">➕ Adicionar Alimento Rápido</div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>
    <div class="list-stack" style="margin-bottom:14px">
      ${allFoods.map((f) => {
        const m = calcItemMacros(f, f.defaultG);
        return `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">${esc(f.name)} (${f.defaultG}g)</div>
              <div class="list-item-sub">${m.kcal} kcal • P ${m.p}g • C ${m.c}g • G ${m.f}g</div>
            </div>
            <button class="btn btn-secondary btn-xs" data-quick-food="${f.id}">+ Add</button>
          </div>
        `;
      }).join('')}
    </div>
    <div class="divider"></div>
    <div class="card-title" style="margin-bottom:8px">Cadastrar Alimento Personalizado (por 100g)</div>
    <form id="formCustomFood">
      <div class="field"><label>Nome</label><input class="input" name="name" placeholder="Ex.: Tapioca recheada" required /></div>
      <div class="form-grid-2">
        <div class="field"><label>Kcal (100g)</label><input class="input" type="number" name="kcal" value="220" required /></div>
        <div class="field"><label>Porção padrão (g)</label><input class="input" type="number" name="defaultG" value="100" required /></div>
        <div class="field"><label>Proteína (g)</label><input class="input" type="number" step="0.1" name="p" value="12" required /></div>
        <div class="field"><label>Carbo (g)</label><input class="input" type="number" step="0.1" name="c" value="35" required /></div>
      </div>
      <div class="field"><label>Gordura (g)</label><input class="input" type="number" step="0.1" name="f" value="4" required /></div>
      <button class="btn btn-primary btn-full" type="submit">Salvar e Adicionar Hoje</button>
    </form>
  `);
}

function renderProfileLiveCalc(draftProfile) {
  const box = $('#profileCalcBox');
  if (!box) return;
  const c = calculateMetabolics(draftProfile);
  box.innerHTML = `
    <div class="stats-3">
      <div class="mini-stat"><div class="val">${c.bmr}</div><div class="lbl">TMB (${c.bodyFatPct ? 'Katch' : 'Mifflin'})</div></div>
      <div class="mini-stat"><div class="val" style="color:var(--cyan)">${c.tdee}</div><div class="lbl">GET (×${c.activity.factor})</div></div>
      <div class="mini-stat"><div class="val text-lime">${c.targetCalories}</div><div class="lbl">Meta Base</div></div>
    </div>
    <div class="bio-strip">
      <div class="bio-chip"><strong style="color:var(--protein)">${c.proteinG}g</strong><span>${c.kcalFromP} kcal</span></div>
      <div class="bio-chip"><strong style="color:var(--carbs)">${c.carbsG}g</strong><span>${c.kcalFromC} kcal</span></div>
      <div class="bio-chip"><strong style="color:var(--fat)">${c.fatG}g</strong><span>${c.kcalFromF} kcal</span></div>
      <div class="bio-chip"><strong style="color:var(--cyan)">${(c.waterMl / 1000).toFixed(1)}L</strong><span>Água/dia</span></div>
    </div>
    <div class="math-proof">
      <div class="math-proof-row"><span>Fórmula TMB: <strong>${esc(c.formulaUsed)}</strong></span><strong>${c.bmr} kcal</strong></div>
      <div class="math-proof-row"><span>GET (${c.bmr} × ${c.activity.factor}) ${c.phase.kcalDelta >= 0 ? '+' : '−'} ${Math.abs(c.phase.kcalDelta)} (${esc(c.phase.short)})</span><strong>${c.tdee + c.phase.kcalDelta} kcal</strong></div>
      <div class="math-proof-row math-proof-total">
        <span>✓ Prova Real Macros: ${c.kcalFromP} + ${c.kcalFromC} + ${c.kcalFromF}</span>
        <span>= ${c.targetCalories} kcal</span>
      </div>
      <div class="text-dim mt-8" style="font-size:11px;text-align:center">
        IMC <strong>${c.bmi}</strong>
        ${c.leanMassKg ? ` • Massa Magra <strong>${c.leanMassKg} kg</strong> • Gordura <strong>${c.fatMassKg} kg</strong>` : ''}
        ${c.etaWeeks ? ` • Previsão até meta: <strong>~${c.etaWeeks} sem.</strong>` : ''}
      </div>
    </div>
  `;
}

function readProfileDraftFromForm() {
  const form = $('#formProfile');
  if (!form) return state.profile;
  const fd = new FormData(form);
  return {
    ...state.profile,
    name: String(fd.get('name') || 'Atleta').trim(),
    sex: fd.get('sex'),
    age: Number(fd.get('age')) || 28,
    heightCm: Number(fd.get('heightCm')) || 176,
    weightKg: Number(fd.get('weightKg')) || 78,
    targetWeightKg: Number(fd.get('targetWeightKg')) || 82,
    bodyFatPct: fd.get('bodyFatPct') ? Number(fd.get('bodyFatPct')) : '',
    waistCm: fd.get('waistCm') ? Number(fd.get('waistCm')) : '',
    armCm: fd.get('armCm') ? Number(fd.get('armCm')) : '',
    chestCm: fd.get('chestCm') ? Number(fd.get('chestCm')) : '',
    thighCm: fd.get('thighCm') ? Number(fd.get('thighCm')) : '',
    goal: profileDraftGoal || getPhaseById(state.profile.goal).id,
    activityLevel: fd.get('activityLevel') || 'moderate',
    level: fd.get('level'),
    daysPerWeek: Number(fd.get('daysPerWeek')) || 5,
    maxMinutes: Number(fd.get('maxMinutes')) || 60,
    gymType: fd.get('gymType'),
    geminiApiKey: String(fd.get('geminiApiKey') || '').trim()
  };
}

function openProfileSheet() {
  const p = state.profile;
  profileDraftGoal = getPhaseById(p.goal).id;

  openSheet(`
    <div class="card-header">
      <div>
        <div class="card-title">🏆 Avaliação do Atleta & Fase</div>
        <div class="card-subtitle">Cálculo em tempo real (Katch-McArdle / Mifflin-St Jeor)</div>
      </div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>

    <div id="profileCalcBox" style="margin-bottom:14px"></div>

    <form id="formProfile">
      <div class="badge badge-lime" style="margin-bottom:8px">1. FASE & OBJETIVO PROFISSIONAL</div>
      <div class="phase-card-list" id="phaseCardList">
        ${GOAL_PHASES.map((g) => `
          <button type="button" class="phase-option ${profileDraftGoal === g.id ? 'active' : ''}" data-select-phase="${g.id}">
            <div class="phase-option-top">
              <span>${g.icon} ${esc(g.label)}</span>
              <span class="badge badge-slate" style="color:${g.color}">${esc(g.tag)}</span>
            </div>
            <div class="phase-option-desc">${esc(g.desc)}</div>
          </button>
        `).join('')}
      </div>

      <div class="badge badge-cyan" style="margin-bottom:8px">2. DADOS BIOMÉTRICOS DA PESSOA</div>
      <div class="form-grid-2">
        <div class="field"><label>Nome do atleta</label><input class="input" name="name" value="${esc(p.name)}" required /></div>
        <div class="field"><label>Sexo biológico</label>
          <select class="select" name="sex">
            <option value="M" ${p.sex === 'M' ? 'selected' : ''}>Masculino</option>
            <option value="F" ${p.sex === 'F' ? 'selected' : ''}>Feminino</option>
          </select>
        </div>
        <div class="field"><label>Idade (anos)</label><input class="input" type="number" name="age" value="${p.age}" min="14" max="90" /></div>
        <div class="field"><label>Altura (cm)</label><input class="input" type="number" name="heightCm" value="${p.heightCm}" /></div>
        <div class="field"><label>Peso atual (kg)</label><input class="input" type="number" step="0.1" name="weightKg" value="${p.weightKg}" /></div>
        <div class="field"><label>Meta de peso (kg)</label><input class="input" type="number" step="0.1" name="targetWeightKg" value="${p.targetWeightKg}" /></div>
        <div class="field"><label>% Gordura — BF% (opcional)</label><input class="input" type="number" step="0.5" name="bodyFatPct" value="${p.bodyFatPct || ''}" placeholder="Ex.: 14" min="4" max="55" /></div>
        <div class="field"><label>Nível de treino</label>
          <select class="select" name="level">
            <option value="beginner" ${p.level === 'beginner' ? 'selected' : ''}>Iniciante</option>
            <option value="intermediate" ${p.level === 'intermediate' ? 'selected' : ''}>Intermediário</option>
            <option value="advanced" ${p.level === 'advanced' ? 'selected' : ''}>Avançado</option>
          </select>
        </div>
      </div>

      <div class="badge badge-purple" style="margin:6px 0 8px">3. MEDIDAS CORPORAIS (OPCIONAL — cm)</div>
      <div class="form-grid-2">
        <div class="field"><label>Cintura (cm)</label><input class="input" type="number" step="0.5" name="waistCm" value="${p.waistCm || ''}" placeholder="82" /></div>
        <div class="field"><label>Braço contraído (cm)</label><input class="input" type="number" step="0.5" name="armCm" value="${p.armCm || ''}" placeholder="39" /></div>
        <div class="field"><label>Peitoral (cm)</label><input class="input" type="number" step="0.5" name="chestCm" value="${p.chestCm || ''}" placeholder="104" /></div>
        <div class="field"><label>Coxa (cm)</label><input class="input" type="number" step="0.5" name="thighCm" value="${p.thighCm || ''}" placeholder="60" /></div>
      </div>

      <div class="badge badge-amber" style="margin:6px 0 8px">4. ATIVIDADE DIÁRIA, ACADEMIA & PRIORIDADES</div>
      <div class="field">
        <label>Nível de Atividade Diária (fator real do GET)</label>
        <select class="select" name="activityLevel">
          ${ACTIVITY_LEVELS.map((a) => `<option value="${a.id}" ${(p.activityLevel || 'moderate') === a.id ? 'selected' : ''}>${esc(a.label)} (×${a.factor})</option>`).join('')}
        </select>
      </div>
      <div class="form-grid-2">
        <div class="field"><label>Dias/semana</label><input class="input" type="number" name="daysPerWeek" value="${p.daysPerWeek}" min="2" max="7" /></div>
        <div class="field"><label>Tempo máx (min)</label><input class="input" type="number" name="maxMinutes" value="${p.maxMinutes}" min="25" max="150" /></div>
      </div>

      <div class="field">
        <label>Tipo de Academia (adapta fichas e trocas automaticamente)</label>
        <select class="select" name="gymType">
          <option value="full" ${p.gymType === 'full' ? 'selected' : ''}>Academia Completa</option>
          <option value="neighborhood" ${p.gymType === 'neighborhood' ? 'selected' : ''}>Academia de Bairro</option>
          <option value="condo" ${p.gymType === 'condo' ? 'selected' : ''}>Condomínio / Básica</option>
          <option value="home" ${p.gymType === 'home' ? 'selected' : ''}>Em Casa (Halteres / Peso Corp.)</option>
        </select>
      </div>

      <div class="field">
        <label>Músculos Prioritários (toque no corpo para destacar)</label>
        <div id="priorityBodyContainer">
          ${renderBodyMapSVG({ mode: 'priority', selectedPriorities: p.priorityMuscles, compact: true })}
        </div>
      </div>

      <div class="field">
        <label>Chave API Gemini (Opcional — leitura de foto de prato por IA)</label>
        <input class="input" type="password" name="geminiApiKey" value="${esc(p.geminiApiKey || '')}" placeholder="AIza... (vazio = modo offline TACO)" />
      </div>

      <button class="btn btn-primary btn-full" type="submit">💾 SALVAR DADOS E APLICAR PROTOCOLO</button>
      <button class="btn btn-ghost btn-full mt-8" type="button" id="btnResetDemo">↺ Restaurar Dados Demo</button>
    </form>
  `);
  renderProfileLiveCalc(p);
}

// ============================================================================
// RENDERIZAÇÃO PRINCIPAL & EVENTOS
// ============================================================================
function updateCardioPreview() {
  const box = $('#cardioPreview');
  if (!box) return;
  const mod = $('#cardioMod')?.value || 'run';
  const min = $('#cardioMin')?.value || 30;
  const km = $('#cardioKm')?.value || 0;
  const m = calculateCardioMetrics(mod, min, km, state.profile.weightKg);
  box.innerHTML = `
    <div class="row-between">
      <span>Estimativa real (${state.profile.weightKg} kg)</span>
      <strong class="text-lime">${m.kcal} kcal</strong>
    </div>
    <div class="text-dim">Ritmo/Pace: <strong>${m.paceStr}</strong></div>
  `;
}

function render() {
  saveState(state);
  disposeViewer3D('dash3DStage');
  disposeViewer3D('analytics3DStage');
  disposeViewer3D('focus3DStage');
  activeBodyViewer = null;
  focusViewer = null;

  // Atualizar estado da barra inferior
  $$('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });

  const view = $('#mainView');
  if (currentTab === 'dashboard') {
    stopCadenceCoach();
    view.innerHTML = renderDashboard();
    const rec = computeMuscleRecovery(state.workoutHistory);
    mountViewer3D('dash3DStage', {
      mode: 'heatmap',
      recoveryMap: rec,
      height: 260,
      autoRotate: true,
      onSelectMuscle: (mKey) => {
        selectedMuscleDetail = mKey;
        currentTab = 'analytics';
        render();
      }
    }).then((v) => { activeBodyViewer = v; });
  } else if (currentTab === 'workout') {
    view.innerHTML = renderWorkout();
    if (workoutMode === 'focus' && focusStageTab === '360') {
      const item = state.activeWorkout.exercises[focusExIdx];
      if (item) {
        mountViewer3D('focus3DStage', {
          mode: 'exercise',
          exercise: getExerciseById(item.exerciseId),
          height: 230,
          speed: 1,
          autoRotate: false
        }).then((v) => { focusViewer = v; });
      }
    }
    if (cadenceCoach.running) updateCadenceDOM();
  } else if (currentTab === 'nutrition') {
    stopCadenceCoach();
    view.innerHTML = renderNutrition();
  } else if (currentTab === 'cardio') {
    stopCadenceCoach();
    view.innerHTML = renderCardio();
    updateCardioPreview();
  } else if (currentTab === 'analytics') {
    stopCadenceCoach();
    view.innerHTML = renderAnalytics();
    const rec = computeMuscleRecovery(state.workoutHistory);
    mountViewer3D('analytics3DStage', {
      mode: 'heatmap',
      recoveryMap: rec,
      height: 310,
      autoRotate: true,
      onSelectMuscle: (mKey) => {
        selectedMuscleDetail = mKey;
        render();
      }
    }).then((v) => { activeBodyViewer = v; });
    drawRadarChart($('#radarCanvas'), rec);
    const st = getExerciseStats(selectedChartExercise, state.workoutHistory);
    drawProgressionChart($('#progressCanvas'), st.points, selectedChartMetric);
  }
}

// ---------- Delegação Global de Eventos ----------
document.addEventListener('click', async (e) => {
  const t = e.target;

  // Navegação inferior
  const navBtn = t.closest('.nav-item');
  if (navBtn) {
    currentTab = navBtn.dataset.tab;
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Atalho de navegação interna
  const gotoBtn = t.closest('[data-goto]');
  if (gotoBtn) {
    currentTab = gotoBtn.dataset.goto;
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Perfil / Onboarding (topo ou botão no Dashboard)
  if (t.closest('#btnOpenProfile') || t.closest('#btnOpenProfileCard')) {
    openProfileSheet();
    return;
  }

  // Troca rápida de Fase direto no Dashboard (Massa Magra / Em Off / Emagrecer)
  const quickPhaseBtn = t.closest('[data-quick-phase]');
  if (quickPhaseBtn) {
    const newGoal = quickPhaseBtn.dataset.quickPhase;
    state.profile.goal = newGoal;
    const ph = getPhaseById(newGoal);
    showToast(`${ph.icon} Fase alterada para ${ph.label} (${ph.tag})`);
    render();
    return;
  }

  // Seleção de Fase dentro do Modal de Perfil (atualiza cálculo ao vivo)
  const selPhaseBtn = t.closest('[data-select-phase]');
  if (selPhaseBtn) {
    profileDraftGoal = selPhaseBtn.dataset.selectPhase;
    $$('.phase-option').forEach((el) => el.classList.toggle('active', el.dataset.selectPhase === profileDraftGoal));
    renderProfileLiveCalc(readProfileDraftFromForm());
    return;
  }

  // Controles de câmera 3D (Frente / Perfil / Costas / 360°)
  const camBtn = t.closest('[data-cam3d]');
  if (camBtn) {
    const [target, angle] = camBtn.dataset.cam3d.split(':');
    if (target === 'body' && activeBodyViewer) activeBodyViewer.setView(angle);
    if (target === 'guide' && guidePlayerState.viewer) guidePlayerState.viewer.setView(angle);
    if (target === 'focus' && focusViewer) focusViewer.setView(angle);
    return;
  }

  // Ir direto do Dashboard ou Lista para um exercício específico no Modo Foco
  const jumpExBtn = t.closest('[data-jump-ex]');
  if (jumpExBtn) {
    stopCadenceCoach();
    focusExIdx = Number(jumpExBtn.dataset.jumpEx) || 0;
    workoutMode = 'focus';
    focusStageTab = 'hd';
    focusShowSteps = false;
    syncFocusSetToNextPending();
    currentTab = 'workout';
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Alternar Modo Foco vs Lista Completa
  const wModeBtn = t.closest('[data-workout-mode]');
  if (wModeBtn) {
    stopCadenceCoach();
    workoutMode = wModeBtn.dataset.workoutMode;
    render();
    return;
  }

  // Trocar exercício no Stepper do Modo Foco
  const focusExBtn = t.closest('[data-focus-ex]');
  if (focusExBtn) {
    stopCadenceCoach();
    focusExIdx = Number(focusExBtn.dataset.focusEx) || 0;
    focusStageTab = 'hd';
    focusShowSteps = false;
    syncFocusSetToNextPending();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Selecionar série específica no Modo Foco
  const focusSetBtn = t.closest('[data-focus-set]');
  if (focusSetBtn) {
    focusSetIdx = Number(focusSetBtn.dataset.focusSet) || 0;
    render();
    return;
  }

  // Alternar palco do Modo Foco (3D HD vs 360° Vivo)
  const focusStageBtn = t.closest('[data-focus-stage]');
  if (focusStageBtn) {
    focusStageTab = focusStageBtn.dataset.focusStage;
    render();
    return;
  }

  // Ponto anatômico clicável no palco do Modo Foco
  const focusPinBtn = t.closest('[data-focus-pin]');
  if (focusPinBtn) {
    $$('[data-focus-pin]').forEach((b) => b.classList.toggle('active', b === focusPinBtn));
    const lbl = $('#focusPinLabel');
    if (lbl) lbl.textContent = focusPinBtn.dataset.focusPin;
    return;
  }

  // Coach de Cadência ao Vivo (Iniciar / Parar)
  const cadBtn = t.closest('[data-toggle-cadence]');
  if (cadBtn) {
    if (cadenceCoach.running) {
      stopCadenceCoach();
    } else {
      const ex = getExerciseById(cadBtn.dataset.toggleCadence);
      startCadenceCoach(safeMedia3d(ex).tempo);
    }
    render();
    return;
  }

  // Expandir/ocultar Passo a Passo & Erros no Modo Foco
  if (t.closest('[data-toggle-steps]')) {
    focusShowSteps = !focusShowSteps;
    render();
    return;
  }

  // Velocidade / Pausa do Simulador 3D de Exercício
  const speedBtn = t.closest('[data-anim-speed]');
  if (speedBtn && guidePlayerState.viewer) {
    const sp = Number(speedBtn.dataset.animSpeed);
    guidePlayerState.speed = sp;
    guidePlayerState.viewer.setSpeed(sp);
    $$('[data-anim-speed]').forEach((b) => {
      b.classList.toggle('btn-primary', Number(b.dataset.animSpeed) === sp);
      b.classList.toggle('btn-secondary', Number(b.dataset.animSpeed) !== sp);
    });
    return;
  }

  if (t.closest('#btnPause3D') && guidePlayerState.viewer) {
    const isPaused = guidePlayerState.viewer.togglePause();
    $('#btnPause3D').textContent = isPaused ? '▶' : '⏯';
    return;
  }

  // Fechar Bottom Sheet
  if (t.id === 'sheetBackdrop' || t.closest('[data-close-sheet]')) {
    closeSheet();
    return;
  }

  // Modo do dia (Ciclagem de Carboidratos)
  const dayModeBtn = t.closest('[data-day-mode]');
  if (dayModeBtn) {
    state.dayMode = dayModeBtn.dataset.dayMode;
    showToast(`Modo alterado: ${dayModeBtn.textContent.trim()}`);
    render();
    return;
  }

  // Água (+250 / +500 / -250)
  const waterBtn = t.closest('[data-add-water]');
  if (waterBtn) {
    const delta = Number(waterBtn.dataset.addWater);
    const key = todayISO();
    const cur = Number((state.waterByDate || {})[key] || 0);
    state.waterByDate[key] = Math.max(0, cur + delta);
    showToast(delta > 0 ? `💧 +${delta} ml registrados!` : `💧 ${delta} ml`);
    render();
    return;
  }

  // Clique em músculo no Mapa Corporal SVG
  const muscleEl = t.closest('.muscle-zone');
  if (muscleEl) {
    const mKey = muscleEl.dataset.muscle;
    if (t.closest('#priorityBodyContainer')) {
      const list = state.profile.priorityMuscles || [];
      if (list.includes(mKey)) {
        state.profile.priorityMuscles = list.filter((x) => x !== mKey);
      } else {
        state.profile.priorityMuscles = [...list, mKey];
      }
      $('#priorityBodyContainer').innerHTML = renderBodyMapSVG({
        mode: 'priority',
        selectedPriorities: state.profile.priorityMuscles,
        compact: true
      });
      return;
    }
    selectedMuscleDetail = mKey;
    if (currentTab === 'dashboard') {
      currentTab = 'analytics';
    }
    render();
    return;
  }

  // Selecionar dia da ficha
  const dayBtn = t.closest('[data-select-day]');
  if (dayBtn) {
    stopCadenceCoach();
    const idx = Number(dayBtn.dataset.selectDay);
    state.profile.activeDayIndex = idx;
    state.activeWorkout = createActiveSessionFromPlan(state, state.activeWorkout.splitKey, idx);
    focusExIdx = 0;
    focusSetIdx = 0;
    focusStageTab = 'hd';
    focusShowSteps = false;
    showToast(`Ficha carregada: ${state.activeWorkout.title}`);
    render();
    return;
  }

  // Aplicar sugestão de progressão automática IA
  const progBtn = t.closest('[data-apply-prog]');
  if (progBtn) {
    const exIdx = Number(progBtn.dataset.applyProg);
    const newKg = Number(progBtn.dataset.progKg);
    state.activeWorkout.exercises[exIdx].sets.forEach((s) => {
      if (s.setType !== 'warmup' && !s.done) s.weightKg = newKg;
    });
    showToast(`⚡ Carga atualizada para ${newKg} kg!`);
    render();
    return;
  }

  // Steppers de carga / reps (1 mão)
  const stepBtn = t.closest('[data-step]');
  if (stepBtn) {
    const [exIdx, sIdx, field, delta] = stepBtn.dataset.step.split(':');
    const set = state.activeWorkout.exercises[Number(exIdx)].sets[Number(sIdx)];
    const nextVal = Math.max(0, Number(set[field]) + Number(delta));
    set[field] = field === 'reps' ? Math.round(nextVal) : Math.round(nextVal * 2) / 2;
    render();
    return;
  }

  // RPE Pills
  const rpeBtn = t.closest('[data-set-rpe]');
  if (rpeBtn) {
    const [exIdx, sIdx, val] = rpeBtn.dataset.setRpe.split(':');
    state.activeWorkout.exercises[Number(exIdx)].sets[Number(sIdx)].rpe = Number(val);
    render();
    return;
  }

  // Concluir Série (dispara cronômetro automático + avança automaticamente no Modo Foco)
  const doneBtn = t.closest('[data-toggle-set]');
  if (doneBtn) {
    const [exIdx, sIdx] = doneBtn.dataset.toggleSet.split(':').map(Number);
    const item = state.activeWorkout.exercises[exIdx];
    const set = item.sets[sIdx];
    set.done = !set.done;
    if (set.done) {
      stopCadenceCoach();
      if (!state.activeWorkout.startedAt) state.activeWorkout.startedAt = new Date().toISOString();
      playTickBeep(880, 0.08);
      if (navigator.vibrate) navigator.vibrate(45);
      const ex = getExerciseById(item.exerciseId);
      const rest = set.setType === 'warmup' ? 45 : item.restSec;
      startRestTimer(rest, ex.name);
      // Avança para próxima série pendente no Modo Foco
      const nextUndone = item.sets.findIndex((x, i) => i > sIdx && !x.done);
      if (nextUndone >= 0) focusSetIdx = nextUndone;
    }
    render();
    return;
  }

  // Adicionar / Remover Série
  const addSetBtn = t.closest('[data-add-set]');
  if (addSetBtn) {
    const [exIdx, type] = addSetBtn.dataset.addSet.split(':');
    const item = state.activeWorkout.exercises[Number(exIdx)];
    const last = item.sets[item.sets.length - 1] || { weightKg: 20, reps: 10, rpe: 8 };
    item.sets.push({
      id: `${item.exerciseId}_${Date.now()}`,
      setType: type,
      weightKg: type === 'dropset' ? Math.max(0, Math.round((last.weightKg * 0.75) / 2.5) * 2.5) : last.weightKg,
      reps: last.reps,
      rpe: 8,
      done: false
    });
    render();
    return;
  }

  const delSetBtn = t.closest('[data-del-set]');
  if (delSetBtn) {
    const [exIdx, sIdx] = delSetBtn.dataset.delSet.split(':').map(Number);
    const item = state.activeWorkout.exercises[exIdx];
    if (item.sets.length > 1) {
      item.sets.splice(sIdx, 1);
      render();
    }
    return;
  }

  // Abrir Troca Inteligente / Confirmar Troca
  const swapBtn = t.closest('[data-ex-swap]');
  if (swapBtn) {
    openSwapSheet(Number(swapBtn.dataset.exSwap));
    return;
  }

  const confirmSwapBtn = t.closest('[data-confirm-swap]');
  if (confirmSwapBtn) {
    const [exIdx, newExId, eqKg] = confirmSwapBtn.dataset.confirmSwap.split(':');
    const item = state.activeWorkout.exercises[Number(exIdx)];
    const newEx = getExerciseById(newExId);
    item.exerciseId = newEx.id;
    item.restSec = newEx.restSec;
    item.sets.forEach((s) => {
      if (!s.done) {
        s.weightKg = s.setType === 'warmup'
          ? Math.max(0, Math.round((Number(eqKg) * 0.55) / 2.5) * 2.5)
          : Number(eqKg);
      }
    });
    closeSheet();
    showToast(`🔄 Trocado para ${newEx.name} (${eqKg} kg equiv.)`);
    render();
    return;
  }

  // Guia do Exercício (Atlas 3D)
  const guideBtn = t.closest('[data-ex-guide]');
  if (guideBtn) {
    openExerciseGuideSheet(guideBtn.dataset.exGuide);
    return;
  }

  // Biblioteca 3D Completa & Filtros por Músculo
  const libBtn = t.closest('[data-open-library-3d]');
  if (libBtn) {
    openLibrary3DSheet(libBtn.dataset.openLibrary3d || 'all');
    return;
  }
  const libFilterBtn = t.closest('[data-lib-filter]');
  if (libFilterBtn) {
    openLibrary3DSheet(libFilterBtn.dataset.libFilter);
    return;
  }

  // Alternar entre 3D Anatômico HD e Modelo 3D 360° dentro do Atlas
  const guideTabBtn = t.closest('[data-guide-tab]');
  if (guideTabBtn && guidePlayerState.exerciseId) {
    const tab = guideTabBtn.dataset.guideTab;
    guidePlayerState.tab = tab;
    $$('[data-guide-tab]').forEach((b) => b.classList.toggle('active', b.dataset.guideTab === tab));
    $('#guidePaneHD')?.classList.toggle('hidden', tab !== 'hd');
    $('#guidePane360')?.classList.toggle('hidden', tab !== '360');
    if (tab === '360' && !guidePlayerState.viewer) {
      const ex = getExerciseById(guidePlayerState.exerciseId);
      mountViewer3D('guide3DStage', {
        mode: 'exercise',
        exercise: ex,
        height: 265,
        speed: guidePlayerState.speed,
        autoRotate: false
      }).then((v) => { guidePlayerState.viewer = v; });
    }
    return;
  }

  // Pontos Interativos 1-2-3 sobre a Imagem 3D Anatômica
  const pinBtn = t.closest('[data-atlas-pin]');
  if (pinBtn) {
    $$('[data-atlas-pin]').forEach((b) => b.classList.toggle('active', b === pinBtn));
    const tip = $('#atlasPinTooltip');
    if (tip) tip.textContent = `🎯 ${pinBtn.dataset.pinLabel}`;
    const card = $(`#${pinBtn.dataset.atlasPin}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      card.classList.remove('flash');
      void card.offsetWidth;
      card.classList.add('flash');
    }
    return;
  }

  // Finalizar Treino -> Salvar no Histórico e Atualizar Heatmap / PRs
  if (t.closest('#btnFinishWorkout')) {
    const aw = state.activeWorkout;
    const allSets = [];
    aw.exercises.forEach((item) => {
      item.sets.forEach((s) => {
        if (s.done) allSets.push({ exerciseId: item.exerciseId, ...s });
      });
    });
    if (!allSets.length) {
      showToast('Conclua pelo menos 1 série antes de finalizar!');
      return;
    }
    state.workoutHistory.unshift({
      id: `w_${Date.now()}`,
      title: aw.title,
      date: new Date().toISOString(),
      durationSec: aw.startedAt ? Math.round((Date.now() - new Date(aw.startedAt).getTime()) / 1000) : 3000,
      sets: allSets
    });
    stopRestTimer();
    const splitDays = (SPLITS[aw.splitKey] || SPLITS.ABCDE).days.length;
    const nextIdx = (aw.dayIndex + 1) % splitDays;
    state.profile.activeDayIndex = nextIdx;
    state.activeWorkout = createActiveSessionFromPlan(state, aw.splitKey, nextIdx);
    showToast('🏆 Treino salvo! Mapa de fadiga e PRs atualizados!');
    currentTab = 'analytics';
    render();
    return;
  }

  // Cronômetro controles
  if (t.id === 'btnRestMinus') { adjustRestTimer(-15); return; }
  if (t.id === 'btnRestPlus') { adjustRestTimer(15); return; }
  if (t.id === 'btnRestSkip') { stopRestTimer(); return; }

  // Nutrição: Foto IA / Alimento Rápido / Favoritas / Ciclagem / Deletar
  if (t.closest('[data-open-photo-ai]')) { openPhotoAISheet(); return; }
  if (t.closest('#btnOpenQuickFood')) { openQuickFoodSheet(); return; }

  if (t.closest('#btnRunPhotoAI')) {
    const btn = $('#btnRunPhotoAI');
    btn.disabled = true;
    btn.textContent = '⏳ Analisando prato...';
    const desc = $('#inpMealDesc')?.value || '';
    const res = await analyzeMealWithAI({
      apiKey: state.profile.geminiApiKey,
      imageDataUrl: pendingMealDraft?.imageDataUrl || '',
      description: desc
    });
    pendingMealDraft.items = res.items;
    pendingMealDraft.note = res.note;
    pendingMealDraft.source = res.source;
    btn.disabled = false;
    btn.textContent = '✨ REANALISAR REFEIÇÃO';
    renderAIMealDraftResult();
    return;
  }

  if (t.closest('#btnConfirmAIMeal')) {
    const items = pendingMealDraft?.items || [];
    if (!items.length) return;
    const tot = items.reduce(
      (a, i) => ({ kcal: a.kcal + i.kcal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }),
      { kcal: 0, p: 0, c: 0, f: 0 }
    );
    state.meals.unshift({
      id: `m_${Date.now()}`,
      date: todayISO(),
      slot: 'lunch',
      title: items.map((i) => i.name.split(' ')[0]).slice(0, 3).join(' + '),
      kcal: Math.round(tot.kcal),
      p: Math.round(tot.p * 10) / 10,
      c: Math.round(tot.c * 10) / 10,
      f: Math.round(tot.f * 10) / 10,
      aiAnalyzed: true,
      items
    });
    closeSheet();
    showToast(`✅ +${Math.round(tot.kcal)} kcal abatidas da meta!`);
    render();
    return;
  }

  const favBtn = t.closest('[data-log-fav]');
  if (favBtn) {
    const fav = FAVORITE_MEALS.find((f) => f.id === favBtn.dataset.logFav);
    if (fav) {
      const items = fav.items.map((it) => {
        const food = FOOD_DB.find((x) => x.id === it.foodId);
        return calcItemMacros(food, it.grams);
      });
      const tot = items.reduce((a, i) => ({ kcal: a.kcal + i.kcal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { kcal: 0, p: 0, c: 0, f: 0 });
      state.meals.unshift({
        id: `m_${Date.now()}`,
        date: todayISO(),
        slot: fav.slot,
        title: fav.title,
        kcal: Math.round(tot.kcal),
        p: Math.round(tot.p * 10) / 10,
        c: Math.round(tot.c * 10) / 10,
        f: Math.round(tot.f * 10) / 10,
        aiAnalyzed: false,
        items
      });
      showToast(`⭐ ${fav.title} registrada!`);
      render();
    }
    return;
  }

  const qfBtn = t.closest('[data-quick-food]');
  if (qfBtn) {
    const allFoods = [...(state.customFoods || []), ...FOOD_DB];
    const food = allFoods.find((x) => x.id === qfBtn.dataset.quickFood);
    if (food) {
      const m = calcItemMacros(food, food.defaultG);
      state.meals.unshift({
        id: `m_${Date.now()}`,
        date: todayISO(),
        slot: 'snack',
        title: `${food.name} (${food.defaultG}g)`,
        kcal: m.kcal, p: m.p, c: m.c, f: m.f,
        aiAnalyzed: false,
        items: [m]
      });
      closeSheet();
      showToast(`🍽️ ${food.name} (+${m.kcal} kcal)`);
      render();
    }
    return;
  }

  const delMeal = t.closest('[data-del-meal]');
  if (delMeal) {
    state.meals = state.meals.filter((m) => m.id !== delMeal.dataset.delMeal);
    render();
    return;
  }

  if (t.closest('#btnToggleCarbCycle')) {
    state.profile.carbCycling = !state.profile.carbCycling;
    showToast(state.profile.carbCycling ? '⚡ Ciclagem de carboidratos ativada' : 'Ciclagem desativada');
    render();
    return;
  }

  if (t.closest('#btnToggleCardioSync')) {
    state.profile.syncCardioToDiet = !state.profile.syncCardioToDiet;
    showToast(state.profile.syncCardioToDiet ? '🔗 Cardio somando na meta calórica' : 'Cardio desvinculado da dieta');
    render();
    return;
  }

  const delCardio = t.closest('[data-del-cardio]');
  if (delCardio) {
    state.cardioLogs = state.cardioLogs.filter((c) => c.id !== delCardio.dataset.delCardio);
    render();
    return;
  }

  // Métrica do gráfico de evolução
  const metricBtn = t.closest('[data-chart-metric]');
  if (metricBtn) {
    selectedChartMetric = metricBtn.dataset.chartMetric;
    render();
    return;
  }

  // Reset Demo
  if (t.closest('#btnResetDemo')) {
    state = resetDemoState();
    closeSheet();
    showToast('↺ Dados de demonstração restaurados!');
    render();
    return;
  }

  // Botão Instalar PWA
  if (t.closest('#btnInstallPwa') && deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $('#btnInstallPwa').classList.add('hidden');
  }
});

// ---------- Eventos de Change / Input / Submit ----------
document.addEventListener('change', (e) => {
  const t = e.target;

  if (t.id === 'selSplit') {
    stopCadenceCoach();
    state.profile.split = t.value;
    state.profile.activeDayIndex = 0;
    state.activeWorkout = createActiveSessionFromPlan(state, t.value, 0);
    focusExIdx = 0;
    focusSetIdx = 0;
    focusStageTab = 'hd';
    focusShowSteps = false;
    showToast(`Divisão alterada para ${SPLITS[t.value].name}`);
    render();
    return;
  }

  if (t.dataset.setType) {
    const [exIdx, sIdx] = t.dataset.setType.split(':').map(Number);
    state.activeWorkout.exercises[exIdx].sets[sIdx].setType = t.value;
    render();
    return;
  }

  if (t.id === 'selChartEx') {
    selectedChartExercise = t.value;
    render();
    return;
  }

  if (t.id === 'inpMealPhoto' && t.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      pendingMealDraft.imageDataUrl = reader.result;
      const img = $('#mealPhotoPreview');
      if (img) {
        img.src = reader.result;
        img.classList.remove('hidden');
      }
    };
    reader.readAsDataURL(t.files[0]);
    return;
  }

  if (t.id === 'cardioMod' || t.id === 'cardioMin' || t.id === 'cardioKm') {
    updateCardioPreview();
  }

  if (t.closest('#formProfile')) {
    renderProfileLiveCalc(readProfileDraftFromForm());
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.closest('#formProfile')) {
    renderProfileLiveCalc(readProfileDraftFromForm());
    return;
  }
  if (t.dataset.editDraftG !== undefined && pendingMealDraft) {
    const idx = Number(t.dataset.editDraftG);
    const it = pendingMealDraft.items[idx];
    const g = Math.max(1, Number(t.value) || 1);
    const factor = g / 100;
    it.grams = Math.round(g);
    it.kcal = Math.round(it.per100.kcal * factor);
    it.p = Math.round(it.per100.p * factor * 10) / 10;
    it.c = Math.round(it.per100.c * factor * 10) / 10;
    it.f = Math.round(it.per100.f * factor * 10) / 10;
    renderAIMealDraftResult();
    return;
  }
  if (t.id === 'cardioMin' || t.id === 'cardioKm') {
    updateCardioPreview();
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target;

  if (form.id === 'formCardio') {
    e.preventDefault();
    const fd = new FormData(form);
    const modality = fd.get('modality');
    const durationMin = Number(fd.get('durationMin')) || 30;
    const distanceKm = Number(fd.get('distanceKm')) || 0;
    const m = calculateCardioMetrics(modality, durationMin, distanceKm, state.profile.weightKg);
    state.cardioLogs.unshift({
      id: `c_${Date.now()}`,
      date: todayISO(),
      modality,
      label: m.modality.label,
      icon: m.modality.icon,
      durationMin,
      distanceKm,
      paceStr: m.paceStr,
      kcal: m.kcal,
      steps: Math.round(distanceKm * 1300)
    });
    showToast(`🔥 Cardio salvo: +${m.kcal} kcal somadas!`);
    render();
    return;
  }

  if (form.id === 'formCustomFood') {
    e.preventDefault();
    const fd = new FormData(form);
    const newFood = {
      id: `custom_${Date.now()}`,
      name: String(fd.get('name')).trim(),
      kcal: Number(fd.get('kcal')),
      p: Number(fd.get('p')),
      c: Number(fd.get('c')),
      f: Number(fd.get('f')),
      defaultG: Number(fd.get('defaultG')) || 100
    };
    state.customFoods = [newFood, ...(state.customFoods || [])];
    const m = calcItemMacros(newFood, newFood.defaultG);
    state.meals.unshift({
      id: `m_${Date.now()}`,
      date: todayISO(),
      slot: 'snack',
      title: `${newFood.name} (${newFood.defaultG}g)`,
      kcal: m.kcal, p: m.p, c: m.c, f: m.f,
      aiAnalyzed: false,
      items: [m]
    });
    closeSheet();
    showToast(`✅ ${newFood.name} salvo e registrado!`);
    render();
    return;
  }

  if (form.id === 'formProfile') {
    e.preventDefault();
    const prevGym = state.profile.gymType;
    state.profile = {
      ...readProfileDraftFromForm(),
      onboardingDone: true
    };
    if (prevGym !== state.profile.gymType) {
      state.activeWorkout = createActiveSessionFromPlan(state, state.profile.split, state.profile.activeDayIndex);
    }
    const ph = getPhaseById(state.profile.goal);
    closeSheet();
    showToast(`✅ ${ph.icon} ${ph.label} aplicado! Metas e macros recalculados!`);
    render();
  }
});

// ---------- PWA Install Prompt & Service Worker ----------
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  $('#btnInstallPwa')?.classList.remove('hidden');
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js?v=8').then((reg) => reg.update()).catch(() => {});
}

// ---------- Boot com Auto-Recuperação ----------
try {
  render();
} catch (err) {
  console.error('IronPulse boot recovery:', err);
  state = resetDemoState();
  render();
}
