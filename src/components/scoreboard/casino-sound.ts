"use client";

// Web Audio API synthesizer for OBSIDIAN live event audio effects.
// Completely self-contained with zero external asset dependencies.
// Does not autoplay without explicit user interaction.

class CasinoSoundController {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private lastPlayed: Record<string, number> = {};
  private rollTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Initialized on user interaction
  }

  private shouldThrottle(soundKey: string, minIntervalMs: number = 180): boolean {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const last = this.lastPlayed[soundKey] || 0;
    if (now - last < minIntervalMs) {
      return true;
    }
    this.lastPlayed[soundKey] = now;
    return false;
  }

  public init() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public toggleMute(): boolean {
    this.init();
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  // Soft digital pulse for subtle UI transitions
  public playRouletteTick(pitchMultiplier: number = 1.0) {
    if (this.isMuted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(720 * pitchMultiplier, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(360, this.ctx.currentTime + 0.025);

      gain.gain.setValueAtTime(0.035, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.025);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.03);
    } catch {
      // Audio fallback
    }
  }

  // Soft low digital lock tone
  public playBallPocket() {
    if (this.isMuted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.09);

      gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.11);
    } catch {
      // Audio fallback
    }
  }

  // Clean digital harmonic confirmation
  public playScoreReveal(isPositive: boolean = true) {
    if (this.isMuted || !this.ctx || this.shouldThrottle("score_reveal", 320)) return;
    try {
      const notes = isPositive ? [440, 554.37, 659.25] : [392, 329.63];
      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.065);

        gain.gain.setValueAtTime(0, this.ctx.currentTime + i * 0.065);
        gain.gain.linearRampToValueAtTime(0.075, this.ctx.currentTime + i * 0.065 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.065 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + i * 0.065);
        osc.stop(this.ctx.currentTime + i * 0.065 + 0.38);
      });
    } catch {
      // Audio fallback
    }
  }

  // Restrained digital transition sound during ranking changes
  public playNameplateShuffle() {
    if (this.isMuted || !this.ctx || this.shouldThrottle("nameplate_shuffle", 450)) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(340, this.ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.045, this.ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.24);
    } catch {
      // Audio fallback
    }
  }

  // Soft digital ticks during score flip updates
  public startSlotRoll(durationMs: number = 1400) {
    if (this.isMuted) return;
    this.stopSlotRoll();
    this.init();
    if (!this.ctx) return;

    const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    let tickInterval = 110;

    const scheduleNext = () => {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const elapsed = now - startTime;
      if (elapsed >= durationMs) {
        this.stopSlotRoll();
        return;
      }

      this.playSlotReelClick(1.0 + (Math.random() * 0.12 - 0.06));

      if (elapsed > durationMs * 0.6) {
        tickInterval = Math.min(240, tickInterval + 22);
      }

      this.rollTimer = setTimeout(scheduleNext, tickInterval);
    };

    scheduleNext();
  }

  // Stop digital ticks cleanly
  public stopSlotRoll() {
    if (this.rollTimer) {
      clearTimeout(this.rollTimer);
      this.rollTimer = null;
    }
  }

  // Soft digital tick
  public playSlotReelClick(pitchMultiplier: number = 1.0) {
    if (this.isMuted || !this.ctx || this.shouldThrottle("slot_click", 75)) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(920 * pitchMultiplier, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(480, this.ctx.currentTime + 0.018);

      gain.gain.setValueAtTime(0.032, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.02);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.022);
    } catch {
      // Audio fallback
    }
  }

  // Subtle confirmation tone when digits settle
  public playSlotReelLock() {
    if (this.isMuted || !this.ctx || this.shouldThrottle("slot_reel_lock", 60)) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(660, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 0.055);

      gain.gain.setValueAtTime(0.07, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.065);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.07);
    } catch {
      // Audio fallback
    }
  }

  // Short, restrained champion fanfare
  public playChampionFanfare() {
    if (this.isMuted || !this.ctx || this.shouldThrottle("champion_fanfare", 1000)) return;
    try {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.085);

        gain.gain.setValueAtTime(0, this.ctx.currentTime + i * 0.085);
        gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + i * 0.085 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.085 + 0.55);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(this.ctx.currentTime + i * 0.085);
        osc.stop(this.ctx.currentTime + i * 0.085 + 0.6);
      });
    } catch {
      // Audio fallback
    }
  }
}

export const casinoSound = new CasinoSoundController();
