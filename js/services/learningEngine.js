/**
 * Motor de aprendizagem (Fase 1 do plano B2) — lógica pura, sem DOM.
 *
 * - Faixas CEFR (A1/A2/B1/B2/C1/C2/Nativo+) com metas auditáveis de
 *   lições e vocabulário acumulado.
 * - Auditoria de vocabulário: termos únicos por faixa, duplicados e cobertura.
 * - Revisão espaçada com agenda 1/3/7/14/30 dias.
 * - Avaliação dos tipos novos de exercício (ditado, diálogo, leitura,
 *   escrita livre e fala espontânea) sem nota inventada.
 * - Prova de saída de faixa: montagem cumulativa e relatório do que faltou.
 */

export const CEFR_BANDS = [
  { id: 'A1', levelId: 'iniciante', label: 'A1 · Primeiros passos', targetLessons: 40, targetVocabCumulative: 800 },
  { id: 'A2', levelId: 'iniciante', label: 'A2 · Vida prática', targetLessons: 50, targetVocabCumulative: 1800 },
  { id: 'B1', levelId: 'intermediario', label: 'B1 · Independência', targetLessons: 70, targetVocabCumulative: 3000 },
  { id: 'B2', levelId: 'intermediario', label: 'B2 · Fluência funcional', targetLessons: 80, targetVocabCumulative: 4500 },
  { id: 'C1', levelId: 'avancado', label: 'C1 · Avançado (exploração)', targetLessons: null, targetVocabCumulative: null },
  { id: 'C2', levelId: 'fluente', label: 'C2 · Fluente (exploração)', targetLessons: null, targetVocabCumulative: null },
  { id: 'NATIVO', levelId: 'nativo', label: 'Nativo+ · Cultura e gírias (exploração)', targetLessons: null, targetVocabCumulative: null },
];

export const EXIT_EXAM_PASS_PERCENT = 70;
export const SRS_INTERVALS_DAYS = [1, 3, 7, 14, 30];

const DAY_MS = 24 * 3600 * 1000;

function chapterNumber(lesson) {
  const match = String(lesson?.chapterId || '').match(/cap-(\d+)\s*$/);
  return match ? Number(match[1]) : null;
}

/**
 * Faixa CEFR de uma lição existente. Os níveis atuais agrupam duas faixas
 * (Iniciante = A1–A2, Intermediário = B1–B2); a divisão usa os capítulos,
 * sem renumerar nem remover nenhuma lição.
 */
export function bandForLesson(lesson) {
  if (!lesson) return null;
  // Lições novas (Fase 2+) declaram a faixa explicitamente.
  if (lesson.bandId && CEFR_BANDS.some((b) => b.id === lesson.bandId)) return lesson.bandId;
  const cap = chapterNumber(lesson);
  switch (lesson.level) {
    case 'iniciante':
      // Capítulos 1–2: sobrevivência (A1). Capítulos 3–5: vida prática (A2).
      return cap !== null && cap <= 2 ? 'A1' : 'A2';
    case 'intermediario':
      // Capítulos 1–3: independência (B1). Capítulos 4–5: fluência funcional (B2).
      return cap !== null && cap <= 3 ? 'B1' : 'B2';
    case 'avancado':
      return 'C1';
    case 'fluente':
      return 'C2';
    case 'nativo':
      return 'NATIVO';
    default:
      return null;
  }
}

export function bandMeta(bandId) {
  return CEFR_BANDS.find((b) => b.id === bandId) || null;
}

export function normalizeTerm(term) {
  return String(term || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[“"']|[”"'.!?]+$/g, '');
}

/**
 * Auditoria do banco de vocabulário a partir das lições reais.
 * Conta lições e termos únicos por faixa, termos que aparecem em mais de
 * uma faixa (duplicados entre faixas) e a cobertura acumulada até B2.
 */
export function auditVocabulary(lessons = []) {
  const bands = {};
  for (const band of CEFR_BANDS) {
    bands[band.id] = {
      id: band.id,
      label: band.label,
      levelId: band.levelId,
      lessons: 0,
      checkpoints: 0,
      exercises: 0,
      exerciseTypes: {},
      terms: new Set(),
      targetLessons: band.targetLessons,
      targetVocabCumulative: band.targetVocabCumulative,
    };
  }
  const termBands = new Map(); // termo -> Set de faixas
  const termLessons = new Map(); // termo -> Set de lições

  for (const lesson of lessons || []) {
    const bandId = bandForLesson(lesson);
    if (!bandId || !bands[bandId]) continue;
    const entry = bands[bandId];
    entry.lessons += 1;
    if (lesson.isCheckpoint || lesson.isFinalExam) entry.checkpoints += 1;
    for (const ex of lesson.exercises || []) {
      entry.exercises += 1;
      entry.exerciseTypes[ex.type] = (entry.exerciseTypes[ex.type] || 0) + 1;
      for (const v of ex.vocab || []) {
        const term = normalizeTerm(v.term);
        if (!term) continue;
        entry.terms.add(term);
        if (!termBands.has(term)) termBands.set(term, new Set());
        termBands.get(term).add(bandId);
        if (!termLessons.has(term)) termLessons.set(term, new Set());
        termLessons.get(term).add(lesson.id);
      }
    }
  }

  let cumulative = 0;
  const seenCumulative = new Set();
  const bandList = CEFR_BANDS.map((band) => {
    const entry = bands[band.id];
    for (const term of entry.terms) {
      if (!seenCumulative.has(term)) {
        seenCumulative.add(term);
        cumulative += 1;
      }
    }
    return {
      id: entry.id,
      label: entry.label,
      levelId: entry.levelId,
      lessons: entry.lessons,
      checkpoints: entry.checkpoints,
      contentLessons: entry.lessons - entry.checkpoints,
      exercises: entry.exercises,
      exerciseTypes: entry.exerciseTypes,
      uniqueTerms: entry.terms.size,
      cumulativeTerms: cumulative,
      targetLessons: entry.targetLessons,
      targetVocabCumulative: entry.targetVocabCumulative,
      lessonCoveragePct: entry.targetLessons
        ? Math.round((entry.lessons / entry.targetLessons) * 100)
        : null,
      vocabCoveragePct: entry.targetVocabCumulative
        ? Math.round((cumulative / entry.targetVocabCumulative) * 100)
        : null,
    };
  });

  const duplicatedAcrossBands = [...termBands.entries()]
    .filter(([, set]) => set.size > 1)
    .map(([term, set]) => ({ term, bands: [...set] }))
    .sort((a, b) => a.term.localeCompare(b.term));
  const repeatedInLessons = [...termLessons.entries()]
    .filter(([, set]) => set.size > 1)
    .map(([term, set]) => ({ term, lessons: set.size }))
    .sort((a, b) => b.lessons - a.lessons || a.term.localeCompare(b.term));

  const upToB2 = bandList.find((b) => b.id === 'B2');
  return {
    bands: bandList,
    totalLessons: bandList.reduce((sum, b) => sum + b.lessons, 0),
    totalUniqueTerms: termBands.size,
    cumulativeTermsToB2: upToB2 ? upToB2.cumulativeTerms : 0,
    targetTermsToB2: 4500,
    duplicatedAcrossBands,
    repeatedInLessons,
  };
}

/**
 * Agenda de revisão espaçada: acerto sobe um degrau (1 → 3 → 7 → 14 → 30
 * dias), "fácil" sobe dois, erro volta para o primeiro degrau (amanhã).
 * Mantém box/nextReview para compatibilidade com o deck já salvo.
 */
export function scheduleReview(card = {}, quality = 'good', now = Date.now()) {
  const currentStep = Math.min(
    SRS_INTERVALS_DAYS.length - 1,
    Math.max(0, (Number(card.srsStep ?? (Number(card.box) || 1) - 1) || 0))
  );
  let nextStep;
  if (quality === 'again') nextStep = 0;
  else if (quality === 'easy') nextStep = Math.min(SRS_INTERVALS_DAYS.length - 1, currentStep + 2);
  else nextStep = Math.min(SRS_INTERVALS_DAYS.length - 1, currentStep + 1);
  const intervalDays = SRS_INTERVALS_DAYS[nextStep];
  return {
    srsStep: nextStep,
    box: nextStep + 1,
    intervalDays,
    nextReview: now + intervalDays * DAY_MS,
    dueAt: now + intervalDays * DAY_MS,
    lastReviewedAt: now,
    lastQuality: quality,
    mastered: nextStep >= 3,
  };
}

export function cardDueAt(card = {}) {
  const due = Number(card.dueAt ?? card.nextReview);
  return Number.isFinite(due) && due > 0 ? due : 0;
}

export function isCardDue(card, now = Date.now()) {
  return cardDueAt(card) <= now;
}

/** Fila de revisão: vencidos primeiro (mais atrasados antes), depois os próximos. */
export function getReviewQueue(deck = [], { lang = null, now = Date.now() } = {}) {
  const cards = (deck || []).filter((c) => !lang || (c.lang || 'en') === lang);
  const due = cards.filter((c) => isCardDue(c, now)).sort((a, b) => cardDueAt(a) - cardDueAt(b));
  const upcoming = cards
    .filter((c) => !isCardDue(c, now))
    .sort((a, b) => cardDueAt(a) - cardDueAt(b));
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  return {
    due,
    upcoming,
    dueTodayCount: cards.filter((c) => cardDueAt(c) <= endOfToday.getTime()).length,
    nextDueAt: upcoming.length ? cardDueAt(upcoming[0]) : null,
    total: cards.length,
  };
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Ditado: compara palavra a palavra com o que foi ouvido.
 * Retorna precisão real (palavras certas / total), sem arredondar para cima.
 */
export function scoreDictation(userText, targetText) {
  const user = tokenize(userText);
  const target = tokenize(targetText);
  if (!target.length) return { accuracy: 0, correctWords: 0, totalWords: 0, missing: [], extra: user };
  const remaining = [...user];
  let correctWords = 0;
  const missing = [];
  for (const word of target) {
    const idx = remaining.indexOf(word);
    if (idx >= 0) {
      correctWords += 1;
      remaining.splice(idx, 1);
    } else {
      missing.push(word);
    }
  }
  const accuracy = Math.round((correctWords / target.length) * 100);
  return { accuracy, correctWords, totalWords: target.length, missing, extra: remaining };
}

/** Perguntas de compreensão (diálogo/leitura): todas precisam estar certas. */
export function evaluateChoiceQuestions(answers = [], questions = []) {
  const results = (questions || []).map((q, i) => ({
    question: q.questionPt || q.question || '',
    selectedIndex: answers[i] ?? null,
    correctIndex: q.correctIndex,
    isCorrect: answers[i] === q.correctIndex,
  }));
  const correct = results.filter((r) => r.isCorrect).length;
  return {
    results,
    correct,
    total: results.length,
    isCorrect: results.length > 0 && correct === results.length,
  };
}

/**
 * Resposta aberta (escrita livre / fala espontânea): critério honesto de
 * produção — escreveu/falou o suficiente e usou o vocabulário pedido.
 * Não inventa nota de correção; quem corrige é a IA ou o motor local,
 * e o resultado declara quando a correção não pôde ser feita.
 */
export function evaluateOpenResponse(text, { minWords = 12, keywords = [] } = {}) {
  const words = tokenize(text);
  const lower = ` ${words.join(' ')} `;
  const usedKeywords = (keywords || []).filter((k) => {
    const needle = tokenize(k).join(' ');
    return needle && lower.includes(` ${needle} `) || (needle && lower.includes(needle));
  });
  const meetsLength = words.length >= minWords;
  const meetsKeywords = !(keywords || []).length || usedKeywords.length >= Math.min(2, keywords.length);
  return {
    wordCount: words.length,
    minWords,
    meetsLength,
    usedKeywords,
    missingKeywords: (keywords || []).filter((k) => !usedKeywords.includes(k)),
    producedEnough: meetsLength && meetsKeywords,
    score: null,
  };
}

const SKILL_BY_TYPE = {
  'multiple-choice': 'Compreensão e vocabulário',
  'word-bank': 'Montar frases',
  'fill-blank': 'Gramática',
  listening: 'Escuta',
  dictation: 'Escuta e escrita',
  speaking: 'Fala',
  'error-hunt': 'Correção de erros',
  dialogue: 'Escuta de diálogo',
  reading: 'Leitura',
  'free-writing': 'Escrita livre',
  'open-speaking': 'Fala espontânea',
};

export function skillForExerciseType(type) {
  return SKILL_BY_TYPE[type] || 'Prática geral';
}

function seededPick(items, count, seedText) {
  const pool = [...items];
  let seed = 0;
  for (const ch of String(seedText || 'fluentia')) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/**
 * Monta a prova de saída de uma faixa com exercícios cumulativos das
 * lições da faixa (tipos variados, sem repetir a mesma frase).
 * Determinística por faixa+tentativa para ser auditável.
 */
export function buildExitExamExercises(lessons = [], { bandId = 'A1', attempt = 1, count = 12 } = {}) {
  const candidates = [];
  const seenAnswers = new Set();
  for (const lesson of lessons || []) {
    if (lesson.isCheckpoint || lesson.isFinalExam) continue;
    for (const ex of lesson.exercises || []) {
      if (!['multiple-choice', 'word-bank', 'fill-blank', 'listening', 'error-hunt'].includes(ex.type)) continue;
      const key = normalizeTerm(ex.answerEn);
      if (!key || seenAnswers.has(key)) continue;
      seenAnswers.add(key);
      candidates.push({ ex, lesson });
    }
  }
  // Garante variedade: pega em rodízio por tipo.
  const byType = new Map();
  for (const item of seededPick(candidates, candidates.length, `${bandId}-${attempt}`)) {
    if (!byType.has(item.ex.type)) byType.set(item.ex.type, []);
    byType.get(item.ex.type).push(item);
  }
  const picked = [];
  const types = [...byType.keys()];
  let round = 0;
  while (picked.length < count && types.some((t) => byType.get(t).length > round)) {
    for (const type of types) {
      const item = byType.get(type)[round];
      if (item && picked.length < count) picked.push(item);
    }
    round += 1;
  }
  return picked.map(({ ex, lesson }, i) => ({
    ...ex,
    id: `exit-${bandId.toLowerCase()}-${attempt}-${i + 1}`,
    skill: skillForExerciseType(ex.type),
    sourceLessonId: lesson.id,
    sourceLessonTitle: lesson.title,
    vocab: ex.vocab || [],
  }));
}

/**
 * Relatório da prova de saída: nota, aprovação (>= 70%), habilidades que
 * faltaram e lições de reforço a partir dos exercícios errados.
 */
export function scoreExitExam(results = []) {
  const total = results.length;
  const correct = results.filter((r) => r.isCorrect).length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  const bySkill = new Map();
  for (const r of results) {
    const skill = r.skill || skillForExerciseType(r.type);
    if (!bySkill.has(skill)) bySkill.set(skill, { skill, correct: 0, total: 0 });
    const entry = bySkill.get(skill);
    entry.total += 1;
    if (r.isCorrect) entry.correct += 1;
  }
  const skills = [...bySkill.values()].map((s) => ({
    ...s,
    percent: s.total ? Math.round((s.correct / s.total) * 100) : 0,
  }));
  const weakSkills = skills.filter((s) => s.percent < EXIT_EXAM_PASS_PERCENT);
  const reinforcement = [];
  const seenLessons = new Set();
  for (const r of results) {
    if (r.isCorrect || !r.sourceLessonId || seenLessons.has(r.sourceLessonId)) continue;
    seenLessons.add(r.sourceLessonId);
    reinforcement.push({ lessonId: r.sourceLessonId, title: r.sourceLessonTitle || r.sourceLessonId, skill: r.skill || skillForExerciseType(r.type) });
  }
  return {
    total,
    correct,
    percent,
    passPercent: EXIT_EXAM_PASS_PERCENT,
    passed: total > 0 && percent >= EXIT_EXAM_PASS_PERCENT,
    skills,
    weakSkills,
    reinforcement: reinforcement.slice(0, 5),
  };
}

function normalizeWordToken(word) {
  return String(word || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '');
}

/**
 * Compara palavra por palavra o que o aluno escreveu/escolheu com a resposta
 * esperada (LCS), destacando exatamente o que errou, sobrou ou faltou.
 */
export function buildCorrectionDiff(userText, targetText) {
  const userWords = String(userText || '').trim().split(/\s+/).filter(Boolean);
  const targetWords = String(targetText || '').trim().split(/\s+/).filter(Boolean);

  if (!targetWords.length) {
    return {
      userTokens: userWords.map((text) => ({ text, status: 'wrong' })),
      targetTokens: [],
      wrongCount: userWords.length,
      missingCount: 0,
      isExactMatch: userWords.length === 0,
      isReorderOnly: false,
      summaryPt: '',
    };
  }

  if (!userWords.length) {
    return {
      userTokens: [],
      targetTokens: targetWords.map((text) => ({ text, status: 'missing' })),
      wrongCount: 0,
      missingCount: targetWords.length,
      isExactMatch: false,
      isReorderOnly: false,
      summaryPt: 'Você deixou a resposta em branco.',
    };
  }

  const uNorm = userWords.map(normalizeWordToken);
  const tNorm = targetWords.map(normalizeWordToken);
  const m = uNorm.length;
  const n = tNorm.length;

  // Programação dinâmica LCS para alinhar palavras mesmo com inserções/omissões
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (uNorm[i] && uNorm[i] === tNorm[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const userTokens = [];
  const targetTokens = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (uNorm[i] && uNorm[i] === tNorm[j]) {
      userTokens.push({ text: userWords[i], status: 'ok' });
      targetTokens.push({ text: targetWords[j], status: 'ok' });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      userTokens.push({ text: userWords[i], status: 'wrong' });
      i += 1;
    } else {
      targetTokens.push({ text: targetWords[j], status: 'missing' });
      j += 1;
    }
  }
  while (i < m) {
    userTokens.push({ text: userWords[i], status: 'wrong' });
    i += 1;
  }
  while (j < n) {
    targetTokens.push({ text: targetWords[j], status: 'missing' });
    j += 1;
  }

  const wrongCount = userTokens.filter((t) => t.status === 'wrong').length;
  const missingCount = targetTokens.filter((t) => t.status === 'missing').length;
  const isExactMatch = wrongCount === 0 && missingCount === 0;

  const sortedU = [...uNorm].filter(Boolean).sort().join(' ');
  const sortedT = [...tNorm].filter(Boolean).sort().join(' ');
  const isReorderOnly = !isExactMatch && sortedU === sortedT;

  let summaryPt = '';
  if (isReorderOnly) {
    summaryPt = 'As palavras estão certas, só a ordem ficou diferente.';
  } else if (wrongCount > 0 && missingCount > 0) {
    summaryPt = `${wrongCount} ${wrongCount === 1 ? 'palavra errada/extra' : 'palavras erradas/extras'} · ${missingCount} ${missingCount === 1 ? 'faltou/trocou' : 'faltaram/trocaram'}`;
  } else if (missingCount > 0) {
    summaryPt = `${missingCount === 1 ? 'Faltou 1 palavra' : `Faltaram ${missingCount} palavras`}`;
  } else if (wrongCount > 0) {
    summaryPt = `${wrongCount === 1 ? '1 palavra a mais ou errada' : `${wrongCount} palavras a mais ou erradas`}`;
  }

  return {
    userTokens,
    targetTokens,
    wrongCount,
    missingCount,
    isExactMatch,
    isReorderOnly,
    summaryPt,
  };
}

