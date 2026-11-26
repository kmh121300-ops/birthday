import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { treeFragmentShader, treeVertexShader } from '../../shaders/particleTree.glsl';

interface ParticleTreeProps {
  particleCount: number;
  isOpening: boolean;
  reducedMotion?: boolean;
}

/**
 * 3D 하트 장식용 지오메트리 생성
 */
function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.04);
  shape.bezierCurveTo(0, 0.08, -0.06, 0.1, -0.08, 0.05);
  shape.bezierCurveTo(-0.1, 0.0, -0.05, -0.05, 0, -0.1);
  shape.bezierCurveTo(0.05, -0.05, 0.1, 0.0, 0.08, 0.05);
  shape.bezierCurveTo(0.06, 0.1, 0, 0.08, 0, 0.04);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/**
 * 꼭대기 5각 별 지오메트리 생성
 */
function createStarGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const spikes = 5;
  const outerR = 0.24;
  const innerR = 0.1;

  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export const ParticleTree: React.FC<ParticleTreeProps> = ({
  particleCount,
  isOpening,
  reducedMotion = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Mesh>(null);
  const ribbonRef = useRef<THREE.Points>(null);

  // 트리 파티클 지오메트리 & 셰이더 머티리얼
  const { treeGeometry, treeMaterial, ribbonGeometry, ribbonMaterial } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const startPositions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);

    const palette = [
      new THREE.Color('#FF85A2'), // 메인 핑크
      new THREE.Color('#F5B6C8'), // 라이트 핑크
      new THREE.Color('#F5D69B'), // 샴페인 골드
      new THREE.Color('#E89AB0'), // 로즈 골드
      new THREE.Color('#FFF5EF'), // 따뜻한 눈빛 화이트
    ];

    const treeHeight = 3.55;
    const baseRadius = 1.48;
    const baseY = -1.15;

    for (let i = 0; i < particleCount; i++) {
      // 원뿔 높이에 따른 분포 (아래쪽이 풍성하고 꼭대기로 갈수록 섬세하게)
      const hNorm = Math.pow(Math.random(), 0.72);
      const y = baseY + hNorm * treeHeight;

      // 층이 느껴지는 자연스러운 가지 실루엣
      const tierWave = 1 + 0.11 * Math.sin(hNorm * Math.PI * 11.0);
      const maxR = (1 - hNorm) * baseRadius * tierWave;

      // 표면 근처에 밀집시키되 내부 깊이도 채워 입체감 형성
      const radialBias = Math.pow(Math.random(), 0.35);
      const r = maxR * radialBias;
      const theta = Math.random() * Math.PI * 2;

      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;

      // 초기 흩어진 우주 공간 위치
      const scatterR = 3.4 + Math.random() * 4.5;
      const scatterTheta = Math.random() * Math.PI * 2;
      const scatterPhi = Math.acos(2 * Math.random() - 1);
      startPositions[i * 3] = scatterR * Math.sin(scatterPhi) * Math.cos(scatterTheta);
      startPositions[i * 3 + 1] = scatterR * Math.cos(scatterPhi) * 0.8 + 0.4;
      startPositions[i * 3 + 2] = scatterR * Math.sin(scatterPhi) * Math.sin(scatterTheta);

      // 핑크·로즈골드·샴페인 골드 조화로운 배색
      const colorRoll = Math.random();
      const chosen =
        colorRoll < 0.36
          ? palette[0]
          : colorRoll < 0.62
            ? palette[1]
            : colorRoll < 0.8
              ? palette[2]
              : colorRoll < 0.92
                ? palette[3]
                : palette[4];

      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;

      sizes[i] = 0.14 + Math.random() * 0.26;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.6 + Math.random() * 1.4;
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    tGeo.setAttribute('aStartPosition', new THREE.BufferAttribute(startPositions, 3));
    tGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    tGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    tGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    tGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    const tMat = new THREE.ShaderMaterial({
      vertexShader: treeVertexShader,
      fragmentShader: treeFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: reducedMotion ? 1 : 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uBurst: { value: 0 },
      },
    });

    // 트리를 감싸는 나선형 빛의 리본 파티클
    const ribbonCount = Math.max(300, Math.floor(particleCount * 0.18));
    const rPos = new Float32Array(ribbonCount * 3);
    const rStart = new Float32Array(ribbonCount * 3);
    const rCol = new Float32Array(ribbonCount * 3);
    const rSize = new Float32Array(ribbonCount);
    const rPhase = new Float32Array(ribbonCount);
    const rSpeed = new Float32Array(ribbonCount);
    const goldColor = new THREE.Color('#F5D69B');
    const pinkGlow = new THREE.Color('#FF85A2');

    for (let i = 0; i < ribbonCount; i++) {
      const t = i / ribbonCount;
      const turns = 5.2;
      const angle = t * Math.PI * 2 * turns;
      const radius = (1 - t * 0.96) * (baseRadius + 0.14);
      const y = baseY + 0.08 + t * (treeHeight - 0.12);
      const spread = (Math.random() - 0.5) * 0.08;

      rPos[i * 3] = Math.cos(angle) * (radius + spread);
      rPos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.05;
      rPos[i * 3 + 2] = Math.sin(angle) * (radius + spread);

      rStart[i * 3] = (Math.random() - 0.5) * 7;
      rStart[i * 3 + 1] = (Math.random() - 0.5) * 6;
      rStart[i * 3 + 2] = (Math.random() - 0.5) * 7;

      const c = i % 3 === 0 ? pinkGlow : goldColor;
      rCol[i * 3] = c.r;
      rCol[i * 3 + 1] = c.g;
      rCol[i * 3 + 2] = c.b;

      rSize[i] = 0.22 + Math.random() * 0.22;
      rPhase[i] = t * Math.PI * 10;
      rSpeed[i] = 1.4 + Math.random() * 0.8;
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    rGeo.setAttribute('aStartPosition', new THREE.BufferAttribute(rStart, 3));
    rGeo.setAttribute('aColor', new THREE.BufferAttribute(rCol, 3));
    rGeo.setAttribute('aSize', new THREE.BufferAttribute(rSize, 1));
    rGeo.setAttribute('aPhase', new THREE.BufferAttribute(rPhase, 1));
    rGeo.setAttribute('aSpeed', new THREE.BufferAttribute(rSpeed, 1));

    const rMat = new THREE.ShaderMaterial({
      vertexShader: treeVertexShader,
      fragmentShader: treeFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: reducedMotion ? 1 : 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uBurst: { value: 0 },
      },
    });

    return {
      treeGeometry: tGeo,
      treeMaterial: tMat,
      ribbonGeometry: rGeo,
      ribbonMaterial: rMat,
    };
  }, [particleCount, reducedMotion]);

  // 작은 하트 장식 위치
  const heartOrnaments = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; scale: number; color: string }> = [];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const hNorm = 0.14 + (i / count) * 0.72;
      const y = -1.15 + hNorm * 3.55;
      const r = (1 - hNorm) * 1.42 + 0.05;
      const angle = i * 1.9;
      items.push({
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        scale: 0.75 + (i % 3) * 0.16,
        color: i % 2 === 0 ? '#FF85A2' : '#F5D69B',
      });
    }
    return items;
  }, []);

  const heartGeo = useMemo(() => createHeartGeometry(), []);
  const starGeo = useMemo(() => createStarGeometry(), []);

  // 리소스 정리
  useEffect(() => {
    return () => {
      treeGeometry.dispose();
      treeMaterial.dispose();
      ribbonGeometry.dispose();
      ribbonMaterial.dispose();
      heartGeo.dispose();
      starGeo.dispose();
    };
  }, [treeGeometry, treeMaterial, ribbonGeometry, ribbonMaterial, heartGeo, starGeo]);

  // 초기 접속 시 흩어진 빛이 모여 트리를 완성하는 GSAP 애니메이션
  useEffect(() => {
    if (reducedMotion) {
      treeMaterial.uniforms.uProgress.value = 1;
      ribbonMaterial.uniforms.uProgress.value = 1;
      return;
    }

    const tween = gsap.to([treeMaterial.uniforms.uProgress, ribbonMaterial.uniforms.uProgress], {
      value: 1,
      duration: 2.8,
      ease: 'power3.out',
      delay: 0.15,
    });

    return () => {
      tween.kill();
    };
  }, [treeMaterial, ribbonMaterial, reducedMotion]);

  // 선물 상자가 열릴 때 트리 파티클도 환하게 퍼짐
  useEffect(() => {
    if (!isOpening) return;
    const tween = gsap.to([treeMaterial.uniforms.uBurst, ribbonMaterial.uniforms.uBurst], {
      value: 1,
      duration: 1.4,
      delay: 0.9,
      ease: 'power2.in',
    });
    return () => {
      tween.kill();
    };
  }, [isOpening, treeMaterial, ribbonMaterial]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    treeMaterial.uniforms.uTime.value = t;
    ribbonMaterial.uniforms.uTime.value = t;

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y += delta * (isOpening ? 0.55 : 0.16);
    }
    if (starRef.current && !reducedMotion) {
      starRef.current.rotation.y = t * 0.65;
      const pulse = 1 + Math.sin(t * 2.8) * 0.08;
      starRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.15, 0]} scale={0.86}>
      {/* 메인 파티클 트리 */}
      <points geometry={treeGeometry} material={treeMaterial} />

      {/* 나선형 빛의 리본 */}
      <points ref={ribbonRef} geometry={ribbonGeometry} material={ribbonMaterial} />

      {/* 작은 하트 오너먼트 */}
      {heartOrnaments.map((item, idx) => (
        <mesh
          key={idx}
          geometry={heartGeo}
          position={item.pos}
          scale={item.scale}
          rotation={[0, Math.atan2(item.pos[0], item.pos[2]), 0]}
        >
          <meshStandardMaterial
            color={item.color}
            emissive={item.color}
            emissiveIntensity={0.65}
            roughness={0.25}
            metalness={0.65}
          />
        </mesh>
      ))}

      {/* 꼭대기 황금빛 별 */}
      <mesh ref={starRef} geometry={starGeo} position={[0, 2.58, 0]}>
        <meshStandardMaterial
          color="#F5D69B"
          emissive="#F5D69B"
          emissiveIntensity={1.65}
          roughness={0.18}
          metalness={0.85}
        />
      </mesh>

      {/* 트리 주변 은은한 광원 */}
      <pointLight position={[0, 2.6, 0.3]} color="#F5D69B" intensity={2.6} distance={6} />
      <pointLight position={[0, 0.5, 1.6]} color="#FF85A2" intensity={1.8} distance={7} />
    </group>
  );
};
