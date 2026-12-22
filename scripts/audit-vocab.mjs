#!/usr/bin/env node
/**
 * Auditoria do banco de vocabulário do FluentIA (plano B2).
 *
 * Uso: npm run audit:vocab [-- --lang es] [-- --json]
 *
 * Reporta, por faixa CEFR: lições (conteúdo x checkpoints), exercícios,
 * termos únicos, termos acumulados e cobertura rumo às metas do plano
 * (A1 ~800 · A2 ~1.800 · B1 ~3.000 · B2 ~4.500 termos acumulados),
 * além de termos duplicados entre faixas e cobertura de áudio estático
 * das frases do curso (manifesto) x frases que cairiam na voz do aparelho.
 */
import { register } from 'node:module';

register('./strip-query-loader.mjs', import.meta.url);

const args = process.argv.slice(2);
const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'en';
const asJson = args.includes('--json');

const { getLessons, auditCourseVocabulary } = await import('../js/data/curriculum.js');
const { resolveStaticAudioPath } = await import('../js/data/audioManifest.js');

const audit = auditCourseVocabulary(lang);

// Cobertura de áudio: frases-resposta únicas do curso com áudio estático.
const sentences = new Set();
for (const lesson of getLessons(lang)) {
  for (const ex of lesson.exercises || []) {
    if (ex.answerEn) sentences.add(String(ex.answerEn).trim());
    if (ex.audioText) sentences.add(String(ex.audioText).trim());
    if (ex.targetPhrase) sentences.add(String(ex.targetPhrase).trim());
  }
}
let withStaticAudio = 0;
for (const sentence of sentences) {
  if (resolveStaticAudioPath(lang, sentence, 'female')) withStaticAudio += 1;
}
const audioCoverage = {
  uniqueSentences: sentences.size,
  withStaticAudio,
  deviceVoiceFallback: sentences.size - withStaticAudio,
  percent: sentences.size ? Math.round((withStaticAudio / sentences.size) * 100) : 0,
};

if (asJson) {
  console.log(JSON.stringify({ lang, ...audit, audioCoverage }, null, 2));
  process.exit(0);
}

console.log(`\nAuditoria de vocabulário — ${lang === 'es' ? 'Espanhol' : 'Inglês'}\n`);
console.log('Faixa | Lições (conteúdo+provas) | Meta lições | Termos únicos | Acumulado | Meta acumulado | Cobertura');
console.log('------|--------------------------|-------------|---------------|-----------|----------------|----------');
for (const band of audit.bands) {
  console.log(
    [
      band.id.padEnd(5),
      `${band.lessons} (${band.contentLessons}+${band.checkpoints})`.padEnd(24),
      String(band.targetLessons ?? '—').padEnd(11),
      String(band.uniqueTerms).padEnd(13),
      String(band.cumulativeTerms).padEnd(9),
      String(band.targetVocabCumulative ?? '—').padEnd(14),
      band.vocabCoveragePct === null ? 'exploração' : `${band.vocabCoveragePct}%`,
    ].join(' | ')
  );
}
console.log(`\nTotal: ${audit.totalLessons} lições · ${audit.totalUniqueTerms} termos únicos no curso inteiro`);
console.log(
  `Até B2: ${audit.cumulativeTermsToB2} termos acumulados de ${audit.targetTermsToB2} da meta ` +
    `(${Math.round((audit.cumulativeTermsToB2 / audit.targetTermsToB2) * 100)}%) — faltam ${Math.max(0, audit.targetTermsToB2 - audit.cumulativeTermsToB2)} termos.`
);
console.log(
  `Termos duplicados entre faixas: ${audit.duplicatedAcrossBands.length} ` +
    `(reciclagem é esperada; duplicado dentro da mesma faixa não conta duas vezes).`
);
if (audit.duplicatedAcrossBands.length) {
  console.log(
    '  Exemplos: ' +
      audit.duplicatedAcrossBands.slice(0, 10).map((d) => `${d.term} (${d.bands.join('/')})`).join(', ')
  );
}
console.log(
  `Áudio: ${audioCoverage.withStaticAudio}/${audioCoverage.uniqueSentences} frases únicas com áudio estático do curso ` +
    `(${audioCoverage.percent}%); ${audioCoverage.deviceVoiceFallback} cairiam na voz do aparelho (rotuladas na interface).`
);
console.log(
  '\nTipos de exercício por faixa: ' +
    audit.bands.map((b) => `${b.id} {${Object.entries(b.exerciseTypes).map(([t, n]) => `${t}:${n}`).join(', ')}}`).join(' · ')
);
