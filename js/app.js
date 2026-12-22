// ============================================================================
// IRONPULSE v9 — Simples, Rápido e Completo (Estilo Hevy + 59 Máquinas 3D)
// ============================================================================
import {
  EXERCISES, MUSCLES, SPLITS, FOOD_DB, FAVORITE_MEALS, CARDIO_MODALITIES, GOAL_PHASES, ACTIVITY_LEVELS
} from './data.js?v=9';
import {
  getExerciseById, getPhaseById, calculateMetabolics, getDailyNutritionTargets,
  getProgressionSuggestion, computeMuscleRecovery, getExerciseStats, calculateCardioMetrics
} from './engine.js?v=9';
import { mountViewer3D, disposeViewer3D } from './viewer3d.js?v=9';
import { drawProgressionChart } from './charts.js?v=9';
import {
  playTickBeep, playRestFinishedAlert, requestNotificationPermission, acquireWakeLock, releaseWakeLock
} from './audio.js?v=9';
import { analyzeMealWithAI, calcItemMacros } from './ai.js?v=9';
import {
  loadState, saveState, todayISO, createActiveSessionFromPlan, resetDemoState
} from './store.js?v=9';

const FALLBACK_IMG = './assets/3d/incline_press.jpg';
const imgOf = (ex) => (ex && ex.media3d && ex.media3d.image) ? ex.media3d.image : FALLBACK_IMG;

let state = loadState();
let currentTab = 'dashboard';
let selectedChartExercise = 'supino_inclinado_halter';
let showBody3D = false;
let pendingMealDraft = null;
let deferredInstallPrompt = null;
let catalogState = { mode: 'add', swapIdx: null, muscle: 'all', onlyMachines: false, query: '' };
let guideViewer = null;
let bodyViewer = null;

const restTimer = { endAt: 0, intervalId: null };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

function openSheet(html) {
  $('#sheetContent').innerHTML = `<div class="sheet-handle"></div>${html}`;
  $('#sheetBackdrop').classList.remove('hidden');
}

function closeSheet() {
  disposeViewer3D('guide3DStage');
  guideViewer = null;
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
    (a, m) => ({ kcal: a.kcal + Number(m.kcal || 0), p: a.p + Number(m.p || 0), c: a.c + Number(m.c || 0), f: a.f + Number(m.f || 0) }),
    { kcal: 0, p: 0, c: 0, f: 0 }
  );
  const cardioKcal = cardio.reduce((a, c) => a + Number(c.kcal || 0), 0);
  const waterMl = Number((state.waterByDate || {})[todayISO()] || 0);
  const targets = getDailyNutritionTargets(state.profile, state.dayMode, cardioKcal);
  return { consumed, cardioKcal, waterMl, targets };
}

// ---------- Cronômetro de Descanso ----------
function startRestTimer(seconds, label = 'Descanso') {
  requestNotificationPermission();
  acquireWakeLock();
  restTimer.endAt = Date.now() + seconds * 1000;
  $('#restBar').classList.remove('hidden');
  $('#restLabel').textContent = label;
  clearInterval(restTimer.intervalId);
  const tick = () => {
    const rem = Math.max(0, Math.ceil((restTimer.endAt - Date.now()) / 1000));
    const mm = String(Math.floor(rem / 60)).padStart(2, '0');
    const ss = String(rem % 60).padStart(2, '0');
    $('#restDisplay').textContent = `${mm}:${ss}`;
    if (rem <= 3 && rem > 0) playTickBeep(620, 0.05);
    if (rem <= 0) {
      stopRestTimer();
      playRestFinishedAlert();
      showToast('⏱️ Descanso finalizado! Próxima série!');
    }
  };
  tick();
  restTimer.intervalId = setInterval(tick, 500);
}

function adjustRestTimer(deltaSec) {
  if (!restTimer.endAt) return;
  restTimer.endAt = Math.max(Date.now() + 3000, restTimer.endAt + deltaSec * 1000);
}

function stopRestTimer() {
  clearInterval(restTimer.intervalId);
  restTimer.intervalId = null;
  restTimer.endAt = 0;
  $('#restBar')?.classList.add('hidden');
  releaseWakeLock();
}

// ============================================================================
// ABA 1: INÍCIO — Limpo, Direto, Sem Poluição (Escolha o Treino em 1 Toque)
// ============================================================================
function renderDashboard() {
  const { consumed, waterMl, targets } = getTodayTotals();
  const remKcal = Math.round(targets.targetCalories - consumed.kcal);
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(1, targets.waterMl)) * 100));
  const aw = state.activeWorkout;
  const split = SPLITS[aw.splitKey] || SPLITS.ABC;
  const phase = targets.phase;

  return `
    <!-- Saudação + Objetivo em 3 Botões Simples -->
    <section class="card">
      <div class="row-between">
        <div>
          <div style="font-size:18px;font-weight:900;letter-spacing:-0.02em">Olá, ${esc(state.profile.name)} 👋</div>
          <div class="text-dim">${state.profile.weightKg} kg • Meta ${targets.targetCalories} kcal/dia</div>
        </div>
        <span class="badge badge-lime">${phase.icon} ${esc(phase.short)}</span>
      </div>
      <div class="goal-pills">
        ${['lean_bulk', 'off_season', 'cutting'].map((gid) => {
          const g = getPhaseById(gid);
          return `<button class="goal-pill ${phase.id === gid ? 'active' : ''}" data-quick-phase="${gid}">${g.icon} ${esc(g.short)}</button>`;
        }).join('')}
      </div>
    </section>

    <!-- Escolha seu Treino de Hoje (1 Toque e Já Começa!) -->
    <div class="section-title">
      <span>Seus Treinos (${esc(aw.splitKey)})</span>
      <select class="select" id="selSplitHome" style="width:auto;min-height:30px;padding:2px 8px;font-size:11.5px">
        ${Object.entries(SPLITS).map(([k, v]) => `<option value="${k}" ${k === aw.splitKey ? 'selected' : ''}>${esc(v.name.split('(')[0].trim())}</option>`).join('')}
      </select>
    </div>

    <div class="workout-pick-list">
      ${split.days.map((d, idx) => {
        const firstEx = getExerciseById(d.exercises[0]);
        const isCur = idx === aw.dayIndex;
        const subtitle = d.title.includes('—') ? d.title.split('—')[1].trim() : d.title;
        return `
          <button class="workout-pick-card ${isCur ? 'active-day' : ''}" data-start-day="${idx}">
            <div class="workout-pick-thumb">
              <img src="${imgOf(firstEx)}" alt="${esc(d.title)}" />
            </div>
            <div class="workout-pick-info">
              <div class="workout-pick-tag">Treino ${esc(d.code)} ${isCur ? '• Atual' : ''}</div>
              <div class="workout-pick-title">${esc(subtitle)}</div>
              <div class="workout-pick-sub">${d.exercises.length} máquinas e exercícios</div>
            </div>
            <div class="play-circle">▶</div>
          </button>
        `;
      }).join('')}
    </div>

    <!-- Atalho Direto para o Catálogo de 59 Máquinas -->
    <button class="btn btn-secondary btn-full" data-open-catalog="add">
      ⚙️ Explorar 59 Máquinas & Exercícios em 3D
    </button>

    <!-- Resumo Rápido do Dia (Dieta + Água) -->
    <div class="section-title"><span>Hoje</span></div>
    <div class="stats-2">
      <section class="card" style="padding:14px">
        <div class="text-dim" style="font-weight:700;margin-bottom:4px">🍽️ Calorias</div>
        <div style="font-size:22px;font-weight:900;color:${remKcal < 0 ? '#F87171' : 'var(--text)'}">${remKcal}</div>
        <div class="text-dim" style="font-size:11.5px;margin-bottom:10px">${remKcal < 0 ? 'kcal acima' : 'kcal restantes'}</div>
        <button class="btn btn-secondary btn-xs btn-full" data-goto="nutrition">Abrir Dieta →</button>
      </section>

      <section class="card" style="padding:14px">
        <div class="text-dim" style="font-weight:700;margin-bottom:4px">💧 Água (${waterPct}%)</div>
        <div style="font-size:22px;font-weight:900;color:var(--cyan)">${(waterMl / 1000).toFixed(2)}L</div>
        <div class="bar-track" style="margin:6px 0 10px"><div class="bar-fill" style="width:${waterPct}%;background:var(--cyan)"></div></div>
        <div class="stats-2" style="gap:6px">
          <button class="btn btn-cyan btn-xs" data-add-water="250">+250</button>
          <button class="btn btn-cyan btn-xs" data-add-water="500">+500</button>
        </div>
      </section>
    </div>
  `;
}

// ============================================================================
// ABA 2: TREINO — Limpo, Direto, Estilo Hevy + Fotos 3D + 59 Máquinas
// ============================================================================
function renderWorkout() {
  const aw = state.activeWorkout;
  const split = SPLITS[aw.splitKey] || SPLITS.ABC;
  const doneCount = aw.exercises.reduce((a, ex) => a + ex.sets.filter((s) => s.done).length, 0);
  const totalCount = aw.exercises.reduce((a, ex) => a + ex.sets.length, 0);
  const pctDone = Math.round((doneCount / Math.max(1, totalCount)) * 100);

  return `
    <!-- Topo Limpo do Treino -->
    <div class="workout-topbar">
      <div class="row-between">
        <div style="min-width:0">
          <div style="font-size:15.5px;font-weight:900;letter-spacing:-0.01em">${esc(aw.title)}</div>
          <div class="text-dim" style="font-size:12px">${doneCount} de ${totalCount} séries concluídas (${pctDone}%)</div>
        </div>
        <button class="btn btn-primary btn-xs" data-open-catalog="add">+ Máquina</button>
      </div>

      <div class="bar-track">
        <div class="bar-fill" style="width:${pctDone}%;background:var(--accent)"></div>
      </div>

      <div class="split-chips">
        ${split.days.map((d, idx) => `
          <button class="chip ${idx === aw.dayIndex ? 'active' : ''}" data-select-day="${idx}">
            Treino ${esc(d.code)}
          </button>
        `).join('')}
      </div>
    </div>

    <!-- Lista Limpa de Exercícios (Tabela de Séries Simples: kg | reps | ✓) -->
    ${aw.exercises.map((item, exIdx) => {
      const ex = getExerciseById(item.exerciseId);
      const workSets = item.sets.filter((s) => s.setType !== 'warmup');
      const allDone = item.sets.length > 0 && item.sets.every((s) => s.done);
      let sNum = 0;

      return `
        <article class="ex-card ${allDone ? 'all-done' : ''}">
          <div class="ex-card-head">
            <button class="ex-photo-btn" data-ex-guide="${ex.id}" title="Ver como fazer em 3D">
              <img src="${imgOf(ex)}" alt="${esc(ex.name)}" loading="lazy" />
              <span class="ex-photo-badge">3D ℹ</span>
            </button>

            <div class="ex-card-title-wrap">
              <div class="ex-card-name">${exIdx + 1}. ${esc(ex.name)}</div>
              <div class="ex-card-meta">${esc(ex.equipment)} • ${esc(ex.subLabel)}</div>
            </div>

            <div class="ex-card-btns">
              <button class="icon-btn" data-open-swap="${exIdx}" title="Trocar máquina">🔄</button>
              <button class="icon-btn" data-remove-ex="${exIdx}" title="Remover exercício">✕</button>
            </div>
          </div>

          <!-- Tabela Limpa de Séries -->
          <div class="set-table">
            <div class="set-table-head">
              <span>Série</span>
              <span>Carga (kg)</span>
              <span>Reps</span>
              <span>Ok</span>
            </div>

            ${item.sets.map((s, sIdx) => {
              if (s.setType !== 'warmup') sNum++;
              const tag = s.setType === 'warmup' ? 'AQ' : sNum;
              return `
                <div class="set-row ${s.done ? 'done' : ''}">
                  <div class="set-idx">${tag}</div>

                  <div class="mini-stepper">
                    <button class="mini-step-btn" data-step="${exIdx}:${sIdx}:weightKg:-2.5">−</button>
                    <span class="mini-step-val">${s.weightKg}</span>
                    <button class="mini-step-btn" data-step="${exIdx}:${sIdx}:weightKg:2.5">+</button>
                  </div>

                  <div class="mini-stepper">
                    <button class="mini-step-btn" data-step="${exIdx}:${sIdx}:reps:-1">−</button>
                    <span class="mini-step-val">${s.reps}</span>
                    <button class="mini-step-btn" data-step="${exIdx}:${sIdx}:reps:1">+</button>
                  </div>

                  <button class="check-btn" data-toggle-set="${exIdx}:${sIdx}" aria-label="Marcar série concluída">✓</button>
                </div>
              `;
            }).join('')}
          </div>

          <div class="ex-card-footer">
            <button class="link-btn accent" data-add-set="${exIdx}">+ Adicionar série</button>
            <button class="link-btn" data-ex-guide="${ex.id}">Como fazer 3D →</button>
          </div>
        </article>
      `;
    }).join('')}

    <!-- Ações Finais Simples -->
    <button class="btn btn-secondary btn-full" data-open-catalog="add">
      ➕ Adicionar outra máquina ao treino
    </button>

    <button class="btn btn-primary btn-full" id="btnFinishWorkout" style="min-height:52px;font-size:15px">
      ✓ FINALIZAR TREINO (${doneCount}/${totalCount})
    </button>
  `;
}

// ============================================================================
// ABA 3: DIETA — Simples, Clara e com Foto IA
// ============================================================================
function renderNutrition() {
  const { consumed, waterMl, targets } = getTodayTotals();
  const meals = getTodayMeals();
  const remKcal = Math.round(targets.targetCalories - consumed.kcal);
  const kcalPct = Math.min(100, Math.round((consumed.kcal / Math.max(1, targets.targetCalories)) * 100));
  const circ = 2 * Math.PI * 44;
  const off = circ * (1 - kcalPct / 100);
  const pct = (v, t) => Math.min(100, Math.round((v / Math.max(1, t)) * 100));

  return `
    <section class="card">
      <div class="row-between" style="margin-bottom:12px">
        <div style="font-size:16px;font-weight:800">🍽️ Dieta de Hoje</div>
        <span class="badge badge-lime">${targets.phase.icon} ${esc(targets.phase.short)}</span>
      </div>

      <div class="kcal-grid">
        <div class="ring-wrap">
          <svg width="110" height="110" viewBox="0 0 110 110">
            <circle cx="55" cy="55" r="44" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="9"/>
            <circle cx="55" cy="55" r="44" fill="none" stroke="${remKcal < 0 ? '#EF4444' : '#B8FF3B'}" stroke-width="9"
              stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}" transform="rotate(-90 55 55)"/>
          </svg>
          <div class="ring-center">
            <div class="ring-val" style="color:${remKcal < 0 ? '#F87171' : 'var(--text)'}">${remKcal}</div>
            <div class="ring-lbl">${remKcal < 0 ? 'acima' : 'restam'}</div>
          </div>
        </div>

        <div class="macro-stack">
          <div>
            <div class="macro-row-top"><strong style="color:var(--protein)">Proteína</strong><span>${Math.round(consumed.p)} / ${targets.proteinG}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.p, targets.proteinG)}%;background:var(--protein)"></div></div>
          </div>
          <div>
            <div class="macro-row-top"><strong style="color:var(--carbs)">Carbo</strong><span>${Math.round(consumed.c)} / ${targets.carbsG}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.c, targets.carbsG)}%;background:var(--carbs)"></div></div>
          </div>
          <div>
            <div class="macro-row-top"><strong style="color:var(--fat)">Gordura</strong><span>${Math.round(consumed.f)} / ${targets.fatG}g</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct(consumed.f, targets.fatG)}%;background:var(--fat)"></div></div>
          </div>
        </div>
      </div>

      <!-- Água rápida -->
      <div class="row-between mt-12" style="padding-top:10px;border-top:1px solid var(--border)">
        <span style="font-size:13px;font-weight:700;color:var(--cyan)">💧 ${(waterMl / 1000).toFixed(2)}L / ${(targets.waterMl / 1000).toFixed(1)}L</span>
        <div class="row-gap">
          <button class="btn btn-cyan btn-xs" data-add-water="250">+250ml</button>
          <button class="btn btn-cyan btn-xs" data-add-water="500">+500ml</button>
        </div>
      </div>

      <!-- Prova Real Recolhida (não polui a tela, mas está lá em 1 toque) -->
      <details class="clean-details">
        <summary>Ver cálculo exato (${targets.targetCalories} kcal • 4/4/9)</summary>
        <div style="margin-top:8px">
          <div class="math-proof-row"><span>TMB (${esc(targets.formulaUsed)})</span><strong>${targets.bmr} kcal</strong></div>
          <div class="math-proof-row"><span>GET (×${targets.activity.factor})</span><strong>${targets.tdee} kcal</strong></div>
          <div class="math-proof-row"><span>Ajuste fase (${targets.phase.kcalDelta >= 0 ? '+' : ''}${targets.phase.kcalDelta})</span><strong>${targets.baseTargetCalories} kcal</strong></div>
          ${targets.cardioBonus > 0 ? `<div class="math-proof-row"><span>Cardio hoje</span><strong>+${targets.cardioBonus} kcal</strong></div>` : ''}
          <div class="math-proof-row" style="color:var(--accent);font-weight:800"><span>${targets.proteinG}P×4 + ${targets.carbsG}C×4 + ${targets.fatG}G×9</span><span>${targets.targetCalories} kcal</span></div>
        </div>
      </details>
    </section>

    <div class="stats-2">
      <button class="btn btn-primary btn-full" data-open-photo-ai>📸 Foto do Prato</button>
      <button class="btn btn-secondary btn-full" id="btnOpenQuickFood">➕ Alimento</button>
    </div>

    <section class="card">
      <div style="font-size:14px;font-weight:800;margin-bottom:10px">⭐ Refeições Rápidas (1 toque)</div>
      <div class="list-stack">
        ${FAVORITE_MEALS.map((fav) => {
          const calc = fav.items.reduce((a, it) => {
            const f = FOOD_DB.find((x) => x.id === it.foodId);
            if (!f) return a;
            const m = calcItemMacros(f, it.grams);
            return { kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f };
          }, { kcal: 0, p: 0, c: 0, f: 0 });
          return `
            <div class="list-item">
              <div class="list-item-main">
                <div class="list-item-title">${esc(fav.title)}</div>
                <div class="list-item-sub">${Math.round(calc.kcal)} kcal • P ${Math.round(calc.p)}g • C ${Math.round(calc.c)}g</div>
              </div>
              <button class="btn btn-secondary btn-xs" data-log-fav="${fav.id}">+ Somar</button>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    <section class="card">
      <div style="font-size:14px;font-weight:800;margin-bottom:10px">📒 Comi Hoje (${meals.length})</div>
      <div class="list-stack">
        ${meals.length === 0 ? '<div class="text-dim">Nenhuma refeição registrada ainda.</div>' : meals.map((m) => `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">${esc(m.title)}</div>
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
// ABA 4: EVOLUÇÃO — Recuperação Muscular, Cardio Rápido & Recordes (PR)
// ============================================================================
function renderAnalytics() {
  const recMap = computeMuscleRecovery(state.workoutHistory);
  const stats = getExerciseStats(selectedChartExercise, state.workoutHistory);
  const cardioLogs = getTodayCardio();
  const cardioKcal = cardioLogs.reduce((a, c) => a + Number(c.kcal || 0), 0);

  return `
    <!-- Recuperação Muscular Limpa + Opção Corpo 3D -->
    <section class="card">
      <div class="row-between" style="margin-bottom:12px">
        <div>
          <div style="font-size:15px;font-weight:800">🔋 Recuperação Muscular</div>
          <div class="text-dim" style="font-size:11.5px">Verde = pronto para treinar pesado</div>
        </div>
        <button class="btn btn-secondary btn-xs" id="btnToggleBody3D">${showBody3D ? 'Ver Barras' : '🧬 Ver 3D'}</button>
      </div>

      ${showBody3D ? `
        <div class="stage-3d-shell">
          <div class="stage-3d-canvas" id="analytics3DStage" style="height:280px"></div>
          <div class="stage-3d-controls">
            <div class="row-gap">
              <button class="btn btn-secondary btn-xs" data-cam3d="body:front">Frente</button>
              <button class="btn btn-secondary btn-xs" data-cam3d="body:back">Costas</button>
              <button class="btn btn-secondary btn-xs" data-cam3d="body:spin">360°</button>
            </div>
            <span class="text-dim" style="font-size:11px">Arraste p/ girar</span>
          </div>
        </div>
      ` : `
        <div class="list-stack">
          ${Object.values(recMap).map((r) => `
            <div class="rec-row">
              <div class="rec-top">
                <span>${esc(r.name)}</span>
                <span style="color:${r.color}">${r.recoveryPct}% • ${r.weeklySets} sér.</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${r.recoveryPct}%;background:${r.color}"></div></div>
            </div>
          `).join('')}
        </div>
      `}
    </section>

    <!-- Cardio Rápido (Soma na Dieta) -->
    <section class="card">
      <div class="row-between" style="margin-bottom:10px">
        <div>
          <div style="font-size:15px;font-weight:800">🏃 Cardio de Hoje</div>
          <div class="text-dim" style="font-size:11.5px">Total queimado: <strong class="text-lime">${cardioKcal} kcal</strong></div>
        </div>
      </div>
      <form id="formCardio" class="form-grid-2" style="align-items:end">
        <div class="field" style="margin:0">
          <label>Modalidade</label>
          <select class="select" name="modality">
            ${CARDIO_MODALITIES.map((m) => `<option value="${m.id}">${m.icon} ${esc(m.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin:0">
          <label>Minutos</label>
          <input class="input" type="number" name="durationMin" value="30" min="5" max="180" required />
        </div>
        <button class="btn btn-primary btn-sm btn-full" style="grid-column:1 / -1" type="submit">+ Registrar Cardio</button>
      </form>
    </section>

    <!-- Evolução de Carga & PRs -->
    <section class="card">
      <div style="font-size:15px;font-weight:800;margin-bottom:10px">📈 Evolução & Recordes (PR)</div>
      <div class="field">
        <select class="select" id="selChartEx">
          ${EXERCISES.map((e) => `<option value="${e.id}" ${e.id === selectedChartExercise ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
        </select>
      </div>
      <div class="stats-3" style="margin-bottom:12px">
        <div class="mini-stat"><div class="val text-lime">${stats.prWeightKg}kg</div><div class="lbl">Recorde</div></div>
        <div class="mini-stat"><div class="val" style="color:var(--purple)">${stats.pr1RM}kg</div><div class="lbl">1RM Est.</div></div>
        <div class="mini-stat"><div class="val" style="color:var(--cyan)">${stats.prVolumeKg}</div><div class="lbl">Volume</div></div>
      </div>
      <canvas id="progressCanvas"></canvas>
    </section>
  `;
}

// ============================================================================
// MODAIS LIMPOS: CATÁLOGO DE 59 MÁQUINAS, COMO FAZER 3D, FOTO IA, DADOS
// ============================================================================
function openMachineCatalogSheet(mode = 'add', swapIdx = null, muscle = null) {
  let defaultMuscle = muscle || 'all';
  if (mode === 'swap' && swapIdx !== null && !muscle) {
    const curItem = state.activeWorkout.exercises[swapIdx];
    if (curItem) defaultMuscle = getExerciseById(curItem.exerciseId).muscle;
  }
  catalogState = { mode, swapIdx, muscle: defaultMuscle, onlyMachines: false, query: '' };
  renderCatalogSheet();
}

function renderCatalogSheet() {
  const q = catalogState.query.trim().toLowerCase();
  const list = EXERCISES.filter((e) => {
    if (catalogState.muscle !== 'all' && e.muscle !== catalogState.muscle) return false;
    if (catalogState.onlyMachines && e.equipment !== 'Máquina' && e.equipment !== 'Polia' && e.equipment !== 'Smith') return false;
    if (q && !`${e.name} ${e.equipment} ${e.subLabel}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const title = catalogState.mode === 'swap' ? '🔄 Trocar por outra Máquina' : '⚙️ Adicionar Máquina / Exercício';

  openSheet(`
    <div class="row-between" style="margin-bottom:10px">
      <div>
        <div style="font-size:16px;font-weight:900">${title}</div>
        <div class="text-dim" style="font-size:12px">${list.length} opções encontradas (de ${EXERCISES.length} no catálogo)</div>
      </div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>

    <input class="search-input" id="inpCatalogSearch" placeholder="🔍 Buscar máquina (ex: hack, scott, abdutora, supino...)" value="${esc(catalogState.query)}" />

    <div class="row-between" style="margin-bottom:8px">
      <div class="split-chips" style="flex:1">
        <button class="chip ${catalogState.muscle === 'all' ? 'active' : ''}" data-cat-muscle="all">Todos</button>
        ${Object.values(MUSCLES).map((m) => `
          <button class="chip ${catalogState.muscle === m.id ? 'active' : ''}" data-cat-muscle="${m.id}">${esc(m.label.split('/')[0].trim())}</button>
        `).join('')}
      </div>
    </div>

    <div class="row-between" style="margin-bottom:4px">
      <span class="text-dim" style="font-size:11.5px">Toque para ${catalogState.mode === 'swap' ? 'substituir' : 'colocar no treino'}</span>
      <button class="chip ${catalogState.onlyMachines ? 'active' : ''}" id="btnOnlyMachines" style="min-height:28px;font-size:11px">⚙️ Só Máquinas & Polias</button>
    </div>

    <div class="catalog-list">
      ${list.length === 0 ? '<div class="text-dim" style="text-align:center;padding:24px 0">Nenhuma máquina encontrada com esse filtro.</div>' : list.map((base) => {
        const ex = getExerciseById(base.id);
        return `
          <div class="catalog-item">
            <div class="catalog-thumb" data-ex-guide="${ex.id}" style="cursor:pointer">
              <img src="${imgOf(ex)}" alt="${esc(ex.name)}" loading="lazy" />
            </div>
            <div class="catalog-info">
              <div class="catalog-name">${esc(ex.name)}</div>
              <div class="catalog-meta"><span class="badge badge-slate">${esc(ex.equipment)}</span> ${esc(ex.subLabel)}</div>
            </div>
            <button class="btn btn-primary btn-xs" data-pick-machine="${ex.id}">
              ${catalogState.mode === 'swap' ? 'Trocar' : '+ Add'}
            </button>
          </div>
        `;
      }).join('')}
    </div>
  `);

  const inp = $('#inpCatalogSearch');
  if (inp && catalogState.query) {
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }
}

function openExerciseGuideSheet(exerciseId, show360 = false) {
  const ex = getExerciseById(exerciseId);
  const k = ex.kinesiology;
  disposeViewer3D('guide3DStage');
  guideViewer = null;

  openSheet(`
    <div class="row-between" style="margin-bottom:10px">
      <div style="min-width:0">
        <div style="font-size:16px;font-weight:900">${esc(ex.name)}</div>
        <div class="text-dim" style="font-size:12px">${esc(ex.equipment)} • ${esc(ex.subLabel)}</div>
      </div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>

    ${show360 ? `
      <div class="stage-3d-shell">
        <div class="stage-3d-canvas" id="guide3DStage" style="height:240px"></div>
        <div class="stage-3d-controls">
          <div class="row-gap">
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:front">Frente</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:side">Perfil</button>
            <button class="btn btn-secondary btn-xs" data-cam3d="guide:back">Costas</button>
          </div>
          <button class="btn btn-primary btn-xs" data-guide-mode="${ex.id}:hd">🖼️ Ver Foto 3D</button>
        </div>
      </div>
    ` : `
      <div class="guide-hero-img">
        <img src="${imgOf(ex)}" alt="${esc(ex.name)}" />
      </div>
      <div class="row-between mt-8">
        <span class="badge badge-red">🔴 ${esc(k.primarios[0] || ex.subLabel)}</span>
        <button class="btn btn-secondary btn-xs" data-guide-mode="${ex.id}:360">🔄 Girar em 360°</button>
      </div>
    `}

    <div class="guide-tip mt-12">
      <strong>⭐ Dica principal:</strong> ${esc(k.dicaOuro)}
    </div>

    <div style="font-size:13px;font-weight:800;margin:12px 0 6px;color:#4ADE80">✅ Como fazer</div>
    <ol class="guide-steps">
      ${ex.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
    </ol>

    <div class="guide-warn mt-12">
      <strong>✕ Evite:</strong> ${esc(ex.mistakes.join(' • '))}
    </div>
  `);

  if (show360) {
    mountViewer3D('guide3DStage', { mode: 'exercise', exercise: ex, height: 240, speed: 1, autoRotate: false })
      .then((v) => { guideViewer = v; });
  }
}

function openPhotoAISheet() {
  pendingMealDraft = { imageDataUrl: '', items: [] };
  openSheet(`
    <div class="row-between" style="margin-bottom:10px">
      <div style="font-size:16px;font-weight:900">📸 Foto do Prato (IA)</div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>
    <label class="photo-drop" style="display:block;margin-bottom:12px">
      <input type="file" accept="image/*" capture="environment" id="inpMealPhoto" style="display:none" />
      <div style="font-size:26px">📷</div>
      <div style="font-weight:700;font-size:14px;margin-top:4px">Tirar foto ou escolher da galeria</div>
      <img id="mealPhotoPreview" class="photo-preview hidden" alt="Prévia" />
    </label>
    <div class="field">
      <label>Ou digite rápido (ex.: "200g arroz, 180g frango")</label>
      <input class="input" id="inpMealDesc" placeholder="Ex.: 200g arroz, 180g frango, feijão" />
    </div>
    <button class="btn btn-primary btn-full" id="btnRunPhotoAI">✨ Calcular Calorias</button>
    <div id="aiMealResultBox" class="mt-12"></div>
  `);
}

function renderAIMealDraftResult() {
  const box = $('#aiMealResultBox');
  if (!box || !pendingMealDraft?.items?.length) return;
  const tot = pendingMealDraft.items.reduce((a, i) => ({ kcal: a.kcal + i.kcal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  box.innerHTML = `
    <div class="list-stack" style="margin-bottom:10px">
      ${pendingMealDraft.items.map((it) => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${esc(it.name)} (${it.grams}g)</div>
            <div class="list-item-sub">${Math.round(it.kcal)} kcal • P ${Math.round(it.p)}g • C ${Math.round(it.c)}g</div>
          </div>
        </div>
      `).join('')}
    </div>
    <button class="btn btn-primary btn-full" id="btnConfirmAIMeal">✓ Salvar (+${Math.round(tot.kcal)} kcal)</button>
  `;
}

function openQuickFoodSheet() {
  openSheet(`
    <div class="row-between" style="margin-bottom:10px">
      <div style="font-size:16px;font-weight:900">➕ Adicionar Alimento</div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>
    <div class="list-stack">
      ${FOOD_DB.map((f) => {
        const m = calcItemMacros(f, f.defaultG);
        return `
          <div class="list-item">
            <div class="list-item-main">
              <div class="list-item-title">${esc(f.name)} (${f.defaultG}g)</div>
              <div class="list-item-sub">${m.kcal} kcal • P ${m.p}g • C ${m.c}g</div>
            </div>
            <button class="btn btn-primary btn-xs" data-quick-food="${f.id}">+ Add</button>
          </div>
        `;
      }).join('')}
    </div>
  `);
}

function openProfileSheet() {
  const p = state.profile;
  openSheet(`
    <div class="row-between" style="margin-bottom:12px">
      <div style="font-size:16px;font-weight:900">👤 Meus Dados</div>
      <button class="btn btn-ghost btn-xs" data-close-sheet>Fechar</button>
    </div>
    <form id="formProfile">
      <div class="field">
        <label>Seu Nome</label>
        <input class="input" name="name" value="${esc(p.name)}" required />
      </div>
      <div class="form-grid-2">
        <div class="field"><label>Peso Atual (kg)</label><input class="input" type="number" step="0.5" name="weightKg" value="${p.weightKg}" required /></div>
        <div class="field"><label>Meta de Peso (kg)</label><input class="input" type="number" step="0.5" name="targetWeightKg" value="${p.targetWeightKg}" required /></div>
      </div>
      <div class="form-grid-2">
        <div class="field"><label>Altura (cm)</label><input class="input" type="number" name="heightCm" value="${p.heightCm}" required /></div>
        <div class="field"><label>Idade</label><input class="input" type="number" name="age" value="${p.age}" required /></div>
      </div>
      <div class="form-grid-2">
        <div class="field">
          <label>Sexo</label>
          <select class="select" name="sex">
            <option value="M" ${p.sex === 'M' ? 'selected' : ''}>Masculino</option>
            <option value="F" ${p.sex === 'F' ? 'selected' : ''}>Feminino</option>
          </select>
        </div>
        <div class="field"><label>% Gordura (opcional)</label><input class="input" type="number" step="0.5" name="bodyFatPct" value="${p.bodyFatPct || ''}" placeholder="Ex: 15" /></div>
      </div>
      <div class="field">
        <label>Objetivo</label>
        <select class="select" name="goal">
          ${GOAL_PHASES.map((g) => `<option value="${g.id}" ${g.id === p.goal ? 'selected' : ''}>${g.icon} ${esc(g.label)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>Nível de Atividade</label>
        <select class="select" name="activityLevel">
          ${ACTIVITY_LEVELS.map((a) => `<option value="${a.id}" ${a.id === p.activityLevel ? 'selected' : ''}>${esc(a.label)}</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-primary btn-full" type="submit">✓ Salvar Dados</button>
    </form>
  `);
}

// ============================================================================
// RENDER PRINCIPAL & EVENTOS
// ============================================================================
function render() {
  saveState(state);
  disposeViewer3D('analytics3DStage');
  bodyViewer = null;

  $$('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === currentTab));
  const view = $('#mainView');

  if (currentTab === 'dashboard') {
    view.innerHTML = renderDashboard();
  } else if (currentTab === 'workout') {
    view.innerHTML = renderWorkout();
  } else if (currentTab === 'nutrition') {
    view.innerHTML = renderNutrition();
  } else if (currentTab === 'analytics') {
    view.innerHTML = renderAnalytics();
    if (showBody3D) {
      mountViewer3D('analytics3DStage', { mode: 'heatmap', recoveryMap: computeMuscleRecovery(state.workoutHistory), height: 280, autoRotate: true })
        .then((v) => { bodyViewer = v; });
    }
    const st = getExerciseStats(selectedChartExercise, state.workoutHistory);
    drawProgressionChart($('#progressCanvas'), st.points, 'maxKg');
  }
}

document.addEventListener('click', async (e) => {
  const t = e.target;

  const navBtn = t.closest('.nav-item');
  if (navBtn) { currentTab = navBtn.dataset.tab; render(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }

  const gotoBtn = t.closest('[data-goto]');
  if (gotoBtn) { currentTab = gotoBtn.dataset.goto; render(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }

  if (t.closest('#btnOpenProfile')) { openProfileSheet(); return; }
  if (t.id === 'sheetBackdrop' || t.closest('[data-close-sheet]')) { closeSheet(); return; }

  // Trocar Objetivo (1 toque)
  const qp = t.closest('[data-quick-phase]');
  if (qp) {
    state.profile.goal = qp.dataset.quickPhase;
    const ph = getPhaseById(state.profile.goal);
    showToast(`${ph.icon} Objetivo: ${ph.label}`);
    render();
    return;
  }

  // Escolher Treino na Tela Inicial -> abre direto na aba Treino
  const startDay = t.closest('[data-start-day]');
  if (startDay) {
    const idx = Number(startDay.dataset.startDay);
    if (state.activeWorkout.dayIndex !== idx) {
      state.profile.activeDayIndex = idx;
      state.activeWorkout = createActiveSessionFromPlan(state, state.activeWorkout.splitKey, idx);
    }
    currentTab = 'workout';
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
    return;
  }

  // Trocar dia na aba Treino
  const selDay = t.closest('[data-select-day]');
  if (selDay) {
    const idx = Number(selDay.dataset.selectDay);
    state.profile.activeDayIndex = idx;
    state.activeWorkout = createActiveSessionFromPlan(state, state.activeWorkout.splitKey, idx);
    showToast(`Carregado: ${state.activeWorkout.title}`);
    render();
    return;
  }

  // Abrir Catálogo de 59 Máquinas (Adicionar ou Trocar)
  if (t.closest('[data-open-catalog]')) { openMachineCatalogSheet('add', null); return; }
  const openSwap = t.closest('[data-open-swap]');
  if (openSwap) { openMachineCatalogSheet('swap', Number(openSwap.dataset.openSwap)); return; }

  const catMuscle = t.closest('[data-cat-muscle]');
  if (catMuscle) { catalogState.muscle = catMuscle.dataset.catMuscle; renderCatalogSheet(); return; }

  if (t.closest('#btnOnlyMachines')) { catalogState.onlyMachines = !catalogState.onlyMachines; renderCatalogSheet(); return; }

  // Escolher Máquina no Catálogo (Adiciona ou Troca no treino atual!)
  const pickMachine = t.closest('[data-pick-machine]');
  if (pickMachine) {
    const ex = getExerciseById(pickMachine.dataset.pickMachine);
    const prog = getProgressionSuggestion(ex.id, state.workoutHistory);
    if (catalogState.mode === 'swap' && catalogState.swapIdx !== null) {
      const item = state.activeWorkout.exercises[catalogState.swapIdx];
      item.exerciseId = ex.id;
      item.restSec = ex.restSec;
      item.sets.forEach((s) => { if (!s.done) s.weightKg = ex.defaultKg; });
      showToast(`🔄 Trocado para ${ex.name}`);
    } else {
      state.activeWorkout.exercises.push({
        exerciseId: ex.id,
        isPriority: false,
        restSec: ex.restSec,
        sets: [1, 2, 3, 4].map((n) => ({
          id: `${ex.id}_${Date.now()}_${n}`,
          setType: 'working',
          weightKg: prog.suggestedKg || ex.defaultKg,
          reps: ex.repRange[1],
          rpe: 8,
          done: false
        }))
      });
      currentTab = 'workout';
      showToast(`➕ ${ex.name} adicionada ao treino!`);
    }
    closeSheet();
    render();
    return;
  }

  // Remover exercício do treino
  const remEx = t.closest('[data-remove-ex]');
  if (remEx) {
    const idx = Number(remEx.dataset.removeEx);
    if (state.activeWorkout.exercises.length > 1) {
      const name = getExerciseById(state.activeWorkout.exercises[idx].exerciseId).name;
      state.activeWorkout.exercises.splice(idx, 1);
      showToast(`Removido: ${name}`);
      render();
    }
    return;
  }

  // Steppers de Carga / Reps
  const stepBtn = t.closest('[data-step]');
  if (stepBtn) {
    const [exIdx, sIdx, field, delta] = stepBtn.dataset.step.split(':');
    const set = state.activeWorkout.exercises[Number(exIdx)].sets[Number(sIdx)];
    const next = Math.max(0, Number(set[field]) + Number(delta));
    set[field] = field === 'reps' ? Math.round(next) : Math.round(next * 2) / 2;
    render();
    return;
  }

  // Marcar série concluída -> dispara descanso
  const doneBtn = t.closest('[data-toggle-set]');
  if (doneBtn) {
    const [exIdx, sIdx] = doneBtn.dataset.toggleSet.split(':').map(Number);
    const item = state.activeWorkout.exercises[exIdx];
    const set = item.sets[sIdx];
    set.done = !set.done;
    if (set.done) {
      if (!state.activeWorkout.startedAt) state.activeWorkout.startedAt = new Date().toISOString();
      playTickBeep(880, 0.07);
      if (navigator.vibrate) navigator.vibrate(40);
      startRestTimer(item.restSec || 90, getExerciseById(item.exerciseId).name);
    }
    render();
    return;
  }

  // Adicionar série
  const addSet = t.closest('[data-add-set]');
  if (addSet) {
    const item = state.activeWorkout.exercises[Number(addSet.dataset.addSet)];
    const last = item.sets[item.sets.length - 1] || { weightKg: 20, reps: 10 };
    item.sets.push({ id: `s_${Date.now()}`, setType: 'working', weightKg: last.weightKg, reps: last.reps, rpe: 8, done: false });
    render();
    return;
  }

  // Guia Como Fazer 3D
  const guideBtn = t.closest('[data-ex-guide]');
  if (guideBtn) { openExerciseGuideSheet(guideBtn.dataset.exGuide, false); return; }

  const gMode = t.closest('[data-guide-mode]');
  if (gMode) {
    const [id, mode] = gMode.dataset.guideMode.split(':');
    openExerciseGuideSheet(id, mode === '360');
    return;
  }

  // Controles de câmera 3D
  const camBtn = t.closest('[data-cam3d]');
  if (camBtn) {
    const [target, angle] = camBtn.dataset.cam3d.split(':');
    if (target === 'guide' && guideViewer) guideViewer.setView(angle);
    if (target === 'body' && bodyViewer) bodyViewer.setView(angle);
    return;
  }

  // Finalizar Treino
  if (t.closest('#btnFinishWorkout')) {
    const aw = state.activeWorkout;
    const allSets = [];
    aw.exercises.forEach((it) => it.sets.forEach((s) => { if (s.done) allSets.push({ exerciseId: it.exerciseId, ...s }); }));
    if (!allSets.length) { showToast('Marque pelo menos 1 série com ✓ antes de finalizar!'); return; }
    state.workoutHistory.unshift({
      id: `w_${Date.now()}`, title: aw.title, date: new Date().toISOString(),
      durationSec: aw.startedAt ? Math.round((Date.now() - new Date(aw.startedAt).getTime()) / 1000) : 2700,
      sets: allSets
    });
    stopRestTimer();
    const len = (SPLITS[aw.splitKey] || SPLITS.ABC).days.length;
    const nextIdx = (aw.dayIndex + 1) % len;
    state.profile.activeDayIndex = nextIdx;
    state.activeWorkout = createActiveSessionFromPlan(state, aw.splitKey, nextIdx);
    showToast('🏆 Treino salvo com sucesso!');
    currentTab = 'analytics';
    render();
    return;
  }

  // Timer controles
  if (t.id === 'btnRestMinus') { adjustRestTimer(-15); return; }
  if (t.id === 'btnRestPlus') { adjustRestTimer(15); return; }
  if (t.id === 'btnRestSkip') { stopRestTimer(); return; }

  // Água
  const waterBtn = t.closest('[data-add-water]');
  if (waterBtn) {
    const k = todayISO();
    state.waterByDate[k] = Math.max(0, Number((state.waterByDate || {})[k] || 0) + Number(waterBtn.dataset.addWater));
    showToast(`💧 +${waterBtn.dataset.addWater}ml`);
    render();
    return;
  }

  // Nutrição
  if (t.closest('[data-open-photo-ai]')) { openPhotoAISheet(); return; }
  if (t.closest('#btnOpenQuickFood')) { openQuickFoodSheet(); return; }

  if (t.closest('#btnRunPhotoAI')) {
    const btn = $('#btnRunPhotoAI');
    btn.disabled = true; btn.textContent = '⏳ Analisando...';
    const res = await analyzeMealWithAI({ apiKey: state.profile.geminiApiKey, imageDataUrl: pendingMealDraft?.imageDataUrl || '', description: $('#inpMealDesc')?.value || '' });
    pendingMealDraft.items = res.items;
    btn.disabled = false; btn.textContent = '✨ Recalcular';
    renderAIMealDraftResult();
    return;
  }

  if (t.closest('#btnConfirmAIMeal')) {
    const items = pendingMealDraft?.items || [];
    if (!items.length) return;
    const tot = items.reduce((a, i) => ({ kcal: a.kcal + i.kcal, p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    state.meals.unshift({ id: `m_${Date.now()}`, date: todayISO(), title: items.map((i) => i.name.split(' ')[0]).slice(0, 3).join(' + '), kcal: Math.round(tot.kcal), p: Math.round(tot.p), c: Math.round(tot.c), f: Math.round(tot.f) });
    closeSheet(); showToast(`✓ +${Math.round(tot.kcal)} kcal salvas`); render(); return;
  }

  const favBtn = t.closest('[data-log-fav]');
  if (favBtn) {
    const fav = FAVORITE_MEALS.find((f) => f.id === favBtn.dataset.logFav);
    if (fav) {
      const tot = fav.items.reduce((a, it) => {
        const f = FOOD_DB.find((x) => x.id === it.foodId);
        const m = calcItemMacros(f, it.grams);
        return { kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f };
      }, { kcal: 0, p: 0, c: 0, f: 0 });
      state.meals.unshift({ id: `m_${Date.now()}`, date: todayISO(), title: fav.title, kcal: Math.round(tot.kcal), p: Math.round(tot.p), c: Math.round(tot.c), f: Math.round(tot.f) });
      showToast(`⭐ ${fav.title} somada!`); render();
    }
    return;
  }

  const qf = t.closest('[data-quick-food]');
  if (qf) {
    const f = FOOD_DB.find((x) => x.id === qf.dataset.quickFood);
    if (f) {
      const m = calcItemMacros(f, f.defaultG);
      state.meals.unshift({ id: `m_${Date.now()}`, date: todayISO(), title: `${f.name} (${f.defaultG}g)`, kcal: m.kcal, p: m.p, c: m.c, f: m.f });
      closeSheet(); showToast(`🍽️ +${m.kcal} kcal`); render();
    }
    return;
  }

  const delMeal = t.closest('[data-del-meal]');
  if (delMeal) { state.meals = state.meals.filter((m) => m.id !== delMeal.dataset.delMeal); render(); return; }

  // Toggle Corpo 3D na aba Evolução
  if (t.closest('#btnToggleBody3D')) { showBody3D = !showBody3D; render(); return; }

  // Instalar PWA
  if (t.closest('#btnInstallPwa') && deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $('#btnInstallPwa').classList.add('hidden');
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'inpCatalogSearch') {
    catalogState.query = e.target.value;
    renderCatalogSheet();
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'selSplitHome') {
    state.profile.split = t.value;
    state.profile.activeDayIndex = 0;
    state.activeWorkout = createActiveSessionFromPlan(state, t.value, 0);
    showToast(`Divisão: ${SPLITS[t.value].name.split('(')[0].trim()}`);
    render();
    return;
  }
  if (t.id === 'selChartEx') { selectedChartExercise = t.value; render(); return; }
  if (t.id === 'inpMealPhoto' && t.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      pendingMealDraft.imageDataUrl = reader.result;
      const img = $('#mealPhotoPreview');
      if (img) { img.src = reader.result; img.classList.remove('hidden'); }
    };
    reader.readAsDataURL(t.files[0]);
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target;
  if (form.id === 'formProfile') {
    e.preventDefault();
    const fd = new FormData(form);
    state.profile = {
      ...state.profile,
      name: String(fd.get('name') || 'Atleta').trim(),
      weightKg: Number(fd.get('weightKg')) || 80,
      targetWeightKg: Number(fd.get('targetWeightKg')) || 84,
      heightCm: Number(fd.get('heightCm')) || 177,
      age: Number(fd.get('age')) || 28,
      sex: fd.get('sex') || 'M',
      bodyFatPct: Number(fd.get('bodyFatPct')) || null,
      goal: fd.get('goal') || 'lean_bulk',
      activityLevel: fd.get('activityLevel') || 'moderate'
    };
    closeSheet();
    showToast('✓ Dados e metas atualizados!');
    render();
    return;
  }
  if (form.id === 'formCardio') {
    e.preventDefault();
    const fd = new FormData(form);
    const mod = fd.get('modality');
    const min = Number(fd.get('durationMin')) || 30;
    const m = calculateCardioMetrics(mod, min, 0, state.profile.weightKg);
    state.cardioLogs.unshift({ id: `c_${Date.now()}`, date: todayISO(), modality: mod, label: m.modality.label, icon: m.modality.icon, durationMin: min, distanceKm: 0, paceStr: '—', kcal: m.kcal, steps: min * 100 });
    showToast(`🔥 +${m.kcal} kcal de cardio!`);
    render();
  }
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  $('#btnInstallPwa')?.classList.remove('hidden');
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js?v=9').then((reg) => reg.update()).catch(() => {});
}

try {
  render();
} catch (err) {
  console.error('IronPulse boot recovery:', err);
  state = resetDemoState();
  render();
}
