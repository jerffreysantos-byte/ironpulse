// ============================================================================
// IRONPULSE — Motor de Cálculos (TMB/GET, Ciclagem, Progressão, Fadiga, Troca)
// ============================================================================
import { EXERCISES, MUSCLES, SPLITS, CARDIO_MODALITIES, GOAL_PHASES, ACTIVITY_LEVELS, KINESIOLOGY_BY_SUB, EXERCISE_3D_MEDIA, EXERCISE_3D_BY_ID } from './data.js?v=7';

export function getExercise3DMedia(ex) {
  if (!ex) return EXERCISE_3D_BY_ID.supino_inclinado_halter;
  if (EXERCISE_3D_BY_ID[ex.id]) return EXERCISE_3D_BY_ID[ex.id];
  if (EXERCISE_3D_MEDIA[ex.muscle]) return EXERCISE_3D_MEDIA[ex.muscle];
  return EXERCISE_3D_BY_ID.supino_inclinado_halter;
}

// Calculadora Visual de Anilhas Olímpicas por Lado (inovador para uso na academia!)
export function calculateBarbellPlates(totalKg, equipment = 'Barra') {
  const w = Number(totalKg) || 0;
  if (equipment === 'Halteres') {
    return { mode: 'dumbbell', perHand: w, total: Math.round(w * 2 * 10) / 10, plates: [] };
  }
  if (equipment === 'Peso Corporal' || w <= 0) {
    return { mode: 'bodyweight', perSide: 0, barKg: 0, plates: [] };
  }
  if (equipment === 'Polia' || equipment === 'Máquina') {
    // Leg Press 45 usa anilhas por lado (sem barra fixa de 20kg)
    return { mode: 'stack', total: w, plates: [] };
  }
  const barKg = equipment === 'Smith' ? 15 : 20;
  let perSide = Math.max(0, (w - barKg) / 2);
  const available = [25, 20, 15, 10, 5, 2.5, 1.25];
  const plates = [];
  for (const p of available) {
    while (perSide + 0.001 >= p) {
      plates.push(p);
      perSide -= p;
    }
  }
  return { mode: 'barbell', barKg, perSide: Math.max(0, Math.round(((w - barKg) / 2) * 10) / 10), plates };
}

export function getExerciseById(id) {
  const base = EXERCISES.find((e) => e.id === id) || EXERCISES[0];
  const kin = KINESIOLOGY_BY_SUB[base.subMuscle] || KINESIOLOGY_BY_SUB.mid_chest;
  const media3d = getExercise3DMedia(base);
  return { ...base, kinesiology: kin, media3d };
}

export function getPhaseById(goalId) {
  const alias = { hypertrophy: 'lean_bulk', fat_loss: 'cutting' };
  const norm = alias[goalId] || goalId || 'lean_bulk';
  return GOAL_PHASES.find((g) => g.id === norm) || GOAL_PHASES[0];
}

export function getActivityById(actId, daysPerWeek = 5) {
  if (actId) {
    const found = ACTIVITY_LEVELS.find((a) => a.id === actId);
    if (found) return found;
  }
  if (daysPerWeek <= 2) return ACTIVITY_LEVELS[1];
  if (daysPerWeek <= 5) return ACTIVITY_LEVELS[2]; // Moderado 1.48 (realista!)
  return ACTIVITY_LEVELS[3];
}

// 1) Cálculo Biométrico Profissional 100% Exato (Prova Real 4/4/9 bate no dígito!)
export function calculateMetabolics(profile) {
  const age = Number(profile.age) || 28;
  const weight = Number(profile.weightKg) || 78;
  const targetWeight = Number(profile.targetWeightKg) || weight;
  const height = Number(profile.heightCm) || 176;
  const days = Number(profile.daysPerWeek) || 5;
  const bf = Number(profile.bodyFatPct) > 3 && Number(profile.bodyFatPct) < 60
    ? Number(profile.bodyFatPct)
    : null;

  const leanMassKg = bf !== null ? Math.round(weight * (1 - bf / 100) * 10) / 10 : null;
  const fatMassKg = bf !== null ? Math.round((weight - leanMassKg) * 10) / 10 : null;
  const bmi = Math.round((weight / Math.pow(height / 100, 2)) * 10) / 10;

  let bmr;
  let formulaUsed;
  if (leanMassKg !== null) {
    bmr = Math.round(370 + 21.6 * leanMassKg);
    formulaUsed = 'Katch-McArdle (Massa Magra)';
  } else {
    bmr = Math.round(10 * weight + 6.25 * height - 5 * age + (profile.sex === 'F' ? -161 : 5));
    formulaUsed = 'Mifflin-St Jeor';
  }

  const activity = getActivityById(profile.activityLevel, days);
  const tdee = Math.round(bmr * activity.factor);
  const phase = getPhaseById(profile.goal);

  const rawTarget = Math.max(1350, Math.round(tdee + phase.kcalDelta));
  // Proteína e Gordura baseadas no peso (ou massa magra em cutting extremo se quiser)
  const proteinG = Math.round(weight * phase.proteinPerKg);
  const fatG = Math.round(weight * phase.fatPerKg);
  const carbsG = Math.max(60, Math.round((rawTarget - proteinG * 4 - fatG * 9) / 4));

  // PROVA REAL EXATA: targetCalories SEMPRE === P*4 + C*4 + G*9 (zero divergência!)
  const kcalFromP = proteinG * 4;
  const kcalFromC = carbsG * 4;
  const kcalFromF = fatG * 9;
  const targetCalories = kcalFromP + kcalFromC + kcalFromF;

  const waterMl = Math.round(weight * (phase.id === 'off_season' ? 45 : 40));

  const diffKg = Math.round((targetWeight - weight) * 10) / 10;
  let etaWeeks = null;
  if (Math.abs(diffKg) >= 0.5 && Math.sign(diffKg) === Math.sign(phase.weeklyKgRate)) {
    etaWeeks = Math.max(1, Math.round(Math.abs(diffKg / phase.weeklyKgRate)));
  }

  return {
    bmr,
    tdee,
    activity,
    formulaUsed,
    phase,
    bmi,
    bodyFatPct: bf,
    leanMassKg,
    fatMassKg,
    baseTargetCalories: targetCalories,
    targetCalories,
    proteinG,
    carbsG,
    fatG,
    kcalFromP,
    kcalFromC,
    kcalFromF,
    waterMl,
    etaWeeks
  };
}

// 2) Metas do Dia (com Ciclagem de Carboidratos + Bônus de Cardio — 100% Reconciliado!)
export function getDailyNutritionTargets(profile, dayMode = 'normal', cardioKcalToday = 0) {
  const base = calculateMetabolics(profile);
  let carbsG = base.carbsG;
  let fatG = base.fatG;
  const proteinG = base.proteinG;

  if (profile.carbCycling) {
    if (dayMode === 'heavy') {
      carbsG = Math.round(base.carbsG * 1.12);
      fatG = Math.round(base.fatG * 0.92);
    } else if (dayMode === 'rest') {
      carbsG = Math.round(base.carbsG * 0.85);
      fatG = Math.round(base.fatG * 1.06);
    }
  }

  const afterCyclingKcal = proteinG * 4 + carbsG * 4 + fatG * 9;
  const cyclingDeltaKcal = afterCyclingKcal - base.baseTargetCalories;

  const cardioBonusRaw = profile.syncCardioToDiet ? Math.round(cardioKcalToday) : 0;
  const extraCarbs = Math.round(cardioBonusRaw / 4); // Bônus 100% em carbo para reposição de glicogênio (exato!)
  const finalCarbs = carbsG + extraCarbs;
  const finalFat = fatG;

  const kcalFromP = proteinG * 4;
  const kcalFromC = finalCarbs * 4;
  const kcalFromF = finalFat * 9;
  const targetCalories = kcalFromP + kcalFromC + kcalFromF;
  const cardioBonusExact = extraCarbs * 4;

  return {
    ...base,
    dayMode,
    cyclingDeltaKcal,
    cardioBonus: cardioBonusExact,
    targetCalories,
    proteinG,
    carbsG: finalCarbs,
    fatG: finalFat,
    kcalFromP,
    kcalFromC,
    kcalFromF
  };
}

// 3) Adaptação do Exercício ao Tipo de Academia + Substituição Inteligente ("Aparelho Ocupado")
export function getSmartSwaps(exerciseId, gymType = 'full', currentKg = 0) {
  const orig = getExerciseById(exerciseId);
  const samePortion = EXERCISES.filter(
    (e) => e.id !== orig.id && e.subMuscle === orig.subMuscle
  );
  const sameGroupFallback = EXERCISES.filter(
    (e) => e.id !== orig.id && e.muscle === orig.muscle && e.subMuscle !== orig.subMuscle
  );

  const candidates = [...samePortion, ...sameGroupFallback];
  return candidates
    .sort((a, b) => {
      const aFit = a.gyms.includes(gymType) ? 1 : 0;
      const bFit = b.gyms.includes(gymType) ? 1 : 0;
      if (aFit !== bFit) return bFit - aFit;
      const aExact = a.subMuscle === orig.subMuscle ? 1 : 0;
      const bExact = b.subMuscle === orig.subMuscle ? 1 : 0;
      return bExact - aExact;
    })
    .map((alt) => {
      const ratio = alt.loadRatio / (orig.loadRatio || 1);
      const rawEq = currentKg > 0 ? currentKg * ratio : alt.defaultKg;
      const suggestedKg = Math.max(0, Math.round(rawEq / 2.5) * 2.5);
      return {
        exercise: alt,
        exactPortion: alt.subMuscle === orig.subMuscle,
        gymCompatible: alt.gyms.includes(gymType),
        suggestedKg
      };
    });
}

// 4) Gerador Automático de Ficha adaptada ao Tipo de Academia e Músculos Prioritários
export function buildWorkoutPlanForDay(profile, splitKey, dayIndex = 0) {
  const split = SPLITS[splitKey] || SPLITS.ABCDE;
  const safeIdx = dayIndex % split.days.length;
  const template = split.days[safeIdx];
  const gymType = profile.gymType || 'full';
  const priorities = profile.priorityMuscles || [];

  const resolvedExercises = template.exercises.map((exId) => {
    let ex = getExerciseById(exId);
    if (!ex.gyms.includes(gymType)) {
      const swaps = getSmartSwaps(ex.id, gymType, ex.defaultKg).filter((s) => s.gymCompatible);
      if (swaps.length) ex = swaps[0].exercise;
    }
    const isPriority = priorities.includes(ex.muscle);
    const workingSetsCount = isPriority ? 4 : 3;
    return { ex, workingSetsCount, isPriority };
  });

  return {
    splitKey,
    dayIndex: safeIdx,
    code: template.code,
    title: template.title,
    intensity: template.intensity,
    exercises: resolvedExercises
  };
}

// 5) Motor de Progressão Automática (Double Progression + RPE)
export function getProgressionSuggestion(exerciseId, historySessions = []) {
  const ex = getExerciseById(exerciseId);
  const matchingSets = [];

  // historySessions ordenado do mais recente para o mais antigo
  for (const sess of historySessions) {
    const sets = (sess.sets || []).filter(
      (s) => s.exerciseId === exerciseId && s.setType !== 'warmup' && s.done
    );
    if (sets.length) {
      matchingSets.push({ date: sess.date, sets });
      break; // analisa a sessão mais recente
    }
  }

  if (!matchingSets.length) {
    return {
      hasHistory: false,
      suggestedKg: ex.defaultKg,
      suggestedReps: ex.repRange[0],
      shouldIncrease: false,
      message: `Primeira referência: comece com ${ex.defaultKg} kg para ${ex.repRange[0]}–${ex.repRange[1]} reps.`
    };
  }

  const last = matchingSets[0].sets;
  const topRep = ex.repRange[1];
  const avgKg = last.reduce((a, s) => a + Number(s.weightKg || 0), 0) / last.length;
  const maxKg = Math.max(...last.map((s) => Number(s.weightKg || 0)));
  const avgRpe = last.reduce((a, s) => a + Number(s.rpe || 8), 0) / last.length;
  const allHitTop = last.every((s) => Number(s.reps || 0) >= topRep);

  if (allHitTop && avgRpe <= 8.8) {
    const inc = ex.equipment === 'Halteres' ? 2 : 2.5;
    const nextKg = Math.round((maxKg + inc) * 2) / 2;
    return {
      hasHistory: true,
      suggestedKg: nextKg,
      suggestedReps: ex.repRange[0],
      shouldIncrease: true,
      deltaKg: inc,
      message: `Você bateu ${topRep} reps em todas as séries (RPE ${avgRpe.toFixed(1)}). Sugestão IA: subir +${inc} kg → ${nextKg} kg!`
    };
  }

  return {
    hasHistory: true,
    suggestedKg: Math.round(avgKg * 2) / 2,
    suggestedReps: Math.min(topRep, Math.round(last[0].reps) + 1),
    shouldIncrease: false,
    message: `Último treino: ${maxKg} kg (RPE ${avgRpe.toFixed(1)}). Busque +1 rep antes de subir carga.`
  };
}

// 6) Motor de Fadiga & Recuperação Muscular (Heatmap Verde / Amarelo / Vermelho)
export function computeMuscleRecovery(historySessions = []) {
  const now = Date.now();
  const result = {};

  Object.keys(MUSCLES).forEach((mKey) => {
    const meta = MUSCLES[mKey];
    let fatigueLoad = 0; // 0 (totalmente recuperado) até 100+ (fadiga alta)
    let weeklySets = 0;
    let lastTrainedMs = 0;

    for (const sess of historySessions) {
      const sessMs = new Date(sess.date).getTime();
      const hoursAgo = Math.max(0.5, (now - sessMs) / 3600000);
      if (hoursAgo > 168) continue; // últimos 7 dias

      for (const s of sess.sets || []) {
        if (!s.done || s.setType === 'warmup') continue;
        const ex = getExerciseById(s.exerciseId);
        const rpeFactor = Number(s.rpe || 8) / 8.0;

        if (ex.muscle === mKey) {
          weeklySets += 1;
          if (sessMs > lastTrainedMs) lastTrainedMs = sessMs;
          const decay = Math.max(0, 1 - hoursAgo / meta.recoveryHours);
          fatigueLoad += 13.5 * rpeFactor * decay;
        } else if ((ex.secondary || []).includes(mKey)) {
          weeklySets += 0.4;
          const decay = Math.max(0, 1 - hoursAgo / (meta.recoveryHours * 0.75));
          fatigueLoad += 5.0 * rpeFactor * decay;
        }
      }
    }

    const recoveryPct = Math.max(5, Math.min(100, Math.round(100 - fatigueLoad)));
    let status = 'recovered';
    let color = '#22C55E';
    let label = 'Recuperado (Pronto)';

    if (recoveryPct < 45) {
      status = 'fatigued';
      color = '#EF4444';
      label = 'Em recuperação (Evitar sobrecarga)';
    } else if (recoveryPct < 80) {
      status = 'moderate';
      color = '#F59E0B';
      label = 'Fadiga moderada';
    }

    const hoursSince = lastTrainedMs ? Math.round((now - lastTrainedMs) / 3600000) : null;
    const hoursToFull = lastTrainedMs
      ? Math.max(0, Math.round(meta.recoveryHours - (now - lastTrainedMs) / 3600000))
      : 0;

    result[mKey] = {
      id: mKey,
      name: meta.label,
      recoveryPct,
      status,
      color,
      label,
      weeklySets: Math.round(weeklySets * 10) / 10,
      idealWeeklySets: meta.idealWeeklySets,
      hoursSince,
      hoursToFull
    };
  });

  return result;
}

// 7) Radar de Equilíbrio Muscular + Alertas de Músculos Atrasados
export function getMuscleBalanceAlerts(recoveryMap) {
  const lagging = [];
  Object.values(recoveryMap).forEach((m) => {
    const ratio = m.weeklySets / m.idealWeeklySets;
    if (ratio < 0.55) {
      lagging.push({
        id: m.id,
        name: m.name,
        weeklySets: m.weeklySets,
        idealWeeklySets: m.idealWeeklySets,
        pct: Math.round(ratio * 100)
      });
    }
  });
  return lagging.sort((a, b) => a.pct - b.pct);
}

// 8) Histórico & PRs por Exercício
export function getExerciseStats(exerciseId, historySessions = []) {
  const points = [];
  let maxWeight = 0;
  let best1RM = 0;
  let bestSessionVolume = 0;

  const sorted = [...historySessions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  for (const sess of sorted) {
    const sets = (sess.sets || []).filter(
      (s) => s.exerciseId === exerciseId && s.done && s.setType !== 'warmup'
    );
    if (!sets.length) continue;

    let sessionMax = 0;
    let sessionVol = 0;
    let session1RM = 0;

    for (const s of sets) {
      const w = Number(s.weightKg || 0);
      const r = Number(s.reps || 0);
      const est = r > 0 ? w * (1 + r / 30) : 0;
      if (w > sessionMax) sessionMax = w;
      if (est > session1RM) session1RM = est;
      sessionVol += w * r;
    }

    if (sessionMax > maxWeight) maxWeight = sessionMax;
    if (session1RM > best1RM) best1RM = session1RM;
    if (sessionVol > bestSessionVolume) bestSessionVolume = sessionVol;

    const dt = new Date(sess.date);
    points.push({
      label: `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}`,
      maxKg: sessionMax,
      volumeKg: Math.round(sessionVol),
      est1RM: Math.round(session1RM * 10) / 10
    });
  }

  return {
    points,
    prWeightKg: maxWeight,
    pr1RM: Math.round(best1RM * 10) / 10,
    prVolumeKg: Math.round(bestSessionVolume)
  };
}

// 9) Cálculo de Cardio (Pace + Calorias via MET)
export function calculateCardioMetrics(modalityId, durationMin, distanceKm, weightKg = 78) {
  const mod = CARDIO_MODALITIES.find((m) => m.id === modalityId) || CARDIO_MODALITIES[0];
  const mins = Math.max(1, Number(durationMin) || 30);
  const dist = Math.max(0, Number(distanceKm) || 0);

  let met = mod.met;
  if (mod.hasDistance && dist > 0) {
    const speedKmh = dist / (mins / 60);
    if (modalityId === 'run') met = Math.min(14, Math.max(6.5, speedKmh * 0.98));
    if (modalityId === 'walk') met = Math.min(6.5, Math.max(2.8, speedKmh * 0.72));
  }

  const kcal = Math.round((met * 3.5 * weightKg) / 200 * mins);
  let paceStr = '—';
  if (mod.hasDistance && dist > 0) {
    const paceDec = mins / dist;
    const pMin = Math.floor(paceDec);
    const pSec = Math.round((paceDec - pMin) * 60);
    paceStr = `${pMin}:${String(pSec === 60 ? 0 : pSec).padStart(2, '0')} /km`;
  }

  return { kcal, paceStr, modality: mod };
}
