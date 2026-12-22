// ============================================================================
// IRONPULSE 3D — Motor WebGL Interativo em Three.js (360° Touch/Mouse)
// 1) Corpo Anatômico 3D Esculpido (Heatmap de Fadiga & Seleção de Prioridades)
// 2) Simulador Biomecânico 3D em Movimento (Músculos Primários Vermelho,
//    Secundários Laranja, Estabilizadores Verde — estilo Cinesiologia Pro)
// ============================================================================

let THREE = null;
let threeLoadPromise = null;

async function loadThree() {
  if (THREE) return THREE;
  if (!threeLoadPromise) {
    threeLoadPromise = import('https://esm.sh/three@0.169.0').then((mod) => {
      THREE = mod;
      return THREE;
    });
  }
  return threeLoadPromise;
}

const activeViewers = new Map();

export function disposeViewer3D(containerId) {
  const v = activeViewers.get(containerId);
  if (v) {
    v.dispose();
    activeViewers.delete(containerId);
  }
}

export function disposeAllViewers3D() {
  for (const [k, v] of activeViewers.entries()) {
    v.dispose();
    activeViewers.delete(k);
  }
}

// Mapa de animação 3D por exercício
const ANIM_3D_TYPE = {
  supino_inclinado_halter: 'incline_press',
  supino_inclinado_smith: 'incline_press',
  crucifixo_inclinado_polia: 'cable_fly',
  supino_reto_barra: 'flat_press',
  supino_maquina_articulado: 'flat_press',
  flexao_solo_peso: 'pushup',
  peck_deck_voador: 'cable_fly',
  puxada_alta_pronada: 'lat_pulldown',
  barra_fixa_pronada: 'pullup',
  pulldown_corda: 'lat_pulldown',
  remada_curvada_barra: 'bent_row',
  remada_baixa_triangulo: 'seated_row',
  remada_serrote_halter: 'bent_row',
  desenvolvimento_halter: 'shoulder_press',
  desenvolvimento_maquina: 'shoulder_press',
  elevacao_lateral_halter: 'lateral_raise',
  elevacao_lateral_polia: 'lateral_raise',
  rosca_direta_barra_w: 'bicep_curl',
  rosca_alternada_halter: 'bicep_curl',
  rosca_martelo_halter: 'bicep_curl',
  triceps_corda_polia: 'triceps_pushdown',
  triceps_testa_barra: 'triceps_overhead',
  triceps_frances_polia: 'triceps_overhead',
  agachamento_livre: 'squat',
  leg_press_45: 'leg_press',
  agachamento_bulgaro: 'squat',
  cadeira_extensora: 'leg_extension',
  stiff_barra: 'stiff_rdl',
  mesa_flexora: 'leg_curl',
  cadeira_flexora: 'leg_curl',
  elevacao_pelvica: 'hip_thrust',
  panturrilha_em_pe: 'calf_raise',
  abdominal_cabo_crunch: 'ab_crunch',
  prancha_abdominal: 'ab_crunch'
};

// Cria um manequim anatômico 3D esculpido com articulações hierárquicas e grupos musculares coloríveis
function buildAnatomicalRig(T, colorForMuscle) {
  const root = new T.Group();
  const clickableMeshes = [];
  const primaryGlowMats = [];

  const skinMat = new T.MeshStandardMaterial({
    color: 0x3b475c,
    roughness: 0.42,
    metalness: 0.18
  });
  const darkMat = new T.MeshStandardMaterial({
    color: 0x161d2b,
    roughness: 0.55,
    metalness: 0.25
  });
  const shortsMat = new T.MeshStandardMaterial({
    color: 0x111622,
    roughness: 0.72,
    metalness: 0.1
  });
  const shoeMat = new T.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.5,
    metalness: 0.2
  });

  const muscleMats = {};
  function getMuscleMat(muscleKey) {
    if (muscleMats[muscleKey]) return muscleMats[muscleKey];
    const info = colorForMuscle(muscleKey);
    const mat = new T.MeshStandardMaterial({
      color: new T.Color(info.hex),
      emissive: new T.Color(info.emissive || info.hex),
      emissiveIntensity: info.emissiveIntensity ?? 0.28,
      roughness: 0.34,
      metalness: 0.16
    });
    if (info.pulse) primaryGlowMats.push(mat);
    muscleMats[muscleKey] = mat;
    return mat;
  }

  function addMuscle(parent, geo, muscleKey, pos, rot = [0, 0, 0], scale = [1, 1, 1]) {
    const mesh = new T.Mesh(geo, getMuscleMat(muscleKey));
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.userData.muscle = muscleKey;
    mesh.castShadow = true;
    parent.add(mesh);
    clickableMeshes.push(mesh);
    return mesh;
  }

  function addPart(parent, geo, mat, pos, rot = [0, 0, 0], scale = [1, 1, 1]) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // ---- PELVIS / HIPS PIVOT ----
  const pelvis = new T.Group();
  pelvis.position.set(0, 1.0, 0);
  root.add(pelvis);

  // Shorts / Pelvis core
  addPart(pelvis, new T.CapsuleGeometry(0.165, 0.12, 10, 18), shortsMat, [0, 0.02, 0], [0, 0, Math.PI / 2], [1, 1.05, 0.85]);

  // Glúteos (esculpidos atrás)
  addMuscle(pelvis, new T.SphereGeometry(0.115, 16, 14), 'glutes', [-0.095, -0.02, -0.105], [0, 0, 0], [0.95, 1.05, 0.88]);
  addMuscle(pelvis, new T.SphereGeometry(0.115, 16, 14), 'glutes', [0.095, -0.02, -0.105], [0, 0, 0], [0.95, 1.05, 0.88]);

  // ---- TORSO PIVOT (na cintura) ----
  const torso = new T.Group();
  torso.position.set(0, 0.12, 0);
  pelvis.add(torso);

  // Estrutura interna do tronco (silhueta atlética em V)
  addPart(torso, new T.CylinderGeometry(0.215, 0.145, 0.56, 20), skinMat, [0, 0.28, 0], [0, 0, 0], [1.08, 1, 0.72]);

  // Peitoral (L & R esculpidos)
  addMuscle(torso, new T.SphereGeometry(0.115, 18, 14), 'chest', [-0.105, 0.43, 0.105], [0, 0.22, -0.08], [1.18, 0.82, 0.62]);
  addMuscle(torso, new T.SphereGeometry(0.115, 18, 14), 'chest', [0.105, 0.43, 0.105], [0, -0.22, 0.08], [1.18, 0.82, 0.62]);

  // Abdômen 6-pack (3 pares)
  for (let row = 0; row < 3; row++) {
    const y = 0.28 - row * 0.085;
    addMuscle(torso, new T.SphereGeometry(0.048, 12, 10), 'abs', [-0.048, y, 0.118], [0, 0, 0], [1.05, 0.78, 0.55]);
    addMuscle(torso, new T.SphereGeometry(0.048, 12, 10), 'abs', [0.048, y, 0.118], [0, 0, 0], [1.05, 0.78, 0.55]);
  }

  // Costas: Latíssimo do Dorso (L & R em V) + Trapézio
  addMuscle(torso, new T.SphereGeometry(0.125, 16, 14), 'back', [-0.115, 0.36, -0.095], [0.12, -0.25, 0.28], [0.92, 1.45, 0.55]);
  addMuscle(torso, new T.SphereGeometry(0.125, 16, 14), 'back', [0.115, 0.36, -0.095], [0.12, 0.25, -0.28], [0.92, 1.45, 0.55]);
  // Trapézio superior / médio
  addMuscle(torso, new T.ConeGeometry(0.17, 0.24, 14), 'back', [0, 0.52, -0.06], [0.22, 0, 0], [1.25, 0.85, 0.55]);

  // Pescoço & Cabeça
  const headGroup = new T.Group();
  headGroup.position.set(0, 0.58, 0);
  torso.add(headGroup);
  addPart(headGroup, new T.CylinderGeometry(0.062, 0.072, 0.11, 14), skinMat, [0, 0.04, 0]);
  addPart(headGroup, new T.SphereGeometry(0.118, 20, 16), skinMat, [0, 0.18, 0.015], [0, 0, 0], [0.92, 1.12, 0.98]);
  // Visor/detalhe futurista escuro na cabeça para visual 3D high-tech
  addPart(headGroup, new T.CapsuleGeometry(0.025, 0.11, 8, 12), darkMat, [0, 0.19, 0.10], [0, 0, Math.PI / 2], [1, 1, 0.5]);

  // ---- BRAÇOS (Esquerdo = -1, Direito = +1) ----
  function buildArm(side) {
    const shoulder = new T.Group();
    shoulder.position.set(side * 0.275, 0.49, 0);
    torso.add(shoulder);

    // Deltoide (Ombro 3D)
    addMuscle(shoulder, new T.SphereGeometry(0.088, 16, 14), 'shoulders', [side * 0.015, 0.01, 0], [0, 0, 0], [1.05, 1.12, 1.0]);

    // Úmero base
    addPart(shoulder, new T.CapsuleGeometry(0.052, 0.22, 10, 14), skinMat, [0, -0.15, 0]);
    // Bíceps (frente)
    addMuscle(shoulder, new T.SphereGeometry(0.054, 14, 12), 'biceps', [side * 0.006, -0.145, 0.036], [0, 0, 0], [0.95, 1.75, 0.85]);
    // Tríceps (atrás)
    addMuscle(shoulder, new T.SphereGeometry(0.056, 14, 12), 'triceps', [side * 0.008, -0.145, -0.036], [0, 0, 0], [0.95, 1.8, 0.88]);

    // Cotovelo / Antebraço
    const elbow = new T.Group();
    elbow.position.set(0, -0.30, 0);
    shoulder.add(elbow);
    addPart(elbow, new T.CapsuleGeometry(0.044, 0.21, 10, 14), skinMat, [0, -0.13, 0]);
    const hand = new T.Group();
    hand.position.set(0, -0.27, 0);
    elbow.add(hand);
    addPart(hand, new T.SphereGeometry(0.044, 12, 10), darkMat, [0, 0, 0], [0, 0, 0], [0.95, 1.15, 0.85]);

    return { shoulder, elbow, hand };
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // ---- PERNAS (Esquerda = -1, Direita = +1) ----
  function buildLeg(side) {
    const hip = new T.Group();
    hip.position.set(side * 0.115, -0.04, 0);
    pelvis.add(hip);

    // Coxa base
    addPart(hip, new T.CapsuleGeometry(0.082, 0.34, 10, 16), skinMat, [0, -0.22, 0]);
    // Quadríceps (frente)
    addMuscle(hip, new T.SphereGeometry(0.078, 16, 14), 'quads', [side * 0.008, -0.21, 0.042], [0, 0, 0], [1.02, 2.2, 0.85]);
    // Posterior de Coxa (atrás)
    addMuscle(hip, new T.SphereGeometry(0.072, 16, 14), 'hamstrings', [side * 0.005, -0.22, -0.045], [0, 0, 0], [0.95, 2.1, 0.82]);

    // Joelho / Canela
    const knee = new T.Group();
    knee.position.set(0, -0.46, 0);
    hip.add(knee);
    addPart(knee, new T.CapsuleGeometry(0.052, 0.34, 10, 14), skinMat, [0, -0.20, 0]);
    // Panturrilha (gastrocnêmio atrás)
    addMuscle(knee, new T.SphereGeometry(0.058, 14, 12), 'calves', [0, -0.15, -0.038], [0, 0, 0], [0.95, 1.85, 0.88]);

    // Tênis
    addPart(knee, new T.BoxGeometry(0.10, 0.07, 0.22), shoeMat, [0, -0.43, 0.05]);

    return { hip, knee };
  }

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  return { root, pelvis, torso, headGroup, armL, armR, legL, legR, clickableMeshes, primaryGlowMats };
}

// Equipamentos 3D minimalistas de estúdio (barra, halteres, banco, rack/polia)
function buildEquipment(T, animType) {
  const eq = new T.Group();
  const metalMat = new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.25 });
  const plateMat = new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.45 });
  const limeRingMat = new T.MeshStandardMaterial({ color: 0xb8ff3b, emissive: 0xb8ff3b, emissiveIntensity: 0.35, roughness: 0.3 });
  const padMat = new T.MeshStandardMaterial({ color: 0x171f2e, roughness: 0.7, metalness: 0.1 });

  function makeBarbell(len = 1.55) {
    const g = new T.Group();
    const bar = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, len, 14), metalMat);
    bar.rotation.z = Math.PI / 2;
    g.add(bar);
    [-1, 1].forEach((s) => {
      const p1 = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.045, 22), plateMat);
      p1.rotation.z = Math.PI / 2;
      p1.position.x = s * (len * 0.40);
      g.add(p1);
      const ring = new T.Mesh(new T.TorusGeometry(0.14, 0.012, 8, 22), limeRingMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.x = s * (len * 0.40 + s * 0.024);
      g.add(ring);
    });
    return g;
  }

  function makeDumbbell() {
    const g = new T.Group();
    const handle = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.24, 12), metalMat);
    handle.rotation.z = Math.PI / 2;
    g.add(handle);
    [-0.1, 0.1].forEach((x) => {
      const p = new T.Mesh(new T.CylinderGeometry(0.068, 0.068, 0.045, 16), plateMat);
      p.rotation.z = Math.PI / 2;
      p.position.x = x;
      g.add(p);
    });
    return g;
  }

  function makeBench(inclined = false) {
    const g = new T.Group();
    const seat = new T.Mesh(new T.BoxGeometry(0.36, 0.08, 0.45), padMat);
    seat.position.set(0, 0.45, 0.25);
    g.add(seat);
    const back = new T.Mesh(new T.BoxGeometry(0.34, 0.08, 0.85), padMat);
    if (inclined) {
      back.position.set(0, 0.72, -0.32);
      back.rotation.x = 0.62;
    } else {
      back.position.set(0, 0.45, -0.35);
    }
    g.add(back);
    const leg1 = new T.Mesh(new T.BoxGeometry(0.06, 0.45, 0.06), metalMat);
    leg1.position.set(0, 0.22, 0.32);
    g.add(leg1);
    const leg2 = new T.Mesh(new T.BoxGeometry(0.06, 0.45, 0.06), metalMat);
    leg2.position.set(0, 0.22, -0.52);
    g.add(leg2);
    return g;
  }

  let prop = null;
  let propL = null;
  let propR = null;

  if (animType === 'flat_press' || animType === 'incline_press') {
    eq.add(makeBench(animType === 'incline_press'));
    prop = makeBarbell(1.45);
    eq.add(prop);
  } else if (animType === 'squat' || animType === 'bent_row' || animType === 'stiff_rdl' || animType === 'hip_thrust') {
    if (animType === 'hip_thrust') {
      const box = new T.Mesh(new T.BoxGeometry(0.65, 0.44, 0.36), padMat);
      box.position.set(0, 0.22, -0.58);
      eq.add(box);
    }
    prop = makeBarbell(1.55);
    eq.add(prop);
  } else if (animType === 'lat_pulldown' || animType === 'pullup') {
    const bar = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1.3, 14), limeRingMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 2.08, 0.05);
    eq.add(bar);
    prop = bar;
    if (animType === 'lat_pulldown') {
      const seat = new T.Mesh(new T.BoxGeometry(0.42, 0.08, 0.42), padMat);
      seat.position.set(0, 0.48, 0);
      eq.add(seat);
    }
  } else if (animType === 'bicep_curl' || animType === 'lateral_raise' || animType === 'shoulder_press' || animType === 'triceps_overhead') {
    propL = makeDumbbell();
    propR = makeDumbbell();
    eq.add(propL);
    eq.add(propR);
  } else if (animType === 'leg_press') {
    const sled = new T.Mesh(new T.BoxGeometry(0.7, 0.45, 0.08), plateMat);
    sled.rotation.x = -0.65;
    eq.add(sled);
    prop = sled;
  } else if (animType === 'seated_row' || animType === 'leg_extension' || animType === 'triceps_pushdown' || animType === 'ab_crunch') {
    const seat = new T.Mesh(new T.BoxGeometry(0.44, 0.08, 0.46), padMat);
    seat.position.set(0, 0.48, 0);
    if (animType !== 'triceps_pushdown' && animType !== 'ab_crunch') eq.add(seat);
    prop = makeBarbell(0.55);
    eq.add(prop);
  }

  return { group: eq, prop, propL, propR };
}

// Aplica a pose cinemática em tempo real (t = 0..1 fase da repetição)
function applyExercisePose(rig, eq, animType, phase) {
  // phase: 0 -> 1 -> 0 (suave)
  const s = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);

  // Reset base
  rig.root.position.set(0, 0, 0);
  rig.root.rotation.set(0, 0, 0);
  rig.pelvis.position.set(0, 1.0, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.armL.shoulder.rotation.set(0, 0, 0.12);
  rig.armR.shoulder.rotation.set(0, 0, -0.12);
  rig.armL.elbow.rotation.set(-0.15, 0, 0);
  rig.armR.elbow.rotation.set(-0.15, 0, 0);
  rig.legL.hip.rotation.set(0, 0, 0);
  rig.legR.hip.rotation.set(0, 0, 0);
  rig.legL.knee.rotation.set(0, 0, 0);
  rig.legR.knee.rotation.set(0, 0, 0);

  switch (animType) {
    case 'flat_press':
    case 'incline_press': {
      const inc = animType === 'incline_press';
      rig.pelvis.position.set(0, 0.55, 0.15);
      rig.torso.rotation.x = inc ? -0.92 : -1.52;
      rig.legL.hip.rotation.x = -1.3;
      rig.legR.hip.rotation.x = -1.3;
      rig.legL.knee.rotation.x = 1.35;
      rig.legR.knee.rotation.x = 1.35;
      // Braços empurrando para cima
      const push = -1.55 + (inc ? 0.52 : 0) + (1 - s) * 0.25;
      rig.armL.shoulder.rotation.set(push, 0, 0.55 - s * 0.28);
      rig.armR.shoulder.rotation.set(push, 0, -0.55 + s * 0.28);
      rig.armL.elbow.rotation.x = -(1 - s) * 1.15 - 0.1;
      rig.armR.elbow.rotation.x = -(1 - s) * 1.15 - 0.1;
      if (eq.prop) eq.prop.position.set(0, (inc ? 1.12 : 0.92) + s * 0.34, inc ? -0.05 : -0.18);
      break;
    }
    case 'cable_fly': {
      rig.torso.rotation.x = 0.12;
      rig.armL.shoulder.rotation.set(-1.35, -0.95 + s * 1.15, 0.2);
      rig.armR.shoulder.rotation.set(-1.35, 0.95 - s * 1.15, -0.2);
      rig.armL.elbow.rotation.set(-0.35, 0, -0.35);
      rig.armR.elbow.rotation.set(-0.35, 0, 0.35);
      break;
    }
    case 'pushup': {
      rig.pelvis.position.set(0, 0.44 + s * 0.26, 0);
      rig.pelvis.rotation.x = 1.32 - s * 0.18;
      rig.armL.shoulder.rotation.set(-1.35, 0, 0.45 - s * 0.25);
      rig.armR.shoulder.rotation.set(-1.35, 0, -0.45 + s * 0.25);
      rig.armL.elbow.rotation.x = -(1 - s) * 1.25 - 0.1;
      rig.armR.elbow.rotation.x = -(1 - s) * 1.25 - 0.1;
      break;
    }
    case 'lat_pulldown': {
      rig.pelvis.position.set(0, 0.56, 0);
      rig.torso.rotation.x = -0.12;
      rig.legL.hip.rotation.x = -1.45;
      rig.legR.hip.rotation.x = -1.45;
      rig.legL.knee.rotation.x = 1.45;
      rig.legR.knee.rotation.x = 1.45;
      rig.armL.shoulder.rotation.set(-0.15, 0, 2.75 - s * 1.35);
      rig.armR.shoulder.rotation.set(-0.15, 0, -2.75 + s * 1.35);
      rig.armL.elbow.rotation.z = s * 1.25;
      rig.armR.elbow.rotation.z = -s * 1.25;
      if (eq.prop) eq.prop.position.set(0, 1.72 - s * 0.48, 0.08);
      break;
    }
    case 'pullup': {
      rig.pelvis.position.set(0, 0.88 + s * 0.38, 0);
      rig.armL.shoulder.rotation.set(0, 0, 2.78 - s * 1.25);
      rig.armR.shoulder.rotation.set(0, 0, -2.78 + s * 1.25);
      rig.armL.elbow.rotation.z = s * 1.35;
      rig.armR.elbow.rotation.z = -s * 1.35;
      rig.legL.knee.rotation.x = 0.6;
      rig.legR.knee.rotation.x = 0.6;
      break;
    }
    case 'bent_row': {
      rig.pelvis.position.set(0, 0.94, 0);
      rig.torso.rotation.x = 0.85;
      rig.legL.hip.rotation.x = -0.25;
      rig.legR.hip.rotation.x = -0.25;
      rig.legL.knee.rotation.x = 0.32;
      rig.legR.knee.rotation.x = 0.32;
      rig.armL.shoulder.rotation.set(-0.78 + s * 0.85, 0, 0.15);
      rig.armR.shoulder.rotation.set(-0.78 + s * 0.85, 0, -0.15);
      rig.armL.elbow.rotation.x = -s * 1.35 - 0.1;
      rig.armR.elbow.rotation.x = -s * 1.35 - 0.1;
      if (eq.prop) eq.prop.position.set(0, 0.72 + s * 0.34, 0.44 - s * 0.14);
      break;
    }
    case 'seated_row': {
      rig.pelvis.position.set(0, 0.56, 0);
      rig.legL.hip.rotation.x = -1.45;
      rig.legR.hip.rotation.x = -1.45;
      rig.legL.knee.rotation.x = 0.25;
      rig.legR.knee.rotation.x = 0.25;
      rig.torso.rotation.x = 0.12 - s * 0.18;
      rig.armL.shoulder.rotation.set(-1.35 + s * 1.15, 0, 0.12);
      rig.armR.shoulder.rotation.set(-1.35 + s * 1.15, 0, -0.12);
      rig.armL.elbow.rotation.x = -s * 1.35 - 0.1;
      rig.armR.elbow.rotation.x = -s * 1.35 - 0.1;
      if (eq.prop) eq.prop.position.set(0, 0.92, 0.55 - s * 0.38);
      break;
    }
    case 'shoulder_press': {
      rig.armL.shoulder.rotation.set(-0.15, 0, 1.55 + s * 1.25);
      rig.armR.shoulder.rotation.set(-0.15, 0, -1.55 - s * 1.25);
      rig.armL.elbow.rotation.z = (1 - s) * 1.35 + 0.12;
      rig.armR.elbow.rotation.z = -(1 - s) * 1.35 - 0.12;
      if (eq.propL) eq.propL.position.set(-0.42 + s * 0.15, 1.56 + s * 0.44, 0.06);
      if (eq.propR) eq.propR.position.set(0.42 - s * 0.15, 1.56 + s * 0.44, 0.06);
      break;
    }
    case 'lateral_raise': {
      const lift = 0.12 + s * 1.42;
      rig.armL.shoulder.rotation.set(-0.1, 0, lift);
      rig.armR.shoulder.rotation.set(-0.1, 0, -lift);
      rig.armL.elbow.rotation.x = -0.18;
      rig.armR.elbow.rotation.x = -0.18;
      if (eq.propL) eq.propL.position.set(-0.34 - Math.sin(lift) * 0.52, 1.52 - Math.cos(lift) * 0.52, 0.06);
      if (eq.propR) eq.propR.position.set(0.34 + Math.sin(lift) * 0.52, 1.52 - Math.cos(lift) * 0.52, 0.06);
      break;
    }
    case 'bicep_curl': {
      rig.armL.shoulder.rotation.set(-0.08, 0, 0.1);
      rig.armR.shoulder.rotation.set(-0.08, 0, -0.1);
      const curl = -0.15 - s * 2.05;
      rig.armL.elbow.rotation.x = curl;
      rig.armR.elbow.rotation.x = curl;
      if (eq.propL) eq.propL.position.set(-0.31, 1.0 + s * 0.42, 0.12 + Math.sin(s * Math.PI) * 0.18);
      if (eq.propR) eq.propR.position.set(0.31, 1.0 + s * 0.42, 0.12 + Math.sin(s * Math.PI) * 0.18);
      break;
    }
    case 'triceps_pushdown': {
      rig.torso.rotation.x = 0.14;
      rig.armL.shoulder.rotation.set(-0.1, 0, 0.12);
      rig.armR.shoulder.rotation.set(-0.1, 0, -0.12);
      const ext = -1.75 + s * 1.55;
      rig.armL.elbow.rotation.x = ext;
      rig.armR.elbow.rotation.x = ext;
      if (eq.prop) eq.prop.position.set(0, 1.32 - s * 0.38, 0.30);
      break;
    }
    case 'triceps_overhead': {
      rig.armL.shoulder.rotation.set(-2.95, 0, 0.15);
      rig.armR.shoulder.rotation.set(-2.95, 0, -0.15);
      const ext = -1.75 + s * 1.55;
      rig.armL.elbow.rotation.x = ext;
      rig.armR.elbow.rotation.x = ext;
      if (eq.propL) eq.propL.position.set(-0.18, 1.72 + s * 0.34, -0.14 + s * 0.16);
      if (eq.propR) eq.propR.position.set(0.18, 1.72 + s * 0.34, -0.14 + s * 0.16);
      break;
    }
    case 'squat': {
      rig.pelvis.position.set(0, 1.0 - s * 0.38, -s * 0.12);
      rig.torso.rotation.x = s * 0.38;
      rig.legL.hip.rotation.x = -s * 1.45;
      rig.legR.hip.rotation.x = -s * 1.45;
      rig.legL.knee.rotation.x = s * 1.85;
      rig.legR.knee.rotation.x = s * 1.85;
      rig.armL.shoulder.rotation.set(-0.2, 0, 1.25);
      rig.armR.shoulder.rotation.set(-0.2, 0, -1.25);
      rig.armL.elbow.rotation.z = 1.45;
      rig.armR.elbow.rotation.z = -1.45;
      if (eq.prop) eq.prop.position.set(0, 1.62 - s * 0.38, -0.08 - s * 0.05);
      break;
    }
    case 'leg_press': {
      rig.pelvis.position.set(0, 0.56, -0.2);
      rig.torso.rotation.x = -0.82;
      rig.legL.hip.rotation.x = -2.0 + s * 0.65;
      rig.legR.hip.rotation.x = -2.0 + s * 0.65;
      rig.legL.knee.rotation.x = 1.55 - s * 1.35;
      rig.legR.knee.rotation.x = 1.55 - s * 1.35;
      if (eq.prop) eq.prop.position.set(0, 0.92 + s * 0.34, 0.45 + s * 0.32);
      break;
    }
    case 'leg_extension': {
      rig.pelvis.position.set(0, 0.56, 0);
      rig.legL.hip.rotation.x = -1.52;
      rig.legR.hip.rotation.x = -1.52;
      rig.legL.knee.rotation.x = 1.48 - s * 1.42;
      rig.legR.knee.rotation.x = 1.48 - s * 1.42;
      if (eq.prop) eq.prop.position.set(0, 0.16 + s * 0.38, 0.42 + s * 0.44);
      break;
    }
    case 'stiff_rdl': {
      rig.pelvis.position.set(0, 0.98 - s * 0.05, -s * 0.15);
      rig.torso.rotation.x = s * 1.25;
      rig.legL.hip.rotation.x = -s * 0.2;
      rig.legR.hip.rotation.x = -s * 0.2;
      rig.legL.knee.rotation.x = 0.18;
      rig.legR.knee.rotation.x = 0.18;
      rig.armL.shoulder.rotation.x = -s * 1.25;
      rig.armR.shoulder.rotation.x = -s * 1.25;
      if (eq.prop) eq.prop.position.set(0, 0.92 - s * 0.48, 0.22 + s * 0.08);
      break;
    }
    case 'leg_curl': {
      rig.pelvis.position.set(0, 0.58, 0);
      rig.pelvis.rotation.x = 1.55;
      rig.legL.knee.rotation.x = 0.15 + s * 1.75;
      rig.legR.knee.rotation.x = 0.15 + s * 1.75;
      break;
    }
    case 'hip_thrust': {
      rig.pelvis.position.set(0, 0.28 + s * 0.34, 0.05);
      rig.torso.rotation.x = -1.05 - s * 0.5;
      rig.legL.hip.rotation.x = -1.55 + s * 0.9;
      rig.legR.hip.rotation.x = -1.55 + s * 0.9;
      rig.legL.knee.rotation.x = 1.45;
      rig.legR.knee.rotation.x = 1.45;
      if (eq.prop) eq.prop.position.set(0, 0.36 + s * 0.34, 0.08);
      break;
    }
    case 'calf_raise': {
      rig.pelvis.position.set(0, 1.0 + s * 0.12, 0);
      break;
    }
    case 'ab_crunch': {
      rig.pelvis.position.set(0, 0.55, 0);
      rig.legL.hip.rotation.x = -0.2;
      rig.legR.hip.rotation.x = -0.2;
      rig.legL.knee.rotation.x = 1.85;
      rig.legR.knee.rotation.x = 1.85;
      rig.torso.rotation.x = 0.15 + s * 0.95;
      rig.armL.shoulder.rotation.set(-2.35, 0, 0.35);
      rig.armR.shoulder.rotation.set(-2.35, 0, -0.35);
      rig.armL.elbow.rotation.x = -1.55;
      rig.armR.elbow.rotation.x = -1.55;
      if (eq.prop) eq.prop.position.set(0, 1.42 - s * 0.38, 0.22 + s * 0.28);
      break;
    }
  }
}

// ============================================================================
// MONTAR VISOR 3D INTERATIVO (Modo 'body' = Heatmap/Prioridade | 'exercise' = Cinesiologia)
// ============================================================================
export async function mountViewer3D(containerId, options = {}) {
  disposeViewer3D(containerId);
  const el = document.getElementById(containerId);
  if (!el) return null;

  let T;
  try {
    T = await loadThree();
  } catch (err) {
    el.innerHTML = `<div style="padding:28px;text-align:center;color:#94A3B8;font-size:12.5px">Visor 3D indisponível offline (${err.message}).</div>`;
    return null;
  }

  const width = el.clientWidth || 360;
  const height = options.height || 300;
  el.innerHTML = '';
  el.style.position = 'relative';

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, width / height, 0.1, 40);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  el.appendChild(renderer.domElement);

  // Iluminação de estúdio 3D (Key + Rim Lime/Cyan + Fill)
  scene.add(new T.AmbientLight(0xdbeafe, 0.65));
  const keyLight = new T.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(2.5, 4.2, 3.2);
  scene.add(keyLight);

  const rimLight = new T.DirectionalLight(options.mode === 'exercise' ? 0xff4d6d : 0xb8ff3b, 0.95);
  rimLight.position.set(-2.8, 2.4, -2.6);
  scene.add(rimLight);

  const fillLight = new T.DirectionalLight(0x38bdf8, 0.55);
  fillLight.position.set(2.2, 1.2, -2.2);
  scene.add(fillLight);

  // Plataforma circular 3D luminosa sob o atleta
  const floorRing = new T.Mesh(
    new T.RingGeometry(0.68, 0.74, 48),
    new T.MeshBasicMaterial({ color: options.mode === 'exercise' ? 0xef4444 : 0xb8ff3b, side: T.DoubleSide, transparent: true, opacity: 0.45 })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.01;
  scene.add(floorRing);

  const floorDisc = new T.Mesh(
    new T.CircleGeometry(0.68, 48),
    new T.MeshStandardMaterial({ color: 0x0e1420, roughness: 0.85, metalness: 0.25, transparent: true, opacity: 0.85 })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  scene.add(floorDisc);

  // Função de cor por músculo
  const colorForMuscle = (mKey) => {
    if (options.mode === 'exercise') {
      const ex = options.exercise;
      if (ex?.muscle === mKey) return { hex: '#EF4444', emissive: '#DC2626', emissiveIntensity: 0.52, pulse: true }; // Primário: Vermelho anatômico!
      if ((ex?.secondary || []).includes(mKey)) return { hex: '#F59E0B', emissive: '#D97706', emissiveIntensity: 0.30, pulse: false }; // Secundário: Laranja
      if ((ex?.stabilizersKeys || ['abs']).includes(mKey)) return { hex: '#22C55E', emissive: '#16A34A', emissiveIntensity: 0.22, pulse: false }; // Estabilizador: Verde
      return { hex: '#3B475C', emissive: '#000000', emissiveIntensity: 0, pulse: false };
    }
    if (options.mode === 'priority') {
      const sel = (options.selectedPriorities || []).includes(mKey);
      return sel
        ? { hex: '#B8FF3B', emissive: '#84CC16', emissiveIntensity: 0.55, pulse: true }
        : { hex: '#334155', emissive: '#000000', emissiveIntensity: 0, pulse: false };
    }
    // Heatmap de recuperação
    const info = (options.recoveryMap || {})[mKey];
    if (!info) return { hex: '#22C55E', emissive: '#15803D', emissiveIntensity: 0.28, pulse: false };
    return {
      hex: info.color,
      emissive: info.color,
      emissiveIntensity: info.status === 'fatigued' ? 0.55 : (info.status === 'moderate' ? 0.35 : 0.24),
      pulse: info.status === 'fatigued'
    };
  };

  const rig = buildAnatomicalRig(T, colorForMuscle);
  scene.add(rig.root);

  const animType = options.mode === 'exercise' ? (ANIM_3D_TYPE[options.exercise?.id] || 'flat_press') : null;
  let eq = null;
  if (animType) {
    eq = buildEquipment(T, animType);
    scene.add(eq.group);
  }

  // Câmera orbital 360° (arraste com dedo ou mouse)
  let theta = options.mode === 'exercise' ? 0.65 : 0.0;
  let phi = 0.22;
  const radius = options.mode === 'exercise' ? 3.55 : 3.35;
  const targetY = options.mode === 'exercise' ? 1.02 : 1.05;
  let autoRotate = options.autoRotate !== false;
  let speed = options.speed || 1;
  let paused = false;
  let isDragging = false;
  let downX = 0, downY = 0, moved = 0;

  function updateCam() {
    camera.position.set(
      Math.sin(theta) * Math.cos(phi) * radius,
      targetY + Math.sin(phi) * radius,
      Math.cos(theta) * Math.cos(phi) * radius
    );
    camera.lookAt(0, targetY, 0);
  }
  updateCam();

  const dom = renderer.domElement;
  dom.style.touchAction = 'none';
  dom.style.cursor = 'grab';

  const onDown = (e) => {
    isDragging = true;
    autoRotate = false;
    moved = 0;
    const pt = e.touches ? e.touches[0] : e;
    downX = pt.clientX;
    downY = pt.clientY;
    dom.style.cursor = 'grabbing';
  };

  const onMove = (e) => {
    if (!isDragging) return;
    const pt = e.touches ? e.touches[0] : e;
    const dx = pt.clientX - downX;
    const dy = pt.clientY - downY;
    moved += Math.abs(dx) + Math.abs(dy);
    downX = pt.clientX;
    downY = pt.clientY;
    theta -= dx * 0.011;
    phi = Math.max(-0.35, Math.min(0.85, phi + dy * 0.007));
    updateCam();
  };

  const raycaster = new T.Raycaster();
  const pointer = new T.Vector2();

  const onUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    dom.style.cursor = 'grab';
    if (moved < 8 && options.onSelectMuscle) {
      const rect = dom.getBoundingClientRect();
      const pt = e.changedTouches ? e.changedTouches[0] : e;
      pointer.x = ((pt.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((pt.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.muscle) {
        options.onSelectMuscle(hits[0].object.userData.muscle);
      }
    }
  };

  dom.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  let rafId = null;
  let lastTs = performance.now();
  let phase = 0;

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (autoRotate && !isDragging) {
      theta += dt * (options.mode === 'exercise' ? 0.35 : 0.42);
      updateCam();
    }

    if (animType && !paused) {
      phase = (phase + dt * 0.42 * speed) % 1;
      applyExercisePose(rig, eq, animType, phase);
    } else if (!animType) {
      // Respiração sutil no manequim 3D de corpo inteiro
      rig.torso.position.y = 0.12 + Math.sin(now * 0.0025) * 0.006;
    }

    // Pulso luminoso nos músculos primários / fadigados
    const pulseVal = 0.38 + 0.32 * (0.5 - 0.5 * Math.cos((animType ? phase : now * 0.0005) * Math.PI * 2));
    for (const m of rig.primaryGlowMats) {
      m.emissiveIntensity = pulseVal;
    }

    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  const api = {
    setView(angle) {
      autoRotate = false;
      if (angle === 'front') { theta = 0; phi = 0.14; }
      else if (angle === 'back') { theta = Math.PI; phi = 0.14; }
      else if (angle === 'side') { theta = Math.PI / 2; phi = 0.18; }
      else if (angle === 'spin') { autoRotate = true; }
      updateCam();
    },
    setSpeed(newSpeed) { speed = Number(newSpeed) || 1; },
    togglePause() { paused = !paused; return paused; },
    dispose() {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
    }
  };

  activeViewers.set(containerId, api);
  return api;
}
