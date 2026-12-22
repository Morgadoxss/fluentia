#!/usr/bin/env node
/**
 * Valida o conteúdo da Fase 2 (A1+A2) e extrai as frases que precisam de
 * áudio neural estático. Uso:
 *   node scripts/validate-phase2.mjs [--sentences out.json]
 */
import { register } from 'node:module';
import { writeFileSync } from 'node:fs';

register('./strip-query-loader.mjs', import.meta.url);

const { PHASE2_LESSONS } = await import('../js/data/phase2/index.js');
const { resolveStaticAudioPath } = await import('../js/data/audioManifest.js');

const errors = [];
const warnings = [];
const lessonIds = new Set();
const exerciseIds = new Set();
const termOwner = new Map();
const sentences = new Set();
let newTerms = 0;

const norm = (t) => String(t || '').trim().toLowerCase().replace(/\s+/g, ' ');
const addSentence = (t) => {
  const s = String(t || '').trim();
  if (s) sentences.add(s);
};

for (const lesson of PHASE2_LESSONS) {
  const tag = lesson.id || '(sem id)';
  if (lessonIds.has(lesson.id)) errors.push(`${tag}: id de lição duplicado`);
  lessonIds.add(lesson.id);
  if (!['A1', 'A2'].includes(lesson.bandId)) errors.push(`${tag}: bandId inválido ${lesson.bandId}`);
  if (!lesson.title || !lesson.objectivePt) errors.push(`${tag}: falta title/objectivePt`);
  if (!lesson.grammarGuide?.rule || !lesson.grammarGuide?.brTrap) errors.push(`${tag}: grammarGuide incompleto`);
  for (const g of lesson.grammarGuide?.examples || []) addSentence(g.en);
  const exercises = lesson.exercises || [];
  if (exercises.length !== 8) errors.push(`${tag}: ${exercises.length} exercícios (esperado 8)`);
  const types = new Set(exercises.map((e) => e.type));
  if (!types.has('dialogue') && !types.has('reading')) warnings.push(`${tag}: sem dialogue/reading`);
  if (!types.has('dictation')) warnings.push(`${tag}: sem dictation`);
  if (!types.has('free-writing') && !types.has('open-speaking')) warnings.push(`${tag}: sem free-writing/open-speaking`);

  let lessonTerms = 0;
  for (const ex of exercises) {
    const etag = ex.id || `${tag}/(sem id)`;
    if (exerciseIds.has(ex.id)) errors.push(`${etag}: id de exercício duplicado`);
    exerciseIds.add(ex.id);
    for (const field of ['type', 'promptPt', 'answerEn', 'translationPt', 'explanationPt']) {
      if (!ex[field]) errors.push(`${etag}: falta ${field}`);
    }
    addSentence(ex.answerEn);
    addSentence(ex.audioText);
    addSentence(ex.targetPhrase);
    addSentence(ex.passage);
    addSentence(ex.questionEn);
    for (const line of ex.lines || []) addSentence(line.text);
    if (ex.type === 'multiple-choice' || ex.type === 'fill-blank') {
      if (!Array.isArray(ex.options) || ex.options.length < 3) errors.push(`${etag}: options insuficientes`);
    }
    if (ex.type === 'multiple-choice') {
      if (!(ex.correctIndex >= 0 && ex.correctIndex < (ex.options || []).length)) {
        errors.push(`${etag}: correctIndex fora das opções`);
      } else if (norm(ex.options[ex.correctIndex]) !== norm(ex.answerEn)) {
        warnings.push(`${etag}: opção certa difere do answerEn`);
      }
    }
    if (ex.type === 'fill-blank') {
      if (!String(ex.template || '').includes('___')) errors.push(`${etag}: template sem ___`);
      const filled = (ex.options || []).map((o) => String(ex.template).replace('___', o));
      if (!filled.some((f) => norm(f) === norm(ex.answerEn))) {
        errors.push(`${etag}: nenhuma opção completa o template formando o answerEn`);
      }
    }
    if (ex.type === 'word-bank') {
      const stripPunct = (w) => norm(w).replace(/[.!?,;:]+$/g, '');
      const answerWords = String(ex.answerEn || '').split(/\s+/).map(stripPunct);
      const bank = (ex.words || []).map(stripPunct);
      for (const w of answerWords) {
        const idx = bank.indexOf(w);
        if (idx === -1) { errors.push(`${etag}: palavra "${w}" do answerEn não está no banco`); break; }
        bank.splice(idx, 1);
      }
    }
    if (ex.type === 'dialogue' || ex.type === 'reading') {
      if (!Array.isArray(ex.questions) || ex.questions.length < 1) errors.push(`${etag}: sem questions`);
      for (const q of ex.questions || []) {
        if (!(q.correctIndex >= 0 && q.correctIndex < (q.options || []).length)) {
          errors.push(`${etag}: question correctIndex inválido`);
        }
      }
      if (ex.type === 'dialogue' && (ex.lines || []).length < 3) errors.push(`${etag}: diálogo curto demais`);
      if (ex.type === 'reading' && String(ex.passage || '').split(/\s+/).length < 25) {
        warnings.push(`${etag}: passage curta`);
      }
    }
    for (const v of ex.vocab || []) {
      if (!v.term || !v.pt || !v.example) { errors.push(`${etag}: vocab incompleto`); continue; }
      const key = norm(v.term);
      if (!lesson.isCheckpoint) {
        if (termOwner.has(key) && termOwner.get(key) !== lesson.id) {
          warnings.push(`${tag}: termo "${v.term}" também em ${termOwner.get(key)}`);
        } else if (!termOwner.has(key)) {
          termOwner.set(key, lesson.id);
          lessonTerms += 1;
          newTerms += 1;
        }
      }
      addSentence(v.term);
      addSentence(v.example);
    }
  }
  if (!lesson.isCheckpoint && lessonTerms < 12) {
    warnings.push(`${tag}: só ${lessonTerms} termos novos (meta 15)`);
  }
}

const missingAudio = [...sentences].filter((s) => !resolveStaticAudioPath('en', s, 'female'));
console.log(`Lições Fase 2: ${PHASE2_LESSONS.length} (A1 ${PHASE2_LESSONS.filter((l) => l.bandId === 'A1').length} · A2 ${PHASE2_LESSONS.filter((l) => l.bandId === 'A2').length})`);
console.log(`Termos novos únicos (fora checkpoints): ${newTerms}`);
console.log(`Frases faláveis únicas: ${sentences.size} · já com áudio estático: ${sentences.size - missingAudio.length} · a gerar: ${missingAudio.length}`);
if (warnings.length) console.log(`\nAvisos (${warnings.length}):\n- ${warnings.slice(0, 40).join('\n- ')}`);
if (errors.length) console.log(`\nERROS (${errors.length}):\n- ${errors.slice(0, 60).join('\n- ')}`);

const outIdx = process.argv.indexOf('--sentences');
if (outIdx !== -1 && process.argv[outIdx + 1]) {
  writeFileSync(process.argv[outIdx + 1], JSON.stringify(missingAudio, null, 1));
  console.log(`\nFrases a gerar salvas em ${process.argv[outIdx + 1]}`);
}
process.exit(errors.length ? 1 : 0);
