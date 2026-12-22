import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register('../scripts/strip-query-loader.mjs', import.meta.url);

const { getLessons, getChapters, getLessonsByBand, buildBandExitExamLesson } =
  await import('../js/data/curriculum.js');
const { PHASE2_LESSONS, PHASE2_CHAPTERS } = await import('../js/data/phase2/index.js');
const { resolveStaticAudioPath } = await import('../js/data/audioManifest.js');

test('Fase 2: A1 chega a 40 lições e A2 a 50, sem remover nada', () => {
  assert.equal(PHASE2_LESSONS.length, 60);
  assert.equal(getLessonsByBand('A1', 'en').length, 40);
  assert.equal(getLessonsByBand('A2', 'en').length, 50);
  assert.equal(getLessons('en').length, 185);
  assert.equal(getLessons('es').length, 100);
  const ids = new Set(getLessons('en').map((l) => l.id));
  assert.equal(ids.size, 185);
  for (const id of ['beg-1', 'beg-cp5', 'int-1', 'nat-cp4']) assert.ok(ids.has(id), id);
});

test('Fase 2: capítulos novos na trilha do Iniciante com todas as lições', () => {
  const chapters = getChapters('en').filter((c) => c.level === 'iniciante');
  assert.equal(chapters.length, 13);
  for (const ch of PHASE2_CHAPTERS) {
    const found = chapters.find((c) => c.id === ch.id);
    assert.ok(found, ch.id);
    assert.equal(found.lessonIds.length, ch.lessonIds.length);
  }
  const ordered = [...chapters].sort((a, b) => a.order - b.order).map((c) => c.id);
  assert.ok(ordered.indexOf('iniciante-cap-a1-3') > ordered.indexOf('iniciante-cap-2'));
  assert.ok(ordered.indexOf('iniciante-cap-a1-6') < ordered.indexOf('iniciante-cap-3'));
  assert.ok(ordered.indexOf('iniciante-cap-a2-6') > ordered.indexOf('iniciante-cap-5'));
});

test('Fase 2: cada lição nova tem tipos novos e 10 exercícios após expansão', () => {
  for (const lesson of PHASE2_LESSONS) {
    const full = getLessons('en').find((l) => l.id === lesson.id);
    assert.ok(full, lesson.id);
    assert.equal(full.exercises.length, 10, lesson.id);
    const types = new Set(lesson.exercises.map((e) => e.type));
    assert.ok(types.has('dialogue') || types.has('reading'), lesson.id);
    assert.ok(types.has('dictation'), lesson.id);
    assert.ok(types.has('free-writing') || types.has('open-speaking'), lesson.id);
  }
});

test('Fase 2: provas de saída A1/A2 geram questões do conteúdo novo', () => {
  for (const band of ['A1', 'A2']) {
    const exam = buildBandExitExamLesson(band, 'en', 1);
    assert.ok(exam.exercises.length >= 8, band);
    assert.equal(exam.bandId, band);
  }
});

test('Fase 2: frases das lições novas têm áudio neural estático (sem voz do aparelho)', () => {
  const missing = [];
  for (const lesson of PHASE2_LESSONS) {
    const sentences = new Set();
    for (const g of lesson.grammarGuide?.examples || []) sentences.add(g.en);
    for (const ex of lesson.exercises || []) {
      for (const s of [ex.answerEn, ex.audioText, ex.targetPhrase, ex.passage, ex.questionEn]) {
        if (s) sentences.add(s);
      }
      for (const line of ex.lines || []) sentences.add(line.text);
      for (const v of ex.vocab || []) {
        sentences.add(v.term);
        sentences.add(v.example);
      }
    }
    for (const s of sentences) {
      if (!resolveStaticAudioPath('en', s, 'female')) missing.push(`${lesson.id}: ${s}`);
      if (!resolveStaticAudioPath('en', s, 'male')) missing.push(`${lesson.id} (masc): ${s}`);
    }
  }
  assert.deepEqual(missing.slice(0, 10), []);
});
