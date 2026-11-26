import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Flame, RotateCcw, Sparkles } from 'lucide-react';
import { GraphicsQuality, StoryConfig } from '../config/story.config';
import { getClampedDpr } from '../utils/webgl';
import { BirthdayCake, CakeCandleItem } from '../components/three/BirthdayCake';
import { Fireworks } from '../components/effects/Fireworks';
import { useAudio } from '../components/audio/MusicPlayer';

interface BirthdayChapterProps {
  config: StoryConfig;
  quality: GraphicsQuality;
  webglSupported: boolean;
  reducedMotion: boolean;
  isPageVisible: boolean;
  onReplayStory: () => void;
  onRereadLetter: () => void;
  onFinaleChange?: (isFinale: boolean) => void;
}

/**
 * WebGL 미지원 환경용 2D 인터랙티브 생일 케이크 대체 화면
 */
const FallbackBirthdayCake: React.FC<{
  candles: CakeCandleItem[];
  litMap: Record<string, boolean>;
  onExtinguish: (id: string) => void;
}> = ({ candles, litMap, onExtinguish }) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <div className="mb-2 flex items-end gap-3">
        {candles.map((c) => {
          const isLit = Boolean(litMap[c.id]);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onExtinguish(c.id)}
              disabled={!isLit}
              className="flex flex-col items-center gap-1 transition hover:scale-110"
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                  isLit
                    ? 'bg-[#F5D69B]/30 text-[#F5D69B] shadow-[0_0_16px_#F5D69B]'
                    : 'bg-white/5 text-[#C9B6CB]/30'
                }`}
              >
                <Flame className="h-4 w-4" />
              </span>
              <span className="flex h-10 w-6 items-center justify-center rounded-sm bg-gradient-to-b from-[#F5D69B] to-[#FF85A2] text-xs font-bold text-[#100B18]">
                {c.digit ?? ''}
              </span>
            </button>
          );
        })}
      </div>
      <div className="h-14 w-44 rounded-t-xl border border-[#F5B6C8]/40 bg-gradient-to-b from-[#FFF5EF] to-[#F5B6C8]" />
      <div className="h-16 w-60 rounded-t-xl border border-[#F5D69B]/40 bg-gradient-to-b from-[#FF85A2] to-[#763750]" />
      <div className="h-3 w-68 rounded-full bg-[#F5D69B]/80" />
    </div>
  );
};

export const BirthdayChapter: React.FC<BirthdayChapterProps> = ({
  config,
  quality,
  webglSupported,
  reducedMotion,
  isPageVisible,
  onReplayStory,
  onRereadLetter,
  onFinaleChange,
}) => {
  const { setMood } = useAudio();

  // 설정 파일 기반으로 숫자 촛불 + 일반 촛불 목록 생성
  const candles = useMemo<CakeCandleItem[]>(() => {
    const items: CakeCandleItem[] = [];
    const digits = config.birthday.candles.numberCandles;
    const spacing = 0.42;
    const startX = -((digits.length - 1) * spacing) / 2;

    digits.forEach((digit, idx) => {
      items.push({
        id: `num-${idx}-${digit}`,
        label: `숫자 ${digit} 촛불`,
        type: 'number',
        digit,
        position: [startX + idx * spacing, 0.95, 0.08],
      });
    });

    const regularCount = Math.max(0, config.birthday.candles.regularCandleCount);
    for (let i = 0; i < regularCount; i++) {
      const angle = (i / Math.max(1, regularCount)) * Math.PI * 2 + Math.PI / 4;
      const radius = 0.66;
      items.push({
        id: `reg-${i + 1}`,
        label: `촛불 ${i + 1}`,
        type: 'regular',
        position: [Math.cos(angle) * radius, 0.95, Math.sin(angle) * radius],
      });
    }
    return items;
  }, [config.birthday.candles.numberCandles, config.birthday.candles.regularCandleCount]);

  const [litMap, setLitMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    candles.forEach((c) => {
      initial[c.id] = true;
    });
    return initial;
  });

  const [phase, setPhase] = useState<'candles' | 'hush' | 'finale'>('candles');
  const [canvasFailed, setCanvasFailed] = useState(false);
  const timersRef = useRef<number[]>([]);

  const litCount = useMemo(
    () => candles.filter((c) => litMap[c.id]).length,
    [candles, litMap]
  );

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      setMood('normal');
      onFinaleChange?.(false);
    };
  }, [onFinaleChange, setMood]);

  // 모든 촛불이 꺼지면 어두워짐 -> 폭죽 & 최종 메시지 시퀀스 실행
  useEffect(() => {
    if (phase !== 'candles') return;
    if (candles.length > 0 && litCount === 0) {
      setPhase('hush');
      const hushDuration = reducedMotion ? 250 : 1050;
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('finale');
          setMood('finale');
          onFinaleChange?.(true);
        }, hushDuration)
      );
    }
  }, [litCount, candles.length, phase, reducedMotion, setMood, onFinaleChange]);

  const handleExtinguish = useCallback((id: string) => {
    setLitMap((prev) => {
      if (!prev[id]) return prev;
      return { ...prev, [id]: false };
    });
  }, []);

  const use3D = webglSupported && !canvasFailed;

  return (
    <section
      aria-label="챕터 6: Happy Birthday, Daeun"
      className="chapter-inset relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-winter-night px-4 text-center"
    >
      {/* 최종 폭죽 엔진 */}
      <Fireworks
        active={phase === 'finale'}
        quality={quality}
        reducedMotion={reducedMotion}
        isPageVisible={isPageVisible}
      />

      {/* 촛불 단계 */}
      <AnimatePresence mode="wait">
        {phase !== 'finale' && (
          <motion.div
            key="cake-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 'hush' ? 0.15 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            className="relative z-20 flex h-full w-full flex-col items-center justify-between"
          >
            {/* 상단 문구 */}
            <header className="mt-2">
              <p className="font-serif-en text-xs tracking-[0.3em] text-[#F5D69B] uppercase">
                Chapter 06 · Make a Wish
              </p>
              <h1 className="font-serif-kr text-glow-pink mt-2 text-2xl font-normal text-[#FFF5EF] sm:text-3xl">
                {config.birthday.promptTitle}
              </h1>
              <p className="mt-1.5 text-sm text-[#F5B6C8]">
                {config.birthday.promptSubtitle}
              </p>
            </header>

            {/* 3D 생일 케이크 */}
            <div className="relative flex w-full flex-1 items-center justify-center">
              {use3D ? (
                <div className="h-full w-full max-w-lg">
                  <Canvas
                    dpr={getClampedDpr(quality)}
                    camera={{ position: [0, 1.8, 6.6], fov: 42 }}
                    frameloop={isPageVisible ? 'always' : 'demand'}
                    gl={{ antialias: quality === 'high', alpha: true }}
                    onCreated={({ gl }) => {
                      gl.domElement.addEventListener('webglcontextlost', (e) => {
                        e.preventDefault();
                        setCanvasFailed(true);
                      });
                    }}
                  >
                    <ambientLight intensity={0.62} color="#F5B6C8" />
                    <directionalLight position={[4, 6, 5]} intensity={1.15} color="#FFF5EF" />
                    <pointLight position={[-3, 2, 3]} intensity={1.3} color="#FF85A2" />
                    <Suspense fallback={null}>
                      <BirthdayCake
                        candles={candles}
                        litMap={litMap}
                        onExtinguish={handleExtinguish}
                        reducedMotion={reducedMotion}
                      />
                    </Suspense>
                  </Canvas>
                </div>
              ) : (
                <FallbackBirthdayCake
                  candles={candles}
                  litMap={litMap}
                  onExtinguish={handleExtinguish}
                />
              )}
            </div>

            {/* 하단: 모바일/접근성 겸용 촛불 끄기 버튼 및 남은 촛불 표시 */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {candles.map((candle, idx) => {
                  const isLit = Boolean(litMap[candle.id]);
                  return (
                    <button
                      key={candle.id}
                      type="button"
                      data-testid={`candle-button-${idx + 1}`}
                      onClick={() => handleExtinguish(candle.id)}
                      disabled={!isLit}
                      aria-label={`${candle.label} 끄기`}
                      className={`flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-full border px-3 text-xs transition-all duration-300 ${
                        isLit
                          ? 'border-[#F5D69B]/60 bg-[#763750]/45 text-[#FFF5EF] shadow-[0_0_16px_rgba(245,214,155,0.3)] hover:border-[#F5D69B]'
                          : 'border-white/10 bg-white/5 text-[#C9B6CB]/45'
                      }`}
                    >
                      <Flame
                        className={`h-3.5 w-3.5 ${
                          isLit ? 'fill-[#F5D69B] text-[#F5D69B]' : 'text-[#C9B6CB]/35'
                        }`}
                      />
                      <span>{candle.digit ?? `초 ${idx - config.birthday.candles.numberCandles.length + 1}`}</span>
                    </button>
                  );
                })}
              </div>
              <p
                data-testid="candles-remaining"
                className="text-xs tracking-[0.18em] text-[#C9B6CB]"
              >
                {litCount > 0 ? `남은 촛불 ${litCount}개 · 촛불을 터치해 꺼주세요` : '소원이 이루어질 거예요…'}
              </p>
            </div>
          </motion.div>
        )}

        {/* 최종 폭죽 & 생일 축하 엔딩 */}
        {phase === 'finale' && (
          <motion.div
            key="finale-stage"
            data-testid="finale-screen"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-30 flex h-full w-full flex-col items-center justify-center px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.25 }}
              className="flex flex-col items-center"
            >
              <Sparkles className="h-6 w-6 text-[#F5D69B]" />

              <p className="font-serif-en text-glow-gold mt-4 text-xl tracking-[0.26em] text-[#F5D69B] sm:text-2xl">
                {config.birthday.finalMessage.headline}
              </p>

              <h1 className="font-serif-en text-glow-pink mt-2 text-5xl font-medium tracking-[0.22em] text-[#FFF5EF] sm:text-7xl">
                {config.birthday.finalMessage.name}
              </h1>

              <p className="font-serif-en mt-3 text-base tracking-[0.34em] text-[#F5B6C8] sm:text-lg">
                {config.birthday.finalMessage.birthDateFormatted}
              </p>

              <div className="my-7 h-px w-20 bg-gradient-to-r from-transparent via-[#F5D69B]/70 to-transparent" />

              <p className="font-serif-kr text-lg leading-relaxed text-[#FFF5EF]/95 sm:text-xl">
                {config.birthday.finalMessage.wishLine}
              </p>
              <p className="font-serif-kr text-glow-pink mt-2 text-xl text-[#FF85A2] sm:text-2xl">
                {config.birthday.finalMessage.loveLine}
              </p>

              {/* 엔딩 버튼 (자동으로 돌아가지 않고 사용자가 원하는 만큼 머무름) */}
              <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={onReplayStory}
                  data-testid="replay-story-button"
                  className="cinematic-btn flex items-center gap-2 rounded-full px-7 py-3 text-sm tracking-wide text-[#FFF5EF]"
                >
                  <RotateCcw className="h-4 w-4 text-[#F5D69B]" />
                  <span>{config.birthday.replayStoryLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={onRereadLetter}
                  data-testid="reread-letter-button"
                  className="flex items-center gap-2 rounded-full border border-[#F5B6C8]/30 bg-[#160D20]/65 px-7 py-3 text-sm tracking-wide text-[#F5B6C8] backdrop-blur-md transition hover:border-[#F5D69B]/60 hover:text-[#FFF5EF]"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>{config.birthday.rereadLetterLabel}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
