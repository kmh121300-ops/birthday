import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { Gift, Sparkles } from 'lucide-react';
import { GraphicsQuality, StoryConfig } from '../config/story.config';
import { getClampedDpr } from '../utils/webgl';
import { ParticleTree } from '../components/three/ParticleTree';
import { GiftBox } from '../components/three/GiftBox';
import { useAudio } from '../components/audio/MusicPlayer';

interface IntroChapterProps {
  config: StoryConfig;
  quality: GraphicsQuality;
  webglSupported: boolean;
  reducedMotion: boolean;
  isPageVisible: boolean;
  onComplete: () => void;
}

/**
 * WebGL 미지원 또는 초기화 실패 시 표시되는 감성적인 대체 크리스마스트리
 */
const FallbackParticleTree: React.FC<{ onOpen: () => void; isOpening: boolean }> = ({
  onOpen,
  isOpening,
}) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <svg
        viewBox="0 0 260 320"
        className="h-64 w-56 drop-shadow-[0_0_24px_rgba(255,133,162,0.45)] sm:h-72 sm:w-64"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5EF" />
            <stop offset="50%" stopColor="#F5D69B" />
            <stop offset="100%" stopColor="rgba(245,214,155,0)" />
          </radialGradient>
        </defs>
        <circle cx="130" cy="34" r="24" fill="url(#starGlow)" opacity="0.7" />
        <polygon
          points="130,14 135,28 150,28 138,37 142,51 130,42 118,51 122,37 110,28 125,28"
          fill="#F5D69B"
        />
        {Array.from({ length: 130 }, (_, i) => {
          const t = i / 130;
          const y = 52 + t * 220;
          const maxW = t * 102;
          const angle = i * 2.399;
          const x = 130 + Math.cos(angle) * maxW * (0.35 + 0.65 * ((i * 7) % 10) / 10);
          const color = i % 4 === 0 ? '#F5D69B' : i % 3 === 0 ? '#FFF5EF' : '#FF85A2';
          const r = 1.4 + (i % 3) * 0.9;
          return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.65 + (i % 4) * 0.08} />;
        })}
      </svg>

      <button
        type="button"
        onClick={onOpen}
        disabled={isOpening}
        aria-label="선물 상자 열기"
        className="animate-soft-float group relative mt-2 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#F5D69B]/50 bg-gradient-to-br from-[#FF85A2] to-[#763750] shadow-[0_0_32px_rgba(255,133,162,0.45)] transition hover:scale-105"
      >
        <Gift className="h-9 w-9 text-[#FFF5EF]" />
      </button>
    </div>
  );
};

export const IntroChapter: React.FC<IntroChapterProps> = ({
  config,
  quality,
  webglSupported,
  reducedMotion,
  isPageVisible,
  onComplete,
}) => {
  const { startOnInteraction } = useAudio();
  const [isOpening, setIsOpening] = useState(false);
  const [showLightVeil, setShowLightVeil] = useState(false);
  const [canvasFailed, setCanvasFailed] = useState(false);
  const completedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const handleOpenGift = useCallback(() => {
    if (isOpening || completedRef.current) return;
    startOnInteraction();
    setIsOpening(true);

    const lightDelay = reducedMotion ? 180 : 1250;
    const nextDelay = reducedMotion ? 450 : 2150;

    timersRef.current.push(
      window.setTimeout(() => {
        setShowLightVeil(true);
      }, lightDelay)
    );

    timersRef.current.push(
      window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete();
        }
      }, nextDelay)
    );
  }, [isOpening, onComplete, reducedMotion, startOnInteraction]);

  const treeParticles =
    quality === 'high' ? config.graphics.treeParticlesHigh : config.graphics.treeParticlesLow;
  const use3D = webglSupported && !canvasFailed;

  return (
    <section
      aria-label="챕터 1: 너를 위한 특별한 선물"
      className="relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-winter-night px-4"
    >
      {/* 3D 크리스마스트리 + 선물 상자 캔버스 */}
      <div className="absolute inset-0 z-10">
        {use3D ? (
          <Canvas
            dpr={getClampedDpr(quality)}
            camera={{ position: [0, 0.15, 7.6], fov: 45 }}
            frameloop={isPageVisible ? 'always' : 'demand'}
            gl={{ antialias: quality === 'high', alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setCanvasFailed(true);
              });
            }}
          >
            <ambientLight intensity={0.55} color="#F5B6C8" />
            <directionalLight position={[3, 6, 4]} intensity={1.1} color="#FFF5EF" />
            <directionalLight position={[-4, 2, -3]} intensity={0.7} color="#FF85A2" />
            <Suspense fallback={null}>
              <ParticleTree
                particleCount={treeParticles}
                isOpening={isOpening}
                reducedMotion={reducedMotion}
              />
              <GiftBox
                isOpening={isOpening}
                onOpen={handleOpenGift}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FallbackParticleTree onOpen={handleOpenGift} isOpening={isOpening} />
          </div>
        )}
      </div>

      {/* 상단 문구 */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: isOpening ? 0 : 1, y: 0 }}
        transition={{ duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none relative z-20 mt-14 text-center sm:mt-16"
      >
        <p className="font-serif-en text-glow-gold text-base tracking-[0.26em] text-[#F5D69B] sm:text-lg">
          {config.intro.topSubtitle}
        </p>
      </motion.header>

      {/* 하단 문구 & 선물 상자 열기 버튼 */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: isOpening ? 0 : 1, y: 0 }}
        transition={{ duration: 1.2, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 mb-4 flex flex-col items-center text-center safe-bottom sm:mb-8"
      >
        <h1 className="font-serif-kr text-glow-pink whitespace-pre-line break-keep text-xl leading-relaxed font-normal tracking-wide text-[#FFF5EF] sm:text-2xl">
          {config.intro.mainMessage}
        </h1>

        <button
          type="button"
          onClick={handleOpenGift}
          disabled={isOpening}
          data-testid="open-gift-button"
          className="cinematic-btn mt-4 flex items-center gap-2 rounded-full px-7 py-3 text-sm font-normal tracking-wider text-[#FFF5EF] sm:text-base"
        >
          <Sparkles className="h-4 w-4 text-[#F5D69B]" />
          <span>{config.intro.giftPrompt}</span>
        </button>
      </motion.div>

      {/* 선물 상자에서 뿜어져 나와 화면 전체를 감싸는 따뜻한 빛의 전환 */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: showLightVeil ? 1 : 0 }}
        transition={{ duration: 0.85, ease: 'easeInOut' }}
        className="pointer-events-none fixed inset-0 z-50"
        style={{
          background:
            'radial-gradient(circle at 50% 62%, #FFF5EF 0%, #F5D69B 28%, #FF85A2 65%, #160D20 100%)',
        }}
      />
    </section>
  );
};
