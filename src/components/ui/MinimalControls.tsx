import React, { useState } from 'react';
import {
  ChevronLeft,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GraphicsQuality } from '../../config/story.config';
import { useAudio } from '../audio/MusicPlayer';

interface MinimalControlsProps {
  currentChapter: number;
  totalChapters: number;
  onPrevChapter: () => void;
  onRestart: () => void;
  quality: GraphicsQuality;
  onToggleQuality: () => void;
}

export const MinimalControls: React.FC<MinimalControlsProps> = ({
  currentChapter,
  totalChapters,
  onPrevChapter,
  onRestart,
  quality,
  onToggleQuality,
}) => {
  const { isPlaying, isMuted, volume, togglePlay, toggleMute, setVolume } = useAudio();
  const [showVolume, setShowVolume] = useState(false);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 safe-top sm:px-6">
      {/* 좌측: 이전 챕터 / 처음부터 + 미니멀 챕터 도트 */}
      <div className="pointer-events-auto flex items-center gap-2">
        {currentChapter > 1 && (
          <button
            type="button"
            onClick={onPrevChapter}
            aria-label="이전 장면으로 돌아가기"
            title="이전 장면"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5B6C8]/20 bg-[#160D20]/55 text-[#FFF5EF]/80 backdrop-blur-md transition hover:border-[#F5D69B]/50 hover:text-[#FFF5EF]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {currentChapter > 1 && (
          <button
            type="button"
            onClick={onRestart}
            aria-label="처음부터 다시 보기"
            title="처음부터 다시 보기"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5B6C8]/20 bg-[#160D20]/55 text-[#FFF5EF]/75 backdrop-blur-md transition hover:border-[#F5D69B]/50 hover:text-[#FFF5EF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}

        <div
          className="ml-1 flex items-center gap-1.5 rounded-full border border-white/10 bg-[#160D20]/40 px-2.5 py-1.5 backdrop-blur-md"
          aria-label={`현재 ${currentChapter}번째 장면, 총 ${totalChapters}개 장면`}
        >
          {Array.from({ length: totalChapters }, (_, idx) => {
            const step = idx + 1;
            const isActive = step === currentChapter;
            const isPassed = step < currentChapter;
            return (
              <span
                key={step}
                className={`block rounded-full transition-all duration-500 ${
                  isActive
                    ? 'h-1.5 w-4 bg-[#F5D69B] shadow-[0_0_8px_rgba(245,214,155,0.8)]'
                    : isPassed
                      ? 'h-1.5 w-1.5 bg-[#FF85A2]/75'
                      : 'h-1.5 w-1.5 bg-[#C9B6CB]/30'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* 우측: 그래픽 품질 토글 + 오르골 음악 컨트롤 */}
      <div className="pointer-events-auto relative flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleQuality}
          aria-label={`그래픽 품질 전환 (현재 ${quality === 'high' ? '고품질' : '저사양'} 모드)`}
          title={quality === 'high' ? '고품질 모드 (클릭 시 저사양 전환)' : '저사양 모드 (클릭 시 고품질 전환)'}
          className="flex h-9 items-center gap-1 rounded-full border border-[#F5B6C8]/20 bg-[#160D20]/55 px-2.5 text-[11px] tracking-wider text-[#F5B6C8] backdrop-blur-md transition hover:border-[#F5D69B]/50 hover:text-[#FFF5EF]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="uppercase">{quality === 'high' ? 'HD' : 'Lite'}</span>
        </button>

        <div className="flex items-center rounded-full border border-[#F5B6C8]/20 bg-[#160D20]/55 p-0.5 backdrop-blur-md">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? '배경음악 일시정지' : '배경음악 재생'}
            title={isPlaying ? '일시정지' : '재생'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF5EF]/85 transition hover:text-[#F5D69B]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              toggleMute();
            }}
            onMouseEnter={() => setShowVolume(true)}
            onFocus={() => setShowVolume(true)}
            aria-label={isMuted ? '음소거 해제' : '음소거'}
            title={isMuted ? '음소거 해제' : '음소거'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF5EF]/85 transition hover:text-[#F5D69B]"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5 text-[#C9B6CB]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {showVolume && (
          <div
            onMouseLeave={() => setShowVolume(false)}
            className="absolute right-0 top-11 flex items-center gap-2 rounded-full border border-[#F5B6C8]/25 bg-[#160D20]/90 px-3 py-2 shadow-xl backdrop-blur-md"
          >
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="배경음악 볼륨 조절"
              className="h-1 w-20 accent-[#FF85A2]"
            />
          </div>
        )}
      </div>
    </div>
  );
};
