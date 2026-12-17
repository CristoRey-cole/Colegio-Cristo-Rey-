import { Platform } from 'react-native';

export type SoundEffectType = 'tap' | 'success' | 'retry' | 'victory';

interface MinimalOscillator {
  type: 'sine' | 'triangle' | 'square' | 'sawtooth';
  frequency: { setValueAtTime: (value: number, time: number) => void };
  connect: (destination: unknown) => void;
  start: (when?: number) => void;
  stop: (when?: number) => void;
}

interface MinimalGain {
  gain: {
    setValueAtTime: (value: number, time: number) => void;
    exponentialRampToValueAtTime: (value: number, time: number) => void;
  };
  connect: (destination: unknown) => void;
}

interface MinimalAudioContext {
  state: 'suspended' | 'running' | 'closed';
  currentTime: number;
  destination: unknown;
  resume: () => Promise<void>;
  createOscillator: () => MinimalOscillator;
  createGain: () => MinimalGain;
}

type AudioContextConstructor = new () => MinimalAudioContext;

class SoundService {
  private muted = false;
  private audioCtx: MinimalAudioContext | null = null;
  private initialized = false;
  private listeners = new Set<(muted: boolean) => void>();

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(value: boolean): void {
    this.muted = value;
    this.listeners.forEach((listener) => listener(this.muted));
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.play('tap');
    }
    return this.muted;
  }

  public subscribe(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Debe llamarse tras el primer toque del usuario para desbloquear
   * el AudioContext cumpliendo políticas de autoplay en navegadores.
   */
  public unlock(): void {
    if (Platform.OS !== 'web') {
      this.initialized = true;
      return;
    }

    const g = globalThis as unknown as {
      AudioContext?: AudioContextConstructor;
      webkitAudioContext?: AudioContextConstructor;
    };

    const Ctor = g.AudioContext || g.webkitAudioContext;
    if (!Ctor) return;

    try {
      if (!this.audioCtx) {
        this.audioCtx = new Ctor();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      this.initialized = true;
    } catch {
      // Silencioso si el navegador restringe audio
    }
  }

  public play(effect: SoundEffectType): void {
    if (this.muted) return;

    if (Platform.OS === 'web') {
      if (!this.initialized) {
        this.unlock();
      }
      this.playWebTone(effect);
      return;
    }

    // En móvil nativo sin archivos .mp3 empaquetados usamos háptica ligera como respaldo limpio
    this.triggerNativeHaptic(effect);
  }

  private playWebTone(effect: SoundEffectType): void {
    const ctx = this.audioCtx;
    if (!ctx) return;

    try {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;

      if (effect === 'tap') {
        this.scheduleNote(ctx, 520, now, 0.06, 'sine', 0.08);
      } else if (effect === 'success') {
        this.scheduleNote(ctx, 523.25, now, 0.11, 'triangle', 0.14); // C5
        this.scheduleNote(ctx, 659.25, now + 0.09, 0.12, 'triangle', 0.14); // E5
        this.scheduleNote(ctx, 783.99, now + 0.18, 0.18, 'triangle', 0.15); // G5
      } else if (effect === 'retry') {
        // Sonido suave y neutro, nunca punitivo
        this.scheduleNote(ctx, 310, now, 0.12, 'sine', 0.1);
        this.scheduleNote(ctx, 270, now + 0.1, 0.14, 'sine', 0.09);
      } else if (effect === 'victory') {
        this.scheduleNote(ctx, 523.25, now, 0.12, 'triangle', 0.14);
        this.scheduleNote(ctx, 659.25, now + 0.1, 0.12, 'triangle', 0.14);
        this.scheduleNote(ctx, 783.99, now + 0.2, 0.12, 'triangle', 0.14);
        this.scheduleNote(ctx, 1046.5, now + 0.32, 0.28, 'triangle', 0.16);
      }
    } catch {
      // Ignorar errores de contexto de audio
    }
  }

  private scheduleNote(
    ctx: MinimalAudioContext,
    freq: number,
    startTime: number,
    duration: number,
    wave: 'sine' | 'triangle',
    peakGain: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private triggerNativeHaptic(effect: SoundEffectType): void {
    try {
      // Importación dinámica opcional para no fallar si expo-haptics no está disponible en algún entorno
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Haptics = require('expo-haptics') as {
        impactAsync?: (style: string) => Promise<void>;
        notificationAsync?: (type: string) => Promise<void>;
        ImpactFeedbackStyle?: { Light: string };
        NotificationFeedbackType?: { Success: string; Warning: string };
      };

      if (effect === 'tap' && Haptics.impactAsync && Haptics.ImpactFeedbackStyle) {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (
        (effect === 'success' || effect === 'victory') &&
        Haptics.notificationAsync &&
        Haptics.NotificationFeedbackType
      ) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (
        effect === 'retry' &&
        Haptics.notificationAsync &&
        Haptics.NotificationFeedbackType
      ) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    } catch {
      // No-op seguro
    }
  }
}

export const soundService = new SoundService();
