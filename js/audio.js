// ============================================================================
// IRONPULSE — Alertas do Cronômetro (Web Audio, Vibração, Wake Lock, Notif.)
// ============================================================================

let audioCtx = null;
let wakeLockSentinel = null;

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

export function playTickBeep(freq = 680, duration = 0.08) {
  try {
    ensureAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.16, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {}
}

export function playRestFinishedAlert() {
  // 3 bipes ascendentes claros para ouvir até com música no fone
  playTickBeep(740, 0.14);
  setTimeout(() => playTickBeep(880, 0.14), 170);
  setTimeout(() => playTickBeep(1174, 0.30), 340);

  if (navigator.vibrate) {
    navigator.vibrate([220, 100, 220, 100, 380]);
  }

  // Notificação nativa (funciona mesmo se o usuário bloqueou a tela / trocou de app)
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('⏱️ Descanso concluído — IronPulse', {
        body: 'Hora da próxima série! Foco total na execução.',
        vibrate: [200, 100, 250]
      });
    } catch {}
  }
}

export function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
}

export async function acquireWakeLock() {
  try {
    if ('wakeLock' in navigator && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    }
  } catch {}
}

export async function releaseWakeLock() {
  try {
    if (wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
    }
  } catch {}
}
