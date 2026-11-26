import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getSafeStoryConfig } from './config/story.config';
import { usePerformance } from './hooks/usePerformance';
import { AudioProvider } from './components/audio/MusicPlayer';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { MinimalControls } from './components/ui/MinimalControls';
import { Starfield } from './components/effects/Starfield';
import { Snowfall } from './components/effects/Snowfall';
import { FallingHearts } from './components/effects/FallingHearts';
import { IntroChapter } from './chapters/IntroChapter';
import { LoveCounterChapter } from './chapters/LoveCounterChapter';
import { MemoriesChapter } from './chapters/MemoriesChapter';
import { LoveReasonsChapter } from './chapters/LoveReasonsChapter';
import { LetterChapter } from './chapters/LetterChapter';
import { BirthdayChapter } from './chapters/BirthdayChapter';

type ChapterNumber = 1 | 2 | 3 | 4 | 5 | 6;

const TOTAL_CHAPTERS = 6;

/**
 * 챕터별로 서로 다른 영화 같은 장면 전환 애니메이션 프리셋
 */
function getChapterMotion(chapter: ChapterNumber, reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.35 },
    };
  }

  switch (chapter) {
    case 1:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, scale: 1.04 },
        transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 2:
      // 1 -> 2: 선물 상자 빛 속에서 서서히 떠오름
      return {
        initial: { opacity: 0, scale: 0.96, filter: 'brightness(1.35)' },
        animate: { opacity: 1, scale: 1, filter: 'brightness(1)' },
        exit: { opacity: 0, scale: 1.03 },
        transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 3:
      // 2 -> 3: 별빛이 모여 폴라로이드 앨범으로 전환
      return {
        initial: { opacity: 0, y: 24, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -26, scale: 0.95 },
        transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 4:
      // 3 -> 4: 사진이 흩어지며 하트 파티클로 전환
      return {
        initial: { opacity: 0, scale: 0.92 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, filter: 'brightness(1.25)' },
        transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 5:
      // 4 -> 5: 하트가 모여 따뜻한 빛으로 전환
      return {
        initial: { opacity: 0, filter: 'brightness(1.2)' },
        animate: { opacity: 1, filter: 'brightness(1)' },
        exit: { opacity: 0 },
        transition: { duration: 1.0, ease: [0.22, 1, 0.36, 1] as const },
      };
    case 6:
      // 5 -> 6: 편지 마지막 문장이 사라지고 생일 케이크 등장
      return {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] as const },
      };
  }
}

export const App: React.FC = () => {
  const config = useMemo(() => getSafeStoryConfig(), []);
  const perf = usePerformance(config.graphics.defaultQuality);

  const [chapter, setChapter] = useState<ChapterNumber>(1);
  const [isFinale, setIsFinale] = useState(false);
  const transitioningRef = useRef(false);

  // 연속 클릭으로 장면 전환이 중복 실행되지 않도록 가드
  const goToChapter = useCallback((next: ChapterNumber) => {
    if (transitioningRef.current) return;
    transitioningRef.current = true;
    if (next !== 6) setIsFinale(false);
    setChapter(next);
    window.setTimeout(() => {
      transitioningRef.current = false;
    }, 600);
  }, []);

  const handlePrev = useCallback(() => {
    if (chapter > 1) {
      goToChapter((chapter - 1) as ChapterNumber);
    }
  }, [chapter, goToChapter]);

  const handleRestart = useCallback(() => {
    goToChapter(1);
  }, [goToChapter]);

  const snowCount =
    perf.quality === 'high' ? config.graphics.snowCountHigh : config.graphics.snowCountLow;
  const heartCount =
    perf.quality === 'high' ? config.graphics.heartCountHigh : config.graphics.heartCountLow;

  const ambientIntensity = isFinale ? 'finale' : chapter === 5 ? 'gentle' : 'normal';
  const motionPreset = getChapterMotion(chapter, perf.reducedMotion);

  return (
    <ErrorBoundary>
      <AudioProvider config={config}>
        <main className="relative h-dvh w-full overflow-hidden bg-[#100B18] text-[#FFF5EF]">
          {/* 전역 별빛/보케, 눈, 분홍 하트 배경 엔진 */}
          <Starfield
            quality={perf.quality}
            reducedMotion={perf.reducedMotion}
            isPageVisible={perf.isPageVisible}
          />
          <Snowfall
            count={snowCount}
            quality={perf.quality}
            intensity={ambientIntensity}
            reducedMotion={perf.reducedMotion}
            isPageVisible={perf.isPageVisible}
          />
          <FallingHearts
            count={heartCount}
            quality={perf.quality}
            intensity={ambientIntensity}
            reducedMotion={perf.reducedMotion}
            isPageVisible={perf.isPageVisible}
          />

          {/* 몰입을 방해하지 않는 미니멀 상단 컨트롤 */}
          <MinimalControls
            currentChapter={chapter}
            totalChapters={TOTAL_CHAPTERS}
            onPrevChapter={handlePrev}
            onRestart={handleRestart}
            quality={perf.quality}
            onToggleQuality={perf.toggleQuality}
          />

          {/* 6개 시네마틱 챕터 전환 */}
          <AnimatePresence mode="wait">
            <motion.div
              key={chapter}
              initial={motionPreset.initial}
              animate={motionPreset.animate}
              exit={motionPreset.exit}
              transition={motionPreset.transition}
              className="h-full w-full"
            >
              {chapter === 1 && (
                <IntroChapter
                  config={config}
                  quality={perf.quality}
                  webglSupported={perf.webglSupported}
                  reducedMotion={perf.reducedMotion}
                  isPageVisible={perf.isPageVisible}
                  onComplete={() => goToChapter(2)}
                />
              )}
              {chapter === 2 && (
                <LoveCounterChapter
                  config={config}
                  reducedMotion={perf.reducedMotion}
                  onNext={() => goToChapter(3)}
                />
              )}
              {chapter === 3 && (
                <MemoriesChapter
                  config={config}
                  reducedMotion={perf.reducedMotion}
                  onNext={() => goToChapter(4)}
                />
              )}
              {chapter === 4 && (
                <LoveReasonsChapter
                  config={config}
                  quality={perf.quality}
                  webglSupported={perf.webglSupported}
                  reducedMotion={perf.reducedMotion}
                  isPageVisible={perf.isPageVisible}
                  onNext={() => goToChapter(5)}
                />
              )}
              {chapter === 5 && (
                <LetterChapter
                  config={config}
                  reducedMotion={perf.reducedMotion}
                  onComplete={() => goToChapter(6)}
                />
              )}
              {chapter === 6 && (
                <BirthdayChapter
                  config={config}
                  quality={perf.quality}
                  webglSupported={perf.webglSupported}
                  reducedMotion={perf.reducedMotion}
                  isPageVisible={perf.isPageVisible}
                  onReplayStory={() => goToChapter(1)}
                  onRereadLetter={() => goToChapter(5)}
                  onFinaleChange={setIsFinale}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </AudioProvider>
    </ErrorBoundary>
  );
};

export default App;
