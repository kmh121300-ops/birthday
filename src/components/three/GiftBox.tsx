import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';

interface GiftBoxProps {
  isOpening: boolean;
  onOpen: () => void;
  reducedMotion?: boolean;
}

export const GiftBox: React.FC<GiftBoxProps> = ({
  isOpening,
  onOpen,
  reducedMotion = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const bowRef = useRef<THREE.Group>(null);
  const innerGlowRef = useRef<THREE.Mesh>(null);
  const innerLightRef = useRef<THREE.PointLight>(null);
  const burstPointsRef = useRef<THREE.Points>(null);

  const [hovered, setHovered] = useState(false);

  // 상자에서 퍼져나가는 빛의 파티클
  const { burstGeo, burstVelocities } = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0.1;
      positions[i * 3 + 2] = 0;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 2.2;
      velocities[i * 3] = Math.cos(angle) * speed;
      velocities[i * 3 + 1] = 1.6 + Math.random() * 2.8;
      velocities[i * 3 + 2] = Math.sin(angle) * speed;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { burstGeo: geo, burstVelocities: velocities };
  }, []);

  useEffect(() => {
    return () => {
      burstGeo.dispose();
    };
  }, [burstGeo]);

  useEffect(() => {
    document.body.style.cursor = hovered && !isOpening ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, isOpening]);

  // 선물 상자 열림 시퀀스 (흔들림 -> 리본 풀림 -> 뚜껑 열림 -> 따뜻한 빛 방출)
  useEffect(() => {
    if (!isOpening || !rootRef.current || !lidRef.current || !bowRef.current) return;

    const tl = gsap.timeline();

    // 1. 살짝 흔들림
    tl.to(rootRef.current.rotation, {
      z: 0.14,
      duration: 0.1,
      yoyo: true,
      repeat: 5,
      ease: 'sine.inOut',
    })
      .to(rootRef.current.rotation, { z: 0, duration: 0.08 })
      // 2. 리본 풀리며 떠오름
      .to(
        bowRef.current.position,
        {
          y: 0.52,
          duration: 0.45,
          ease: 'power2.out',
        },
        '-=0.05'
      )
      .to(
        bowRef.current.scale,
        {
          x: 0.01,
          y: 0.01,
          z: 0.01,
          duration: 0.4,
          ease: 'power2.in',
        },
        '<'
      )
      // 3. 상자 뚜껑 열림
      .to(
        lidRef.current.position,
        {
          y: 0.65,
          z: -0.35,
          duration: 0.65,
          ease: 'back.out(1.4)',
        },
        '-=0.15'
      )
      .to(
        lidRef.current.rotation,
        {
          x: -0.95,
          duration: 0.65,
          ease: 'power2.out',
        },
        '<'
      );

    // 4. 내부 따뜻한 빛 증폭
    if (innerLightRef.current) {
      tl.to(
        innerLightRef.current,
        {
          intensity: 14,
          duration: 0.8,
          ease: 'power2.out',
        },
        '-=0.5'
      );
    }
    if (innerGlowRef.current) {
      tl.to(
        innerGlowRef.current.scale,
        {
          x: 3.4,
          y: 3.4,
          z: 3.4,
          duration: 0.85,
          ease: 'power2.out',
        },
        '<'
      );
    }

    return () => {
      tl.kill();
    };
  }, [isOpening]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (rootRef.current && !isOpening && !reducedMotion) {
      rootRef.current.position.y = -1.32 + Math.sin(t * 2.1) * 0.06;
      rootRef.current.rotation.y = Math.sin(t * 0.7) * 0.25 + (hovered ? 0.15 : 0);
    }

    if (isOpening && burstPointsRef.current) {
      const posAttr = burstGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(
          i,
          posAttr.getX(i) + burstVelocities[i * 3] * delta,
          posAttr.getY(i) + burstVelocities[i * 3 + 1] * delta,
          posAttr.getZ(i) + burstVelocities[i * 3 + 2] * delta
        );
      }
      posAttr.needsUpdate = true;
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (!isOpening) {
      onOpen();
    }
  };

  return (
    <group
      ref={rootRef}
      position={[0, -1.32, 0.72]}
      scale={0.88}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* 모바일 터치 영역을 넉넉하게 확보하는 투명 히트박스 */}
      <mesh visible={false}>
        <sphereGeometry args={[0.92, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* 선물 상자 본체 */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.58, 0.78]} />
        <meshStandardMaterial
          color={hovered ? '#FF92AC' : '#E86A8D'}
          roughness={0.32}
          metalness={0.18}
          emissive="#763750"
          emissiveIntensity={hovered ? 0.55 : 0.28}
        />
      </mesh>

      {/* 본체 골드 리본 */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.8, 0.59, 0.12]} />
        <meshStandardMaterial
          color="#F5D69B"
          emissive="#F5D69B"
          emissiveIntensity={0.3}
          roughness={0.22}
          metalness={0.78}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.12, 0.59, 0.8]} />
        <meshStandardMaterial
          color="#F5D69B"
          emissive="#F5D69B"
          emissiveIntensity={0.3}
          roughness={0.22}
          metalness={0.78}
        />
      </mesh>

      {/* 뚜껑 그룹 */}
      <group ref={lidRef} position={[0, 0.32, 0]}>
        <mesh>
          <boxGeometry args={[0.86, 0.16, 0.86]} />
          <meshStandardMaterial
            color={hovered ? '#FF9EB6' : '#F27B9B'}
            roughness={0.28}
            metalness={0.2}
            emissive="#763750"
            emissiveIntensity={0.32}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.88, 0.17, 0.12]} />
          <meshStandardMaterial color="#F5D69B" roughness={0.22} metalness={0.8} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.12, 0.17, 0.88]} />
          <meshStandardMaterial color="#F5D69B" roughness={0.22} metalness={0.8} />
        </mesh>

        {/* 상단 리본 매듭 */}
        <group ref={bowRef} position={[0, 0.12, 0]}>
          <mesh position={[-0.14, 0.05, 0]} rotation={[0, 0, 0.45]}>
            <torusGeometry args={[0.11, 0.032, 12, 24]} />
            <meshStandardMaterial
              color="#F5D69B"
              emissive="#F5D69B"
              emissiveIntensity={0.45}
              roughness={0.2}
              metalness={0.82}
            />
          </mesh>
          <mesh position={[0.14, 0.05, 0]} rotation={[0, 0, -0.45]}>
            <torusGeometry args={[0.11, 0.032, 12, 24]} />
            <meshStandardMaterial
              color="#F5D69B"
              emissive="#F5D69B"
              emissiveIntensity={0.45}
              roughness={0.2}
              metalness={0.82}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial color="#F5D69B" roughness={0.2} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* 내부에서 뿜어져 나오는 빛 */}
      <mesh ref={innerGlowRef} position={[0, 0.12, 0]} scale={isOpening ? 0.3 : 0.01}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshBasicMaterial color="#FFF5EF" transparent opacity={isOpening ? 0.85 : 0} />
      </mesh>

      <pointLight
        ref={innerLightRef}
        position={[0, 0.25, 0.35]}
        color="#F5D69B"
        intensity={hovered ? 2.4 : 1.5}
        distance={5}
      />

      {/* 상자 오픈 시 퍼져나가는 빛의 입자 */}
      {isOpening && (
        <points ref={burstPointsRef} geometry={burstGeo}>
          <pointsMaterial
            color="#FF85A2"
            size={0.14}
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
};
