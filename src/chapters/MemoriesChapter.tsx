import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, Maximize2, X } from 'lucide-react';
import { MemoryPhoto, StoryConfig } from '../config/story.config';
import { resolveAssetPath } from '../utils/asset';

interface MemoriesChapterProps {
  config: StoryConfig;
  reducedMotion: boolean;
  onNext: () => void;
}

/**
 * 실제 사진이 아직 추가되지 않았을 때 표시되는 감성적인 플레이스홀더
 * (인터넷의 가짜 커플 이미지를 절대 사용하지 않음)
 */
const PoeticPhotoPlaceholder: React.FC<{ photo: MemoryPhoto }> = ({ photo }) => {
  const gradients = [
    'from-[#2E1635] via-[#763750] to-[#3B1B36]',
    'from-[#1E132B] via-[#5F2D49] to-[#2B1732]',
    'from-[#281533] via-[#84415D] to-[#24132C]',
    'from-[#1F1228] via-[#6B334E] to-[#381C38]',
  ];
  const bg = gradients[photo.id % gradients.length];

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${bg} p-5 text-center`}
    >
      {/* 은은한 보케 장식 */}
      <div className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-[#FF85A2]/25 blur-2xl" />
      <div className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-[#F5D69B]/20 blur-2xl" />

      <Heart className="h-7 w-7 text-[#F5B6C8]/80" />
      <p className="font-serif-en mt-3 text-xs tracking-[0.26em] text-[#F5D69B] uppercase">
        Memory {String(photo.id).padStart(2, '0')}
      </p>
      <p className="font-serif-en mt-1 text-lg italic text-[#FFF5EF]/95">{photo.moodLabel}</p>
      <p className="mt-3 max-w-[180px] text-[11px] leading-relaxed text-[#F5B6C8]/80">
        {photo.date}
      </p>
    </div>
  );
};

export const MemoriesChapter: React.FC<MemoriesChapterProps> = ({
  config,
  reducedMotion,
  onNext,
}) => {
  const photos = config.memories.photos;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [zoomedPhoto, setZoomedPhoto] = useState<MemoryPhoto | null>(null);

  const currentPhoto = photos[currentIndex];
  const isLast = currentIndex === photos.length - 1;

  // 다음 2장 사전 로딩
  useEffect(() => {
    const preloadIndices = [currentIndex + 1, currentIndex + 2].filter(
      (i) => i >= 0 && i < photos.length
    );
    preloadIndices.forEach((idx) => {
      const p = photos[idx];
      if (!failedImages[p.id]) {
        const img = new Image();
        img.src = resolveAssetPath(p.src);
      }
    });
  }, [currentIndex, photos, failedImages]);

  const goNext = useCallback(() => {
    if (currentIndex < photos.length - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, photos.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  // 키보드 방향키 및 ESC 지원
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (zoomedPhoto) {
        if (e.key === 'Escape') setZoomedPhoto(null);
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, zoomedPhoto]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      goPrev();
    }
  };

  const markImageFailed = (id: number) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const visibleStack = photos.slice(currentIndex + 1, currentIndex + 3);

  return (
    <section
      aria-label="챕터 3: 우리의 소중한 순간들"
      className="chapter-inset relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-winter-night px-4"
    >
      {/* 상단 문구 */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-20 mt-2 text-center"
      >
        <p className="font-serif-en text-xs tracking-[0.28em] text-[#F5D69B] uppercase">
          Chapter 03 · Polaroid Album
        </p>
        <h1 className="font-serif-kr mt-2 whitespace-pre-line text-lg font-normal leading-relaxed text-[#FFF5EF] sm:text-xl">
          {config.memories.headerMessage}
        </h1>
      </motion.header>

      {/* 중앙 폴라로이드 스택 */}
      <div className="relative z-20 flex w-full max-w-[330px] flex-1 flex-col items-center justify-center sm:max-w-[360px]">
        <div className="relative h-[375px] w-full sm:h-[415px]">
          {/* 뒤에 쌓여 있는 폴라로이드 카드들 */}
          {visibleStack.map((photo, stackIdx) => {
            const offset = stackIdx + 1;
            return (
              <div
                key={photo.id}
                aria-hidden="true"
                className="polaroid-paper pointer-events-none absolute inset-0 rounded-[4px] p-3.5 pb-12"
                style={{
                  transform: `translateY(${offset * 8}px) scale(${1 - offset * 0.04}) rotate(${photo.rotation}deg)`,
                  opacity: 0.82 - offset * 0.22,
                  zIndex: 10 - offset,
                }}
              >
                <div className="h-[250px] w-full overflow-hidden rounded-[2px] bg-[#1A1024] sm:h-[285px]">
                  <PoeticPhotoPlaceholder photo={photo} />
                </div>
              </div>
            );
          })}

          {/* 현재 활성 폴라로이드 카드 */}
          <AnimatePresence mode="popLayout" custom={direction}>
            <motion.article
              key={currentPhoto.id}
              custom={direction}
              data-testid="polaroid-card"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              onDragEnd={handleDragEnd}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction > 0 ? 110 : -110,
                      rotate: currentPhoto.rotation + direction * 6,
                      scale: 0.94,
                    }
              }
              animate={{
                opacity: 1,
                x: 0,
                rotate: currentPhoto.rotation,
                scale: 1,
              }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      x: direction > 0 ? -150 : 150,
                      rotate: currentPhoto.rotation - direction * 10,
                      scale: 0.92,
                    }
              }
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              whileDrag={{ scale: 1.02, cursor: 'grabbing' }}
              className="polaroid-paper absolute inset-0 z-20 flex cursor-grab flex-col rounded-[4px] p-3.5 pb-4 text-[#2C1C27] select-none"
            >
              {/* 사진 영역 (터치 시 확대) */}
              <button
                type="button"
                onClick={() => setZoomedPhoto(currentPhoto)}
                aria-label={`${currentPhoto.caption} 사진 크게 보기`}
                className="group relative h-[250px] w-full overflow-hidden rounded-[2px] bg-[#1A1024] text-left focus-visible:outline-2 focus-visible:outline-[#FF85A2] sm:h-[285px]"
              >
                {!failedImages[currentPhoto.id] ? (
                  <img
                    src={resolveAssetPath(currentPhoto.src)}
                    alt={`${currentPhoto.date} ${currentPhoto.caption}`}
                    loading="lazy"
                    onError={() => markImageFailed(currentPhoto.id)}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <PoeticPhotoPlaceholder photo={currentPhoto} />
                )}

                <span className="absolute right-2.5 bottom-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#100B18]/55 text-[#FFF5EF] opacity-80 backdrop-blur-sm transition group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>

              {/* 폴라로이드 하단 손글씨 영역 */}
              <div className="mt-3 flex flex-1 flex-col justify-between px-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-handwriting text-xl font-bold leading-tight text-[#3A2231] sm:text-2xl">
                    {currentPhoto.caption}
                  </h2>
                  <span className="font-serif-en shrink-0 text-xs tracking-wider text-[#763750]/85">
                    {currentPhoto.date}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5D4353]">
                  {currentPhoto.description}
                </p>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        {/* 스와이프 안내 및 이전/다음 컨트롤 */}
        <div className="mt-6 flex w-full items-center justify-between px-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            aria-label="이전 사진"
            data-testid="polaroid-prev"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5B6C8]/25 bg-[#160D20]/60 text-[#FFF5EF] transition hover:border-[#F5D69B]/60 disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center">
            <span
              data-testid="polaroid-counter"
              className="font-serif-en tabular-nums text-sm tracking-[0.22em] text-[#F5D69B]"
            >
              {String(currentIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
            <span className="mt-0.5 text-[11px] text-[#C9B6CB]/75">
              옆으로 넘기거나 사진을 눌러 확대해보세요
            </span>
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={isLast}
            aria-label="다음 사진"
            data-testid="polaroid-next"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5B6C8]/25 bg-[#160D20]/60 text-[#FFF5EF] transition hover:border-[#F5D69B]/60 disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 하단: 마지막 사진에서 다음 챕터 버튼 등장 */}
      <div className="relative z-20 flex h-14 flex-col items-center justify-center">
        {isLast ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={onNext}
            data-testid="memories-next-chapter"
            className="cinematic-btn flex items-center gap-2 rounded-full px-7 py-3 text-sm tracking-wide text-[#FFF5EF] sm:text-base"
          >
            <span>{config.memories.nextButtonLabel}</span>
            <ArrowRight className="h-4 w-4 text-[#F5D69B]" />
          </motion.button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="text-xs tracking-wider text-[#C9B6CB]/55 underline-offset-4 transition hover:text-[#F5B6C8] hover:underline"
          >
            다음 이야기로 건너뛰기
          </button>
        )}
      </div>

      {/* 확대 모달 (원본 비율 유지) */}
      <AnimatePresence>
        {zoomedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedPhoto(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${zoomedPhoto.caption} 확대 보기`}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0612]/92 p-5 backdrop-blur-lg"
          >
            <button
              type="button"
              onClick={() => setZoomedPhoto(null)}
              aria-label="확대 닫기"
              className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#FFF5EF]"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="polaroid-paper max-h-[84dvh] w-full max-w-md overflow-hidden rounded-[6px] p-4 text-[#2C1C27]"
            >
              <div className="flex max-h-[60dvh] w-full items-center justify-center overflow-hidden rounded-[2px] bg-[#160D20]">
                {!failedImages[zoomedPhoto.id] ? (
                  <img
                    src={resolveAssetPath(zoomedPhoto.src)}
                    alt={zoomedPhoto.caption}
                    className="max-h-[60dvh] w-auto object-contain"
                  />
                ) : (
                  <div className="h-72 w-full">
                    <PoeticPhotoPlaceholder photo={zoomedPhoto} />
                  </div>
                )}
              </div>
              <div className="mt-4 px-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-handwriting text-2xl font-bold text-[#3A2231]">
                    {zoomedPhoto.caption}
                  </h3>
                  <span className="font-serif-en text-xs text-[#763750]">{zoomedPhoto.date}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5D4353]">
                  {zoomedPhoto.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
