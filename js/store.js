// ============================================================================
// IRONPULSE — Persistência LocalStorage + Dados Iniciais Realistas (Demo MVP)
// ============================================================================
import { buildWorkoutPlanForDay, getProgressionSuggestion } from './engine.js?v=8';

const STORAGE_KEY = 'ironpulse_mvp_state_v6';

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function hoursAgoISO(h) {
  return new Date(Date.now() - h * 3600000).toISOString();
}

function buildSeedState() {
  const today = todayISO();
  const profile = {
    name: 'Jerffrey',
    age: 29,
    sex: 'M',
    weightKg: 80,
    targetWeightKg: 84,
    heightCm: 177,
    bodyFatPct: 14,
    waistCm: 82,
    armCm: 39,
    chestCm: 104,
    thighCm: 60,
    goal: 'lean_bulk',
    activityLevel: 'moderate',
    level: 'intermediate',
    daysPerWeek: 5,
    maxMinutes: 60,
    gymType: 'full',
    split: 'ABC',
    activeDayIndex: 0,
    priorityMuscles: ['chest', 'back', 'quads', 'hamstrings', 'calves'],
    carbCycling: true,
    syncCardioToDiet: true,
    geminiApiKey: '',
    onboardingDone: true
  };

  // Histórico realista nos últimos 14 dias para ativar:
  // - Heatmap de recuperação (Peito vermelho/recente, Costas amarelo, Pernas verde)
  // - Radar semanal com alerta de músculo atrasado (Posterior / Panturrilha)
  // - Sugestão automática de progressão de carga no Supino Inclinado (+2 kg!)
  const workoutHistory = [
    {
      id: 'w_seed_1',
      title: 'Treino A — Peitoral & Abdômen',
      date: hoursAgoISO(16),
      durationSec: 3420,
      sets: [
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 26, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 26, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 26, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 26, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 72.5, reps: 9, rpe: 8.5, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 72.5, reps: 8, rpe: 9.0, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 70, reps: 9, rpe: 8.5, done: true },
        { exerciseId: 'peck_deck_voador', setType: 'dropset', weightKg: 50, reps: 14, rpe: 9.0, done: true },
        { exerciseId: 'peck_deck_voador', setType: 'working', weightKg: 50, reps: 13, rpe: 8.5, done: true },
        { exerciseId: 'peck_deck_voador', setType: 'working', weightKg: 50, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'abdominal_cabo_crunch', setType: 'working', weightKg: 35, reps: 15, rpe: 8.0, done: true },
        { exerciseId: 'abdominal_cabo_crunch', setType: 'working', weightKg: 35, reps: 15, rpe: 8.5, done: true },
        { exerciseId: 'abdominal_cabo_crunch', setType: 'working', weightKg: 35, reps: 14, rpe: 8.5, done: true }
      ]
    },
    {
      id: 'w_seed_2',
      title: 'Treino B — Costas Completo',
      date: hoursAgoISO(40),
      durationSec: 3600,
      sets: [
        { exerciseId: 'puxada_alta_pronada', setType: 'working', weightKg: 60, reps: 11, rpe: 8.0, done: true },
        { exerciseId: 'puxada_alta_pronada', setType: 'working', weightKg: 60, reps: 10, rpe: 8.5, done: true },
        { exerciseId: 'puxada_alta_pronada', setType: 'working', weightKg: 60, reps: 10, rpe: 8.5, done: true },
        { exerciseId: 'remada_curvada_barra', setType: 'working', weightKg: 65, reps: 10, rpe: 8.5, done: true },
        { exerciseId: 'remada_curvada_barra', setType: 'working', weightKg: 65, reps: 10, rpe: 8.5, done: true },
        { exerciseId: 'remada_curvada_barra', setType: 'working', weightKg: 65, reps: 9, rpe: 9.0, done: true },
        { exerciseId: 'remada_baixa_triangulo', setType: 'working', weightKg: 55, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'remada_baixa_triangulo', setType: 'working', weightKg: 55, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'rosca_direta_barra_w', setType: 'working', weightKg: 30, reps: 11, rpe: 8.5, done: true },
        { exerciseId: 'rosca_direta_barra_w', setType: 'working', weightKg: 30, reps: 10, rpe: 8.5, done: true },
        { exerciseId: 'rosca_martelo_halter', setType: 'working', weightKg: 16, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'rosca_martelo_halter', setType: 'working', weightKg: 16, reps: 12, rpe: 8.5, done: true }
      ]
    },
    {
      id: 'w_seed_3',
      title: 'Treino C — Quadríceps & Core',
      date: hoursAgoISO(88),
      durationSec: 3900,
      sets: [
        { exerciseId: 'agachamento_livre', setType: 'working', weightKg: 95, reps: 8, rpe: 8.5, done: true },
        { exerciseId: 'agachamento_livre', setType: 'working', weightKg: 95, reps: 8, rpe: 8.5, done: true },
        { exerciseId: 'agachamento_livre', setType: 'working', weightKg: 95, reps: 8, rpe: 9.0, done: true },
        { exerciseId: 'leg_press_45', setType: 'working', weightKg: 185, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'leg_press_45', setType: 'working', weightKg: 185, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'leg_press_45', setType: 'working', weightKg: 185, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'cadeira_extensora', setType: 'working', weightKg: 55, reps: 14, rpe: 8.5, done: true },
        { exerciseId: 'cadeira_extensora', setType: 'working', weightKg: 55, reps: 13, rpe: 9.0, done: true },
        { exerciseId: 'mesa_flexora', setType: 'working', weightKg: 45, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'mesa_flexora', setType: 'working', weightKg: 45, reps: 11, rpe: 8.5, done: true }
      ]
    },
    // Sessões anteriores (para curva de evolução no gráfico de PR)
    {
      id: 'w_seed_4',
      title: 'Treino A — Peitoral (Semana passada)',
      date: hoursAgoISO(190),
      durationSec: 3300,
      sets: [
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 24, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 24, reps: 11, rpe: 8.5, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 24, reps: 11, rpe: 8.5, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 70, reps: 8, rpe: 8.5, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 70, reps: 8, rpe: 9.0, done: true }
      ]
    },
    {
      id: 'w_seed_5',
      title: 'Treino A — Peitoral (2 semanas atrás)',
      date: hoursAgoISO(360),
      durationSec: 3250,
      sets: [
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 22, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 22, reps: 12, rpe: 8.5, done: true },
        { exerciseId: 'supino_inclinado_halter', setType: 'working', weightKg: 22, reps: 11, rpe: 8.5, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 65, reps: 9, rpe: 8.0, done: true },
        { exerciseId: 'supino_reto_barra', setType: 'working', weightKg: 65, reps: 8, rpe: 8.5, done: true }
      ]
    },
    {
      id: 'w_seed_6',
      title: 'Treino C — Pernas (Semana passada)',
      date: hoursAgoISO(250),
      durationSec: 3750,
      sets: [
        { exerciseId: 'agachamento_livre', setType: 'working', weightKg: 90, reps: 8, rpe: 8.5, done: true },
        { exerciseId: 'agachamento_livre', setType: 'working', weightKg: 90, reps: 8, rpe: 8.5, done: true },
        { exerciseId: 'leg_press_45', setType: 'working', weightKg: 175, reps: 12, rpe: 8.0, done: true },
        { exerciseId: 'leg_press_45', setType: 'working', weightKg: 175, reps: 12, rpe: 8.5, done: true }
      ]
    }
  ];

  const meals = [
    {
      id: 'm_seed_1',
      date: today,
      slot: 'breakfast',
      title: 'Café Proteico (Ovos + Cuscuz + Banana)',
      kcal: 496, // 24.6*4 + 64.9*4 + 15.4*9 = 98.4 + 259.6 + 138.6 = 496.6 -> 496 exato
      p: 24.6,
      c: 64.9,
      f: 15.4,
      aiAnalyzed: false,
      items: [
        { name: 'Ovo Inteiro Cozido/Mexido', grams: 150, kcal: 212, p: 20.0, c: 0.9, f: 14.3 },
        { name: 'Cuscuz de Milho Cozido', grams: 150, kcal: 175, p: 3.3, c: 38.0, f: 1.1 },
        { name: 'Banana Prata', grams: 100, kcal: 109, p: 1.3, c: 26.0, f: 0.0 }
      ]
    },
    {
      id: 'm_seed_2',
      date: today,
      slot: 'lunch',
      title: 'Almoço Maromba (Arroz + Frango + Feijão)',
      kcal: 650, // 69.5*4 + 80.4*4 + 5.6*9 = 278 + 321.6 + 50.4 = 650.0 exato
      p: 69.5,
      c: 80.4,
      f: 5.6,
      aiAnalyzed: true,
      items: [
        { name: 'Peito de Frango Grelhado', grams: 180, kcal: 271, p: 57.6, c: 0, f: 4.5 },
        { name: 'Arroz Branco Cozido', grams: 220, kcal: 273, p: 5.5, c: 61.8, f: 0.4 },
        { name: 'Feijão Carioca Cozido', grams: 100, kcal: 78, p: 4.8, c: 13.6, f: 0.5 },
        { name: 'Salada / Legumes Cozidos', grams: 100, kcal: 28, p: 1.6, c: 5.0, f: 0.2 }
      ]
    }
  ];

  const cardioLogs = [
    {
      id: 'c_seed_1',
      date: today,
      modality: 'treadmill',
      label: 'Esteira Inclin.',
      icon: '⚡',
      durationMin: 25,
      distanceKm: 2.6,
      paceStr: '9:37 /km',
      kcal: 245,
      steps: 3400
    }
  ];

  const state = {
    profile,
    dayMode: 'normal', // 'heavy' | 'normal' | 'rest'
    waterByDate: { [today]: 1750 },
    workoutHistory,
    activeWorkout: null,
    meals,
    customFoods: [],
    cardioLogs
  };

  state.activeWorkout = createActiveSessionFromPlan(state, profile.split, profile.activeDayIndex);
  return state;
}

export function createActiveSessionFromPlan(state, splitKey, dayIndex) {
  const plan = buildWorkoutPlanForDay(state.profile, splitKey, dayIndex);
  const exercises = plan.exercises.map(({ ex, workingSetsCount, isPriority }) => {
    const prog = getProgressionSuggestion(ex.id, state.workoutHistory);
    const sets = [
      // 1 série de aquecimento separada automaticamente no primeiro exercício composto
      {
        id: `${ex.id}_w1`,
        setType: 'warmup',
        weightKg: Math.max(0, Math.round((prog.suggestedKg * 0.55) / 2.5) * 2.5),
        reps: 12,
        rpe: 6,
        done: false
      }
    ];
    for (let s = 1; s <= workingSetsCount; s++) {
      sets.push({
        id: `${ex.id}_s${s}`,
        setType: 'working',
        weightKg: prog.suggestedKg,
        reps: prog.suggestedReps,
        rpe: 8,
        done: false
      });
    }
    return {
      exerciseId: ex.id,
      isPriority,
      restSec: ex.restSec,
      sets
    };
  });

  return {
    splitKey: plan.splitKey,
    dayIndex: plan.dayIndex,
    code: plan.code,
    title: plan.title,
    intensity: plan.intensity,
    startedAt: null,
    exercises
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedState();
      // Migra dados biométricos se o usuário já configurou na v3
      try {
        const prev = JSON.parse(localStorage.getItem('ironpulse_mvp_state_v3') || 'null');
        if (prev && prev.profile) {
          seeded.profile = {
            ...seeded.profile,
            name: prev.profile.name || seeded.profile.name,
            age: prev.profile.age || seeded.profile.age,
            sex: prev.profile.sex || seeded.profile.sex,
            weightKg: prev.profile.weightKg || seeded.profile.weightKg,
            targetWeightKg: prev.profile.targetWeightKg || seeded.profile.targetWeightKg,
            heightCm: prev.profile.heightCm || seeded.profile.heightCm,
            bodyFatPct: prev.profile.bodyFatPct ?? seeded.profile.bodyFatPct,
            goal: prev.profile.goal || seeded.profile.goal,
            activityLevel: prev.profile.activityLevel || seeded.profile.activityLevel
          };
        }
      } catch {}
      saveState(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!parsed.profile || !parsed.activeWorkout) {
      const seeded = buildSeedState();
      saveState(seeded);
      return seeded;
    }
    // Sincroniza Dia C (Pernas Hipertrofia — 8 exercícios / 4 séries de trabalho nas pernas)
    const legPriorities = ['quads', 'hamstrings', 'calves'];
    if (Array.isArray(parsed.profile.priorityMuscles)) {
      legPriorities.forEach((m) => {
        if (!parsed.profile.priorityMuscles.includes(m)) parsed.profile.priorityMuscles.push(m);
      });
    }
    if (parsed.activeWorkout.splitKey === 'ABC' && parsed.activeWorkout.dayIndex === 2 && parsed.activeWorkout.exercises.length !== 8) {
      parsed.activeWorkout = createActiveSessionFromPlan(parsed, 'ABC', 2);
      saveState(parsed);
    }
    return parsed;
  } catch {
    return buildSeedState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function resetDemoState() {
  const seeded = buildSeedState();
  saveState(seeded);
  return seeded;
}
