# Dear Daeun — A Winter Birthday Story

다은의 스물네 번째 생일(2026년 11월 30일)을 축하하기 위해 제작된 **Romantic Pink Christmas × Cinematic Birthday** 인터랙티브 웹 경험입니다.

별도의 백엔드나 데이터베이스 없이 **GitHub Pages**에 정적으로 배포할 수 있으며, 모바일 스마트폰(iPhone Safari, Android Chrome 등)에서의 몰입 경험을 최우선으로 설계했습니다.

---

## 목차

1. [구성된 6개 챕터](#1-구성된-6개-챕터)
2. [기술 스택](#2-기술-스택)
3. [로컬 실행 방법](#3-로컬-실행-방법)
4. [개인화 방법 (`src/config/story.config.ts`)](#4-개인화-방법)
5. [추억 사진 20장 추가 및 EXIF 제거 방법](#5-추억-사진-20장-추가-및-exif-제거-방법)
6. [배경음악 변경 방법](#6-배경음악-변경-방법)
7. [GitHub Pages 배포 절차](#7-github-pages-배포-절차)
8. [개인정보 보호 안내](#8-개인정보-보호-안내)

---

## 1. 구성된 6개 챕터

1. **Chapter 01 — 너를 위한 특별한 선물**: 커스텀 GLSL 셰이더로 구현한 3D 파티클 크리스마스트리, 나선형 빛의 리본, 황금빛 별, 3D 선물 상자 열림 연출
2. **Chapter 02 — 우리가 함께한 시간**: `Asia/Seoul` 기준 실시간 연애 D-day(첫날=1일) 및 경과 일·시·분·초 카운터
3. **Chapter 03 — 우리의 소중한 순간들**: 20장의 폴라로이드 추억 앨범 (터치 스와이프, 확대 보기, 사진 누락 시 감성 플레이스홀더)
4. **Chapter 04 — 내가 너를 사랑하는 5가지 이유**: 떠다니는 5개의 3D 빛나는 하트 인터랙션과 전체 화면 시네마틱 메시지
5. **Chapter 05 — 너에게 하고 싶은 이야기**: 영화 독백 스타일의 생일 편지 (문장별 자동 진행, 터치 넘김, 일시정지, 다시 읽기)
6. **Chapter 06 — Happy Birthday, Daeun**: 숫자 `2`, `4` 촛불이 꽂힌 3D 2단 생일 케이크, 촛불 소등 연기 효과, 하트 및 대규모 폭죽 엔딩

---

## 2. 기술 스택

- **Core**: React 19, TypeScript, Vite 6
- **3D & Shaders**: Three.js, React Three Fiber, React Three Drei, Custom GLSL Shaders
- **Animation & UI**: Framer Motion, GSAP, Tailwind CSS v4, Lucide React
- **Canvas & Audio**: 2D Canvas 파티클(눈, 하트, 별빛/보케, 폭죽), Web Audio API 오르골 신시사이저
- **Testing & Deploy**: Vitest, Testing Library, Playwright, GitHub Actions, GitHub Pages

---

## 3. 로컬 실행 방법

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행
npm run dev

# 3. 타입 검사 & 단위 테스트 & 프로덕션 빌드
npm run typecheck
npm test
npm run build
```

---

## 4. 개인화 방법

모든 문구, 날짜, 사진 설명, 사랑하는 이유 5개, 생일 편지, 촛불 숫자, 음악 볼륨, 파티클 수는 아래 파일 한 곳에서 수정할 수 있습니다.

- [`src/config/story.config.ts`](src/config/story.config.ts)

### 편지 수정하기
`STORY_CONFIG.letter.lines` 배열의 `text`와 `durationMs`(선택)를 수정하세요. 줄바꿈은 `\n`을 사용합니다.

### 사랑하는 이유 수정하기
`STORY_CONFIG.loveReasons.items` 배열의 5개 항목을 수정하세요.

### 촛불 숫자/개수 수정하기
`STORY_CONFIG.birthday.candles`의 `numberCandles: ['2', '4']`와 `regularCandleCount`를 수정하세요.

---

## 5. 추억 사진 20장 추가 및 EXIF 제거 방법

1. 준비한 20장의 사진을 WebP 형식으로 변환해 아래 경로에 저장합니다.
   - `public/photos/photo-01.webp` ~ `public/photos/photo-20.webp`
2. [`src/config/story.config.ts`](src/config/story.config.ts)의 `DEFAULT_PHOTOS`에서 각 사진의 `caption`(손글씨 문구), `date`(날짜), `description`(설명)을 수정합니다.
3. 실제 사진이 없는 상태에서도 오류가 발생하지 않고 감성적인 플레이스홀더로 표시됩니다.

### 사진 EXIF(위치/기기 정보) 제거 방법

GitHub Pages는 공개 웹사이트이므로, 사진을 올리기 전에 반드시 GPS 위치 정보 등의 EXIF 메타데이터를 제거하세요.

- **Windows**: 사진 선택 → 우클릭 → **속성** → **자세히** 탭 → 하단 **속성 및 개인 정보 제거**
- **macOS**: 사진 앱에서 내보내기 시 **위치 정보 포함** 체크 해제 또는 `exiftool -all= photo-01.webp`
- **웹/CLI 도구**: `sharp`, `ImageMagick`(`magick input.jpg -strip -resize 1400x1400\> -quality 82 photo-01.webp`)

---

## 6. 배경음악 변경 방법

- 오르골 크리스마스 캐럴 MP3 파일을 `public/audio/music-box.mp3` 경로에 추가하면 자동으로 해당 음원이 재생됩니다.
- 저작권이 있는 상업용 음원을 무단으로 업로드하지 마세요.
- 음원 파일이 없는 경우, 내장된 **Web Audio API 오르골 신시사이저**가 퍼블릭 도메인 크리스마스 캐럴(*Silent Night*)을 자동으로 부드럽게 연주합니다.

---

## 7. GitHub Pages 배포 절차

이 프로젝트에는 `.github/workflows/deploy.yml` 워크플로가 이미 포함되어 있습니다.

1. GitHub에 새 저장소를 생성하고 코드를 푸시합니다. (단, 실제 개인 사진과 편지 내용을 모두 확인한 뒤 공개 배포하세요.)
2. GitHub 저장소 상단 **Settings** → 좌측 **Pages**로 이동합니다.
3. **Build and deployment** → **Source**를 **GitHub Actions**로 선택합니다.
4. `main` 브랜치에 push되면 자동으로 `npm ci` → 타입 검사 → 단위 테스트 → 프로덕션 빌드 → GitHub Pages 배포가 진행됩니다.
5. 배포 시 `VITE_BASE_PATH="/<저장소이름>/"`가 자동 설정되어 하위 경로에서도 모든 사진·음악·에셋이 정상 로드됩니다.

---

## 8. 개인정보 보호 안내

- 검색 엔진 노출을 최소화하기 위해 `index.html`에 `noindex, nofollow` 메타태그와 `public/robots.txt`(`Disallow: /`)가 적용되어 있습니다.
- **중요**: `noindex`와 `robots.txt`는 검색 엔진 크롤러에 대한 요청일 뿐, **실제 접근 제어나 보안 기능이 아닙니다.** URL을 아는 사람은 누구나 접속할 수 있으므로 공개 저장소 배포 전 사진과 문구에 민감한 개인정보가 없는지 반드시 확인하세요.
