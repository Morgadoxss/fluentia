import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  bandForLesson,
  auditVocabulary,
  scheduleReview,
  getReviewQueue,
  scoreDictation,
  evaluateChoiceQuestions,
  evaluateOpenResponse,
  buildExitExamExercises,
  scoreExitExam,
  buildCorrectionDiff,
  EXIT_EXAM_PASS_PERCENT,
} from '../js/services/learningEngine.js';

const DAY = 86400000;

test('faixas CEFR dividem os níveis atuais sem renumerar lições', () => {
  assert.equal(bandForLesson({ level: 'iniciante', chapterId: 'iniciante-cap-1' }), 'A1');
  assert.equal(bandForLesson({ level: 'iniciante', chapterId: 'iniciante-cap-5' }), 'A2');
  assert.equal(bandForLesson({ level: 'intermediario', chapterId: 'intermediario-cap-2' }), 'B1');
  assert.equal(bandForLesson({ level: 'intermediario', chapterId: 'intermediario-cap-4' }), 'B2');
  assert.equal(bandForLesson({ level: 'avancado', chapterId: 'avancado-cap-1' }), 'C1');
  assert.equal(bandForLesson({ level: 'nativo', chapterId: 'nativo-cap-1' }), 'NATIVO');
});

test('auditoria conta termos únicos por faixa, acumulado e duplicados', () => {
  const lessons = [
    {
      id: 'l1', level: 'iniciante', chapterId: 'iniciante-cap-1',
      exercises: [{ type: 'multiple-choice', vocab: [{ term: 'Hello' }, { term: 'hello' }, { term: 'thanks' }] }],
    },
    {
      id: 'l2', level: 'iniciante', chapterId: 'iniciante-cap-3',
      exercises: [{ type: 'listening', vocab: [{ term: 'hello' }, { term: 'airport' }] }],
    },
  ];
  const audit = auditVocabulary(lessons);
  const a1 = audit.bands.find((b) => b.id === 'A1');
  const a2 = audit.bands.find((b) => b.id === 'A2');
  assert.equal(a1.uniqueTerms, 2);
  assert.equal(a2.uniqueTerms, 2);
  assert.equal(a2.cumulativeTerms, 3);
  assert.equal(audit.totalUniqueTerms, 3);
  assert.deepEqual(audit.duplicatedAcrossBands, [{ term: 'hello', bands: ['A1', 'A2'] }]);
  assert.equal(a1.targetVocabCumulative, 800);
});

test('revisão espaçada segue a agenda 1/3/7/14/30 dias', () => {
  const now = 1000000;
  let card = { box: 1, srsStep: 0 };
  card = { ...card, ...scheduleReview(card, 'again', now) };
  assert.equal(card.intervalDays, 1);
  assert.equal(card.nextReview, now + DAY);
  card = { ...card, ...scheduleReview(card, 'good', now) };
  assert.equal(card.intervalDays, 3);
  card = { ...card, ...scheduleReview(card, 'good', now) };
  assert.equal(card.intervalDays, 7);
  card = { ...card, ...scheduleReview(card, 'easy', now) };
  assert.equal(card.intervalDays, 30);
  card = { ...card, ...scheduleReview(card, 'good', now) };
  assert.equal(card.intervalDays, 30);
  card = { ...card, ...scheduleReview(card, 'again', now) };
  assert.equal(card.intervalDays, 1);
  assert.equal(card.mastered, false);
});

test('fila de revisão coloca vencidos primeiro e conta os de hoje', () => {
  const now = new Date('2026-12-22T10:00:00').getTime();
  const deck = [
    { id: 'a', lang: 'en', dueAt: now + 3 * DAY },
    { id: 'b', lang: 'en', dueAt: now - 2 * DAY },
    { id: 'c', lang: 'en', dueAt: now - 5 * DAY },
    { id: 'd', lang: 'es', dueAt: now - DAY },
  ];
  const queue = getReviewQueue(deck, { lang: 'en', now });
  assert.deepEqual(queue.due.map((c) => c.id), ['c', 'b']);
  assert.equal(queue.dueTodayCount, 2);
  assert.equal(queue.nextDueAt, now + 3 * DAY);
});

test('ditado mede palavras certas sem arredondar para cima', () => {
  const result = scoreDictation('I went to school', 'I went to school yesterday');
  assert.equal(result.accuracy, 80);
  assert.deepEqual(result.missing, ['yesterday']);
  assert.equal(scoreDictation('hello world', 'Hello, world!').accuracy, 100);
});

test('diálogo/leitura exigem todas as perguntas certas', () => {
  const questions = [
    { questionPt: 'Q1', options: ['a', 'b'], correctIndex: 1 },
    { questionPt: 'Q2', options: ['a', 'b'], correctIndex: 0 },
  ];
  assert.equal(evaluateChoiceQuestions([1, 0], questions).isCorrect, true);
  assert.equal(evaluateChoiceQuestions([1, 1], questions).isCorrect, false);
  assert.equal(evaluateChoiceQuestions([1], questions).isCorrect, false);
});

test('resposta aberta cobra produção e vocabulário, sem nota inventada', () => {
  const ok = evaluateOpenResponse(
    'Yesterday I went to school and studied English with my friends in the morning',
    { minWords: 12, keywords: ['school', 'English'] }
  );
  assert.equal(ok.producedEnough, true);
  assert.equal(ok.score, null);
  const short = evaluateOpenResponse('I like school', { minWords: 12, keywords: ['school'] });
  assert.equal(short.producedEnough, false);
  assert.equal(short.meetsLength, false);
});

test('prova de saída monta questões cumulativas variadas da faixa', () => {
  const lessons = Array.from({ length: 6 }, (_, li) => ({
    id: `lesson-${li}`,
    title: `Lição ${li}`,
    level: 'iniciante',
    chapterId: 'iniciante-cap-1',
    exercises: ['multiple-choice', 'word-bank', 'fill-blank', 'listening', 'error-hunt'].map((type, ei) => ({
      id: `ex-${li}-${ei}`,
      type,
      answerEn: `Sentence ${li} ${ei} here.`,
      vocab: [],
    })),
  }));
  const exam = buildExitExamExercises(lessons, { bandId: 'A1', attempt: 1, count: 12 });
  assert.equal(exam.length, 12);
  assert.ok(new Set(exam.map((e) => e.type)).size >= 4);
  assert.ok(exam.every((e) => e.sourceLessonId && e.skill));
  assert.equal(new Set(exam.map((e) => e.answerEn)).size, 12);
});

test('relatório da prova aprova com 70% e aponta reforço', () => {
  const results = [
    ...Array.from({ length: 7 }, (_, i) => ({
      isCorrect: true, type: 'multiple-choice', skill: 'Compreensão e vocabulário',
      sourceLessonId: `l${i}`, sourceLessonTitle: `Lição ${i}`,
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      isCorrect: false, type: 'listening', skill: 'Escuta',
      sourceLessonId: `w${i}`, sourceLessonTitle: `Reforço ${i}`,
    })),
  ];
  const report = scoreExitExam(results);
  assert.equal(report.percent, 70);
  assert.equal(report.passed, true);
  assert.equal(report.passPercent, EXIT_EXAM_PASS_PERCENT);
  assert.deepEqual(report.weakSkills.map((s) => s.skill), ['Escuta']);
  assert.equal(report.reinforcement.length, 3);
  assert.equal(scoreExitExam([...results.slice(0, 6), ...results.slice(7)]).passed, false);
});

test('promessas honestas: sem fluência em 30 dias nem nível profissional garantido', () => {
  const curriculum = readFileSync(new URL('../js/data/curriculum.js', import.meta.url), 'utf8');
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(curriculum, /sair falando em 30 dias/);
  assert.doesNotMatch(curriculum, /Imersão acelerada de nível profissional/);
  assert.doesNotMatch(index, /do zero à fluência/);
  assert.match(index, /fluência funcional/);
});

test('tipos novos estão ligados ao player e à prova de saída', () => {
  const trail = readFileSync(new URL('../js/views/trailView.js', import.meta.url), 'utf8');
  for (const type of ['dialogue', 'reading', 'dictation', 'free-writing', 'open-speaking']) {
    assert.match(trail, new RegExp(`ex\\.type === '${type}'`));
  }
  assert.match(trail, /sem XP de pronúncia/);
  assert.match(trail, /data-exit-exam/);
  assert.match(trail, /recordExitExamResult/);
});

test('buildCorrectionDiff destaca exatamente onde o aluno errou, faltou ou trocou a ordem', () => {
  const replaced = buildCorrectionDiff('Nice to meet you, I am in Brazil.', 'Nice to meet you, I am from Brazil.');
  assert.equal(replaced.isExactMatch, false);
  assert.equal(replaced.wrongCount, 1);
  assert.equal(replaced.missingCount, 1);
  assert.deepEqual(
    replaced.userTokens.filter((t) => t.status === 'wrong').map((t) => t.text),
    ['in']
  );
  assert.deepEqual(
    replaced.targetTokens.filter((t) => t.status === 'missing').map((t) => t.text),
    ['from']
  );

  const missing = buildCorrectionDiff('Nice to meet you Brazil', 'Nice to meet you, I am from Brazil.');
  assert.equal(missing.wrongCount, 0);
  assert.deepEqual(
    missing.targetTokens.filter((t) => t.status === 'missing').map((t) => t.text),
    ['I', 'am', 'from']
  );

  const reorder = buildCorrectionDiff('I am from Brazil, nice to meet you', 'Nice to meet you, I am from Brazil.');
  assert.equal(reorder.isReorderOnly, true);
  assert.match(reorder.summaryPt, /ordem/i);

  const blank = buildCorrectionDiff('', 'Nice to meet you.');
  assert.equal(blank.missingCount, 4);
  assert.match(blank.summaryPt, /branco/i);

  const exactNoPunct = buildCorrectionDiff('nice to meet you i am from brazil', 'Nice to meet you, I am from Brazil.');
  assert.equal(exactNoPunct.isExactMatch, true);
});

