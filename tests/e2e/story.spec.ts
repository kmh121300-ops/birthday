import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'iphone-14', width: 390, height: 844 },
  { name: 'iphone-14-pro-max', width: 430, height: 932 },
  { name: 'ipad', width: 768, height: 1024 },
  { name: 'laptop', width: 1440, height: 900 },
  { name: 'desktop', width: 1920, height: 1080 },
];

test.describe('Dear Daeun 전체 6개 챕터 인터랙션 및 뷰포트 검증', () => {
  test('6개 챕터 전체 플로우 (선물 상자 -> 카운터 -> 20장 폴라로이드 -> 5개 하트 -> 편지 -> 촛불 소등 & 폭죽 엔딩 -> 다시 보기)', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        // 누락된 예시 사진/음원 404는 의도된 플레이스홀더 동작이므로 제외
        const text = msg.text();
        if (!text.includes('404') && !text.includes('Failed to load resource')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    // Chapter 1: 인트로 확인 & 스크린샷
    await expect(page.getByText('A Little Magic, Just for You')).toBeVisible();
    await expect(page.getByText('다은아, 너를 위해 준비했어.')).toBeVisible();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: 'test-results/chapter-01-intro.png' });

    // 선물 상자 열기
    await page.getByTestId('open-gift-button').click();

    // Chapter 2: 연애 카운터
    await expect(page.getByText('2025년 5월 14일')).toBeVisible({ timeout: 6000 });
    await expect(page.getByTestId('dday-badge')).toContainText('D +');
    await expect(page.getByTestId('realtime-counter')).toBeVisible();
    await page.screenshot({ path: 'test-results/chapter-02-counter.png' });

    // Chapter 3: 20장 폴라로이드 앨범
    await page.getByTestId('counter-next-button').click();
    await expect(page.getByTestId('polaroid-counter')).toHaveText('01 / 20');
    await page.screenshot({ path: 'test-results/chapter-03-memories.png' });

    // 20장 끝까지 탐색
    for (let i = 0; i < 19; i++) {
      await page.getByTestId('polaroid-next').click();
    }
    await expect(page.getByTestId('polaroid-counter')).toHaveText('20 / 20');
    await expect(page.getByTestId('memories-next-chapter')).toBeVisible();
    await page.getByTestId('memories-next-chapter').click();

    // Chapter 4: 사랑하는 5가지 이유
    await expect(page.getByText('내가 너를 사랑하는 5가지 이유')).toBeVisible();
    await page.screenshot({ path: 'test-results/chapter-04-reasons.png' });

    for (let i = 1; i <= 5; i++) {
      await page.getByTestId(`reason-heart-${i}`).click();
      await expect(page.getByTestId('reason-overlay')).toBeVisible();
      await page.getByTestId('reason-overlay').click();
      await expect(page.getByTestId('reason-overlay')).toBeHidden();
    }
    await expect(page.getByTestId('reasons-progress')).toContainText('5 / 5');
    await page.getByTestId('reasons-next-chapter').click();

    // Chapter 5: 시네마틱 생일 편지
    await expect(page.getByTestId('letter-line')).toContainText('다은아.');
    await page.screenshot({ path: 'test-results/chapter-05-letter.png' });

    // 일시정지 토글 동작 확인
    await page.getByTestId('letter-pause-toggle').click();
    await expect(page.getByTestId('letter-pause-toggle')).toContainText('재생');

    // 터치로 편지 문장 끝까지 넘기기 (18문장)
    for (let i = 0; i < 18; i++) {
      await page.getByTestId('letter-stage').click({ position: { x: 195, y: 380 } });
      await page.waitForTimeout(80);
    }

    // Chapter 6: 3D 생일 케이크 & 촛불 소등
    await expect(page.getByText('다은아, 생일 축하해!')).toBeVisible({ timeout: 5000 });
    await page.screenshot({ path: 'test-results/chapter-06-cake.png' });

    // 촛불 6개(숫자 2, 4 + 일반 4개) 모두 끄기
    for (let i = 1; i <= 6; i++) {
      await page.getByTestId(`candle-button-${i}`).click();
    }

    // 최종 폭죽 엔딩 확인
    await expect(page.getByTestId('finale-screen')).toBeVisible({ timeout: 6000 });
    await expect(page.getByText('DAEUN')).toBeVisible();
    await expect(page.getByText('2002.11.30')).toBeVisible();
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'test-results/chapter-06-finale.png' });

    // 편지 다시 읽기 버튼 테스트
    await page.getByTestId('reread-letter-button').click();
    await expect(page.getByTestId('letter-line')).toBeVisible();

    // 처음부터 다시 보기 버튼(상단 컨트롤) 테스트
    await page.getByRole('button', { name: '처음부터 다시 보기' }).click();
    await expect(page.getByTestId('open-gift-button')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  for (const vp of VIEWPORTS) {
    test(`뷰포트 ${vp.width}x${vp.height} (${vp.name})에서 가로 스크롤 없이 정상 렌더링`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      await expect(page.getByTestId('open-gift-button')).toBeVisible();

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasHorizontalScroll).toBe(false);
    });
  }
});
