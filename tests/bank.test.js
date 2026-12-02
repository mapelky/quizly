import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mergeBanks, parseBank } from '../src/bank.js';
import { selectQuestions, isCorrect } from '../src/quiz.js';

test('loads the real format example and the translated modules 1–3 bank', async () => {
  const example = parseBank(await readFile(new URL('../public/example-bank.json', import.meta.url), 'utf8'));
  assert.equal(example.questions.length, 3);
  assert.match(example.description, /nie jest baza ITExamAnswers/);
  const shipped = parseBank(await readFile(new URL('../public/questions.json', import.meta.url), 'utf8'));
  const numbers = Array.from({ length: 76 }, (_, i) => i + 1).filter(number => number !== 60);
  assert.deepEqual(shipped.questions.map(q => q.id), numbers.map(number => `m1-3-q${String(number).padStart(3, '0')}`));
  assert.ok(shipped.questions.every(q => q.moduleId === '1-3'));
  for (const q of shipped.questions.filter(q => q.image)) {
    assert.ok((await readFile(new URL(`../public${q.image.src}`, import.meta.url))).length > 0);
  }
});

test('imports modules 4–7 separately and merges both checkpoints without losing questions', async () => {
  const first = parseBank(await readFile(new URL('../public/questions.json', import.meta.url), 'utf8'));
  const ethernet = parseBank(await readFile(new URL('../public/questions-4-7.json', import.meta.url), 'utf8'));
  assert.equal(ethernet.questions.length, 75);
  assert.ok(ethernet.questions.every(q => q.moduleId === '4-7'));
  assert.equal(ethernet.questions.filter(q => q.type === 'single_select').length, 50);
  assert.equal(ethernet.questions.filter(q => q.type === 'multiple_select').length, 24);
  assert.equal(ethernet.questions.filter(q => q.type === 'matching').length, 1);
  assert.equal(ethernet.questions.filter(q => q.id.startsWith('m4-7-q060')).length, 6);
  const merged = mergeBanks(first, ethernet);
  assert.equal(merged.questions.length, 150);
  for (const bank of [first, ethernet]) {
    assert.deepEqual(selectQuestions(merged.questions, bank.questions[0].moduleId, 100).map(q => q.id).sort(), bank.questions.map(q => q.id).sort());
  }
  for (const q of ethernet.questions) {
    const answer = q.type === 'matching' ? Object.fromEntries(q.pairs.map(pair => [pair.id, pair.answer])) : q.correctOptionIds;
    assert.ok(isCorrect(q, answer), q.id);
  }
});

test('imports the complete final exam and keeps all three banks separate', async () => {
  const first = parseBank(await readFile(new URL('../public/questions.json', import.meta.url), 'utf8'));
  const ethernet = parseBank(await readFile(new URL('../public/questions-4-7.json', import.meta.url), 'utf8'));
  const final = parseBank(await readFile(new URL('../public/questions-final-exam.json', import.meta.url), 'utf8'));
  const numbers = Array.from({ length: 159 }, (_, i) => i + 1).filter(n => n !== 21);
  assert.deepEqual(final.questions.map(q => q.id), numbers.map(n => `final-q${String(n).padStart(3, '0')}`));
  assert.ok(final.questions.every(q => q.moduleId === 'final'));
  assert.equal(final.questions.filter(q => q.type === 'single_select').length, 104);
  assert.equal(final.questions.filter(q => q.type === 'multiple_select').length, 38);
  assert.equal(final.questions.filter(q => q.type === 'matching').length, 16);
  const merged = mergeBanks(mergeBanks(first, ethernet), final);
  assert.equal(merged.questions.length, 308);
  assert.equal(selectQuestions(merged.questions, 'final', 500).length, 158);
  assert.equal(selectQuestions(merged.questions, '1-3', 500).length, 75);
  assert.equal(selectQuestions(merged.questions, '4-7', 500).length, 75);
  for (const q of final.questions) {
    const answer = q.type === 'matching' ? Object.fromEntries(q.pairs.map(pair => [pair.id, pair.answer])) : q.correctOptionIds;
    assert.ok(isCorrect(q, answer), q.id);
  }
});

test('keeps built-in questions alongside a saved bank without overwriting custom edits', () => {
  const base = { version: 1, description: 'Wbudowana baza', questions: [{ id: 'a' }, { id: 'b' }] };
  const custom = { version: 1, description: 'Własna baza', questions: [{ id: 'b', prompt: 'Własna zmiana' }, { id: 'c' }] };
  const merged = mergeBanks(base, custom);
  assert.deepEqual(merged.questions, [base.questions[0], ...custom.questions]);
  assert.match(merged.description, /Wbudowana baza/);
  assert.match(merged.description, /Własna baza/);
  assert.equal(base.questions.length, 2);
  assert.equal(custom.questions.length, 2);
  assert.deepEqual(mergeBanks(base, { version: 1, questions: [] }).questions, base.questions);
});

test('rejects malformed, oversized or invalid JSON', () => {
  for (const text of ['{', 'null', '{"version":1,"questions":[{}]}', ' '.repeat(5 * 1024 * 1024 + 1)]) {
    assert.throws(() => parseBank(text));
  }
});

test('rejects non-text and oversized descriptions', () => {
  for (const description of [{}, 'x'.repeat(2001)]) {
    assert.throws(() => parseBank(JSON.stringify({ version: 1, description, questions: [] })));
  }
});


test('imports all 76 modules 8–10 questions and selects this checkpoint independently', async () => {
  const files = ['questions.json', 'questions-4-7.json', 'questions-final-exam.json', 'questions-8-10.json'];
  const banks = await Promise.all(files.map(file => readFile(new URL(`../public/${file}`, import.meta.url), 'utf8').then(parseBank)));
  const networks = banks[3];
  assert.deepEqual(networks.questions.map(q => q.id), Array.from({ length: 76 }, (_, i) => `m8-10-q${String(i + 1).padStart(3, '0')}`));
  assert.ok(networks.questions.every(q => q.moduleId === '8-10'));
  assert.equal(networks.questions.filter(q => q.type === 'single_select').length, 63);
  assert.equal(networks.questions.filter(q => q.type === 'multiple_select').length, 7);
  assert.equal(networks.questions.filter(q => q.type === 'matching').length, 6);
  const merged = banks.reduce(mergeBanks);
  assert.equal(merged.questions.length, 384);
  assert.equal(selectQuestions(merged.questions, '8-10', 100).length, 76);
  assert.equal(selectQuestions(merged.questions, '8-10', 40).length, 40);
  for (const q of networks.questions) {
    const answer = q.type === 'matching' ? Object.fromEntries(q.pairs.map(pair => [pair.id, pair.answer])) : q.correctOptionIds;
    assert.ok(isCorrect(q, answer), q.id);
  }
});


test('imports modules 11–13 with original numbering and keeps all five banks selectable', async () => {
  const files = ['questions.json', 'questions-4-7.json', 'questions-8-10.json', 'questions-final-exam.json', 'questions-11-13.json'];
  const banks = await Promise.all(files.map(file => readFile(new URL(`../public/${file}`, import.meta.url), 'utf8').then(parseBank)));
  const addressing = banks[4];
  const numbers = Array.from({ length: 77 }, (_, i) => i + 1).filter(n => n !== 49 && (n < 54 || n > 59));
  assert.deepEqual(addressing.questions.map(q => q.id), numbers.map(n => `m11-13-q${String(n).padStart(3, '0')}`));
  assert.ok(addressing.questions.every(q => q.moduleId === '11-13'));
  assert.equal(addressing.questions.filter(q => q.type === 'single_select').length, 60);
  assert.equal(addressing.questions.filter(q => q.type === 'multiple_select').length, 4);
  assert.equal(addressing.questions.filter(q => q.type === 'matching').length, 6);
  const merged = banks.reduce(mergeBanks);
  assert.equal(merged.questions.length, 454);
  assert.equal(selectQuestions(merged.questions, '11-13', 100).length, 70);
  assert.equal(selectQuestions(merged.questions, '11-13', 40).length, 40);
  for (const q of addressing.questions) {
    const answer = q.type === 'matching' ? Object.fromEntries(q.pairs.map(pair => [pair.id, pair.answer])) : q.correctOptionIds;
    assert.ok(isCorrect(q, answer), q.id);
  }
});


test('imports all modules 14–15 questions alongside the other five banks', async () => {
  const files = ['questions.json', 'questions-4-7.json', 'questions-8-10.json', 'questions-11-13.json', 'questions-final-exam.json', 'questions-14-15.json'];
  const banks = await Promise.all(files.map(file => readFile(new URL(`../public/${file}`, import.meta.url), 'utf8').then(parseBank)));
  const applications = banks[5];
  assert.deepEqual(applications.questions.map(q => q.id), Array.from({ length: 61 }, (_, i) => `m14-15-q${String(i + 1).padStart(3, '0')}`));
  assert.ok(applications.questions.every(q => q.moduleId === '14-15'));
  assert.equal(applications.questions.filter(q => q.type === 'single_select').length, 44);
  assert.equal(applications.questions.filter(q => q.type === 'multiple_select').length, 16);
  assert.equal(applications.questions.filter(q => q.type === 'matching').length, 1);
  const merged = banks.reduce(mergeBanks);
  assert.equal(merged.questions.length, 515);
  assert.equal(selectQuestions(merged.questions, '14-15', 100).length, 61);
  assert.equal(selectQuestions(merged.questions, '14-15', 40).length, 40);
  for (const q of applications.questions) {
    const answer = q.type === 'matching' ? Object.fromEntries(q.pairs.map(pair => [pair.id, pair.answer])) : q.correctOptionIds;
    assert.ok(isCorrect(q, answer), q.id);
  }
});


test('imports modules 16–17 without the external Packet Tracer activity', async () => {
  const files = ['questions.json', 'questions-4-7.json', 'questions-8-10.json', 'questions-11-13.json', 'questions-14-15.json', 'questions-final-exam.json', 'questions-16-17.json'];
  const banks = await Promise.all(files.map(file => readFile(new URL(`../public/${file}`, import.meta.url), 'utf8').then(parseBank)));
  const security = banks[6];
  const numbers = Array.from({ length: 67 }, (_, i) => i + 1).filter(n => n !== 47);
  assert.deepEqual(security.questions.map(q => q.id), numbers.map(n => `m16-17-q${String(n).padStart(3, '0')}`));
  assert.ok(security.questions.every(q => q.moduleId === '16-17'));
  assert.equal(security.questions.filter(q => q.type === 'single_select').length, 58);
  assert.equal(security.questions.filter(q => q.type === 'multiple_select').length, 5);
  assert.equal(security.questions.filter(q => q.type === 'matching').length, 3);
  const merged = banks.reduce(mergeBanks);
  assert.equal(merged.questions.length, 581);
  assert.equal(selectQuestions(merged.questions, '16-17', 100).length, 66);
  assert.equal(selectQuestions(merged.questions, '16-17', 40).length, 40);
  for (const q of security.questions) {
    const answer = q.type === 'matching' ? Object.fromEntries(q.pairs.map(pair => [pair.id, pair.answer])) : q.correctOptionIds;
    assert.ok(isCorrect(q, answer), q.id);
  }
});
