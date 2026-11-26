import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { StoryConfig } from '../config/story.config';
import { useAudio } from '../components/audio/MusicPlayer';

interface LetterChapterProps {
  config: StoryConfig;
  reducedMotion: boolean;
  onComplete: () => void;
}

export const LetterChapter: React.FC<LetterChapterProps> = ({
  config,
  reducedMotion,
  onComplete,
}) => {
  const { setMood } = useAudio();
  const lines = config.letter.lines;
  const [lineIndex, setLineIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentLine = lines[lineIndex];
  const isLastLine = lineIndex >= lines.length - 1;

  // 편지 챕터 진입 시 음악 볼륨 부드럽게 낮춤
  useEffect(() => {
    setMood('letter');
    return () => {
      setMood('normal');
    };
  }, [setMood]);

  const advanceLine = useCallback(() => {
    if (lineIndex < lines.length - 1) {
      setLineIndex((prev) => prev + 1);
    } else {
      onComplete();
    }
  }, [lineIndex, lines.length, onComplete]);

  // 문장 길이에 따른 자동 진행 타이머
  useEffect(() => {
    if (isPaused || !currentLine) return;

    const autoDuration =
      currentLine.durationMs ??
      Math.max(
        config.letter.minDurationMs,
        config.letter.minDurationMs + currentLine.text.length * config.letter.msPerChar
      );

    const timer = window.setTimeout(() => {
      advanceLine();
    }, autoDuration);

    return () => window.clearTimeout(timer);
  }, [
    lineIndex,
    isPaused,
    currentLine,
    config.letter.minDurationMs,
    config.letter.msPerChar,
    advanceLine,
  ]);

  // 키보드 스페이스/엔터 지원
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        advanceLine();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceLine]);

  const handleRestartLetter = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLineIndex(0);
    setIsPaused(false);
  };

  const handleTogglePause = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused((prev) => !prev);
  };

  return (
    <section
      aria-label="챕터 5: 너에게 하고 싶은 이야기"
      onClick={advanceLine}
      data-testid="letter-stage"
      className="chapter-inset relative flex h-dvh w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-winter-night px-6 text-center select-none"
    >
      {/* 배경: 흐릿한 크리스마스트리 보케 실루엣 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-30 blur-2xl"
      >
        <div
          className="h-[340px] w-[220px]"
          style={{
            clipPath: 'polygon(50% 0%, 10% 100%, 90% 100%)',
            background:
              'linear-gradient(180deg, rgba(245,214,155,0.65) 0%, rgba(255,133,162,0.45) 55%, rgba(118,55,80,0.35) 100%)',
          }}
        />
      </div>

      {/* 상단 작은 라벨 */}
      <header className="relative z-20 mt-4">
        <p className="font-serif-en text-xs tracking-[0.3em] text-[#F5D69B]/85 uppercase">
          Chapter 05 · A Letter for {config.girlfriendNameEn}
        </p>
      </header>

      {/* 중앙 시네마틱 독백 텍스트 */}
      <div className="relative z-20 flex max-w-xl flex-1 items-center justify-center px-2">
        <AnimatePresence mode="wait">
          {currentLine && (
            <motion.p
              key={currentLine.id}
              data-testid="letter-line"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className={`font-serif-kr whitespace-pre-line leading-loose ${
                currentLine.isClosing
                  ? 'text-glow-gold text-xl text-[#F5D69B] sm:text-2xl'
                  : currentLine.emphasis
                    ? 'text-glow-pink text-2xl text-[#FFF5EF] sm:text-3xl'
                    : 'text-lg text-[#FFF5EF]/92 sm:text-2xl'
              }`}
            >
              {currentLine.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* 하단 미니멀 컨트롤 (일시정지 / 처음부터 다시 읽기 / 진행률) */}
      <div className="relative z-20 flex w-full max-w-xs flex-col items-center gap-3">
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF85A2] to-[#F5D69B] transition-all duration-500"
            style={{ width: `${((lineIndex + 1) / lines.length) * 100}%` }}
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleTogglePause}
            aria-label={isPaused ? '편지 자동 재생 재개' : '편지 자동 재생 일시정지'}
            data-testid="letter-pause-toggle"
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#160D20]/60 px-3.5 py-1.5 text-xs text-[#C9B6CB] backdrop-blur-md transition hover:border-[#F5D69B]/50 hover:text-[#FFF5EF]"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{isPaused ? '재생' : '일시정지'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestartLetter}
            aria-label="편지 처음부터 다시 읽기"
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#160D20]/60 px-3.5 py-1.5 text-xs text-[#C9B6CB] backdrop-blur-md transition hover:border-[#F5D69B]/50 hover:text-[#FFF5EF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>다시 읽기</span>
          </button>
        </div>

        <p className="text-[11px] tracking-wider text-[#C9B6CB]/65">
          {isLastLine ? '화면을 터치해 마지막 선물을 열어보세요' : '화면을 터치하면 다음 문장으로 넘어가요'}
        </p>
      </div>
    </section>
  );
};
