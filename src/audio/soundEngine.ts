import { AreaId, AudioSettings } from '../types/game';

/**
 * Lightweight Web Audio synthesizer for ambience, footsteps, encounter cues,
 * fragment chimes, and the warm birthday music-box melody.
 * Audio initializes only after an explicit user interaction and stays gentle.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private currentTheme: AreaId | 'birthday' | 'title' | null = null;
  private stepToggle = false;
  private settings: AudioSettings = {
    muted: false,
    musicVolume: 0.35,
    sfxVolume: 0.5,
  };

  public configure(settings: AudioSettings): void {
    this.settings = { ...settings };
    if (settings.muted) {
      this.stopMusic();
    } else if (this.currentTheme && this.musicTimer === null && this.ctx) {
      this.startThemeLoop(this.currentTheme);
    }
  }

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.settings.muted && this.currentTheme && this.musicTimer === null) {
        this.startThemeLoop(this.currentTheme);
      }
    } catch {
      // Audio unavailable
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number
  ): void {
    if (this.settings.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.0002, volume), now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch {
      // Ignore oscillator errors
    }
  }

  public playFootstep(area: AreaId): void {
    if (this.settings.muted || !this.ctx || this.ctx.state !== 'running') return;
    const base =
      area === 'lab'
        ? 210
        : area === 'forest'
        ? 150
        : area === 'temple'
        ? 260
        : area === 'ruins'
        ? 180
        : area === 'lake'
        ? 300
        : 340;
    this.stepToggle = !this.stepToggle;
    const pitch = this.stepToggle ? base : base * 1.14;
    this.playTone(pitch, 0.055, area === 'lake' ? 'sine' : 'triangle', 0.045 * this.settings.sfxVolume, 0, pitch * 0.72);
  }

  public playClick(): void {
    this.playTone(540, 0.07, 'triangle', 0.08 * this.settings.sfxVolume, 0, 680);
  }

  public playDialogueBlip(): void {
    this.playTone(460, 0.045, 'sine', 0.06 * this.settings.sfxVolume, 0, 520);
  }

  public playClueFound(): void {
    const v = 0.09 * this.settings.sfxVolume;
    this.playTone(523.25, 0.16, 'sine', v, 0);
    this.playTone(659.25, 0.22, 'sine', v, 0.09);
    this.playTone(783.99, 0.35, 'triangle', v * 0.9, 0.18);
  }

  public playEncounter(legendaryId: string): void {
    const v = 0.11 * this.settings.sfxVolume;
    if (legendaryId === 'arceus') {
      [261.63, 392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        this.playTone(f, 0.85, 'triangle', v * 0.85, idx * 0.11);
      });
      return;
    }
    const root =
      legendaryId === 'mewtwo'
        ? 220
        : legendaryId === 'zoroark'
        ? 246.94
        : legendaryId === 'dialga'
        ? 293.66
        : legendaryId === 'lucario'
        ? 261.63
        : 329.63;
    this.playTone(root, 0.5, 'sine', v, 0, root * 0.99);
    this.playTone(root * 1.5, 0.6, 'triangle', v * 0.8, 0.14);
    this.playTone(root * 2, 0.75, 'sine', v * 0.7, 0.28);
  }

  public playFragmentCollect(): void {
    const v = 0.12 * this.settings.sfxVolume;
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.playTone(n, 0.65, 'triangle', v, i * 0.1);
    });
  }

  public playHint(): void {
    const v = 0.08 * this.settings.sfxVolume;
    this.playTone(440, 0.14, 'sine', v, 0);
    this.playTone(554.37, 0.2, 'sine', v, 0.08);
  }

  public playGlassHit(shatter = false): void {
    const v = 0.11 * this.settings.sfxVolume;
    this.playTone(shatter ? 1400 : 980, shatter ? 0.25 : 0.12, 'triangle', v, 0, shatter ? 320 : 520);
    this.playTone(shatter ? 1900 : 1280, shatter ? 0.3 : 0.1, 'sine', v * 0.7, 0.04, 420);
    if (shatter) {
      this.playTone(180, 0.22, 'sawtooth', v * 0.55, 0, 55);
    }
  }

  public playSwordSlash(): void {
    const v = 0.1 * this.settings.sfxVolume;
    this.playTone(1150, 0.18, 'sawtooth', v * 0.55, 0, 190);
    this.playTone(680, 0.12, 'triangle', v * 0.8, 0.02, 240);
  }

  public playGearTurn(): void {
    const v = 0.09 * this.settings.sfxVolume;
    this.playTone(320, 0.12, 'square', v * 0.4, 0, 440);
    this.playTone(640, 0.18, 'sine', v * 0.7, 0.05);
  }

  public playIgnite(): void {
    const v = 0.09 * this.settings.sfxVolume;
    this.playTone(440, 0.18, 'sine', v, 0, 660);
    this.playTone(659.25, 0.28, 'triangle', v * 0.7, 0.06, 880);
  }

  public setTheme(theme: AreaId | 'birthday' | 'title'): void {
    if (this.currentTheme === theme && this.musicTimer !== null) return;
    this.currentTheme = theme;
    this.stopMusic();
    if (!this.settings.muted && this.ctx && this.ctx.state === 'running') {
      this.startThemeLoop(theme);
    }
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startThemeLoop(theme: AreaId | 'birthday' | 'title'): void {
    this.stopMusic();
    if (theme === 'birthday') {
      // Gentle music-box variation inspired by warm celebration chords
      const melody: [number, number][] = [
        [392.0, 0],
        [392.0, 0.4],
        [440.0, 0.75],
        [392.0, 1.25],
        [523.25, 1.75],
        [493.88, 2.3],
        [392.0, 3.2],
        [392.0, 3.6],
        [440.0, 3.95],
        [392.0, 4.45],
        [587.33, 4.95],
        [523.25, 5.5],
        [392.0, 6.4],
        [392.0, 6.8],
        [783.99, 7.2],
        [659.25, 7.75],
        [523.25, 8.3],
        [493.88, 8.8],
        [440.0, 9.35],
        [698.46, 10.2],
        [698.46, 10.6],
        [659.25, 11.0],
        [523.25, 11.55],
        [587.33, 12.1],
        [523.25, 12.7],
      ];
      const playPhrase = () => {
        if (this.settings.muted) return;
        const v = 0.08 * this.settings.musicVolume;
        melody.forEach(([freq, t]) => {
          this.playTone(freq, 0.85, 'sine', v, t);
          this.playTone(freq * 0.5, 1.2, 'triangle', v * 0.35, t);
        });
      };
      playPhrase();
      this.musicTimer = window.setInterval(playPhrase, 14600);
      return;
    }

    const scales: Record<AreaId | 'title', number[]> = {
      title: [261.63, 329.63, 392.0, 493.88, 523.25],
      lab: [220.0, 261.63, 311.13, 392.0, 440.0],
      forest: [196.0, 246.94, 293.66, 369.99, 440.0],
      temple: [233.08, 293.66, 349.23, 440.0, 523.25],
      ruins: [174.61, 220.0, 261.63, 329.63, 392.0],
      lake: [246.94, 293.66, 369.99, 440.0, 587.33],
      celestial: [261.63, 329.63, 392.0, 493.88, 659.25],
    };

    const notes = scales[theme];
    let step = 0;
    const tick = () => {
      if (this.settings.muted) return;
      const v = 0.065 * this.settings.musicVolume;
      const f = notes[step % notes.length];
      this.playTone(f, 2.2, 'sine', v, 0);
      if (step % 2 === 0) {
        this.playTone(f * 0.5, 2.8, 'triangle', v * 0.45, 0.25);
      }
      if (theme === 'temple') {
        // Subtle soft clockwork chime
        this.playTone(1046.5, 0.18, 'sine', v * 0.25, 0.9);
      }
      step += 1;
    };
    tick();
    this.musicTimer = window.setInterval(tick, theme === 'temple' ? 1900 : 2300);
  }
}

export const soundEngine = new SoundEngine();
