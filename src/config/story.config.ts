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

export interface MemoryPhoto {
  /** 고유 번호 (1 ~ 20) */
  id: number;
  /** public 폴더 기준 상대 경로 (예: "photos/photo-01.webp") */
  src: string;
  /** 사진 아래 손글씨 느낌의 짧은 문구 */
  caption: string;
  /** 촬영 날짜 (표시용 문자열) */
  date: string;
  /** 사진에 대한 따뜻한 짧은 설명 */
  description: string;
  /** 폴라로이드 미세 회전 각도 (deg) */
  rotation: number;
  /** 실제 사진이 없을 때 표시되는 플레이스홀더 계절/분위기 키워드 */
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
 * 기본 20장 추억 사진 설정
 * 실제 사진 파일을 public/photos/photo-01.webp ~ photo-20.webp에 넣으면
 * 자동으로 플레이스홀더 대신 실제 사진이 표시됩니다.
 */
const DEFAULT_PHOTOS: MemoryPhoto[] = [
  {
    id: 1,
    src: 'photos/photo-01.webp',
    caption: '우리의 이야기가 시작된 날',
    date: '2025.05.14',
    description: '설레는 마음으로 마주 보던 그날의 공기까지 선명해.',
    rotation: -2.4,
    moodLabel: 'First Chapter',
  },
  {
    id: 2,
    src: 'photos/photo-02.webp',
    caption: '처음 함께 걸었던 저녁 산책',
    date: '2025.05.24',
    description: '조금 느리게 걸어도 좋았던 봄의 끝자락.',
    rotation: 1.8,
    moodLabel: 'Spring Breeze',
  },
  {
    id: 3,
    src: 'photos/photo-03.webp',
    caption: '네가 웃던 카페 창가 자리',
    date: '2025.06.08',
    description: '햇살보다 네 미소가 더 눈부셨던 오후.',
    rotation: -1.5,
    moodLabel: 'Warm Sunlight',
  },
  {
    id: 4,
    src: 'photos/photo-04.webp',
    caption: '비 오는 날 나눈 작은 우산',
    date: '2025.06.29',
    description: '어깨가 조금 젖어도 마냥 즐거웠던 여름비.',
    rotation: 2.6,
    moodLabel: 'Rainy Serenade',
  },
  {
    id: 5,
    src: 'photos/photo-05.webp',
    caption: '반짝이던 여름밤의 불빛',
    date: '2025.07.18',
    description: '밤공기마저 달콤하게 느껴졌던 날.',
    rotation: -2.1,
    moodLabel: 'Summer Glow',
  },
  {
    id: 6,
    src: 'photos/photo-06.webp',
    caption: '바다 냄새와 너의 웃음소리',
    date: '2025.08.09',
    description: '파도 소리에 섞여 들리던 네 목소리가 참 좋았어.',
    rotation: 1.3,
    moodLabel: 'Ocean Whisper',
  },
  {
    id: 7,
    src: 'photos/photo-07.webp',
    caption: '함께 맞이한 100일',
    date: '2025.08.21',
    description: '작은 케이크 앞에서 서로의 손을 꼭 잡았던 순간.',
    rotation: -1.9,
    moodLabel: '100 Days',
  },
  {
    id: 8,
    src: 'photos/photo-08.webp',
    caption: '노을이 물든 언덕 위에서',
    date: '2025.09.14',
    description: '분홍빛 하늘 아래 나란히 서 있던 우리.',
    rotation: 2.2,
    moodLabel: 'Rose Sunset',
  },
  {
    id: 9,
    src: 'photos/photo-09.webp',
    caption: '선선한 바람이 불던 가을 길',
    date: '2025.10.05',
    description: '주머니 속에서 맞잡은 손이 따뜻했던 날.',
    rotation: -2.7,
    moodLabel: 'Autumn Walk',
  },
  {
    id: 10,
    src: 'photos/photo-10.webp',
    caption: '우연히 발견한 예쁜 골목',
    date: '2025.10.26',
    description: '어디로 가든 너와 함께면 여행 같았어.',
    rotation: 1.6,
    moodLabel: 'Hidden Alley',
  },
  {
    id: 11,
    src: 'photos/photo-11.webp',
    caption: '첫겨울을 함께 기다리며',
    date: '2025.11.15',
    description: '따뜻한 코코아 한 잔에 나누던 소소한 이야기.',
    rotation: -1.2,
    moodLabel: 'First Winter',
  },
  {
    id: 12,
    src: 'photos/photo-12.webp',
    caption: '함께 축하한 너의 생일',
    date: '2025.11.30',
    description: '내년에도, 그다음 해에도 곁에 있고 싶다고 다짐한 날.',
    rotation: 2.5,
    moodLabel: 'Sweet Birthday',
  },
  {
    id: 13,
    src: 'photos/photo-13.webp',
    caption: '우리의 첫 크리스마스',
    date: '2025.12.25',
    description: '반짝이는 트리보다 네 눈빛이 더 예뻤던 밤.',
    rotation: -2.0,
    moodLabel: 'Pink Christmas',
  },
  {
    id: 14,
    src: 'photos/photo-14.webp',
    caption: '새해를 함께 맞이한 순간',
    date: '2026.01.01',
    description: '2026년의 첫 페이지에 네 이름이 있어서 행복했어.',
    rotation: 1.4,
    moodLabel: 'New Year',
  },
  {
    id: 15,
    src: 'photos/photo-15.webp',
    caption: '눈 내리던 날의 발자국',
    date: '2026.02.07',
    description: '하얀 눈 위에 나란히 남긴 두 개의 발자국.',
    rotation: -1.7,
    moodLabel: 'Snowy Footsteps',
  },
  {
    id: 16,
    src: 'photos/photo-16.webp',
    caption: '다시 찾아온 벚꽃의 계절',
    date: '2026.04.04',
    description: '흩날리는 꽃잎 사이로 웃어주던 너.',
    rotation: 2.1,
    moodLabel: 'Cherry Blossom',
  },
  {
    id: 17,
    src: 'photos/photo-17.webp',
    caption: '우리가 함께한 1주년',
    date: '2026.05.14',
    description: '사계절을 함께 지나오며 더 깊어진 우리.',
    rotation: -2.3,
    moodLabel: '1st Anniversary',
  },
  {
    id: 18,
    src: 'photos/photo-18.webp',
    caption: '한여름의 반짝이는 기억',
    date: '2026.07.25',
    description: '평범한 주말도 너 덕분에 영화 같았던 날.',
    rotation: 1.9,
    moodLabel: 'Midsummer Dream',
  },
  {
    id: 19,
    src: 'photos/photo-19.webp',
    caption: '가을빛이 머물던 오후',
    date: '2026.10.18',
    description: '말없이 나란히 앉아 있어도 편안했던 시간.',
    rotation: -1.4,
    moodLabel: 'Golden Hour',
  },
  {
    id: 20,
    src: 'photos/photo-20.webp',
    caption: '그리고 오늘, 너의 스물다섯 번째 겨울',
    date: '2026.11.30',
    description: '앞으로 채워갈 수많은 페이지의 가장 빛나는 순간.',
    rotation: 1.1,
    moodLabel: 'Forever With You',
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
  anniversaryDate: '2025-05-14',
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
        text: '네가 웃는 모습을 보면 나도 모르게 행복해져서.',
        subtitle: 'Reason 01 · Your Smile',
      },
      {
        id: 2,
        text: '별것 아닌 하루도 너와 함께하면 특별해져서.',
        subtitle: 'Reason 02 · Every Ordinary Day',
      },
      {
        id: 3,
        text: '너와 이야기하는 시간이 언제나 즐거워서.',
        subtitle: 'Reason 03 · Our Conversations',
      },
      {
        id: 4,
        text: '서로의 부족한 모습까지 이해하며 함께할 수 있어서.',
        subtitle: 'Reason 04 · Understanding',
      },
      {
        id: 5,
        text: '앞으로의 수많은 순간도 너와 함께하고 싶어서.',
        subtitle: 'Reason 05 · All Our Tomorrows',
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
        text: '오늘은 세상에서 내가 가장 축하해 주고 싶은 사람이 태어난 날이야.',
      },
      {
        id: 3,
        text: '어떤 선물을 준비하면 네가 좋아할까 고민하다가,\n이번에는 조금 특별한 방법으로 내 마음을 전하고 싶었어.',
      },
      { id: 4, text: '2025년 5월 14일.', durationMs: 3000, emphasis: true },
      {
        id: 5,
        text: '우리의 이야기가 시작된 그날부터 지금까지,\n너와 함께한 시간은 내게 정말 소중한 기억으로 남아 있어.',
      },
      {
        id: 6,
        text: '함께 웃었던 순간들, 별것 아닌 이야기를 나누었던 시간들,\n그리고 평범하게 보냈던 하루들까지.',
      },
      {
        id: 7,
        text: '돌아보면 특별한 건 우리가 어디에 있었는지가 아니라,\n그 순간에 네가 함께 있었다는 것 같아.',
      },
      {
        id: 8,
        text: '가끔은 내가 서툴러서 내 마음을 충분히 표현하지 못할 때도 있지만,',
      },
      {
        id: 9,
        text: '네가 내 곁에 있다는 사실을 당연하게 생각하지 않을게.',
        emphasis: true,
      },
      {
        id: 10,
        text: '앞으로도 너의 기쁜 순간에는 함께 웃고,\n힘든 순간에는 곁에서 힘이 되어주는 사람이 되고 싶어.',
      },
      {
        id: 11,
        text: '우리에게 아직 함께 만들어 갈 추억이 많이 남아 있다는 게 참 좋아.',
      },
      { id: 12, text: '다은아, 태어나줘서 고마워.', durationMs: 3600, emphasis: true },
      { id: 13, text: '그리고 내 삶에 와줘서 고마워.', durationMs: 3600, emphasis: true },
      {
        id: 14,
        text: '너의 스물다섯 번째 생일을 진심으로 축하해.',
        durationMs: 4000,
        emphasis: true,
      },
      {
        id: 15,
        text: '앞으로 맞이할 생일에도 네 곁에서 축하해 줄 수 있었으면 좋겠어.',
      },
      { id: 16, text: '많이 사랑해.', durationMs: 3400, emphasis: true },
      { id: 17, text: 'Happy Birthday, My Love.', durationMs: 4000, emphasis: true },
      {
        id: 18,
        text: '그리고 아직,\n너를 위한 마지막 선물이 하나 남았어.',
        durationMs: 4200,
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
