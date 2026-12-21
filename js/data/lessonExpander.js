/**
 * Expande deterministicamente cada lição para o padrão de volume do Busuu
 * (10 exercícios por lição = 200 a 300 exercícios por nível / 2.250 no total).
 *
 * Todos os exercícios adicionais reutilizam exclusivamente frases, exemplos e
 * vocabulários reais já presentes na própria lição/nível, garantindo 100% de
 * cobertura nos áudios estáticos neurais (0ms) e zero duplicação no Anki (vocab: []).
 */

const WORD_BANK_DISTRACTORS = {
  en: ['always', 'never', 'very', 'from', 'with', 'about', 'there', 'would', 'maybe', 'could'],
  es: ['siempre', 'nunca', 'muy', 'desde', 'para', 'sobre', 'pero', 'cuando', 'quizás', 'aunque'],
};

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle(list, rng) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function norm(text) {
  return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countWords(str) {
  return String(str || '').trim().split(/\s+/).filter(Boolean).length;
}

function collectLessonVocab(lesson) {
  const out = [];
  const seen = new Set();
  for (const ex of lesson.exercises || []) {
    for (const v of ex.vocab || []) {
      const term = String(v?.term || '').trim();
      const pt = String(v?.pt || '').trim();
      const example = String(v?.example || '').trim();
      if (!term || !pt) continue;
      const key = norm(term);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ term, pt, example });
    }
  }
  return out;
}

function collectLessonSentences(lesson) {
  const out = [];
  const seen = new Set();
  const push = (en, pt, source) => {
    const cleanEn = String(en || '').trim();
    const cleanPt = String(pt || '').trim();
    if (!cleanEn || cleanEn.length < 2) return;
    const key = norm(cleanEn);
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ en: cleanEn, pt: cleanPt, source });
  };

  for (const eg of lesson.grammarGuide?.examples || []) {
    push(eg.en, eg.pt, 'guide');
  }
  for (const v of collectLessonVocab(lesson)) {
    if (v.example && v.example.length >= 8) {
      push(v.example, `${v.term} = ${v.pt}`, 'vocab');
    }
  }
  for (const ex of lesson.exercises || []) {
    if (ex.answerEn && ex.answerEn.length >= 8) {
      push(ex.answerEn, ex.translationPt || '', 'base');
    }
  }
  return out;
}

function buildLevelPools(lessons) {
  const byLevel = new Map();
  for (const lesson of lessons) {
    const lvl = lesson.level || 'iniciante';
    if (!byLevel.has(lvl)) {
      byLevel.set(lvl, { vocab: [], termsSeen: new Set(), ptsSeen: new Set(), words: [], wordsSeen: new Set() });
    }
    const pool = byLevel.get(lvl);
    for (const ex of lesson.exercises || []) {
      for (const v of ex.vocab || []) {
        const term = String(v?.term || '').trim();
        const pt = String(v?.pt || '').trim();
        if (!term || !pt) continue;
        const tk = norm(term);
        const pk = norm(pt);
        if (!pool.termsSeen.has(tk)) {
          pool.termsSeen.add(tk);
          pool.vocab.push({ term, pt, example: String(v?.example || '').trim() });
        }
        if (!pool.ptsSeen.has(pk)) {
          pool.ptsSeen.add(pk);
        }
      }
      const tokens = String(ex.answerEn || '').match(/[A-Za-zÀ-ÿ']{4,}/g) || [];
      for (const tok of tokens) {
        const wk = tok.toLowerCase();
        if (!pool.wordsSeen.has(wk)) {
          pool.wordsSeen.add(wk);
          pool.words.push(tok);
        }
      }
    }
  }
  return byLevel;
}

function pickDistinctDistractors(poolList, excludeNormSet, count, rng, getter, targetLen = 0) {
  const filtered = poolList.filter((item) => {
    const val = getter(item);
    return val && !excludeNormSet.has(norm(val));
  });
  let ordered = seededShuffle(filtered, rng);
  if (targetLen > 0) {
    ordered = ordered.sort((a, b) => {
      const da = Math.abs(countWords(getter(a)) - targetLen);
      const db = Math.abs(countWords(getter(b)) - targetLen);
      return da - db;
    });
  }
  const picked = [];
  const localSeen = new Set(excludeNormSet);
  // Pegar os mais parecidos em tamanho entre os primeiros candidatos embaralhados
  const windowList = targetLen > 0 ? seededShuffle(ordered.slice(0, Math.min(ordered.length, 30)), rng) : ordered;
  for (const item of windowList) {
    const val = getter(item);
    const k = norm(val);
    if (!val || localSeen.has(k)) continue;
    localSeen.add(k);
    picked.push(val);
    if (picked.length === count) break;
  }
  if (picked.length < count) {
    for (const item of ordered) {
      const val = getter(item);
      const k = norm(val);
      if (!val || localSeen.has(k)) continue;
      localSeen.add(k);
      picked.push(val);
      if (picked.length === count) break;
    }
  }
  return picked;
}

function makeWordBankExercise(lesson, candidate, slot, lang, rng) {
  const langName = lang === 'es' ? 'espanhol' : 'inglês';
  const baseTokens = candidate.en.trim().split(/\s+/).filter(Boolean);
  const existingLower = new Set(baseTokens.map((t) => t.toLowerCase().replace(/[.,!?;:"'¡¿()]/g, '')));
  const pool = (WORD_BANK_DISTRACTORS[lang] || WORD_BANK_DISTRACTORS.en).filter((d) => !existingLower.has(d));
  const extras = seededShuffle(pool, rng).slice(0, 2);
  const words = seededShuffle([...baseTokens, ...extras], rng);
  const promptPt =
    candidate.source === 'guide' && candidate.pt
      ? `Monte a frase do guia em ${langName}: "${candidate.pt}"`
      : `Monte a frase correta em ${langName} (${candidate.pt || lesson.title}):`;

  return {
    id: `${lesson.id}-bx${slot}`,
    type: 'word-bank',
    promptPt,
    words,
    answerEn: candidate.en,
    ipa: '',
    translationPt: candidate.pt || candidate.en,
    explanationPt: lesson.grammarGuide?.rule || `Estrutura prática do tópico "${lesson.title}".`,
    vocab: [],
  };
}

function makeVocabChoiceExercise(lesson, v, levelPool, slot, rng) {
  const exclude = new Set([norm(v.pt)]);
  const distractors = pickDistinctDistractors(levelPool.vocab, exclude, 3, rng, (x) => x.pt, countWords(v.pt));
  if (distractors.length < 3) return null;
  const options = seededShuffle([v.pt, ...distractors], rng);
  const correctIndex = options.indexOf(v.pt);

  return {
    id: `${lesson.id}-bx${slot}`,
    type: 'multiple-choice',
    promptPt: `Vocabulário da lição — o que significa "${v.term}" em português?`,
    options,
    correctIndex,
    answerEn: v.term,
    ipa: '',
    translationPt: v.pt,
    explanationPt: v.example
      ? `Exemplo real: "${v.example}"`
      : lesson.grammarGuide?.rule || `Expressão essencial do tópico "${lesson.title}".`,
    vocab: [],
  };
}

function makeListeningExercise(lesson, candidate, slot) {
  return {
    id: `${lesson.id}-bx${slot}`,
    type: 'listening',
    promptPt: 'Escuta ativa — ouça com atenção e escreva exatamente o que foi dito:',
    audioText: candidate.en,
    answerEn: candidate.en,
    ipa: '',
    translationPt: candidate.pt || candidate.en,
    explanationPt: `Treino de compreensão auditiva do tópico "${lesson.title}".`,
    vocab: [],
  };
}

function makeSpeakingExercise(lesson, candidate, slot) {
  return {
    id: `${lesson.id}-bx${slot}`,
    type: 'speaking',
    promptPt: 'Prática de fala — pronuncie a frase em voz alta com ritmo natural:',
    targetPhrase: candidate.en,
    answerEn: candidate.en,
    ipa: '',
    translationPt: candidate.pt || candidate.en,
    explanationPt: `Repetir em voz alta consolida a estrutura e a pronúncia de "${lesson.title}".`,
    vocab: [],
  };
}

function makeFillBlankExercise(lesson, lessonVocab, sentences, levelPool, usedBlankAnswers, slot, rng) {
  // 1) Preferir vocab.term contido literalmente em vocab.example
  for (const v of lessonVocab) {
    if (!v.example || v.example.length < 10 || usedBlankAnswers.has(norm(v.example))) continue;
    const regex = new RegExp(`(?<![A-Za-zÀ-ÿ])${escapeRegex(v.term)}(?![A-Za-zÀ-ÿ])`, 'i');
    const match = v.example.match(regex);
    if (!match) continue;
    const matchedSpan = match[0];
    const template = v.example.replace(regex, '___');
    if (!template.includes('___')) continue;
    const reconstructed = template.replace('___', matchedSpan);
    if (norm(reconstructed) !== norm(v.example)) continue;

    const exclude = new Set([norm(matchedSpan), norm(v.term)]);
    const distractors = pickDistinctDistractors(
      levelPool.vocab,
      exclude,
      3,
      rng,
      (x) => x.term,
      countWords(matchedSpan)
    );
    if (distractors.length < 3) continue;
    const options = seededShuffle([matchedSpan, ...distractors], rng);
    return {
      ex: {
        id: `${lesson.id}-bx${slot}`,
        type: 'fill-blank',
        promptPt: `Complete a frase usando a expressão correta (${v.pt}):`,
        template,
        options,
        answerEn: v.example,
        ipa: '',
        translationPt: `${v.term} = ${v.pt}`,
        explanationPt: lesson.grammarGuide?.rule || `Uso contextual de "${v.term}".`,
        vocab: [],
      },
      answerKey: norm(v.example),
    };
  }

  // 2) Fallback: escolher uma palavra de conteúdo de uma frase real da lição
  for (const s of sentences) {
    if (!s.en || s.en.length < 12 || usedBlankAnswers.has(norm(s.en))) continue;
    const matches = s.en.match(/[A-Za-zÀ-ÿ']{4,}/g) || [];
    if (!matches.length) continue;
    const sorted = [...matches].sort((a, b) => b.length - a.length);
    const chosen = sorted[0];
    const regex = new RegExp(`(?<![A-Za-zÀ-ÿ'])${escapeRegex(chosen)}(?![A-Za-zÀ-ÿ'])`);
    const match = s.en.match(regex);
    if (!match) continue;
    const matchedSpan = match[0];
    const template = s.en.replace(regex, '___');
    if (!template.includes('___')) continue;
    if (norm(template.replace('___', matchedSpan)) !== norm(s.en)) continue;

    const exclude = new Set([norm(matchedSpan)]);
    const distractors = pickDistinctDistractors(levelPool.words, exclude, 3, rng, (w) => w, 0);
    if (distractors.length < 3) continue;
    const options = seededShuffle([matchedSpan, ...distractors], rng);
    return {
      ex: {
        id: `${lesson.id}-bx${slot}`,
        type: 'fill-blank',
        promptPt: s.pt
          ? `Complete a lacuna na frase (${s.pt}):`
          : 'Complete a lacuna com a palavra correta da lição:',
        template,
        options,
        answerEn: s.en,
        ipa: '',
        translationPt: s.pt || s.en,
        explanationPt: lesson.grammarGuide?.rule || `Revisão contextual do tópico "${lesson.title}".`,
        vocab: [],
      },
      answerKey: norm(s.en),
    };
  }

  return null;
}

export function expandLessonsToBusuuScale(lessons, lang = 'en', targetExercisesPerLesson = 10) {
  const levelPools = buildLevelPools(lessons);

  return lessons.map((lesson) => {
    const baseExercises = Array.isArray(lesson.exercises) ? lesson.exercises : [];
    const durationMin = lesson.isCheckpoint
      ? Math.max(lesson.durationMin || 7, 9)
      : Math.max(lesson.durationMin || 5, 7);
    const xp = lesson.isCheckpoint
      ? Math.max(lesson.xp || 75, 85)
      : Math.max(lesson.xp || 40, 50);

    if (baseExercises.length >= targetExercisesPerLesson) {
      return { ...lesson, durationMin, xp };
    }

    const rng = makeRng(hashSeed(`${lang}:${lesson.id}`));
    const levelPool = levelPools.get(lesson.level) || { vocab: [], words: [] };
    const lessonVocab = collectLessonVocab(lesson);
    const allSentences = collectLessonSentences(lesson);

    const usedByModality = {
      wb: new Set(baseExercises.filter((e) => e.type === 'word-bank').map((e) => norm(e.answerEn))),
      mc: new Set(baseExercises.filter((e) => e.type === 'multiple-choice').map((e) => norm(e.answerEn))),
      li: new Set(baseExercises.filter((e) => e.type === 'listening').map((e) => norm(e.answerEn))),
      fb: new Set(baseExercises.filter((e) => e.type === 'fill-blank').map((e) => norm(e.answerEn))),
      sp: new Set(baseExercises.filter((e) => e.type === 'speaking').map((e) => norm(e.answerEn))),
    };

    const pickSentence = (modalitySet, minWords = 2, preferSource = null, minLen = 8) => {
      const candidates = allSentences.filter(
        (s) =>
          s.en.length >= minLen &&
          countWords(s.en) >= minWords &&
          !modalitySet.has(norm(s.en))
      );
      if (!candidates.length) return null;
      if (preferSource) {
        const pref = candidates.find((c) => c.source === preferSource);
        if (pref) return pref;
      }
      return candidates[0];
    };

    const added = [];
    const need = targetExercisesPerLesson - baseExercises.length;

    const pushEx = (ex, modalitySet, key) => {
      if (!ex || added.length >= need) return false;
      added.push(ex);
      if (modalitySet && key) modalitySet.add(norm(key));
      return true;
    };

    // Slot 1: word-bank (preferência para exemplo do guia gramatical)
    const s1 = pickSentence(usedByModality.wb, 4, 'guide', 10);
    if (s1) {
      pushEx(makeWordBankExercise(lesson, s1, added.length + 1, lang, rng), usedByModality.wb, s1.en);
    }

    // Slot 2: multiple-choice (reconhecimento de vocabulário da lição -> PT-BR)
    const v1 = lessonVocab.find((v) => !usedByModality.mc.has(norm(v.term)));
    if (v1) {
      pushEx(makeVocabChoiceExercise(lesson, v1, levelPool, added.length + 1, rng), usedByModality.mc, v1.term);
    }

    // Slot 3: listening (escuta ativa em frase do guia ou exemplo de vocabulário)
    const s3 = pickSentence(usedByModality.li, 3, 'guide', 10);
    if (s3) {
      pushEx(makeListeningExercise(lesson, s3, added.length + 1), usedByModality.li, s3.en);
    }

    // Slot 4: fill-blank clicável (template + 4 opções)
    const fb = makeFillBlankExercise(lesson, lessonVocab, allSentences, levelPool, usedByModality.fb, added.length + 1, rng);
    if (fb) {
      pushEx(fb.ex, usedByModality.fb, fb.answerKey);
    }

    // Slot 5: speaking (preferência para exemplo de vocabulário ou guia)
    const s5 = pickSentence(usedByModality.sp, 3, 'vocab', 10) || pickSentence(usedByModality.sp, 2, null, 8);
    if (s5) {
      pushEx(makeSpeakingExercise(lesson, s5, added.length + 1), usedByModality.sp, s5.en);
    }

    // Fallbacks determinísticos (Slot 6+ até bater exatamente targetExercisesPerLesson)
    for (const v of lessonVocab) {
      if (added.length >= need) break;
      if (usedByModality.mc.has(norm(v.term))) continue;
      pushEx(makeVocabChoiceExercise(lesson, v, levelPool, added.length + 1, rng), usedByModality.mc, v.term);
    }

    for (const s of allSentences) {
      if (added.length >= need) break;
      if (s.en.length < 8 || usedByModality.li.has(norm(s.en))) continue;
      pushEx(makeListeningExercise(lesson, s, added.length + 1), usedByModality.li, s.en);
    }

    for (const s of allSentences) {
      if (added.length >= need) break;
      if (s.en.length < 8 || usedByModality.sp.has(norm(s.en))) continue;
      pushEx(makeSpeakingExercise(lesson, s, added.length + 1), usedByModality.sp, s.en);
    }

    // Último recurso (caso uma lição tenha pouquíssimos exemplos únicos)
    let fallbackIdx = 0;
    while (added.length < need && allSentences.length > 0) {
      const s = allSentences[fallbackIdx % allSentences.length];
      fallbackIdx += 1;
      added.push(
        fallbackIdx % 2 === 1
          ? makeListeningExercise(lesson, s, added.length + 1)
          : makeSpeakingExercise(lesson, s, added.length + 1)
      );
    }

    return {
      ...lesson,
      durationMin,
      xp,
      exercises: [...baseExercises, ...added],
    };
  });
}
