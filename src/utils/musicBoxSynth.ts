/**
 * Web Audio API 기반 오르골 크리스마스 캐럴 신시사이저
 * public/audio/music-box.mp3 파일이 제공되지 않은 경우 자동으로 활성화됩니다.
 * 퍼블릭 도메인 멜로디(Silent Night, 1818 / We Wish You a Merry Christmas, 전통곡)를
 * 따뜻한 오르골 음색으로 직접 합성합니다.
 */

interface NoteEvent {
  /** MIDI 노트 번호 (0이면 쉼표) */
  midi: number;
  /** 박자 길이 (초 단위 기준 1박 = 0.52초) */
  beats: number;
  /** 화음 반주 MIDI 노트 (선택) */
  harmony?: number;
}

const BEAT_SEC = 0.52;

// Silent Night (고요한 밤 거룩한 밤 - 1818, 퍼블릭 도메인) 오르골 편곡
const SILENT_NIGHT: NoteEvent[] = [
  { midi: 67, beats: 1.5, harmony: 48 }, // G4
  { midi: 69, beats: 0.5 }, // A4
  { midi: 67, beats: 1, harmony: 52 }, // G4
  { midi: 64, beats: 3, harmony: 55 }, // E4

  { midi: 67, beats: 1.5, harmony: 48 }, // G4
  { midi: 69, beats: 0.5 }, // A4
  { midi: 67, beats: 1, harmony: 52 }, // G4
  { midi: 64, beats: 3, harmony: 55 }, // E4

  { midi: 74, beats: 2, harmony: 55 }, // D5
  { midi: 74, beats: 1 }, // D5
  { midi: 71, beats: 3, harmony: 59 }, // B4

  { midi: 72, beats: 2, harmony: 48 }, // C5
  { midi: 72, beats: 1 }, // C5
  { midi: 67, beats: 3, harmony: 52 }, // G4

  { midi: 69, beats: 2, harmony: 53 }, // A4
  { midi: 69, beats: 1 }, // A4
  { midi: 72, beats: 1.5, harmony: 57 }, // C5
  { midi: 71, beats: 0.5 }, // B4
  { midi: 69, beats: 1 }, // A4
  { midi: 67, beats: 1.5, harmony: 48 }, // G4
  { midi: 69, beats: 0.5 }, // A4
  { midi: 67, beats: 1 }, // G4
  { midi: 64, beats: 3, harmony: 52 }, // E4

  { midi: 74, beats: 2, harmony: 55 }, // D5
  { midi: 74, beats: 1 }, // D5
  { midi: 77, beats: 1.5, harmony: 59 }, // F5
  { midi: 74, beats: 0.5 }, // D5
  { midi: 71, beats: 1 }, // B4
  { midi: 72, beats: 3, harmony: 48 }, // C5
  { midi: 76, beats: 3, harmony: 55 }, // E5

  { midi: 72, beats: 1.5, harmony: 48 }, // C5
  { midi: 67, beats: 0.5 }, // G4
  { midi: 64, beats: 1, harmony: 52 }, // E4
  { midi: 67, beats: 1.5, harmony: 55 }, // G4
  { midi: 65, beats: 0.5 }, // F4
  { midi: 62, beats: 1, harmony: 59 }, // D4
  { midi: 60, beats: 4, harmony: 48 }, // C4
  { midi: 0, beats: 1.5 }, // 쉼표
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class MusicBoxSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private feedbackGain: GainNode | null = null;
  private timerId: number | null = null;
  private noteIndex = 0;
  private isPlaying = false;
  private targetVolume = 0.45;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.targetVolume;

      // 따뜻한 오르골 잔향용 딜레이
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.28;
      this.feedbackGain = this.ctx.createGain();
      this.feedbackGain.gain.value = 0.26;

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.delayNode);
      this.delayNode.connect(this.feedbackGain);
      this.feedbackGain.connect(this.delayNode);
      this.delayNode.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scheduleNext();
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setVolume(volume: number, rampSeconds = 0.6): void {
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const effective = this.isMuted ? 0 : this.targetVolume;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(effective, now + rampSeconds);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.setVolume(this.targetVolume, 0.2);
  }

  private scheduleNext(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const note = SILENT_NIGHT[this.noteIndex % SILENT_NIGHT.length];
    this.noteIndex = (this.noteIndex + 1) % SILENT_NIGHT.length;

    if (note.midi > 0) {
      this.playPluck(midiToFreq(note.midi + 12), 0.22); // 오르골의 영롱한 고음역대
    }
    if (note.harmony && note.harmony > 0) {
      this.playPluck(midiToFreq(note.harmony + 12), 0.11);
    }

    const durationMs = note.beats * BEAT_SEC * 1000;
    this.timerId = window.setTimeout(() => {
      this.scheduleNext();
    }, durationMs);
  }

  private playPluck(freq: number, gainAmount: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // 기본 사인파 + 오르골 금속 핀 특유의 배음
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const overtoneEnv = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.0, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainAmount, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    overtoneEnv.gain.setValueAtTime(0.0001, now);
    overtoneEnv.gain.exponentialRampToValueAtTime(gainAmount * 0.22, now + 0.008);
    overtoneEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc1.connect(env);
    osc2.connect(overtoneEnv);
    env.connect(this.masterGain);
    overtoneEnv.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.2);
    osc2.stop(now + 0.5);
  }

  public dispose(): void {
    this.pause();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
      this.feedbackGain = null;
    }
  }
}
