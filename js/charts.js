// ============================================================================
// IRONPULSE — Gráficos Puros Canvas (Radar Equilíbrio Muscular & Evolução PR)
// ============================================================================

export function drawRadarChart(canvas, recoveryMap) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const W = 340;
  const H = 290;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  const keys = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'abs'];
  const shortLabels = {
    chest: 'Peito', back: 'Costas', shoulders: 'Ombro', biceps: 'Bíceps',
    triceps: 'Tríceps', quads: 'Quadr.', hamstrings: 'Post.', glutes: 'Glúteo',
    calves: 'Pant.', abs: 'Abdôm.'
  };

  const cx = W / 2;
  const cy = H / 2 + 4;
  const R = 98;
  const n = keys.length;

  // Grade poligonal (25%, 50%, 75%, 100%)
  [0.25, 0.5, 0.75, 1.0].forEach((lvl, li) => {
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
      const x = cx + Math.cos(ang) * R * lvl;
      const y = cy + Math.sin(ang) * R * lvl;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = li === 3 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)';
    ctx.lineWidth = li === 3 ? 1.3 : 1;
    ctx.stroke();
  });

  // Eixos + Labels
  ctx.font = '700 10.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
    const x2 = cx + Math.cos(ang) * R;
    const y2 = cy + Math.sin(ang) * R;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();

    const lx = cx + Math.cos(ang) * (R + 22);
    const ly = cy + Math.sin(ang) * (R + 17);
    const m = recoveryMap[keys[i]];
    const pct = m ? m.weeklySets / m.idealWeeklySets : 0;
    ctx.fillStyle = pct < 0.55 ? '#F87171' : '#CBD5E1';
    ctx.fillText(shortLabels[keys[i]], lx, ly);
  }

  // Polígono de Volume Semanal Real vs Meta (cap em 115%)
  ctx.beginPath();
  keys.forEach((k, i) => {
    const m = recoveryMap[k];
    const ratio = m ? Math.min(1.12, m.weeklySets / m.idealWeeklySets) : 0;
    const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
    const x = cx + Math.cos(ang) * R * Math.max(0.12, ratio);
    const y = cy + Math.sin(ang) * R * Math.max(0.12, ratio);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(184, 255, 59, 0.22)';
  ctx.fill();
  ctx.strokeStyle = '#B8FF3B';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Pontos nos vértices
  keys.forEach((k, i) => {
    const m = recoveryMap[k];
    const ratio = m ? Math.min(1.12, m.weeklySets / m.idealWeeklySets) : 0;
    const ang = (Math.PI * 2 * i) / n - Math.PI / 2;
    const x = cx + Math.cos(ang) * R * Math.max(0.12, ratio);
    const y = cy + Math.sin(ang) * R * Math.max(0.12, ratio);
    ctx.beginPath();
    ctx.arc(x, y, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = ratio < 0.55 ? '#EF4444' : '#B8FF3B';
    ctx.fill();
  });
}

export function drawProgressionChart(canvas, points, metric = 'maxKg') {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const W = 360;
  const H = 190;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, W, H);

  if (!points || points.length === 0) {
    ctx.fillStyle = '#64748B';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Conclua séries deste exercício para ver a curva', W / 2, H / 2);
    return;
  }

  const pad = { top: 24, right: 20, bottom: 30, left: 44 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const vals = points.map((p) => Number(p[metric] || 0));
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = Math.max(5, maxV - minV);
  const yMin = Math.max(0, Math.floor(minV - span * 0.25));
  const yMax = Math.ceil(maxV + span * 0.2);

  // Linhas horizontais
  ctx.font = '600 10px Inter, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 3; g++) {
    const val = yMin + ((yMax - yMin) * (3 - g)) / 3;
    const y = pad.top + (plotH * g) / 3;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(W - pad.right, y);
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.stroke();
    ctx.fillText(Math.round(val), pad.left - 8, y + 3);
  }

  const coords = points.map((p, i) => {
    const x = points.length === 1
      ? pad.left + plotW / 2
      : pad.left + (plotW * i) / (points.length - 1);
    const y = pad.top + plotH * (1 - (Number(p[metric]) - yMin) / Math.max(1, yMax - yMin));
    return { x, y, val: p[metric], label: p.label };
  });

  // Gradiente sob a linha
  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
  const strokeCol = metric === 'maxKg' ? '#B8FF3B' : '#38BDF8';
  grad.addColorStop(0, metric === 'maxKg' ? 'rgba(184,255,59,0.28)' : 'rgba(56,189,248,0.28)');
  grad.addColorStop(1, 'rgba(8,10,15,0)');

  if (coords.length > 1) {
    ctx.beginPath();
    coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.lineTo(coords[coords.length - 1].x, pad.top + plotH);
    ctx.lineTo(coords[0].x, pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // Pontos + Rótulos
  ctx.textAlign = 'center';
  coords.forEach((c) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#080A0F';
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = '#F4F7FB';
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.fillText(metric === 'maxKg' ? `${c.val}kg` : `${c.val}`, c.x, c.y - 10);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 10px Inter, sans-serif';
    ctx.fillText(c.label, c.x, H - 10);
  });
}
