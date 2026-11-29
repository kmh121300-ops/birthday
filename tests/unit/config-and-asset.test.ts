import { describe, expect, it } from 'vitest';
import { getSafeStoryConfig, STORY_CONFIG } from '../../src/config/story.config';
import { resolveAssetPath } from '../../src/utils/asset';

describe('중앙 개인화 설정 및 GitHub Pages 정적 리소스 경로', () => {
  it('기본 설정에 36페이지의 추억, 5개의 사랑하는 이유, 숫자 2·5 촛불이 정의되어 있다', () => {
    expect(STORY_CONFIG.girlfriendName).toBe('다은');
    expect(STORY_CONFIG.age).toBe(25);
    expect(STORY_CONFIG.anniversaryDate).toBe('2025-05-14 23:30');
    expect(STORY_CONFIG.memories.photos).toHaveLength(36);
    expect(STORY_CONFIG.loveReasons.items).toHaveLength(5);
    expect(STORY_CONFIG.birthday.candles.numberCandles).toEqual(['2', '5']);
    expect(STORY_CONFIG.letter.lines.length).toBeGreaterThanOrEqual(15);
  });

  it('설정 일부가 누락되거나 비어 있어도 getSafeStoryConfig가 안전하게 기본값을 유지한다', () => {
    const safe = getSafeStoryConfig({
      memories: {
        headerMessage: '테스트',
        nextButtonLabel: '다음',
        photos: [],
      },
      audio: {
        src: 'audio/music-box.mp3',
        defaultVolume: 2.5,
        letterVolumeMultiplier: 0.6,
        finaleVolumeMultiplier: 1.2,
      },
    });
    expect(safe.memories.photos).toHaveLength(36);
    expect(safe.audio.defaultVolume).toBe(1);
  });

  it('GitHub Pages 하위 경로와 상대 경로 모두에서 정적 리소스 경로를 올바르게 생성한다', () => {
    expect(resolveAssetPath('photos/photo-01.webp', '/dear-daeun/')).toBe(
      '/dear-daeun/photos/photo-01.webp'
    );
    expect(resolveAssetPath('/audio/music-box.mp3', '/dear-daeun')).toBe(
      '/dear-daeun/audio/music-box.mp3'
    );
    expect(resolveAssetPath('photos/photo-01.webp', './')).toBe('./photos/photo-01.webp');
    expect(resolveAssetPath('https://example.com/a.webp', '/dear-daeun/')).toBe(
      'https://example.com/a.webp'
    );
  });
});
