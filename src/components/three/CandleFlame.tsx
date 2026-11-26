import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface CandleFlameProps {
  position: [number, number, number];
  isLit: boolean;
  onExtinguish: () => void;
  reducedMotion?: boolean;
  seed?: number;
}

export const CandleFlame: React.FC<CandleFlameProps> = ({
  position,
  isLit,
  onExtinguish,
  reducedMotion = false,
  seed = 0,
}) => {
  const flameGroupRef = useRef<THREE.Group>(null);
  const smokeGroupRef = useRef<THREE.Group>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const [smokeAge, setSmokeAge] = useState<number>(99);
  const prevLitRef = useRef(isLit);

  useEffect(() => {
    if (prevLitRef.current && !isLit) {
      // 방금 꺼짐 -> 연기 및 핑크빛 파동 시작
      setSmokeAge(0);
    }
    prevLitRef.current = isLit;
  }, [isLit]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (isLit && flameGroupRef.current && !reducedMotion) {
      const flicker = 1 + Math.sin(t * 14 + seed * 3.1) * 0.1 + Math.cos(t * 23 + seed) * 0.06;
      flameGroupRef.current.scale.set(1, flicker, 1);
      flameGroupRef.current.rotation.z = Math.sin(t * 8 + seed * 2) * 0.09;
    }

    if (!isLit && smokeAge < 2.2) {
      const nextAge = smokeAge + delta;
      setSmokeAge(nextAge);

      if (smokeGroupRef.current) {
        smokeGroupRef.current.position.y = nextAge * 0.55;
        smokeGroupRef.current.scale.setScalar(1 + nextAge * 0.85);
      }
      if (rippleRef.current) {
        const rippleScale = 0.2 + nextAge * 2.2;
        rippleRef.current.scale.setScalar(rippleScale);
      }
    }
  });

  const smokeOpacity = !isLit && smokeAge < 2.2 ? Math.max(0, 1 - smokeAge / 2.2) * 0.55 : 0;
  const rippleOpacity = !isLit && smokeAge < 1.1 ? Math.max(0, 1 - smokeAge / 1.1) * 0.7 : 0;

  return (
    <group position={position}>
      {/* 모바일에서 쉽게 터치할 수 있는 넉넉한 투명 터치 영역 */}
      {isLit && (
        <mesh
          visible={false}
          onClick={(e) => {
            e.stopPropagation();
            onExtinguish();
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <sphereGeometry args={[0.36, 10, 10]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}

      {/* 심지 */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.08, 8]} />
        <meshStandardMaterial color="#3A252B" />
      </mesh>

      {/* 흔들리는 촛불 불꽃 */}
      {isLit && (
        <group ref={flameGroupRef} position={[0, 0.08, 0]}>
          {/* 바깥쪽 따뜻한 오렌지-골드 불꽃 */}
          <mesh>
            <coneGeometry args={[0.068, 0.22, 14]} />
            <meshBasicMaterial color="#FFB36B" transparent opacity={0.92} />
          </mesh>
          {/* 중심부 밝은 아이보리-골드 코어 */}
          <mesh position={[0, -0.02, 0]}>
            <coneGeometry args={[0.036, 0.13, 12]} />
            <meshBasicMaterial color="#FFF5EF" />
          </mesh>
          <pointLight color="#F5D69B" intensity={1.35} distance={3.5} />
        </group>
      )}

      {/* 소등 후 올라오는 연기 입자 */}
      {smokeOpacity > 0.01 && (
        <group ref={smokeGroupRef} position={[0, 0.06, 0]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshBasicMaterial color="#C9B6CB" transparent opacity={smokeOpacity} />
          </mesh>
          <mesh position={[0.03, 0.09, 0.02]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#F5B6C8" transparent opacity={smokeOpacity * 0.75} />
          </mesh>
        </group>
      )}

      {/* 소등 시 주변에 퍼지는 분홍색 빛의 파동 */}
      {rippleOpacity > 0.01 && (
        <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.14, 0.2, 24]} />
          <meshBasicMaterial
            color="#FF85A2"
            transparent
            opacity={rippleOpacity}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};
