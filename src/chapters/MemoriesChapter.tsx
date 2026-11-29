import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Film, Heart, Maximize2, X } from 'lucide-react';
import { MemoryMediaItem, MemoryPhoto, StoryConfig } from '../config/story.config';
import { resolveAssetPath } from '../utils/asset';
import { useAudio } from '../components/audio/MusicPlayer';

interface MemoriesChapterProps {
  config: StoryConfig;
  reducedMotion: boolean;
  onNext: () => void;
}

function getMediaItems(photo: MemoryPhoto): MemoryMediaItem[] {
  if (photo.media && photo.media.length > 0) return photo.media;
  const isVideo = /\.(mp4|webm|mov)$/i.test(photo.src);
  return [{ src: photo.src, type: isVideo ? 'video' : 'image' }];
}

/**
 * 실제 파일이 없을 때 표시되는 감성적인 플레이스홀더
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
      <div className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-[#FF85A2]/25 blur-2xl" />
      <div className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-[#F5D69B]/20 blur-2xl" />

      <Heart className="h-7 w-7 text-[#F5B6C8]/80" />
      <p className="font-serif-en mt-3 text-xs tracking-[0.26em] text-[#F5D69B] uppercase">
        Memory {String(photo.id).padStart(2, '0')}
      </p>
      <p className="mt-2 text-[11px] tracking-wider text-[#F5B6C8]/80">{photo.date}</p>
    </div>
  );
};

/**
 * 폴라로이드 카드 내 동영상 재생 컴포넌트
 * - 소리 포함 자동 재생을 시도하고, 브라우저 정책상 차단되면 무음으로 안전하게 재생합니다.
 * - 확대 모달이 열리면 소리가 겹치지 않도록 카드 동영상을 일시정지합니다.
 */
const PolaroidVideo: React.FC<{
  src: string;
  pausedByZoom: boolean;
  onError: () => void;
}> = ({ src, pausedByZoom, onError }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (pausedByZoom) {
      el.pause();
      return;
    }

    el.muted = false;
    void el.play().catch(() => {
      // 모바일 자동재생 정책상 유음 재생이 막힌 경우 무음으로 폴백
      if (videoRef.current) {
        videoRef.current.muted = true;
        void videoRef.current.play().catch(() => {});
      }
    });
  }, [src, pausedByZoom]);

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay
      loop
      playsInline
      preload="auto"
      onError={onError}
      className="h-full w-full object-cover"
    />
  );
};

interface ZoomState {
  photo: MemoryPhoto;
  mediaIndex: number;
}

export const MemoriesChapter: React.FC<MemoriesChapterProps> = ({
  config,
  reducedMotion,
  onNext,
}) => {
  const { setSuspendedForVideo } = useAudio();
  const photos = config.memories.photos;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [zoomState, setZoomState] = useState<ZoomState | null>(null);

  const currentPhoto = photos[currentIndex];
  const currentMedia = getMediaItems(currentPhoto);
  const isLast = currentIndex === photos.length - 1;
  const hasVideoOnCurrentPage = currentMedia.some((m) => m.type === 'video');

  // 동영상이 있는 페이지에서는 배경음악을 자동 일시정지, 사진 페이지로 넘기면 자동 재개
  useEffect(() => {
    setSuspendedForVideo(hasVideoOnCurrentPage);
  }, [hasVideoOnCurrentPage, setSuspendedForVideo]);

  useEffect(() => {
    return () => {
      setSuspendedForVideo(false);
    };
  }, [setSuspendedForVideo]);

  // 다음 2페이지의 이미지 사전 로딩
  useEffect(() => {
    const preloadIndices = [currentIndex + 1, currentIndex + 2].filter(
      (i) => i >= 0 && i < photos.length
    );
    preloadIndices.forEach((idx) => {
      const items = getMediaItems(photos[idx]);
      items.forEach((item) => {
        if (item.type === 'image' && !failedSrcs[item.src]) {
          const img = new Image();
          img.src = resolveAssetPath(item.src);
        }
      });
    });
  }, [currentIndex, photos, failedSrcs]);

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
      if (zoomState) {
        const items = getMediaItems(zoomState.photo);
        if (e.key === 'Escape') setZoomState(null);
        if (e.key === 'ArrowRight' && zoomState.mediaIndex < items.length - 1) {
          setZoomState({ ...zoomState, mediaIndex: zoomState.mediaIndex + 1 });
        }
        if (e.key === 'ArrowLeft' && zoomState.mediaIndex > 0) {
          setZoomState({ ...zoomState, mediaIndex: zoomState.mediaIndex - 1 });
        }
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, zoomState]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      goPrev();
    }
  };

  const markFailed = (src: string) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const visibleStack = photos.slice(currentIndex + 1, currentIndex + 3);
  const hasBottomText = Boolean(currentPhoto.caption.trim() || currentPhoto.description.trim());

  const renderMediaTile = (
    item: MemoryMediaItem,
    mediaIdx: number,
    extraClass = ''
  ) => {
    const resolved = resolveAssetPath(item.src);
    const isFailed = Boolean(failedSrcs[item.src]);

    return (
      <button
        key={item.src}
        type="button"
        onClick={() => setZoomState({ photo: currentPhoto, mediaIndex: mediaIdx })}
        aria-label={`${currentPhoto.date} ${mediaIdx + 1}번째 추억 크게 보기`}
        className={`group relative h-full w-full overflow-hidden bg-[#1A1024] text-left focus-visible:outline-2 focus-visible:outline-[#FF85A2] ${extraClass}`}
      >
        {isFailed ? (
          <PoeticPhotoPlaceholder photo={currentPhoto} />
        ) : item.type === 'video' ? (
          <>
            <PolaroidVideo
              src={resolved}
              pausedByZoom={Boolean(zoomState)}
              onError={() => markFailed(item.src)}
            />
            <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-[#100B18]/65 px-2 py-0.5 text-[10px] tracking-wider text-[#F5D69B] backdrop-blur-sm">
              <Film className="h-3 w-3" />
              <span>VIDEO</span>
            </span>
          </>
        ) : (
          <img
            src={resolved}
            alt={`${currentPhoto.date} 추억 ${mediaIdx + 1}`}
            loading="lazy"
            onError={() => markFailed(item.src)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        )}

        <span className="absolute right-2 bottom-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#100B18]/50 text-[#FFF5EF] opacity-75 backdrop-blur-sm transition group-hover:opacity-100">
          <Maximize2 className="h-3 w-3" />
        </span>
      </button>
    );
  };

  const renderCollage = (items: MemoryMediaItem[]) => {
    if (items.length === 1) {
      return <div className="h-full w-full">{renderMediaTile(items[0], 0)}</div>;
    }
    if (items.length === 2) {
      return (
        <div className="grid h-full w-full grid-cols-2 gap-[3px] bg-[#F5ECE2]">
          {items.map((item, idx) => renderMediaTile(item, idx))}
        </div>
      );
    }
    if (items.length === 3) {
      return (
        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-[3px] bg-[#F5ECE2]">
          {renderMediaTile(items[0], 0, 'col-span-2')}
          {renderMediaTile(items[1], 1)}
          {renderMediaTile(items[2], 2)}
        </div>
      );
    }
    // 4컷 (2x2 인생네컷 폴라로이드)
    return (
      <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-[3px] bg-[#F5ECE2]">
        {items.slice(0, 4).map((item, idx) => renderMediaTile(item, idx))}
      </div>
    );
  };

  const zoomItems = zoomState ? getMediaItems(zoomState.photo) : [];
  const activeZoomItem = zoomState ? zoomItems[zoomState.mediaIndex] : null;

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
        className="relative z-20 mt-1 text-center"
      >
        <p className="font-serif-en text-xs tracking-[0.28em] text-[#F5D69B] uppercase">
          Chapter 03 · Polaroid Album
        </p>
        <h1 className="font-serif-kr mt-1.5 whitespace-pre-line text-lg font-normal leading-relaxed text-[#FFF5EF] sm:text-xl">
          {config.memories.headerMessage}
        </h1>
      </motion.header>

      {/* 중앙 폴라로이드 스택 */}
      <div className="relative z-20 flex w-full max-w-[335px] flex-1 flex-col items-center justify-center sm:max-w-[375px]">
        <div className="relative h-[385px] w-full sm:h-[425px]">
          {/* 뒤에 쌓여 있는 폴라로이드 카드들 */}
          {visibleStack.map((photo, stackIdx) => {
            const offset = stackIdx + 1;
            return (
              <div
                key={photo.id}
                aria-hidden="true"
                className="polaroid-paper pointer-events-none absolute inset-0 rounded-[4px] p-3.5"
                style={{
                  transform: `translateY(${offset * 8}px) scale(${1 - offset * 0.04}) rotate(${photo.rotation}deg)`,
                  opacity: 0.82 - offset * 0.22,
                  zIndex: 10 - offset,
                }}
              >
                <div className="mb-2 h-4" />
                <div className="h-[275px] w-full overflow-hidden rounded-[2px] bg-[#1A1024] sm:h-[310px]">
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
              className="polaroid-paper absolute inset-0 z-20 flex cursor-grab flex-col rounded-[4px] px-3.5 pt-2.5 pb-4 text-[#2C1C27] select-none"
            >
              {/* 상단 아이보리 여백: 촬영 날짜 */}
              <div className="mb-2 flex items-center justify-between px-0.5">
                <span className="font-serif-en text-sm font-medium tracking-[0.18em] text-[#763750]">
                  {currentPhoto.date}
                </span>
                {currentMedia.length > 1 && (
                  <span className="font-serif-en text-[11px] tracking-[0.16em] text-[#763750]/65">
                    {currentMedia.length} CUTS
                  </span>
                )}
              </div>

              {/* 사진 / 콜라주 / 동영상 영역 */}
              <div className="h-[275px] w-full overflow-hidden rounded-[2px] bg-[#1A1024] sm:h-[310px]">
                {renderCollage(currentMedia)}
              </div>

              {/* 하단 아이보리 여백 (문구가 있으면 손글씨 표시, 비어 있으면 감성 미니멀 여백) */}
              <div className="mt-3 flex flex-1 flex-col justify-center px-1">
                {hasBottomText ? (
                  <>
                    {currentPhoto.caption && (
                      <h2 className="font-handwriting text-xl font-bold leading-tight text-[#3A2231] sm:text-2xl">
                        {currentPhoto.caption}
                      </h2>
                    )}
                    {currentPhoto.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5D4353]">
                        {currentPhoto.description}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-between text-[#763750]/45">
                    <span className="font-serif-en text-[11px] tracking-[0.26em] uppercase">
                      No. {String(currentPhoto.id).padStart(2, '0')}
                    </span>
                    <Heart className="h-3.5 w-3.5 fill-[#FF85A2]/35 text-[#FF85A2]/60" />
                  </div>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        {/* 스와이프 안내 및 이전/다음 컨트롤 */}
        <div className="mt-5 flex w-full items-center justify-between px-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            aria-label="이전 추억"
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
              옆으로 넘기거나 사진을 눌러 크게 보세요
            </span>
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={isLast}
            aria-label="다음 추억"
            data-testid="polaroid-next"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5B6C8]/25 bg-[#160D20]/60 text-[#FFF5EF] transition hover:border-[#F5D69B]/60 disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 하단: 마지막 사진에서 다음 챕터 버튼 등장 */}
      <div className="relative z-20 flex h-12 flex-col items-center justify-center">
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

      {/* 확대 라이트박스 (원본 비율 유지 + 같은 날 여러 컷 넘겨보기) */}
      <AnimatePresence>
        {zoomState && activeZoomItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomState(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${zoomState.photo.date} 확대 보기`}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0612]/94 p-4 backdrop-blur-lg"
          >
            <button
              type="button"
              onClick={() => setZoomState(null)}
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
              className="polaroid-paper flex max-h-[86dvh] w-full max-w-md flex-col overflow-hidden rounded-[6px] p-3.5 text-[#2C1C27]"
            >
              {/* 상단 날짜 및 컷 번호 */}
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="font-serif-en text-sm font-medium tracking-[0.18em] text-[#763750]">
                  {zoomState.photo.date}
                </span>
                {zoomItems.length > 1 && (
                  <span className="font-serif-en text-xs tracking-[0.18em] text-[#763750]/75">
                    {zoomState.mediaIndex + 1} / {zoomItems.length}
                  </span>
                )}
              </div>

              {/* 원본 비율 미디어 */}
              <div className="relative flex max-h-[64dvh] w-full items-center justify-center overflow-hidden rounded-[2px] bg-[#160D20]">
                {failedSrcs[activeZoomItem.src] ? (
                  <div className="h-72 w-full">
                    <PoeticPhotoPlaceholder photo={zoomState.photo} />
                  </div>
                ) : activeZoomItem.type === 'video' ? (
                  <video
                    key={activeZoomItem.src}
                    src={resolveAssetPath(activeZoomItem.src)}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="max-h-[64dvh] w-auto object-contain"
                  />
                ) : (
                  <img
                    key={activeZoomItem.src}
                    src={resolveAssetPath(activeZoomItem.src)}
                    alt={`${zoomState.photo.date} 확대`}
                    className="max-h-[64dvh] w-auto object-contain"
                  />
                )}

                {zoomItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      disabled={zoomState.mediaIndex === 0}
                      onClick={() =>
                        setZoomState({
                          ...zoomState,
                          mediaIndex: Math.max(0, zoomState.mediaIndex - 1),
                        })
                      }
                      aria-label="이전 컷"
                      className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#100B18]/65 text-[#FFF5EF] disabled:opacity-25"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      disabled={zoomState.mediaIndex === zoomItems.length - 1}
                      onClick={() =>
                        setZoomState({
                          ...zoomState,
                          mediaIndex: Math.min(zoomItems.length - 1, zoomState.mediaIndex + 1),
                        })
                      }
                      aria-label="다음 컷"
                      className="absolute right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#100B18]/65 text-[#FFF5EF] disabled:opacity-25"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {(zoomState.photo.caption || zoomState.photo.description) && (
                <div className="mt-3 px-1">
                  {zoomState.photo.caption && (
                    <h3 className="font-handwriting text-2xl font-bold text-[#3A2231]">
                      {zoomState.photo.caption}
                    </h3>
                  )}
                  {zoomState.photo.description && (
                    <p className="mt-1 text-sm leading-relaxed text-[#5D4353]">
                      {zoomState.photo.description}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
