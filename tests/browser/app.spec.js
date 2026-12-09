import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';

const bank = JSON.parse(readFileSync(new URL('../../public/questions.json', import.meta.url)));
const ethernet = JSON.parse(readFileSync(new URL('../../public/questions-4-7.json', import.meta.url)));
const finalExam = JSON.parse(readFileSync(new URL('../../public/questions-final-exam.json', import.meta.url)));
const networks = JSON.parse(readFileSync(new URL('../../public/questions-8-10.json', import.meta.url)));
const addressing = JSON.parse(readFileSync(new URL('../../public/questions-11-13.json', import.meta.url)));
const applications = JSON.parse(readFileSync(new URL('../../public/questions-14-15.json', import.meta.url)));
const security = JSON.parse(readFileSync(new URL('../../public/questions-16-17.json', import.meta.url)));
const ndgLinux = JSON.parse(readFileSync(new URL('../../public/questions-ndg-linux-final.json', import.meta.url)));
const single = bank.questions.find(q => q.type === 'single_select');
const multiple = bank.questions.find(q => q.type === 'multiple_select');
const matching = bank.questions.find(q => q.type === 'matching');

async function useQuestions(page, questions) {
  await page.route('**/questions.json', route => route.fulfill({ json: { version: 1, questions } }));
  await page.route('**/questions-4-7.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-final-exam.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-8-10.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-11-13.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-14-15.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-16-17.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-ndg-linux-final.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
}

async function start(page, mode = 'quick', url = '/') {
  await page.goto(url);
  await page.getByRole('button', { name: mode === 'quick' ? 'Losuj 1 pytanie' : 'Losuj 40 pytań', exact: true }).click();
  await expect(page.locator('#question-title')).toBeVisible();
}

async function answer(page, question) {
  if (question.type === 'matching') {
    for (const [index, pair] of question.pairs.entries()) await page.getByRole('combobox').nth(index).selectOption(pair.answer);
  } else {
    for (const id of question.correctOptionIds) await page.locator(`input[value="${id}"]`).check();
  }
}

async function expectLiveGraphics(page) {
  await expect.poll(() => page.locator('canvas').evaluateAll(canvases => canvases.every(canvas => {
    const gl = canvas.getContext('webgl2');
    return gl && !gl.isContextLost() && gl.getParameter(gl.CURRENT_PROGRAM) !== null;
  }))).toBe(true);
}

test('blocks indexing in HTML and HTTP headers, including assets and dev', async ({ page, request }) => {
  for (const url of ['/', '/moduly', '/questions.json', '/favicon.svg', '/hairline/kernel.js', 'http://127.0.0.1:5185/']) {
    const response = await request.get(url);
    expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow');
    if (url === '/' || url === '/moduly') expect(await response.text()).toContain('name="robots" content="noindex, nofollow"');
  }
  const license = await request.get('/licenses/react-bits-LICENSE.txt');
  expect(await license.text()).toBe(readFileSync('src/components/react-bits/LICENSE.md', 'utf8'));
  expect(existsSync('dist/prototypes')).toBe(false);
  expect(existsSync('dist/hairline/network-preview.html')).toBe(false);
  expect(readFileSync('dist/_headers', 'utf8')).toContain('X-Robots-Tag: noindex, nofollow');
  await page.goto('/');
  await expect(page).toHaveTitle('Quizly');
  await page.getByRole('link', { name: 'Moduły i pytania' }).click();
  await expect(page).toHaveTitle('Quizly | Moduły');
  await expect(page.locator('.question-previews > *')).toHaveCount(75);
});

test('keeps checkpoints separate and completes a 40-question modules 4–7 exam', async ({ page }) => {
  await page.goto('/moduly');
  await expect(page.locator('.bank-information')).toContainText('651 pytań');
  await expect(page.locator('.question-previews > *')).toHaveCount(75);
  await page.getByRole('button', { name: /4-7.*Pojęcia Ethernet/ }).click();
  await expect(page.locator('#module-title')).toHaveText('Pojęcia Ethernet');
  await expect(page.locator('.question-previews > *')).toHaveCount(75);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.question-meta')).toContainText('4-7');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = ethernet.questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('opens the final exam module and completes 40 of its real questions', async ({ page }) => {
  await page.goto('/moduly');
  await expect(page.locator('.bank-information')).toContainText('651 pytań');
  await page.getByRole('button', { name: /final.*Egzamin końcowy/ }).click();
  await expect(page.locator('#module-title')).toHaveText('Egzamin końcowy');
  await expect(page.locator('.question-previews > *')).toHaveCount(158);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.question-meta')).toContainText('final');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = finalExam.questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('opens modules 8–10 and completes 40 of its real questions', async ({ page }) => {
  await page.goto('/moduly');
  await expect(page.locator('.bank-information')).toContainText('651 pytań');
  await page.getByRole('button', { name: /8-10.*Komunikacja między sieciami/ }).click();
  await expect(page.locator('#module-title')).toHaveText('Komunikacja między sieciami');
  await expect(page.locator('.question-previews > *')).toHaveCount(76);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.question-meta')).toContainText('8-10');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = networks.questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('grades matching questions with identical prompts by their IDs', async ({ page }) => {
  const questions = finalExam.questions.filter(q => ['final-q017', 'final-q028'].includes(q.id));
  await useQuestions(page, questions);
  await start(page, 'exam');
  for (let i = 0; i < questions.length; i++) {
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    await answer(page, questions.find(q => q.id === id));
    await page.getByRole('button', { name: i === questions.length - 1 ? 'Zakończ test' : 'Dalej' }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('2 z 2 poprawnych');
});

test('opens modules 11–13 and completes 40 of its real questions', async ({ page }) => {
  await page.goto('/moduly');
  await expect(page.locator('.bank-information')).toContainText('651 pytań');
  await page.getByRole('button', { name: /11-13.*Adresowanie IP/ }).click();
  await expect(page.locator('#module-title')).toHaveText('Adresowanie IP');
  await expect(page.locator('.question-previews > *')).toHaveCount(70);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.question-meta')).toContainText('11-13');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = addressing.questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('opens modules 14–15 and completes 40 of its real questions', async ({ page }) => {
  await page.goto('/moduly');
  await expect(page.locator('.bank-information')).toContainText('651 pytań');
  await page.getByRole('button', { name: /14-15.*Komunikacja aplikacji sieciowych/ }).click();
  await expect(page.locator('#module-title')).toHaveText('Komunikacja aplikacji sieciowych');
  await expect(page.locator('.question-previews > *')).toHaveCount(61);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.question-meta')).toContainText('14-15');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = applications.questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('opens modules 16–17 and completes 40 of its real questions', async ({ page }) => {
  await page.goto('/moduly');
  await expect(page.locator('.bank-information')).toContainText('651 pytań');
  await page.getByRole('button', { name: /16-17.*Budowa i zabezpieczanie małej sieci/ }).click();
  await expect(page.locator('#module-title')).toHaveText('Budowa i zabezpieczanie małej sieci');
  await expect(page.locator('.question-previews > *')).toHaveCount(66);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  for (let i = 0; i < 40; i++) {
    await expect(page.locator('.question-meta')).toContainText('16-17');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = security.questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('opens the NDG Linux module and grades a 40-question exam from its bank', async ({ page }) => {
  await page.goto('/moduly');
  await page.getByRole('button', { name: /NDG Linux - Final Exam/ }).click();
  await expect(page.locator('.question-previews > *')).toHaveCount(70);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  const questions = new Map(ndgLinux.questions.map(question => [question.id, question]));
  for (let i = 0; i < 40; i++) {
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = questions.get(id);
    expect(question).toBeTruthy();
    questions.delete(id);
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej' }).click();
  }
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
});

test('home scope filters the exam and stays selected after returning home', async ({ page }) => {
  await page.goto('/');
  const scope = page.getByLabel('Zakres pytań');
  await expect(scope).toBeEnabled();
  await expect(scope.locator('option')).toHaveCount(9);
  await expect(scope.locator('option[value="ndg-linux-final"]')).toHaveText('NDG Linux - Final Exam — 70 pytań');
  await scope.selectOption('4-7');
  await page.getByRole('button', { name: 'Losuj 40 pytań', exact: true }).click();
  await expect(page.locator('.quiz-progress-label')).toContainText('Pytanie 1 z 40');
  await expect(page.locator('.quiz-toolbar')).toContainText('Moduł 4-7');
  for (let i = 0; i < 40; i++) {
    await page.getByRole('button', { name: `Pytanie ${i + 1}`, exact: true }).click();
    await expect(page.locator('.question-meta')).toContainText('Moduł 4-7');
  }
  await page.getByRole('button', { name: 'Strona główna', exact: true }).click();
  await expect(scope).toHaveValue('4-7');
});

test('fits the whole home in desktop, phone and landscape viewports, including a loading error', async ({ page }) => {
  for (const failedBank of [false, true]) {
    if (failedBank) await page.route('**/questions-4-7.json', route => route.abort());
    await page.goto('/');
    await expect(page.getByLabel('Zakres pytań')).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    if (failedBank) await expect(page.getByRole('alert')).toBeVisible();
    for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1024, 600], [768, 1024], [390, 844], [375, 667], [320, 568], [320, 480], [844, 390], [667, 375], [568, 320]]) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }))).toEqual({ width, height });
      for (const selector of ['.brand', '.site-header nav a', '.network-animation', '#home-title', '#home-module', '.home-actions > button', '.site-footer', ...(failedBank ? ['.notice'] : [])]) {
        for (const element of await page.locator(selector).all()) await expect(element).toBeInViewport({ ratio: 1 });
      }
    }
  }
});

test('home scope also filters successive quick questions and accepts all modules', async ({ page }) => {
  await page.goto('/');
  const scope = page.getByLabel('Zakres pytań');
  await expect(scope).toBeEnabled();
  await scope.selectOption('final');
  await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.question-meta')).toContainText('Moduł final');
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = finalExam.questions.find(q => q.id === id);
    await answer(page, question);
    await page.getByRole('button', { name: 'Sprawdź odpowiedź', exact: true }).click();
    await page.getByRole('button', { name: 'Następne pytanie', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Strona główna', exact: true }).click();
  await scope.selectOption('all');
  await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
  await expect(page.locator('.quiz-toolbar')).toContainText('Wszystkie moduły');
});

test('home scope lists available numeric modules and keeps their IDs numeric', async ({ page }) => {
  await useQuestions(page, [{ ...single, moduleId: 2 }]);
  await page.goto('/');
  const scope = page.getByLabel('Zakres pytań');
  await expect(scope).toBeEnabled();
  await expect(scope.locator('option')).toHaveCount(2);
  await scope.selectOption('2');
  await page.getByRole('button', { name: 'Losuj 40 pytań', exact: true }).click();
  await expect(page.locator('#question-title')).toHaveText(single.prompt);
  await expect(page.locator('.quiz-progress-label')).toContainText('Pytanie 1 z 1');
  await expect(page.locator('.question-meta')).toContainText('Moduł 02');
});

test('keeps modules 1–3 usable when the modules 4–7 bank cannot load', async ({ page }) => {
  await page.route('**/questions-ndg-linux-final.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-final-exam.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-8-10.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-11-13.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-14-15.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-16-17.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-4-7.json', route => route.abort());
  await page.goto('/moduly');
  await expect(page.getByRole('alert')).toContainText('części wbudowanych pytań');
  await expect(page.locator('.bank-information')).toContainText('75 pytań');
  await expect(page.locator('.question-previews > *')).toHaveCount(75);
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  await expect(page.locator('.question-meta')).toContainText('1-3');
});

test('shows a partial-bank error on home and keeps available questions usable', async ({ page }) => {
  await useQuestions(page, [single]);
  await page.route('**/questions-4-7.json', route => route.abort());
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('części wbudowanych pytań');
  await expect(page.getByLabel('Zakres pytań')).toContainText('Wszystkie moduły — 1 pytanie');
  await page.getByRole('button', { name: 'Zamknij komunikat' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
  await expect(page.locator('#question-title')).toHaveText(single.prompt);
});

test('starts bank requests in parallel and times out stalled requests together', async ({ page }) => {
  await page.route('**/questions-ndg-linux-final.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-8-10.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-11-13.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-14-15.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.route('**/questions-16-17.json', route => route.fulfill({ json: { version: 1, questions: [] } }));
  await page.clock.install();
  await page.route('**/questions-4-7.json', () => {});
  await page.route('**/questions-final-exam.json', () => {});
  const stalledRequests = Promise.all([
    page.waitForRequest('**/questions-4-7.json'),
    page.waitForRequest('**/questions-final-exam.json'),
  ]);
  await page.goto('/moduly');
  await stalledRequests;
  await page.clock.fastForward(10_000);
  await expect(page.getByRole('alert')).toContainText('części wbudowanych pytań');
  await expect(page.locator('.bank-information')).toContainText('75 pytań');
  await page.getByRole('button', { name: 'Test z modułu', exact: true }).click();
  await expect(page.locator('.question-meta')).toContainText('1-3');
});

for (const asset of ['kernel.js', 'register.js', 'network.js']) {
  test(`keeps home and quiz usable without Hairline ${asset}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(`**/hairline/${asset}`, route => route.abort());
    await page.goto('/');
    await expect(page.locator('.network-animation img')).toBeVisible();
    expect(await page.locator('.network-animation img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
    await expect(page.locator('#question-title')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('falls back when the decorative figure throws while mounting', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/hairline/network.js', route => route.fulfill({
    contentType: 'text/javascript', body: 'window.ccnaNetworkFigure = { mount() { throw new Error("Figure failed"); } };',
  }));
  await page.goto('/');
  await expect(page.locator('.network-animation img')).toBeVisible();
  await page.getByRole('button', { name: 'Losuj 40 pytań', exact: true }).click();
  await expect(page.locator('#question-title')).toBeVisible();
  expect(errors).toEqual([]);
});

test('completes 40 real questions with all answer types and correct grading', async ({ page }) => {
  const questions = bank.questions.slice(0, 40);
  await useQuestions(page, questions);
  await start(page, 'exam');
  await expect(page).toHaveTitle('Quizly | Zaznacz odpowiedź');
  const types = new Set();
  for (let i = 0; i < 40; i++) {
    const id = await page.locator('.quiz-content').getAttribute('data-question-id');
    const question = questions.find(q => q.id === id);
    expect(question).toBeTruthy();
    types.add(question.type);
    await answer(page, question);
    await page.getByRole('button', { name: i === 39 ? 'Zakończ test' : 'Dalej', exact: false }).click();
  }
  expect(types.size).toBe(3);
  await expect(page.locator('.score-summary')).toContainText('40 z 40 poprawnych');
  expect(await page.evaluate(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBe(true);
});

test('releases graphics across 25 quick answers and preserves feedback focus and scroll', async ({ page }) => {
  const warnings = [];
  page.on('console', message => { if (/Too many active WebGL contexts/.test(message.text())) warnings.push(message.text()); });
  await useQuestions(page, [single, { ...single, id: 'other-single', prompt: 'Drugie pytanie kontrolne' }]);
  await start(page);
  for (let i = 0; i < 25; i++) {
    await answer(page, single);
    await page.getByRole('button', { name: 'Sprawdź odpowiedź' }).click();
    const next = page.getByRole('button', { name: 'Następne pytanie' });
    await expect(page.locator('.quick-feedback')).toBeFocused();
    await expect(page.locator('.feedback-title')).toBeInViewport({ ratio: 1 });
    await next.click();
  }
  expect(warnings).toEqual([]);
  await expectLiveGraphics(page);
});

test.describe('mobile feedback', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('shows the verdict for a long matching question and keeps keyboard navigation usable', async ({ page }) => {
    const question = bank.questions.filter(q => q.type === 'matching').sort((a, b) => b.pairs.length - a.pairs.length)[0];
    await useQuestions(page, [question]);
    await start(page);
    await answer(page, question);
    await page.getByRole('button', { name: 'Sprawdź odpowiedź' }).click();
    await expect(page.locator('.quick-feedback')).toBeFocused();
    await expect(page.locator('.feedback-title')).toHaveText('✓Poprawna odpowiedź.');
    await expect(page.locator('.feedback-title')).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Następne pytanie' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#question-title')).toBeFocused();
    await expect(page.locator('#question-title')).toBeInViewport({ ratio: 1 });
  });
});

test('keeps graphics alive through the dev StrictMode effect replay', async ({ page }) => {
  await useQuestions(page, [single]);
  await page.goto('http://127.0.0.1:5185/');
  await expect(page.locator('.network-animation svg')).toBeVisible();
  await expectLiveGraphics(page);
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
    await expectLiveGraphics(page);
    await page.getByRole('button', { name: 'Strona główna' }).click();
    await expect(page.locator('#home-title')).toBeVisible();
    await expectLiveGraphics(page);
  }
});

test('warns before reload with unfinished answers and lets the user stay', async ({ page }) => {
  await useQuestions(page, [single]);
  await start(page, 'exam');
  await answer(page, single);
  let warned = false;
  page.once('dialog', async dialog => {
    warned = dialog.type() === 'beforeunload';
    await dialog.dismiss();
  });
  // Cancelling beforeunload keeps the existing document, so no load event follows.
  await page.reload({ timeout: 2000 }).catch(error => {
    if (!warned || (!error.message.includes('ERR_ABORTED') && error.name !== 'TimeoutError')) throw error;
  });
  expect(warned).toBe(true);
  await expect(page.locator('input:checked')).toHaveCount(1);
});

test('warns for partial matching, but not empty choices or a graded quick answer', async ({ page }) => {
  await useQuestions(page, [matching]);
  await start(page);
  await page.getByRole('combobox').first().selectOption(matching.pairs[0].answer);
  expect(await page.evaluate(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBe(false);
  await answer(page, matching);
  await page.getByRole('button', { name: 'Sprawdź odpowiedź' }).click();
  expect(await page.evaluate(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBe(true);
  await page.getByRole('button', { name: 'Następne pytanie' }).click();
  expect(await page.evaluate(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBe(true);
  await page.getByRole('button', { name: 'Strona główna' }).click();
  await useQuestions(page, [multiple]);
  await page.reload();
  await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
  const choice = page.locator('input[type="checkbox"]').first();
  await choice.check();
  await choice.uncheck();
  expect(await page.evaluate(() => window.dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBe(true);
});

test('keeps buttons usable without WebGL and after context loss', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...args);
    };
  });
  await start(page);
  await expect(page.locator('.specular-button--fallback').first()).toBeVisible();
});

test('uses a visible button fallback when an active WebGL context is lost', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true });
  await expectLiveGraphics(page);
  await page.locator('.dither-canvas').evaluate(canvas => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await button.locator('canvas').evaluate(canvas => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await expect(button).toHaveClass(/specular-button--fallback/);
  await button.click();
  await expect(page.locator('#question-title')).toBeVisible();
});

test('repeats only wrong and skipped exam questions, then finishes the repeat', async ({ page }) => {
  const questions = Array.from({ length: 3 }, (_, i) => ({ ...single, id: `repeat-${i}`, prompt: `Pytanie ${i}` }));
  await useQuestions(page, questions);
  await start(page, 'exam');
  const correctId = await page.locator('.quiz-content').getAttribute('data-question-id');
  await answer(page, single);
  await page.getByRole('button', { name: 'Dalej', exact: true }).click();
  // Leave the last question unanswered; both mistakes and omissions must return.
  const secondId = await page.locator('.quiz-content').getAttribute('data-question-id');
  const wrong = single.options.find(o => !single.correctOptionIds.includes(o.id));
  await page.locator(`input[value="${wrong.id}"]`).check();
  await page.getByRole('button', { name: 'Dalej', exact: true }).click();
  await page.getByRole('button', { name: 'Zakończ test' }).click();
  await expect(page.locator('.score-summary')).toContainText('1 z 3 poprawnych');
  await page.getByRole('button', { name: 'Powtórz błędy (2)' }).click();
  const repeated = [];
  for (let i = 0; i < 2; i++) {
    repeated.push(await page.locator('.quiz-content').getAttribute('data-question-id'));
    await answer(page, single);
    await page.getByRole('button', { name: i === 1 ? 'Zakończ test' : 'Dalej', exact: true }).click();
  }
  expect(repeated).not.toContain(correctId);
  expect(repeated).toContain(secondId);
  await expect(page.locator('.score-summary')).toContainText('2 z 2 poprawnych');
  await expect(page.getByRole('button', { name: /Powtórz błędy/ })).toHaveCount(0);
});

test('quick practice visits every question before beginning another series and reveals explanations after grading', async ({ page }) => {
  const questions = Array.from({ length: 4 }, (_, i) => ({ ...single, id: `series-${i}`, prompt: `Seria ${i}`, explanation: 'Router łączy różne sieci.' }));
  await useQuestions(page, questions);
  await start(page);
  const ids = [];
  for (let i = 0; i < 4; i++) {
    ids.push(await page.locator('.quiz-content').getAttribute('data-question-id'));
    await expect(page.getByText('Router łączy różne sieci.')).toHaveCount(0);
    await answer(page, single);
    await page.getByRole('button', { name: 'Sprawdź odpowiedź' }).click();
    await expect(page.getByText('Dlaczego ta odpowiedź?')).toBeVisible();
    await expect(page.getByText('Router łączy różne sieci.')).toBeVisible();
    if (i === 3) await expect(page.getByText(/Przećwiczono cały zakres/)).toBeVisible();
    await page.getByRole('button', { name: 'Następne pytanie' }).click();
  }
  expect(new Set(ids).size).toBe(4);
  expect(await page.locator('.quiz-content').getAttribute('data-question-id')).not.toBe(ids[3]);
});

test('saves difficult questions across reloads, practices that list and removes them', async ({ page }) => {
  await useQuestions(page, [single, multiple]);
  await start(page);
  const id = await page.locator('.quiz-content').getAttribute('data-question-id');
  await page.getByRole('button', { name: 'Oznacz do powtórki' }).click();
  await expect(page.getByRole('button', { name: 'Usuń z powtórki' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/moduly');
  await page.getByRole('button', { name: /Do powtórki/ }).click();
  await expect(page.locator('.question-previews > *')).toHaveCount(1);
  await page.reload();
  await page.getByRole('button', { name: /Do powtórki/ }).click();
  await expect(page.locator('.question-previews > *')).toHaveCount(1);
  await page.goto('/');
  await page.getByLabel('Zakres pytań').selectOption('bookmarks');
  await page.getByRole('button', { name: 'Losuj 1 pytanie', exact: true }).click();
  await expect(page.locator('.quiz-content')).toHaveAttribute('data-question-id', id);
  await page.getByRole('button', { name: 'Usuń z powtórki' }).click();
  await page.getByRole('button', { name: 'Strona główna', exact: true }).click();
  await expect(page.getByLabel('Zakres pytań')).toHaveValue('all');
  await page.goto('/moduly');
  await page.getByRole('button', { name: /Do powtórki/ }).click();
  await expect(page.locator('.empty-module')).toContainText('Oznacz trudne pytania');
});

test('handles broken bookmark storage and warns if a bookmark cannot be saved', async ({ page }) => {
  await useQuestions(page, [single]);
  await page.addInitScript(() => {
    localStorage.setItem('quizly-bookmarks-v1', '{broken');
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'quizly-bookmarks-v1') throw new DOMException('Full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await start(page);
  await page.getByRole('button', { name: 'Oznacz do powtórki' }).click();
  await expect(page.getByRole('alert')).toContainText('tylko do zamknięcia strony');
  await expect(page.getByRole('button', { name: 'Usuń z powtórki' })).toBeVisible();
});
