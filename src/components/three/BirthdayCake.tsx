import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CandleFlame } from './CandleFlame';

export interface CakeCandleItem {
  id: string;
  label: string;
  type: 'number' | 'regular';
  digit?: string;
  position: [number, number, number];
}

interface BirthdayCakeProps {
  candles: CakeCandleItem[];
  litMap: Record<string, boolean>;
  onExtinguish: (id: string) => void;
  reducedMotion?: boolean;
}

/**
 * 숫자 촛불용 3D 조각 (외부 폰트 JSON 없이 어떤 숫자든 깔끔한 3D 촛불로 표현)
 */
const NumberCandleMesh: React.FC<{ digit: string }> = ({ digit }) => {
  const barMat = (
    <meshStandardMaterial
      color="#F5D69B"
      emissive="#F5D69B"
      emissiveIntensity={0.28}
      roughness={0.24}
      metalness={0.68}
    />
  );

  // 세그먼트 기반 3D 숫자 조형 (특히 2, 4를 아름답게 구성)
  if (digit === '2') {
    return (
      <group>
        {/* 상단 가로 */}
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.24, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 우상단 세로 */}
        <mesh position={[0.09, 0.29, 0]}>
          <boxGeometry args={[0.065, 0.17, 0.075]} />
          {barMat}
        </mesh>
        {/* 중앙 가로 */}
        <mesh position={[0, 0.21, 0]}>
          <boxGeometry args={[0.24, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 좌하단 세로 */}
        <mesh position={[-0.09, 0.12, 0]}>
          <boxGeometry args={[0.065, 0.17, 0.075]} />
          {barMat}
        </mesh>
        {/* 하단 가로 */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.25, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 지지 핀 */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.14, 10]} />
          <meshStandardMaterial color="#FFF5EF" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (digit === '4') {
    return (
      <group>
        {/* 좌상단 세로 */}
        <mesh position={[-0.09, 0.29, 0]}>
          <boxGeometry args={[0.065, 0.21, 0.075]} />
          {barMat}
        </mesh>
        {/* 중앙 가로 */}
        <mesh position={[0, 0.19, 0]}>
          <boxGeometry args={[0.25, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 우측 전체 세로 */}
        <mesh position={[0.08, 0.21, 0]}>
          <boxGeometry args={[0.065, 0.39, 0.075]} />
          {barMat}
        </mesh>
        {/* 지지 핀 */}
        <mesh position={[0.04, -0.05, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.14, 10]} />
          <meshStandardMaterial color="#FFF5EF" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (digit === '5') {
    return (
      <group>
        {/* 상단 가로 */}
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.24, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 좌상단 세로 */}
        <mesh position={[-0.09, 0.29, 0]}>
          <boxGeometry args={[0.065, 0.17, 0.075]} />
          {barMat}
        </mesh>
        {/* 중앙 가로 */}
        <mesh position={[0, 0.21, 0]}>
          <boxGeometry args={[0.24, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 우하단 세로 */}
        <mesh position={[0.09, 0.12, 0]}>
          <boxGeometry args={[0.065, 0.17, 0.075]} />
          {barMat}
        </mesh>
        {/* 하단 가로 */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.25, 0.065, 0.075]} />
          {barMat}
        </mesh>
        {/* 지지 핀 */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.14, 10]} />
          <meshStandardMaterial color="#FFF5EF" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  // 기타 숫자 설정 시 우아한 골드 기둥 촛불
  return (
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 0.42, 16]} />
      {barMat}
    </mesh>
  );
};

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({
  candles,
  litMap,
  onExtinguish,
  reducedMotion = false,
}) => {
  const cakeGroupRef = useRef<THREE.Group>(null);

  // 크림 파이핑 장식 위치 계산
  const bottomPearls = useMemo(() => {
    const arr: Array<[number, number, number]> = [];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      arr.push([Math.cos(a) * 1.44, 0.14, Math.sin(a) * 1.44]);
    }
    return arr;
  }, []);

  const topPearls = useMemo(() => {
    const arr: Array<[number, number, number]> = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      arr.push([Math.cos(a) * 0.98, 0.92, Math.sin(a) * 0.98]);
    }
    return arr;
  }, []);

  // 케이크 주변 반짝이는 파티클
  const sparkleGeo = useMemo(() => {
    const count = 80;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.65 + Math.random() * 1.1;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -0.3 + Math.random() * 2.2;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      sparkleGeo.dispose();
    };
  }, [sparkleGeo]);

  useFrame((_, delta) => {
    if (cakeGroupRef.current && !reducedMotion) {
      cakeGroupRef.current.rotation.y += delta * 0.22;
    }
  });

  return (
    <group ref={cakeGroupRef} position={[0, -0.58, 0]}>
      {/* 샴페인 골드 케이크 스탠드 */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <cylinderGeometry args={[1.68, 1.72, 0.08, 40]} />
        <meshStandardMaterial color="#F5D69B" roughness={0.25} metalness={0.78} />
      </mesh>
      <mesh position={[0, -0.72, 0]}>
        <cylinderGeometry args={[0.38, 0.65, 0.48, 28]} />
        <meshStandardMaterial color="#E6C386" roughness={0.28} metalness={0.74} />
      </mesh>

      {/* 1단 케이크 (로맨틱 핑크) */}
      <mesh position={[0, -0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.45, 1.48, 0.72, 44]} />
        <meshStandardMaterial color="#F294B0" roughness={0.42} metalness={0.05} />
      </mesh>
      {/* 1단 골드 리본 포인트 */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.49, 1.49, 0.08, 44]} />
        <meshStandardMaterial color="#F5D69B" roughness={0.24} metalness={0.75} />
      </mesh>

      {/* 1단 아이보리 크림 진주 장식 */}
      {bottomPearls.map((pos, idx) => (
        <mesh key={`bp-${idx}`} position={pos}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#FFF5EF" roughness={0.35} />
        </mesh>
      ))}

      {/* 2단 케이크 (따뜻한 아이보리) */}
      <mesh position={[0, 0.61, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.98, 1.0, 0.62, 40]} />
        <meshStandardMaterial color="#FFF5EF" roughness={0.38} metalness={0.04} />
      </mesh>

      {/* 2단 상단 분홍 글레이즈 탑 */}
      <mesh position={[0, 0.93, 0]}>
        <cylinderGeometry args={[0.96, 0.98, 0.05, 40]} />
        <meshStandardMaterial color="#FF85A2" roughness={0.26} metalness={0.1} />
      </mesh>

      {/* 2단 상단 크림 파이핑 */}
      {topPearls.map((pos, idx) => (
        <mesh key={`tp-${idx}`} position={pos}>
          <sphereGeometry args={[0.062, 12, 12]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#FFF5EF' : '#F5B6C8'}
            roughness={0.35}
          />
        </mesh>
      ))}

      {/* 촛불들 (숫자 2, 4 + 일반 촛불) */}
      {candles.map((candle, idx) => {
        const isLit = Boolean(litMap[candle.id]);
        const flameY = candle.type === 'number' ? 0.45 : 0.44;
        return (
          <group key={candle.id} position={candle.position}>
            {candle.type === 'number' ? (
              <NumberCandleMesh digit={candle.digit ?? '2'} />
            ) : (
              <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.042, 0.045, 0.4, 14]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? '#FF85A2' : '#F5B6C8'}
                  roughness={0.32}
                />
              </mesh>
            )}

            <CandleFlame
              position={[0, flameY, 0]}
              isLit={isLit}
              onExtinguish={() => onExtinguish(candle.id)}
              reducedMotion={reducedMotion}
              seed={idx + 1}
            />
          </group>
        );
      })}

      {/* 케이크 주변 반짝이는 파티클 */}
      <points geometry={sparkleGeo}>
        <pointsMaterial
          color="#F5D69B"
          size={0.065}
          transparent
          opacity={0.78}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};
