import React, { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { GraphicsQuality, LoveReason, StoryConfig } from '../config/story.config';
import { getClampedDpr } from '../utils/webgl';

interface LoveReasonsChapterProps {
  config: StoryConfig;
  quality: GraphicsQuality;
  webglSupported: boolean;
  reducedMotion: boolean;
  isPageVisible: boolean;
  onNext: () => void;
}

function createSculptedHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.25);
  shape.bezierCurveTo(0, 0.45, -0.35, 0.55, -0.45, 0.25);
  shape.bezierCurveTo(-0.55, -0.05, -0.25, -0.32, 0, -0.55);
  shape.bezierCurveTo(0.25, -0.32, 0.55, -0.05, 0.45, 0.25);
  shape.bezierCurveTo(0.35, 0.55, 0, 0.45, 0, 0.25);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

const HEART_POSITIONS: Array<[number, number, number]> = [
  [-0.92, 0.92, 0],
  [0.92, 0.96, -0.15],
  [0, 0.05, 0.2],
  [-0.88, -0.88, -0.1],
  [0.9, -0.84, 0.08],
];

interface FloatingHeart3DProps {
  index: number;
  position: [number, number, number];
  discovered: boolean;
  active: boolean;
  reducedMotion: boolean;
  geometry: THREE.ExtrudeGeometry;
  onSelect: () => void;
}

const FloatingHeart3D: React.FC<FloatingHeart3DProps> = ({
  index,
  position,
  discovered,
  active,
  reducedMotion,
  geometry,
  onSelect,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!meshRef.current) return;

    if (!reducedMotion) {
      meshRef.current.position.y = position[1] + Math.sin(t * (1.2 + index * 0.15) + index * 1.4) * 0.16;
      meshRef.current.position.x = position[0] + Math.cos(t * (0.7 + index * 0.1) + index) * 0.08;
      meshRef.current.rotation.y = Math.sin(t * 0.8 + index) * 0.35;
    }

    const targetScale = active ? 0.98 : hovered ? 0.88 : discovered ? 0.8 : 0.72;
    const s = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, Math.min(1, delta * 6));
    meshRef.current.scale.setScalar(s);
  });

  const color = discovered ? '#F5D69B' : '#FF85A2';

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={geometry}
        position={position}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={discovered ? 0.85 : hovered ? 0.75 : 0.45}
          roughness={0.22}
          metalness={discovered ? 0.65 : 0.25}
        />
      </mesh>
    </group>
  );
};

const HeartsScene3D: React.FC<{
  reasons: LoveReason[];
  discoveredIds: number[];
  activeId: number | null;
  reducedMotion: boolean;
  onSelect: (reason: LoveReason) => void;
}> = ({ reasons, discoveredIds, activeId, reducedMotion, onSelect }) => {
  const heartGeo = useMemo(() => createSculptedHeartGeometry(), []);

  React.useEffect(() => {
    return () => {
      heartGeo.dispose();
    };
  }, [heartGeo]);

  return (
    <>
      <ambientLight intensity={0.65} color="#F5B6C8" />
      <directionalLight position={[3, 4, 5]} intensity={1.2} color="#FFF5EF" />
      <pointLight position={[0, 0, 2.5]} intensity={2.2} color="#FF85A2" distance={8} />
      {reasons.slice(0, 5).map((reason, idx) => (
        <FloatingHeart3D
          key={reason.id}
          index={idx}
          position={HEART_POSITIONS[idx] ?? [0, 0, 0]}
          discovered={discoveredIds.includes(reason.id)}
          active={activeId === reason.id}
          reducedMotion={reducedMotion}
          geometry={heartGeo}
          onSelect={() => onSelect(reason)}
        />
      ))}
    </>
  );
};

export const LoveReasonsChapter: React.FC<LoveReasonsChapterProps> = ({
  config,
  quality,
  webglSupported,
  reducedMotion,
  isPageVisible,
  onNext,
}) => {
  const reasons = config.loveReasons.items;
  const [discoveredIds, setDiscoveredIds] = useState<number[]>([]);
  const [activeReason, setActiveReason] = useState<LoveReason | null>(null);
  const [canvasFailed, setCanvasFailed] = useState(false);

  const allDiscovered = discoveredIds.length >= reasons.length;

  const handleSelectReason = (reason: LoveReason) => {
    setActiveReason(reason);
    setDiscoveredIds((prev) => (prev.includes(reason.id) ? prev : [...prev, reason.id]));
  };

  const use3D = webglSupported && !canvasFailed;

  return (
    <section
      aria-label="챕터 4: 내가 너를 사랑하는 5가지 이유"
      className="chapter-inset relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden bg-pink-galaxy px-4"
    >
      {/* 상단 문구 */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-20 mt-2 text-center"
      >
        <p className="font-serif-en text-xs tracking-[0.28em] text-[#F5D69B] uppercase">
          Chapter 04 · Five Reasons
        </p>
        <h1 className="font-serif-kr text-glow-pink mt-2 text-xl font-normal text-[#FFF5EF] sm:text-2xl">
          {config.loveReasons.headerTitle}
        </h1>
        <p className="mt-1.5 text-xs text-[#C9B6CB] sm:text-sm">
          {config.loveReasons.headerSubtitle}
        </p>
      </motion.header>

      {/* 3D 하트 캔버스 또는 2D 대체 하트 */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center">
        {use3D ? (
          <div className="h-full w-full max-w-xl">
            <Canvas
              dpr={getClampedDpr(quality)}
              camera={{ position: [0, 0, 6.8], fov: 46 }}
              frameloop={isPageVisible ? 'always' : 'demand'}
              gl={{ antialias: quality === 'high', alpha: true }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                  setCanvasFailed(true);
                });
              }}
            >
              <Suspense fallback={null}>
                <HeartsScene3D
                  reasons={reasons}
                  discoveredIds={discoveredIds}
                  activeId={activeReason?.id ?? null}
                  reducedMotion={reducedMotion}
                  onSelect={handleSelectReason}
                />
              </Suspense>
            </Canvas>
          </div>
        ) : (
          <div className="grid max-w-sm grid-cols-3 gap-6 py-8">
            {reasons.map((reason) => {
              const isDone = discoveredIds.includes(reason.id);
              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => handleSelectReason(reason)}
                  className="animate-soft-float flex flex-col items-center gap-2"
                >
                  <span
                    className={`flex h-16 w-16 items-center justify-center rounded-full border transition ${
                      isDone
                        ? 'border-[#F5D69B]/70 bg-[#F5D69B]/20 text-[#F5D69B] shadow-[0_0_24px_rgba(245,214,155,0.45)]'
                        : 'border-[#FF85A2]/50 bg-[#FF85A2]/20 text-[#FF85A2] shadow-[0_0_20px_rgba(255,133,162,0.35)]'
                    }`}
                  >
                    <Heart className="h-7 w-7 fill-current" />
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 하단: 5개 하트 선택 인디케이터(키보드/모바일 접근성 겸용) + 다음 챕터 버튼 */}
      <div className="relative z-20 flex flex-col items-center gap-4">
        <div className="flex items-center gap-3" role="group" aria-label="사랑하는 이유 5개 선택">
          {reasons.map((reason, idx) => {
            const isDone = discoveredIds.includes(reason.id);
            return (
              <button
                key={reason.id}
                type="button"
                data-testid={`reason-heart-${idx + 1}`}
                onClick={() => handleSelectReason(reason)}
                aria-label={`${idx + 1}번째 이유 열기${isDone ? ' (확인함)' : ''}`}
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 ${
                  isDone
                    ? 'scale-105 border-[#F5D69B]/75 bg-[#F5D69B]/20 text-[#F5D69B] shadow-[0_0_18px_rgba(245,214,155,0.45)]'
                    : 'border-[#F5B6C8]/30 bg-[#160D20]/60 text-[#FF85A2] hover:border-[#FF85A2]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isDone ? 'fill-[#F5D69B]' : 'fill-[#FF85A2]/40'}`} />
              </button>
            );
          })}
        </div>

        <p
          data-testid="reasons-progress"
          className="font-serif-en tabular-nums text-xs tracking-[0.22em] text-[#C9B6CB]"
        >
          {discoveredIds.length} / {reasons.length} DISCOVERED
        </p>

        <div className="h-12">
          {allDiscovered && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={onNext}
              data-testid="reasons-next-chapter"
              className="cinematic-btn flex items-center gap-2 rounded-full px-7 py-3 text-sm tracking-wide text-[#FFF5EF] sm:text-base"
            >
              <span>{config.loveReasons.nextButtonLabel}</span>
              <ArrowRight className="h-4 w-4 text-[#F5D69B]" />
            </motion.button>
          )}
        </div>
      </div>

      {/* 화면 전체를 활용한 감성적인 사랑의 이유 시네마틱 오버레이 */}
      <AnimatePresence>
        {activeReason && (
          <motion.div
            key={activeReason.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            onClick={() => setActiveReason(null)}
            data-testid="reason-overlay"
            className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-[#100B18]/88 px-8 text-center backdrop-blur-md"
          >
            {/* 은은한 핑크-골드 광원 */}
            <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#FF85A2]/18 blur-3xl" />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.96 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-md"
            >
              <div className="mb-4 inline-flex items-center gap-2 text-[#F5D69B]">
                <Sparkles className="h-4 w-4" />
                <span className="font-serif-en text-xs tracking-[0.26em] uppercase">
                  {activeReason.subtitle}
                </span>
                <Sparkles className="h-4 w-4" />
              </div>

              <p className="font-serif-kr text-glow-pink text-2xl leading-relaxed font-normal text-[#FFF5EF] sm:text-3xl">
                “{activeReason.text}”
              </p>

              <p className="mt-8 text-xs tracking-[0.2em] text-[#C9B6CB]/75">
                화면을 터치하면 돌아가요
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
