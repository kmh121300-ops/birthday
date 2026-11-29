import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { StoryConfig } from '../../config/story.config';
import { resolveAssetPath } from '../../utils/asset';
import { MusicBoxSynth } from '../../utils/musicBoxSynth';

export type AudioMood = 'normal' | 'letter' | 'finale';

interface AudioContextValue {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  usingSynth: boolean;
  startOnInteraction: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  setMood: (mood: AudioMood) => void;
  setSuspendedForVideo: (suspended: boolean) => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

interface AudioProviderProps {
  config: StoryConfig;
  children: React.ReactNode;
}

export const AudioProvider: React.FC<AudioProviderProps> = ({ config, children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(config.audio.defaultVolume);
  const [usingSynth, setUsingSynth] = useState(false);
  const [mood, setMoodState] = useState<AudioMood>('normal');

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<MusicBoxSynth | null>(null);
  const fileFailedRef = useRef(false);
  const startedRef = useRef(false);
  const fadeRafRef = useRef<number | null>(null);
  const suspendedForVideoRef = useRef(false);
  const wasPlayingBeforeVideoRef = useRef(false);
  const isPlayingRef = useRef(false);
  const usingSynthRef = useRef(false);
  const startPlaybackRef = useRef<() => Promise<void>>(async () => {});

  isPlayingRef.current = isPlaying;
  usingSynthRef.current = usingSynth;

  const getEffectiveVolume = useCallback(
    (baseVol: number, currentMood: AudioMood): number => {
      const mult =
        currentMood === 'letter'
          ? config.audio.letterVolumeMultiplier
          : currentMood === 'finale'
            ? config.audio.finaleVolumeMultiplier
            : 1;
      return Math.max(0, Math.min(1, baseVol * mult));
    },
    [config.audio.finaleVolumeMultiplier, config.audio.letterVolumeMultiplier]
  );

  // HTMLAudioElement 볼륨 부드럽게 전환
  const rampHtmlAudioVolume = useCallback((el: HTMLAudioElement, target: number) => {
    if (fadeRafRef.current) cancelAnimationFrame(fadeRafRef.current);
    const start = el.volume;
    const startTime = performance.now();
    const duration = 700;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      el.volume = Math.max(0, Math.min(1, start + (target - start) * p));
      if (p < 1) {
        fadeRafRef.current = requestAnimationFrame(tick);
      }
    };
    fadeRafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.src = resolveAssetPath(config.audio.src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = config.audio.defaultVolume;

    const onError = () => {
      fileFailedRef.current = true;
      setUsingSynth(true);
    };

    // 일부 모바일 브라우저에서 loop 속성이 누락될 때를 대비한 무한 반복 보강
    const onEnded = () => {
      if (!suspendedForVideoRef.current) {
        audio.currentTime = 0;
        void audio.play().catch(() => {});
      }
    };

    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);
    audioElRef.current = audio;

    return () => {
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
      audio.src = '';
      if (fadeRafRef.current) cancelAnimationFrame(fadeRafRef.current);
      synthRef.current?.dispose();
    };
  }, [config.audio.defaultVolume, config.audio.src]);

  // 볼륨/무드/음소거 동기화
  useEffect(() => {
    const effective = isMuted ? 0 : getEffectiveVolume(volume, mood);
    if (usingSynth || fileFailedRef.current) {
      synthRef.current?.setMuted(isMuted);
      synthRef.current?.setVolume(getEffectiveVolume(volume, mood), 0.7);
    } else if (audioElRef.current) {
      audioElRef.current.muted = isMuted;
      rampHtmlAudioVolume(audioElRef.current, effective);
    }
  }, [volume, mood, isMuted, usingSynth, getEffectiveVolume, rampHtmlAudioVolume]);

  const startSynth = useCallback(async () => {
    if (!synthRef.current) {
      synthRef.current = new MusicBoxSynth();
    }
    setUsingSynth(true);
    synthRef.current.setMuted(isMuted);
    synthRef.current.setVolume(getEffectiveVolume(volume, mood), 0.5);
    await synthRef.current.start();
    setIsPlaying(true);
  }, [getEffectiveVolume, isMuted, mood, volume]);

  const startPlayback = useCallback(async () => {
    if (fileFailedRef.current || usingSynth) {
      await startSynth();
      return;
    }

    const audio = audioElRef.current;
    if (!audio) {
      await startSynth();
      return;
    }

    try {
      audio.volume = isMuted ? 0 : getEffectiveVolume(volume, mood);
      await audio.play();
      setIsPlaying(true);
    } catch {
      // 음원 파일이 없거나 디코딩 불가 시 Web Audio 오르골 신시사이저로 자연스럽게 전환
      fileFailedRef.current = true;
      await startSynth();
    }
  }, [getEffectiveVolume, isMuted, mood, startSynth, usingSynth, volume]);

  startPlaybackRef.current = startPlayback;

  const startOnInteraction = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void startPlayback();
  }, [startPlayback]);

  const togglePlay = useCallback(() => {
    startedRef.current = true;
    if (isPlaying) {
      if (usingSynth || fileFailedRef.current) {
        synthRef.current?.pause();
      } else {
        audioElRef.current?.pause();
      }
      setIsPlaying(false);
    } else {
      void startPlayback();
    }
  }, [isPlaying, startPlayback, usingSynth]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const setMood = useCallback((nextMood: AudioMood) => {
    setMoodState(nextMood);
  }, []);

  // 동영상 페이지 진입 시 배경음악 일시정지, 사진 페이지로 돌아오면 자동 재개
  // (ref 기반으로 참조를 고정해 불필요한 effect 재실행/깜빡임 방지)
  const setSuspendedForVideo = useCallback((suspended: boolean) => {
    if (suspended === suspendedForVideoRef.current) return;
    suspendedForVideoRef.current = suspended;

    if (suspended) {
      const currentlyPlaying = isPlayingRef.current;
      wasPlayingBeforeVideoRef.current = currentlyPlaying;
      if (currentlyPlaying) {
        if (usingSynthRef.current || fileFailedRef.current) {
          synthRef.current?.pause();
        } else {
          audioElRef.current?.pause();
        }
        isPlayingRef.current = false;
        setIsPlaying(false);
      }
    } else {
      if (wasPlayingBeforeVideoRef.current) {
        wasPlayingBeforeVideoRef.current = false;
        void startPlaybackRef.current();
      }
    }
  }, []);

  return (
    <AudioCtx.Provider
      value={{
        isPlaying,
        isMuted,
        volume,
        usingSynth,
        startOnInteraction,
        togglePlay,
        toggleMute,
        setVolume,
        setMood,
        setSuspendedForVideo,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
};

export function useAudio(): AudioContextValue {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return ctx;
}
