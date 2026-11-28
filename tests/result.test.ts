import { expect, test, beforeEach, vi } from 'vitest';
import { renderResult } from '../src/ui/screens/result';
import { storage } from '../src/core/storage';
import { calendarDayKey, resolveFokusTimeZone } from '../src/core/streak';
import { registry } from '../src/exercises/registry';
import type { Session, SessionItem } from '../src/core/types';

beforeEach(() => {
  storage.reset();
  document.body.innerHTML = '<div id="app"></div>';
});

test('renderResult Mastery Progression UI v1 - basic provenance', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      {
        exerciseId: 'grid-memory',
        level: 3,
        accuracy: 0.9,
        avgRtMs: 1200,
        score: 45,
        performance: 450,
        masteryBefore: 20,
        masteryAfter: 25,
        difficultyBefore: 3.0,
        difficultyAfter: 3.2,
        confidenceAfter: 80,
        progressionState: 'up'
      }
    ]
  };

  renderResult(container, { session });
  
  const html = container.innerHTML;
  
  // Data provenance
  expect(html).toContain('Матрица'); // Result=Registry
  expect(html).toContain('Форма 450');
  expect(html).toContain('25'); // masteryAfter
  expect(html).toContain('(+5)'); // mastery delta
  expect(html).toContain('3.2'); // difficultyAfter
  expect(html).toContain('(+0.2)'); // difficulty delta
  // Methodology v2: one block never yields a trend verdict and no confidence percentage is shown.
  expect(html).not.toContain('80%');
  expect(html).not.toMatch(/Уверенность|📈 Растёт/);
  expect(html).toContain('Пока мало сопоставимых блоков');
  expect(html).toContain('1 из 6');
  
  // Next-step provenance (engine v2 reasons, with legacy-heuristic fallback)
  expect(html).toContain('Дальше:');
  expect(html).toMatch(/Интервал|Слот|стимул|области|цели|Сбалансированная|навыка|Забытый|Рабочий темп|Короткая разминка/);
});

test('renderResult - mastery delta zero / plateau / low confidence', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-2',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      {
        exerciseId: 'math-sprint',
        level: 5,
        accuracy: 0.8,
        avgRtMs: 1500,
        score: 30,
        performance: 300,
        masteryBefore: 40,
        masteryAfter: 40,
        difficultyBefore: 5.0,
        difficultyAfter: 5.0,
        confidenceAfter: 10, // Low confidence
        progressionState: 'plateau'
      }
    ]
  };

  renderResult(container, { session });
  
  const html = container.innerHTML;
  expect(html).toContain('(=)'); // Zero delta
  expect(html).toContain('Пока мало сопоставимых блоков');
  expect(html).not.toContain('10%');
});

test('renderResult - mastery delta negative / down', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-3',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      {
        exerciseId: 'stroop',
        level: 4,
        accuracy: 0.5,
        avgRtMs: 2000,
        score: 10,
        performance: 100,
        masteryBefore: 50,
        masteryAfter: 45,
        difficultyBefore: 4.5,
        difficultyAfter: 4.0,
        confidenceAfter: 100,
        progressionState: 'down'
      }
    ]
  };

  renderResult(container, { session });
  
  const html = container.innerHTML;
  expect(html).toContain('(-5)'); // negative mastery
  expect(html).toContain('(-0.5)'); // negative difficulty
  expect(html).not.toContain('📉 Падает'); // a single block is not a downward trend
  expect(html).toContain('Пока мало сопоставимых блоков');
});

test('renderResult - legacy / empty state (stale snapshot fallback)', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-legacy',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      {
        exerciseId: 'sequence',
        level: 2,
        accuracy: 0.8,
        avgRtMs: 1000,
        score: 25
      } as SessionItem
    ]
  };

  renderResult(container, { session });
  
  const html = container.innerHTML;
  // Should compute default Fallbacks safely
  expect(html).toContain('Форма 250'); // score * 10
  expect(html).toContain('(=)');
  expect(html).toContain('Пока мало сопоставимых блоков'); // legacy item: no fake precision
});

test('renderResult - V6 Next Action - Weak result (suggests repeat/rest)', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-weak',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      { exerciseId: 'stroop', level: 2, accuracy: 0.4, avgRtMs: 2000, score: 10 } as SessionItem,
      { exerciseId: 'grid-memory', level: 2, accuracy: 0.4, avgRtMs: 2000, score: 10 } as SessionItem,
      { exerciseId: 'math-sprint', level: 2, accuracy: 0.4, avgRtMs: 2000, score: 10 } as SessionItem,
    ]
  };

  renderResult(container, { session });
  const html = container.innerHTML;
  expect(html).toContain('Сделать перерыв');
  expect(html).toContain('Точность просела, рекомендуем отдых');
  expect(html).toContain('Повторить (ещё раз)');
});

test('renderResult - V6 Next Action - Early exit (short session)', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-short',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 60,
    items: [
      { exerciseId: 'stroop', level: 2, accuracy: 0.9, avgRtMs: 1000, score: 30 } as SessionItem
    ]
  };

  renderResult(container, { session });
  const html = container.innerHTML;
  expect(html).toContain('Дальше:');
  expect(html).toContain('Короткая разминка, можно ещё');
  expect(html).toContain('Вернуться позже');
});

test('renderResult - V6 Next Action - Success', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-success',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      { exerciseId: 'stroop', level: 2, accuracy: 0.9, avgRtMs: 1000, score: 30 } as SessionItem,
      { exerciseId: 'grid-memory', level: 2, accuracy: 0.9, avgRtMs: 1000, score: 30 } as SessionItem,
      { exerciseId: 'math-sprint', level: 2, accuracy: 0.9, avgRtMs: 1000, score: 30 } as SessionItem,
    ]
  };

  renderResult(container, { session });
  const html = container.innerHTML;
  expect(html).toContain('Дальше:');
});

test('renderResult - V6 Next Action - No Data', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-empty',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 0,
    items: []
  };

  renderResult(container, { session });
  const html = container.innerHTML;
  expect(html).toContain('Программа');
  expect(html).toContain('Нет данных о тренировке');
  expect(html).not.toContain('Как прошла тренировка?'); // No feedback on empty session
});

test('renderResult - V6 Feedback Loop interactions', async () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'test-session-feedback',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      { exerciseId: 'stroop', level: 2, accuracy: 0.8, avgRtMs: 1000, score: 30 } as SessionItem
    ]
  };

  renderResult(container, { session });
  expect(container.querySelector('#session-feedback-slot')).toBeTruthy();

  await vi.waitFor(() => {
    expect(container.querySelectorAll('.btn-session-feel').length).toBe(3);
  }, { timeout: 10000 });

  const upBtn = container.querySelector('[data-feel="up"]') as HTMLButtonElement;
  expect(upBtn).toBeTruthy();
  upBtn.click();
  (container.querySelector('#sf-save') as HTMLButtonElement).click();

  await vi.waitFor(() => {
    const p = storage.getProfile();
    expect((p as any).lastFeedback.val).toBe('easy');
    expect((p as any).lastFeedback.date).toBeDefined();
  }, { timeout: 10000 });

  expect(container.textContent).toMatch(/Сохранено/i);
});

test('renderResult - First week continuity message', () => {
  const container = document.getElementById('app')!;
  
  const p = storage.getProfile();
  p.onboarded = true;
  p.firstWeekPlan = {
    startDate: calendarDayKey(new Date(), resolveFokusTimeZone().timeZone),
    targetSessionSec: 300,
    primaryGoal: 'balance',
    skipPolicy: 'one-forgiven',
    days: [
      { day: 1, durationSec: 300, focusDomains: ['attention'], intensity: 'gentle', label: 'Знакомство' }
    ]
  };
  storage.setProfile(p);
  
  const session: Session = {
    id: 'test-session-first-week',
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    durationSec: 300,
    items: [
      { exerciseId: 'stroop', level: 2, accuracy: 0.8, avgRtMs: 1000, score: 30 } as SessionItem
    ]
  };

  renderResult(container, { session });
  
  const html = container.innerHTML;
  expect(html).toContain('День 1 · Знакомство');
  expect(html).toMatch(/Акцент дня|Лёгкий старт|короче обычного/i);
});

test('renderResult - quiet insufficient personal-norms line under hero', () => {
  const container = document.getElementById('app')!;
  // One prior + current attempt in memory → domain insufficient (n=1 past).
  storage.addSession({
    id: 'prior-mem',
    startedAt: '2026-10-20T10:00:00.000Z',
    finishedAt: '2026-10-20T10:05:00.000Z',
    durationSec: 300,
    items: [
      { exerciseId: 'grid-memory', level: 2, accuracy: 0.7, avgRtMs: 1000, score: 28 } as SessionItem
    ]
  });
  const session: Session = {
    id: 'current-mem',
    startedAt: '2026-10-29T10:00:00.000Z',
    finishedAt: '2026-10-29T10:05:00.000Z',
    durationSec: 300,
    items: [
      { exerciseId: 'grid-memory', level: 2, accuracy: 0.8, avgRtMs: 900, score: 32 } as SessionItem
    ]
  };

  renderResult(container, { session });

  const normsEl = container.querySelector('[data-local-norms="1"]');
  expect(normsEl).toBeTruthy();
  expect(normsEl?.classList.contains('result-local-norms')).toBe(true);
  const text = normsEl?.textContent || '';
  expect(text).toMatch(/Память|мало данных/);
  expect(text).not.toMatch(/Лучше \d+%/);
  expect(text.toLowerCase()).not.toMatch(/населен|мир|wikium/);
});

test('renderResult - empty history still shows quiet norms hint', () => {
  const container = document.getElementById('app')!;
  const session: Session = {
    id: 'first-ever',
    startedAt: '2026-10-29T12:00:00.000Z',
    finishedAt: '2026-10-29T12:05:00.000Z',
    durationSec: 300,
    items: [
      { exerciseId: 'grid-memory', level: 1, accuracy: 0.75, avgRtMs: 1100, score: 25 } as SessionItem
    ]
  };

  renderResult(container, { session });

  const normsEl = container.querySelector('[data-local-norms="1"]');
  expect(normsEl).toBeTruthy();
  const text = normsEl?.textContent || '';
  // Domain has the current sample → domain-aware insufficient (n=0 past).
  expect(text).toMatch(/мало данных|Личные нормы появятся|Пока мало/);
  expect(text).not.toMatch(/Лучше \d+%/);
});
