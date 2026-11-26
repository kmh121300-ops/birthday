import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';
import { StoryConfig } from '../config/story.config';
import { calculateLoveDuration, LoveDuration, padTwo } from '../utils/date';

interface LoveCounterChapterProps {
  config: StoryConfig;
  reducedMotion: boolean;
  onNext: () => void;
}

const FlipUnit: React.FC<{ value: string; label: string; reducedMotion: boolean }> = ({
  value,
  label,
  reducedMotion,
}) => {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-[#F5B6C8]/22 bg-[#160D20]/65 shadow-[0_10px_30px_rgba(10,5,18,0.55)] backdrop-blur-md sm:h-20 sm:w-20">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-en tabular-nums text-2xl font-medium text-[#FFF5EF] sm:text-3xl"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="mt-2 text-[11px] tracking-[0.18em] text-[#C9B6CB] uppercase sm:text-xs">
        {label}
      </span>
    </div>
  );
};

export const LoveCounterChapter: React.FC<LoveCounterChapterProps> = ({
  config,
  reducedMotion,
  onNext,
}) => {
  const [duration, setDuration] = useState<LoveDuration>(() =>
    calculateLoveDuration(config.anniversaryDate, new Date())
  );

  useEffect(() => {
    const update = () => {
      setDuration(calculateLoveDuration(config.anniversaryDate, new Date()));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [config.anniversaryDate]);

  return (
    <section
      aria-label="챕터 2: 우리가 함께한 시간"
      className="chapter-inset relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-pink-galaxy px-5 text-center"
    >
      {/* 배경: 분홍빛 은하수와 연결된 두 개의 별 */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 220"
        className="pointer-events-none absolute top-[14%] left-1/2 w-[320px] -translate-x-1/2 opacity-75 sm:w-[440px]"
      >
        <defs>
          <linearGradient id="constellationLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF85A2" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#F5D69B" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F5B6C8" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="starAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5EF" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FF85A2" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FF85A2" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* 두 별을 잇는 빛의 궤적 */}
        <path
          d="M 88 128 Q 200 42 312 104"
          fill="none"
          stroke="url(#constellationLine)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          opacity="0.7"
        />
        {/* 첫 번째 별 */}
        <circle cx="88" cy="128" r="22" fill="url(#starAura)" />
        <circle cx="88" cy="128" r="3.6" fill="#FFF5EF" />
        {/* 두 번째 별 */}
        <circle cx="312" cy="104" r="22" fill="url(#starAura)" />
        <circle cx="312" cy="104" r="3.6" fill="#F5D69B" />
        {/* 중앙 작은 하트 빛 */}
        <circle cx="200" cy="80" r="14" fill="url(#starAura)" opacity="0.55" />
      </svg>

      {/* 상단: 연애 시작일 문구 */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 mt-4"
      >
        <p className="font-serif-en text-xs tracking-[0.3em] text-[#F5D69B] uppercase">
          Chapter 02 · Our Time Together
        </p>
        <h1 className="font-serif-kr text-glow-gold mt-3 text-2xl font-normal tracking-wide text-[#FFF5EF] sm:text-3xl">
          {config.loveCounter.dateTitle}
        </h1>
        <p className="font-serif-kr mt-2 text-sm text-[#F5B6C8] sm:text-base">
          {config.loveCounter.subtitle}
        </p>
      </motion.div>

      {/* 중앙: D-Day 및 실시간 경과 카운터 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex flex-col items-center"
      >
        <div
          data-testid="dday-badge"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#F5D69B]/35 bg-[#763750]/35 px-5 py-2 backdrop-blur-md"
        >
          <Heart className="h-4 w-4 fill-[#FF85A2] text-[#FF85A2]" />
          <span className="font-serif-en tabular-nums text-lg tracking-[0.14em] text-[#FFF5EF] sm:text-xl">
            D + {duration.dDay.toLocaleString('ko-KR')}
          </span>
        </div>

        <div
          data-testid="realtime-counter"
          className="grid grid-cols-4 gap-2.5 sm:gap-4"
          aria-live="off"
        >
          <FlipUnit
            value={String(duration.elapsedDays)}
            label="Days"
            reducedMotion={reducedMotion}
          />
          <FlipUnit
            value={padTwo(duration.hours)}
            label="Hours"
            reducedMotion={reducedMotion}
          />
          <FlipUnit
            value={padTwo(duration.minutes)}
            label="Minutes"
            reducedMotion={reducedMotion}
          />
          <FlipUnit
            value={padTwo(duration.seconds)}
            label="Seconds"
            reducedMotion={reducedMotion}
          />
        </div>

        <p className="mt-4 text-[11px] tracking-[0.16em] text-[#C9B6CB]/75">
          Asia / Seoul · 함께 걸어온 모든 초
        </p>
      </motion.div>

      {/* 하단 문구 및 다음 버튼 */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex flex-col items-center"
      >
        <p className="font-serif-kr whitespace-pre-line text-base leading-relaxed text-[#FFF5EF]/90 sm:text-lg">
          {config.loveCounter.bottomMessage}
        </p>

        <button
          type="button"
          onClick={onNext}
          data-testid="counter-next-button"
          className="cinematic-btn mt-6 flex items-center gap-2.5 rounded-full px-7 py-3 text-sm tracking-wide text-[#FFF5EF] sm:text-base"
        >
          <span>{config.loveCounter.nextButtonLabel}</span>
          <ArrowRight className="h-4 w-4 text-[#F5D69B]" />
        </button>
      </motion.div>
    </section>
  );
};
