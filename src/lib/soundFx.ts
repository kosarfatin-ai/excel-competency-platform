// FUNCEL Web Audio SFX Utility (Rich & Distinct Interactive Sounds)
// Rules:
// - Zero external/copyrighted audio files, zero dependencies.
// - No autoplay, no ambient loop, no hover/typing/scroll sounds.
// - Cooldown throttling prevents overlapping audio bursts.

const SFX_STORAGE_KEY = "excel_grid_sfx_enabled";
const DEFAULT_VOLUME = 0.28;
const MIN_COOLDOWN_MS = 65;

let ctx: AudioContext | null = null;
let lastPlayedAt = 0;

export function getSfxEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const val = window.localStorage.getItem(SFX_STORAGE_KEY);
    if (val === null) return true; // default ON so learners immediately feel tactile feedback
    return val === "true";
  } catch {
    return true;
  }
}

export function setSfxEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SFX_STORAGE_KEY, enabled ? "true" : "false");
    if (enabled) {
      ensureAudioContext();
    }
  } catch {
    // Fail silently if storage is blocked
  }
}

function ensureAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    return null;
  }
}

function canPlay(force = false): boolean {
  if (!force && !getSfxEnabled()) return false;
  const now = Date.now();
  if (now - lastPlayedAt < MIN_COOLDOWN_MS) return false;
  lastPlayedAt = now;
  return true;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = "sine",
  gainPeak = DEFAULT_VOLUME,
  delaySec = 0,
  freqEnd?: number
): void {
  const ac = ensureAudioContext();
  if (!ac) return;
  try {
    const start = ac.currentTime + delaySec;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), start + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.03);
  } catch {
    // Fail gracefully if audio is restricted
  }
}

/** Crisp tactile pop for primary buttons. */
export function playUiClick(): void {
  if (!canPlay()) return;
  playTone(620, 0.065, "triangle", DEFAULT_VOLUME * 0.65, 0, 460);
}

/** Airy swipe chime for switching tabs / navigation menus / opening modules. */
export function playTabSwitch(): void {
  if (!canPlay()) return;
  playTone(440, 0.075, "sine", DEFAULT_VOLUME * 0.55, 0, 560);
  playTone(660, 0.09, "sine", DEFAULT_VOLUME * 0.45, 0.04, 720);
}

/** Bright toggle blip for checkboxes, theme switch, and filters. */
export function playToggle(on = true): void {
  if (!canPlay()) return;
  if (on) {
    playTone(520, 0.06, "triangle", DEFAULT_VOLUME * 0.6, 0, 740);
  } else {
    playTone(580, 0.06, "triangle", DEFAULT_VOLUME * 0.55, 0, 390);
  }
}

/** Energetic launch chord when starting a project simulation. */
export function playStartProject(): void {
  if (!canPlay()) return;
  playTone(392.0, 0.14, "triangle", DEFAULT_VOLUME * 0.7, 0);
  playTone(493.88, 0.16, "triangle", DEFAULT_VOLUME * 0.7, 0.06);
  playTone(587.33, 0.22, "sine", DEFAULT_VOLUME * 0.85, 0.12);
}

/** Satisfying lock-in confirmation when submitting an assessment or workbook. */
export function playSubmit(): void {
  if (!canPlay()) return;
  playTone(440, 0.11, "triangle", DEFAULT_VOLUME * 0.75, 0);
  playTone(554.37, 0.11, "triangle", DEFAULT_VOLUME * 0.75, 0.07);
  playTone(659.25, 0.22, "sine", DEFAULT_VOLUME * 0.9, 0.14);
}

/** Cheerful ascending triad on correct simulator answer / task / project completion. */
export function playSuccess(force = false): void {
  if (!canPlay(force)) return;
  playTone(523.25, 0.13, "triangle", DEFAULT_VOLUME * 0.85, 0);
  playTone(659.25, 0.15, "triangle", DEFAULT_VOLUME * 0.85, 0.065);
  playTone(783.99, 0.24, "sine", DEFAULT_VOLUME, 0.13);
}

/** Sparkly celebratory arpeggio fanfare for newly unlocked achievements. */
export function playAchievementUnlock(): void {
  if (!canPlay()) return;
  playTone(523.25, 0.16, "triangle", DEFAULT_VOLUME * 0.9, 0);
  playTone(659.25, 0.18, "triangle", DEFAULT_VOLUME * 0.9, 0.07);
  playTone(783.99, 0.2, "triangle", DEFAULT_VOLUME * 0.95, 0.14);
  playTone(1046.5, 0.36, "sine", DEFAULT_VOLUME * 1.1, 0.21);
}

/** Clear gentle descending tone for wrong answers / validation errors. */
export function playError(): void {
  if (!canPlay()) return;
  playTone(300, 0.14, "sawtooth", DEFAULT_VOLUME * 0.32, 0, 240);
  playTone(230, 0.2, "sawtooth", DEFAULT_VOLUME * 0.28, 0.09, 175);
}

/** Synchronized multi-stage 3D badge card reveal SFX (honors global mute preference) */
export function playBadgeReveal(rarity: string): void {
  if (!getSfxEnabled() || typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const r = rarity.toLowerCase();

    const tone = (freq: number, start: number, dur: number, type: OscillatorType, vol: number, endFreq?: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + start + dur);
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.linearRampToValueAtTime(vol, now + start + Math.min(0.03, dur * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.04);
    };

    if (r === "mythical") {
      // Awakening hum + portal riser
      tone(110, 0.0, 0.9, "sine", 0.06, 220);
      tone(165, 0.05, 0.85, "triangle", 0.04, 330);
      // Rapid flip ticks
      [0.45, 0.56, 0.68, 0.82, 0.98, 1.18].forEach((t, i) => tone(520 + i * 75, t, 0.06, "triangle", 0.045));
      // Ultimate impact slam + celestial chord resonance
      tone(98, 1.55, 0.55, "sawtooth", 0.09, 36);
      tone(196, 1.55, 0.95, "triangle", 0.08, 196);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 1.58 + i * 0.05, 1.25, "sine", 0.055));
    } else if (r === "legendary") {
      // Cinematic anticipation
      tone(130, 0.0, 0.5, "triangle", 0.05, 240);
      // Rapid flip ticks slowing down
      [0.32, 0.43, 0.56, 0.72, 0.92].forEach((t, i) => tone(480 + i * 65, t, 0.06, "triangle", 0.045));
      // Dramatic slam + rich golden chord
      tone(110, 1.25, 0.42, "sawtooth", 0.08, 42);
      [440, 554.37, 659.25, 880].forEach((f, i) => tone(f, 1.27 + i * 0.045, 0.95, "triangle", 0.05));
    } else if (r === "epic") {
      // Energy streak whoosh
      tone(220, 0.0, 0.35, "sine", 0.045, 440);
      [0.24, 0.36, 0.50, 0.68].forEach((t, i) => tone(420 + i * 60, t, 0.05, "triangle", 0.04));
      // Layered impact + chime
      tone(130, 0.95, 0.32, "triangle", 0.075, 52);
      [392, 523.25, 659.25].forEach((f, i) => tone(f, 0.97 + i * 0.04, 0.65, "sine", 0.048));
    } else {
      // Common / Uncommon / Rare: clean, crisp, satisfying
      [0.16, 0.28, 0.44].forEach((t, i) => tone(420 + i * 55, t, 0.045, "sine", 0.035));
      tone(160, 0.72, 0.22, "triangle", 0.06, 65);
      tone(523.25, 0.74, 0.42, "sine", 0.045);
      tone(659.25, 0.80, 0.45, "sine", 0.04);
    }
  } catch {
    // ignore Web Audio blocks
  }
}
