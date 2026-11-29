/**
 * ============================================================================
 * Dear Daeun — A Winter Birthday Story
 * 중앙 개인화 설정 파일 (src/config/story.config.ts)
 * ============================================================================
 *
 * 이 파일만 수정하면 소스코드를 건드리지 않고 이름, 날짜, 사진 20장,
 * 사랑하는 이유, 생일 편지, 촛불 숫자, 음악, 그래픽 품질을 자유롭게
 * 개인화할 수 있습니다.
 */

export type GraphicsQuality = 'high' | 'low';

export interface ThemePalette {
  /** 메인 배경색 */
  backgroundMain: string;
  /** 보조 배경색 */
  backgroundSecondary: string;
  /** 딥 로즈 포인트 */
  deepRose: string;
  /** 메인 핑크 */
  primaryPink: string;
  /** 라이트 핑크 */
  lightPink: string;
  /** 샴페인 골드 */
  champagneGold: string;
  /** 눈과 주요 텍스트 */
  snowWhite: string;
  /** 보조 텍스트 */
  mutedText: string;
}

export interface MemoryMediaItem {
  /** public 폴더 기준 상대 경로 (예: "photos/memory-1-1.webp" 또는 "photos/memory-12.mp4") */
  src: string;
  /** 미디어 종류 */
  type: 'image' | 'video';
}

export interface MemoryPhoto {
  /** 고유 번호 (1 ~ 36) */
  id: number;
  /** 대표 미디어 경로 (단일 사진/영상 호환용) */
  src: string;
  /** 같은 날 찍은 여러 장의 사진/영상 묶음 (1~4개) */
  media?: MemoryMediaItem[];
  /** 사진 아래 손글씨 느낌의 짧은 문구 (비워두면 깔끔한 폴라로이드 여백 유지) */
  caption: string;
  /** 폴라로이드 상단 아이보리 여백에 표시되는 촬영 날짜 */
  date: string;
  /** 사진에 대한 따뜻한 짧은 설명 (선택) */
  description: string;
  /** 폴라로이드 미세 회전 각도 (deg) */
  rotation: number;
  /** 실제 파일이 없을 때 표시되는 플레이스홀더 키워드 */
  moodLabel: string;
}

export interface LoveReason {
  id: number;
  /** 화면 중앙에 표시되는 사랑하는 이유 문장 */
  text: string;
  /** 짧은 영문 부제 */
  subtitle: string;
}

export interface LetterLine {
  id: number;
  /** 표시될 문장 (줄바꿈은 \n 사용) */
  text: string;
  /** 해당 문장이 머무는 시간 (ms). 비워두면 문장 길이에 따라 자동 계산됩니다. */
  durationMs?: number;
  /** 특별히 강조할 문장 여부 */
  emphasis?: boolean;
  /** 마지막 전환 문장 여부 */
  isClosing?: boolean;
}

export interface CandleConfig {
  /** 생일 숫자 촛불 (예: ["2", "4"]) */
  numberCandles: string[];
  /** 숫자 촛불 외에 케이크 주변에 배치할 일반 촛불 개수 */
  regularCandleCount: number;
}

export interface StoryConfig {
  /** 프로젝트 타이틀 */
  projectTitle: string;
  /** 프로젝트 부제 */
  projectSubtitle: string;
  /** 여자친구 이름 (한글) */
  girlfriendName: string;
  /** 여자친구 이름 (영문 대문자, 엔딩용) */
  girlfriendNameEn: string;
  /** 생년월일 (YYYY-MM-DD) */
  birthDate: string;
  /** 생일 축하 기준일 (YYYY-MM-DD) */
  birthdayTargetDate: string;
  /** 만 나이 */
  age: number;
  /** 연애 시작일 (YYYY-MM-DD) */
  anniversaryDate: string;
  /** 기준 시간대 */
  timezone: string;
  /** 색상 테마 */
  theme: ThemePalette;
  /** 챕터 1 인트로 문구 */
  intro: {
    topSubtitle: string;
    mainMessage: string;
    giftPrompt: string;
  };
  /** 챕터 2 연애 카운터 문구 */
  loveCounter: {
    dateTitle: string;
    subtitle: string;
    bottomMessage: string;
    nextButtonLabel: string;
  };
  /** 챕터 3 폴라로이드 앨범 */
  memories: {
    headerMessage: string;
    nextButtonLabel: string;
    photos: MemoryPhoto[];
  };
  /** 챕터 4 사랑하는 5가지 이유 */
  loveReasons: {
    headerTitle: string;
    headerSubtitle: string;
    nextButtonLabel: string;
    items: LoveReason[];
  };
  /** 챕터 5 시네마틱 편지 */
  letter: {
    lines: LetterLine[];
    /** 문장당 기본 최소 표시 시간 (ms) */
    minDurationMs: number;
    /** 글자당 추가 표시 시간 (ms) */
    msPerChar: number;
  };
  /** 챕터 6 생일 케이크 및 엔딩 */
  birthday: {
    promptTitle: string;
    promptSubtitle: string;
    candles: CandleConfig;
    finalMessage: {
      headline: string;
      name: string;
      birthDateFormatted: string;
      wishLine: string;
      loveLine: string;
    };
    replayStoryLabel: string;
    rereadLetterLabel: string;
  };
  /** 배경음악 설정 */
  audio: {
    /** public 폴더 기준 경로 (예: "audio/music-box.mp3") */
    src: string;
    /** 기본 볼륨 (0.0 ~ 1.0) */
    defaultVolume: number;
    /** 편지 챕터에서의 볼륨 배율 */
    letterVolumeMultiplier: number;
    /** 폭죽 엔딩에서의 볼륨 배율 */
    finaleVolumeMultiplier: number;
  };
  /** 파티클 및 그래픽 설정 */
  graphics: {
    /** 기본 그래픽 품질 ("high" | "low") */
    defaultQuality: GraphicsQuality;
    /** 고품질 모드 눈 입자 수 */
    snowCountHigh: number;
    /** 저사양 모드 눈 입자 수 */
    snowCountLow: number;
    /** 고품질 모드 분홍 하트 입자 수 */
    heartCountHigh: number;
    /** 저사양 모드 분홍 하트 입자 수 */
    heartCountLow: number;
    /** 3D 트리 파티클 수 (고품질) */
    treeParticlesHigh: number;
    /** 3D 트리 파티클 수 (저사양) */
    treeParticlesLow: number;
  };
}

/**
 * 총 36페이지 추억 앨범 설정 (사진 51장 + 동영상 6개, 같은 날 사진 콜라주 묶음)
 * - 날짜 없는 항목은 'xxxx.xx.xx'로 표시되어 있으며 추후 직접 수정할 수 있습니다.
 * - caption(손글씨 문구)과 description(설명)은 비워두었으며 추후 원하는 문구를 채우면 자동 표시됩니다.
 */
const DEFAULT_PHOTOS: MemoryPhoto[] = [
  {
    id: 1,
    src: 'photos/memory-1-1.webp',
    media: [
      { src: 'photos/memory-1-1.webp', type: 'image' },
      { src: 'photos/memory-1-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.05.09',
    description: '',
    rotation: -2.1,
    moodLabel: 'Memory 01',
  },
  {
    id: 2,
    src: 'photos/memory-2-1.webp',
    media: [
      { src: 'photos/memory-2-1.webp', type: 'image' },
      { src: 'photos/memory-2-2.webp', type: 'image' },
      { src: 'photos/memory-2-3.webp', type: 'image' },
      { src: 'photos/memory-2-4.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.05.23',
    description: '',
    rotation: 1.7,
    moodLabel: 'Memory 02',
  },
  {
    id: 3,
    src: 'photos/memory-3-1.webp',
    media: [
      { src: 'photos/memory-3-1.webp', type: 'image' },
      { src: 'photos/memory-3-2.webp', type: 'image' },
      { src: 'photos/memory-3-3.webp', type: 'image' },
      { src: 'photos/memory-3-4.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.05.30',
    description: '',
    rotation: -1.5,
    moodLabel: 'Memory 03',
  },
  {
    id: 4,
    src: 'photos/memory-4-1.webp',
    media: [
      { src: 'photos/memory-4-1.webp', type: 'image' },
      { src: 'photos/memory-4-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.06.06',
    description: '',
    rotation: 2.3,
    moodLabel: 'Memory 04',
  },
  {
    id: 5,
    src: 'photos/memory-5-1.webp',
    media: [
      { src: 'photos/memory-5-1.webp', type: 'image' },
      { src: 'photos/memory-5-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.06.13',
    description: '',
    rotation: -1.9,
    moodLabel: 'Memory 05',
  },
  {
    id: 6,
    src: 'photos/memory-6-1.webp',
    media: [
      { src: 'photos/memory-6-1.webp', type: 'image' },
      { src: 'photos/memory-6-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.06.18',
    description: '',
    rotation: 1.4,
    moodLabel: 'Memory 06',
  },
  {
    id: 7,
    src: 'photos/memory-7.webp',
    media: [{ src: 'photos/memory-7.webp', type: 'image' }],
    caption: '',
    date: '2025.06.20',
    description: '',
    rotation: -2.2,
    moodLabel: 'Memory 07',
  },
  {
    id: 8,
    src: 'photos/memory-8.webp',
    media: [{ src: 'photos/memory-8.webp', type: 'image' }],
    caption: '',
    date: '2025.06.22',
    description: '',
    rotation: 1.9,
    moodLabel: 'Memory 08',
  },
  {
    id: 9,
    src: 'photos/memory-9.webp',
    media: [{ src: 'photos/memory-9.webp', type: 'image' }],
    caption: '',
    date: '2025.06.24',
    description: '',
    rotation: -1.6,
    moodLabel: 'Memory 09',
  },
  {
    id: 10,
    src: 'photos/memory-10-1.webp',
    media: [
      { src: 'photos/memory-10-1.webp', type: 'image' },
      { src: 'photos/memory-10-2.webp', type: 'image' },
      { src: 'photos/memory-10-3.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.06.27',
    description: '',
    rotation: 2.0,
    moodLabel: 'Memory 10',
  },
  {
    id: 11,
    src: 'photos/memory-11-1.webp',
    media: [
      { src: 'photos/memory-11-1.webp', type: 'image' },
      { src: 'photos/memory-11-2.webp', type: 'image' },
      { src: 'photos/memory-11-3.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.07.15',
    description: '',
    rotation: -1.3,
    moodLabel: 'Memory 11',
  },
  {
    id: 12,
    src: 'photos/memory-12.mp4',
    media: [{ src: 'photos/memory-12.mp4', type: 'video' }],
    caption: '',
    date: '2025.08.10',
    description: '',
    rotation: 1.8,
    moodLabel: 'Memory 12',
  },
  {
    id: 13,
    src: 'photos/memory-13.webp',
    media: [{ src: 'photos/memory-13.webp', type: 'image' }],
    caption: '',
    date: '2025.08.21',
    description: '',
    rotation: -2.0,
    moodLabel: 'Memory 13',
  },
  {
    id: 14,
    src: 'photos/memory-14.mp4',
    media: [{ src: 'photos/memory-14.mp4', type: 'video' }],
    caption: '',
    date: '2025.08.23',
    description: '',
    rotation: 1.5,
    moodLabel: 'Memory 14',
  },
  {
    id: 15,
    src: 'photos/memory-15.mp4',
    media: [{ src: 'photos/memory-15.mp4', type: 'video' }],
    caption: '',
    date: '2025.09.13',
    description: '',
    rotation: -1.7,
    moodLabel: 'Memory 15',
  },
  {
    id: 16,
    src: 'photos/memory-16.webp',
    media: [{ src: 'photos/memory-16.webp', type: 'image' }],
    caption: '',
    date: '2025.09.21',
    description: '',
    rotation: 2.1,
    moodLabel: 'Memory 16',
  },
  {
    id: 17,
    src: 'photos/memory-17-1.webp',
    media: [
      { src: 'photos/memory-17-1.webp', type: 'image' },
      { src: 'photos/memory-17-2.webp', type: 'image' },
      { src: 'photos/memory-17-3.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.10.03 – 10.05',
    description: '',
    rotation: -2.2,
    moodLabel: 'Memory 17',
  },
  {
    id: 18,
    src: 'photos/memory-18.webp',
    media: [{ src: 'photos/memory-18.webp', type: 'image' }],
    caption: '',
    date: '2025.10.07',
    description: '',
    rotation: 1.6,
    moodLabel: 'Memory 18',
  },
  {
    id: 19,
    src: 'photos/memory-19-1.webp',
    media: [
      { src: 'photos/memory-19-1.webp', type: 'image' },
      { src: 'photos/memory-19-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.11.01',
    description: '',
    rotation: -1.4,
    moodLabel: 'Memory 19',
  },
  {
    id: 20,
    src: 'photos/memory-20.webp',
    media: [{ src: 'photos/memory-20.webp', type: 'image' }],
    caption: '',
    date: '2025.11.08',
    description: '',
    rotation: 1.9,
    moodLabel: 'Memory 20',
  },
  {
    id: 21,
    src: 'photos/memory-21.mp4',
    media: [{ src: 'photos/memory-21.mp4', type: 'video' }],
    caption: '',
    date: '2025.11.11',
    description: '',
    rotation: -1.8,
    moodLabel: 'Memory 21',
  },
  {
    id: 22,
    src: 'photos/memory-22-1.webp',
    media: [
      { src: 'photos/memory-22-1.webp', type: 'image' },
      { src: 'photos/memory-22-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.11.29',
    description: '',
    rotation: 1.3,
    moodLabel: 'Memory 22',
  },
  {
    id: 23,
    src: 'photos/memory-23.webp',
    media: [{ src: 'photos/memory-23.webp', type: 'image' }],
    caption: '',
    date: '2025.11.30',
    description: '',
    rotation: -2.1,
    moodLabel: 'Memory 23',
  },
  {
    id: 24,
    src: 'photos/memory-24.webp',
    media: [{ src: 'photos/memory-24.webp', type: 'image' }],
    caption: '',
    date: '2025.12.13',
    description: '',
    rotation: 1.7,
    moodLabel: 'Memory 24',
  },
  {
    id: 25,
    src: 'photos/memory-25-1.webp',
    media: [
      { src: 'photos/memory-25-1.webp', type: 'image' },
      { src: 'photos/memory-25-2.webp', type: 'image' },
      { src: 'photos/memory-25-3.webp', type: 'image' },
    ],
    caption: '',
    date: '2025.12.24 – 12.25',
    description: '',
    rotation: -1.5,
    moodLabel: 'Memory 25',
  },
  {
    id: 26,
    src: 'photos/memory-26.webp',
    media: [{ src: 'photos/memory-26.webp', type: 'image' }],
    caption: '',
    date: '2026.01.22',
    description: '',
    rotation: 2.0,
    moodLabel: 'Memory 26',
  },
  {
    id: 27,
    src: 'photos/memory-27.mp4',
    media: [{ src: 'photos/memory-27.mp4', type: 'video' }],
    caption: '',
    date: '2026.01.27 – 01.30',
    description: '',
    rotation: -1.6,
    moodLabel: 'Memory 27',
  },
  {
    id: 28,
    src: 'photos/memory-28.webp',
    media: [{ src: 'photos/memory-28.webp', type: 'image' }],
    caption: '',
    date: '2026.02.11',
    description: '',
    rotation: 1.4,
    moodLabel: 'Memory 28',
  },
  {
    id: 29,
    src: 'photos/memory-29.webp',
    media: [{ src: 'photos/memory-29.webp', type: 'image' }],
    caption: '',
    date: '2026.03.09',
    description: '',
    rotation: -1.9,
    moodLabel: 'Memory 29',
  },
  {
    id: 30,
    src: 'photos/memory-30.mp4',
    media: [{ src: 'photos/memory-30.mp4', type: 'video' }],
    caption: '',
    date: '2026.04.01',
    description: '',
    rotation: 1.8,
    moodLabel: 'Memory 30',
  },
  {
    id: 31,
    src: 'photos/memory-31.webp',
    media: [{ src: 'photos/memory-31.webp', type: 'image' }],
    caption: '',
    date: '2026.05.02',
    description: '',
    rotation: -1.3,
    moodLabel: 'Memory 31',
  },
  // 32번과 33번을 시간 순서에 맞게 교체 (1주년 2026.05.14~16 -> 2026.07.31)
  {
    id: 32,
    src: 'photos/memory-33-1.webp',
    media: [
      { src: 'photos/memory-33-1.webp', type: 'image' },
      { src: 'photos/memory-33-2.webp', type: 'image' },
    ],
    caption: '',
    date: '2026.05.14 – 05.16',
    description: '',
    rotation: 1.6,
    moodLabel: 'Memory 32',
  },
  {
    id: 33,
    src: 'photos/memory-32.webp',
    media: [{ src: 'photos/memory-32.webp', type: 'image' }],
    caption: '',
    date: '2026.07.31',
    description: '',
    rotation: -1.7,
    moodLabel: 'Memory 33',
  },
  {
    id: 34,
    src: 'photos/memory-34.webp',
    media: [{ src: 'photos/memory-34.webp', type: 'image' }],
    caption: '',
    date: '2026.09.05',
    description: '',
    rotation: 1.9,
    moodLabel: 'Memory 34',
  },
  {
    id: 35,
    src: 'photos/memory-35.webp',
    media: [{ src: 'photos/memory-35.webp', type: 'image' }],
    caption: '',
    date: '2026.10.04',
    description: '',
    rotation: -1.5,
    moodLabel: 'Memory 35',
  },
  {
    id: 36,
    src: 'photos/memory-36.webp',
    media: [{ src: 'photos/memory-36.webp', type: 'image' }],
    caption: '',
    date: '2026.11.14',
    description: '',
    rotation: 1.1,
    moodLabel: 'Memory 36',
  },
];

export const STORY_CONFIG: StoryConfig = {
  projectTitle: 'Dear Daeun',
  projectSubtitle: 'A Winter Birthday Story',
  girlfriendName: '다은',
  girlfriendNameEn: 'DAEUN',
  birthDate: '2002-11-30',
  birthdayTargetDate: '2026-11-30',
  age: 25,
  anniversaryDate: '2025-05-14 23:30',
  timezone: 'Asia/Seoul',

  theme: {
    backgroundMain: '#100B18',
    backgroundSecondary: '#160D20',
    deepRose: '#763750',
    primaryPink: '#FF85A2',
    lightPink: '#F5B6C8',
    champagneGold: '#F5D69B',
    snowWhite: '#FFF5EF',
    mutedText: '#C9B6CB',
  },

  intro: {
    topSubtitle: 'A Little Magic, Just for You',
    mainMessage: '다은아 생일축하해\n너를 위해 준비했어 ❤️',
    giftPrompt: '선물 상자를 열어봐 ♡',
  },

  loveCounter: {
    dateTitle: '2025년 5월 14일',
    subtitle: '우리의 이야기가 시작된 날.',
    bottomMessage: '평범했던 하루들이\n너를 만나 특별한 기억이 되었어.',
    nextButtonLabel: '우리의 추억을 만나볼까?',
  },

  memories: {
    headerMessage: '우리의 모든 순간이\n나에게는 소중한 기억이야.',
    nextButtonLabel: '내가 너를 사랑하는 이유',
    photos: DEFAULT_PHOTOS,
  },

  loveReasons: {
    headerTitle: '내가 너를 사랑하는 5가지 이유',
    headerSubtitle: '빛나는 하트를 하나씩 열어봐',
    nextButtonLabel: '너에게 하고 싶은 이야기',
    items: [
      {
        id: 1,
        text: '너와 함께면 평범한 하루도 설레고 재미있어',
        subtitle: 'Reason 01 · Every Ordinary Day',
      },
      {
        id: 2,
        text: '웃는 모습이 너무나 사랑스러워서',
        subtitle: 'Reason 02 · Your Lovely Smile',
      },
      {
        id: 3,
        text: '부족한 나를 믿어주고 좋아해줘서',
        subtitle: 'Reason 03 · Trust & Affection',
      },
      {
        id: 4,
        text: '더 좋은 사람이 되고 싶게 만들어줘서',
        subtitle: 'Reason 04 · A Better Person',
      },
      {
        id: 5,
        text: '세상에서 가장 예쁘고 그냥 다은이라서',
        subtitle: 'Reason 05 · Simply Because You’re Daeun',
      },
    ],
  },

  letter: {
    minDurationMs: 3200,
    msPerChar: 75,
    lines: [
      { id: 1, text: '다은아.', durationMs: 2800, emphasis: true },
      {
        id: 2,
        text: '오늘은 내가 세상에서 가장 사랑하는 사람이\n태어난 날이야.',
      },
      {
        id: 3,
        text: '어떻게 하면 다은이에게 오래도록 기억에 남을\n생일을 선물할 수 있을까 고민했어.',
      },
      {
        id: 4,
        text: '그래서 이번에는 조금 특별한 방법으로\n다은이에게 내 마음을 전해 보려고 해.',
      },
      { id: 5, text: '2025년 5월 14일.', durationMs: 3000, emphasis: true },
      {
        id: 6,
        text: '서로의 일상에 우리가 함께하기 시작한 날.\n\n그날의 우리가 지금의 우리를 상상할 수 있었을까?',
      },
      {
        id: 7,
        text: '다은이와 맛있는 음식을 먹고\n별것 아닌 이야기로 웃고\n함께 걷고 사진을 남겼던 수많은 순간들.',
      },
      {
        id: 8,
        text: '그때는 그저 평범한 하루라고 생각했는데\n돌아보니 하나하나가 참 소중한 추억이더라.',
      },
      {
        id: 9,
        text: '내 평범한 일상을 행복한 추억으로 만들어줘서 고마워.',
        emphasis: true,
      },
      {
        id: 10,
        text: '물론 우리가 항상 행복하기만 했던 건 아니지.\n\n서로의 마음을 이해하지 못할 때도 있었고\n내가 서툴러서 다은이를 서운하게 했던 순간도 있었을 거야.',
      },
      {
        id: 11,
        text: '지금까지 우리 정말 많이 싸웠잖아.\n\n앞으로는 싸우는 일도 많이 줄이고\n서로 조금 더 이해하고 배려하면서 예쁘게 만나자.',
      },
      {
        id: 12,
        text: '표현하지 못했던 고마움도\n조금 더 따뜻하게 말해 줄 수 있었던 순간들도\n앞으로는 놓치지 않으려고 해.',
      },
      {
        id: 13,
        text: '익숙함 속에서도 다은이의 소중함을 잊지 않을게.',
        emphasis: true,
      },
      {
        id: 14,
        text: '앞으로는 다은이에게 더 예쁘게 말하고\n더 다정하게 표현할게.\n\n욱하지 않고 다은이의 마음을 먼저 생각할 수 있도록 노력할게.',
      },
      {
        id: 15,
        text: '다은이가 행복할 때 가장 가까이에서 함께 웃고\n다은이가 힘들 때 가장 먼저 생각나는 사람이 되고 싶어.',
      },
      {
        id: 16,
        text: '앞으로 함께 가보고 싶은 곳도\n같이 먹고 싶은 음식도\n다은이와 나누고 싶은 이야기도 정말 많아.',
      },
      {
        id: 17,
        text: '지금보다 조금 더 어른이 된 우리도\n시간이 흘러 지금을 추억하는 우리도\n여전히 서로의 곁에 있었으면 좋겠어.',
      },
      {
        id: 18,
        text: '다은아 태어나줘서 고마워.',
        durationMs: 3600,
        emphasis: true,
      },
      {
        id: 19,
        text: '수많은 사람 중에 나를 만나고\n나를 사랑해 줘서 고마워.',
        durationMs: 4200,
        emphasis: true,
      },
      {
        id: 20,
        text: '오늘만큼은 세상 누구보다 행복했으면 좋겠어.\n\n다은이가 바라는 모든 일들이 이루어지고\n앞으로의 날들이 행복으로 가득하기를 바라.',
      },
      {
        id: 21,
        text: '다은이의 스물다섯 번째 생일을\n진심으로 축하해.',
        durationMs: 4200,
        emphasis: true,
      },
      {
        id: 22,
        text: '내년에도 그다음 해에도\n그리고 아주 먼 훗날에도\n\n오늘처럼 다은이의 생일을 축하해 주고 싶어.',
      },
      {
        id: 23,
        text: '어제보다 오늘 더\n오늘보다 내일 더 사랑할게.',
        durationMs: 4000,
        emphasis: true,
      },
      {
        id: 24,
        text: 'Happy Birthday, My Love.',
        durationMs: 4000,
        emphasis: true,
      },
      {
        id: 25,
        text: '아 그리고 다은아.\n\n생일인데 빠질 수 없는 게 하나 있잖아?',
        durationMs: 4200,
        isClosing: true,
      },
      {
        id: 26,
        text: '이제 눈을 감고\n다은이의 가장 예쁜 소원을 빌어 봐. ❤️',
        durationMs: 4500,
        isClosing: true,
      },
    ],
  },

  birthday: {
    promptTitle: '다은아, 생일 축하해!',
    promptSubtitle: '소원을 빌고 촛불을 하나씩 꺼봐.',
    candles: {
      numberCandles: ['2', '5'],
      regularCandleCount: 4,
    },
    finalMessage: {
      headline: 'Happy Birthday',
      name: 'DAEUN',
      birthDateFormatted: '2002.11.30',
      wishLine: '너의 모든 날이 행복하기를.',
      loveLine: '사랑해, 다은아.',
    },
    replayStoryLabel: '우리의 이야기 다시 보기',
    rereadLetterLabel: '편지 다시 읽기',
  },

  audio: {
    src: 'audio/music-box.mp3',
    defaultVolume: 0.45,
    letterVolumeMultiplier: 0.65,
    finaleVolumeMultiplier: 1.25,
  },

  graphics: {
    defaultQuality: 'high',
    snowCountHigh: 120,
    snowCountLow: 45,
    heartCountHigh: 26,
    heartCountLow: 10,
    treeParticlesHigh: 4200,
    treeParticlesLow: 1600,
  },
};

/**
 * 설정값이 누락되거나 비정상적인 경우에도 안전하게 기본값을 보장하는 헬퍼
 */
export function getSafeStoryConfig(override?: Partial<StoryConfig>): StoryConfig {
  if (!override) return STORY_CONFIG;
  return {
    ...STORY_CONFIG,
    ...override,
    theme: {
      ...STORY_CONFIG.theme,
      ...(override.theme ?? {}),
    },
    intro: {
      ...STORY_CONFIG.intro,
      ...(override.intro ?? {}),
    },
    loveCounter: {
      ...STORY_CONFIG.loveCounter,
      ...(override.loveCounter ?? {}),
    },
    memories: {
      ...STORY_CONFIG.memories,
      ...(override.memories ?? {}),
      photos:
        override.memories?.photos && override.memories.photos.length > 0
          ? override.memories.photos
          : STORY_CONFIG.memories.photos,
    },
    loveReasons: {
      ...STORY_CONFIG.loveReasons,
      ...(override.loveReasons ?? {}),
      items:
        override.loveReasons?.items && override.loveReasons.items.length > 0
          ? override.loveReasons.items
          : STORY_CONFIG.loveReasons.items,
    },
    letter: {
      ...STORY_CONFIG.letter,
      ...(override.letter ?? {}),
      lines:
        override.letter?.lines && override.letter.lines.length > 0
          ? override.letter.lines
          : STORY_CONFIG.letter.lines,
    },
    birthday: {
      ...STORY_CONFIG.birthday,
      ...(override.birthday ?? {}),
      candles: {
        ...STORY_CONFIG.birthday.candles,
        ...(override.birthday?.candles ?? {}),
      },
      finalMessage: {
        ...STORY_CONFIG.birthday.finalMessage,
        ...(override.birthday?.finalMessage ?? {}),
      },
    },
    audio: {
      ...STORY_CONFIG.audio,
      ...(override.audio ?? {}),
      defaultVolume: clampNumber(
        override.audio?.defaultVolume ?? STORY_CONFIG.audio.defaultVolume,
        0,
        1
      ),
    },
    graphics: {
      ...STORY_CONFIG.graphics,
      ...(override.graphics ?? {}),
    },
  };
}

function clampNumber(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}
