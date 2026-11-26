/**
 * 3D 파티클 크리스마스트리용 커스텀 GLSL 셰이더
 * - 초기 흩어짐 -> 나선형 수렴 애니메이션 (uProgress)
 * - 입자별 불규칙한 별빛 깜빡임 (uTime, aPhase, aSpeed)
 * - 선물 상자 오픈 시 은은한 빛의 확산 (uBurst)
 * - 모바일에서도 60FPS를 유지하면서 부드러운 블룸 느낌을 내는 가우시안 광원 프래그먼트
 */

export const treeVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uBurst;

  attribute vec3 aStartPosition;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;

  varying vec3 vColor;
  varying float vAlpha;

  float easeOutCubic(float t) {
    return 1.0 - pow(1.0 - t, 3.0);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float eased = easeOutCubic(p);

    // 흩어져 있던 입자가 나선형으로 회전하며 트리 형태로 모임
    float swirlAngle = (1.0 - eased) * 2.4;
    float s = sin(swirlAngle);
    float c = cos(swirlAngle);

    vec3 pos = mix(aStartPosition, position, eased);
    vec2 rotatedXZ = vec2(
      pos.x * c - pos.z * s,
      pos.x * s + pos.z * c
    );
    pos.x = rotatedXZ.x;
    pos.z = rotatedXZ.y;

    // 은은한 호흡 움직임
    float breath = sin(uTime * aSpeed + aPhase) * 0.025;
    pos.y += breath;

    // 선물 상자 열릴 때 부드럽게 빛이 퍼지는 효과
    if (uBurst > 0.001) {
      vec3 outward = normalize(pos + vec3(0.001, 0.2, 0.001));
      pos += outward * uBurst * 1.4;
      pos.y += uBurst * 0.6;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float twinkle = 0.62 + 0.38 * sin(uTime * (1.8 + aSpeed * 1.6) + aPhase);
    float pointSize = aSize * uPixelRatio * (190.0 / max(1.0, -mvPosition.z));
    gl_PointSize = clamp(pointSize * (0.82 + 0.28 * twinkle), 1.8, 36.0);

    vColor = aColor;
    vAlpha = (0.45 + 0.55 * twinkle) * (0.25 + 0.75 * eased);
  }
`;

export const treeFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // 중심부는 선명하게, 외곽은 부드러운 블룸처럼 퍼지는 광원
    float core = smoothstep(0.24, 0.0, dist);
    float halo = exp(-dist * dist * 16.0);
    float strength = clamp(core * 0.85 + halo * 0.75, 0.0, 1.0);

    vec3 finalColor = mix(vColor, vec3(1.0, 0.97, 0.94), core * 0.55);
    gl_FragColor = vec4(finalColor, strength * vAlpha);
  }
`;
