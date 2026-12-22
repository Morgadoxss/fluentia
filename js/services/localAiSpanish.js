import { handlePortugueseTurn } from './bilingualAssistant.js?v=20261222l';

/**
 * Motor local inteligente de correção de Espanhol (foco PT-BR -> ES / anti-Portunhol)
 * e conversação multi-turno com 4 personalidades (incluindo Modo Dante).
 */

const PT_WORDS_ES_REGEX =
  /\b(você|voce|não|nao|obrigado|obrigada|estou|muito|também|tambem|agora|amanhã|amanha|então|entao|eu|bom dia|boa tarde|boa noite|falar|moro|janela|garfo|copo|saudade|mas)\b/gi;

const PT_TO_ES_MAP = {
  eu: 'yo',
  'você': 'tú / usted',
  voce: 'tú / usted',
  'não': 'no',
  nao: 'no',
  obrigado: 'gracias',
  obrigada: 'gracias',
  estou: 'estoy',
  muito: 'muy / mucho',
  'também': 'también',
  tambem: 'también',
  agora: 'ahora',
  'amanhã': 'mañana',
  amanha: 'mañana',
  'então': 'entonces',
  entao: 'entonces',
  'bom dia': 'buenos días',
  'boa tarde': 'buenas tardes',
  'boa noite': 'buenas noches',
  falar: 'hablar',
  moro: 'vivo',
  janela: 'ventana',
  garfo: 'tenedor',
  copo: 'vaso',
  saudade: 'echo de menos / extraño',
  mas: 'pero',
};

const SPANISH_ERROR_RULES = [
  {
    id: 'es-mucho-adj',
    category: 'Muy vs Mucho',
    regex: /\bmucho\s+(buen[oa]s?|mal[oa]s?|bien|bonit[oa]s?|ric[oa]s?|car[oa]s?|f[aá]cil|dif[ií]cil|grande|pequeñ[oa]|inteligente|importante|caliente|fr[ií][oa]|content[oa]|feliz|interesante|r[aá]pido|lento|guay|padre)\b/gi,
    replace: (_m, adj) => `muy ${adj}`,
    fixHint: 'muy + adjetivo/advérbio',
    explanationPt: 'Antes de adjetivos e advérbios use sempre "muy", nunca "mucho". Ex.: "muy bueno", "muy bien".',
  },
  {
    id: 'es-muy-noun',
    category: 'Muy vs Mucho',
    regex: /\bmuy\s+(dinero|trabajo|tiempo|hambre|sueño|frío|calor|gente|agua|café|problemas|amigos|ganas|suerte|miedo)\b/gi,
    replace: (_m, noun) => {
      const n = noun.toLowerCase();
      if (/^(hambre|gente|agua|suerte)$/.test(n)) return `mucha ${noun}`;
      if (/^(ganas)$/.test(n)) return `muchas ${noun}`;
      if (/^(problemas|amigos)$/.test(n)) return `muchos ${noun}`;
      return `mucho ${noun}`;
    },
    fixHint: 'mucho/mucha/muchos/muchas + substantivo',
    explanationPt: 'Antes de substantivos use "mucho/a/os/as" (concordando em gênero e número), nunca "muy".',
  },
  {
    id: 'es-yo-gusto-de',
    category: 'Verbo Gustar',
    regex: /\b(?:yo\s+)?gusto\s+(?:mucho\s+)?de\s+(las?|los?)\s+([a-záéíóúñ]+s)\b/gi,
    replace: (_m, art, noun) => `me gustan ${art} ${noun}`,
    fixHint: 'me gustan + [plural]',
    explanationPt: 'Em espanhol não se diz "yo gusto de"! Com coisas no plural, diga "me gustan...".',
  },
  {
    id: 'es-yo-gusto-sing',
    category: 'Verbo Gustar',
    regex: /\b(?:yo\s+)?gusto\s+(?:mucho\s+)?de\b/gi,
    replace: () => 'me gusta',
    fixHint: 'me gusta / me gustan',
    explanationPt: 'Nunca diga "yo gusto de"! O correto em espanhol é "me gusta" (ou "me gustan" no plural).',
  },
  {
    id: 'es-bueno-dia',
    category: 'Saudação',
    regex: /\bbueno\s+d[ií]a\b/gi,
    replace: () => 'buenos días',
    fixHint: 'buenos días',
    explanationPt: 'Saudações em espanhol sempre vão no plural: "buenos días", "buenas tardes", "buenas noches".',
  },
  {
    id: 'es-buena-tarde',
    category: 'Saudação',
    regex: /\bbuena\s+(tarde|noche)\b/gi,
    replace: (_m, p) => `buenas ${p}s`,
    fixHint: 'buenas tardes / buenas noches',
    explanationPt: 'Use sempre no plural: "buenas tardes" e "buenas noches".',
  },
  {
    id: 'es-la-agua',
    category: 'Artigo',
    regex: /\bla\s+agua\b/gi,
    replace: () => 'el agua',
    fixHint: 'el agua (feminino com "el" no singular)',
    explanationPt: 'Para evitar cacofonia, "agua" usa "el" no singular ("el agua fría").',
  },
  {
    id: 'es-la-problema',
    category: 'Gênero',
    regex: /\bla\s+(problema|viaje|mensaje|color|sistema|idioma|clima|dolor|puente)\b/gi,
    replace: (_m, n) => `el ${n}`,
    fixHint: 'el problema / el viaje / el mensaje',
    explanationPt: 'Essa palavra é masculina em espanhol! Use "el".',
  },
  {
    id: 'es-el-leche',
    category: 'Gênero',
    regex: /\bel\s+(leche|sal|sangre|nariz|sonrisa|señal|costumbre)\b/gi,
    replace: (_m, n) => `la ${n}`,
    fixHint: 'la leche / la sal / la sonrisa',
    explanationPt: 'Essa palavra é feminina em espanhol! Use "la".',
  },
  {
    id: 'es-a-el',
    category: 'Contração',
    regex: /\ba\s+el\b/gi,
    replace: () => 'al',
    fixHint: 'al (a + el)',
    explanationPt: 'Em espanhol, "a + el" sempre se contrai em "al".',
  },
  {
    id: 'es-de-el',
    category: 'Contração',
    regex: /\bde\s+el\b/gi,
    replace: () => 'del',
    fixHint: 'del (de + el)',
    explanationPt: 'Em espanhol, "de + el" sempre se contrai em "del".',
  },
  {
    id: 'es-y-i',
    category: 'Eufonia',
    regex: /\by\s+(i|hi)/gi,
    replace: (_m, next) => `e ${next}`,
    fixHint: 'e (antes de som de "i")',
    explanationPt: 'Antes de palavras que começam com som de "i" (i/hi), troque "y" por "e". Ex.: "padre e hijo".',
  },
  {
    id: 'es-ser-anos',
    category: 'Decalque',
    regex: /\b(?:yo\s+)?soy\s+(\d{1,3})\s+a[ñn]os\b/gi,
    replace: (_m, age) => `tengo ${age} años`,
    fixHint: 'tengo [idade] años',
    explanationPt: 'Em espanhol (como no português) idade usa "tener", nunca "ser".',
  },
  {
    id: 'es-embarazada',
    category: 'Falso Cognato',
    regex: /\b(estoy|estaba|siento)\s+embarazad[oa]\b/gi,
    replace: (_m, v) => `${v} avergonzado`,
    fixHint: 'avergonzado/a',
    explanationPt: 'CUIDADO! "Embarazada" significa GRÁVIDA em espanhol! Para envergonhado(a), use "avergonzado/a".',
  },
  {
    id: 'es-longo-plazo',
    category: 'Falso Cognato',
    regex: /\blongo\s+pla[zs]o\b/gi,
    replace: () => 'largo plazo',
    fixHint: 'largo plazo',
    explanationPt: 'Longo em espanhol é "largo" ("a largo plazo" = a longo prazo).',
  },
  {
    id: 'es-gracias-para',
    category: 'Por vs Para',
    regex: /\bgracias\s+para\b/gi,
    replace: () => 'gracias por',
    fixHint: 'gracias por',
    explanationPt: 'Motivo de agradecimento sempre usa "por" ("gracias por tu ayuda").',
  },
  {
    id: 'es-que-horas',
    category: 'Preposição',
    regex: /\ba\s+qu[eé]\s+horas\b/gi,
    replace: () => 'a qué hora',
    fixHint: '¿a qué hora...?',
    explanationPt: 'Perguntar "a que horas" em espanhol é sempre no singular: "¿a qué hora...?"',
  },
  {
    id: 'es-por-lo-tanto',
    category: 'Ortografia',
    regex: /\bportanto\b/gi,
    replace: () => 'por lo tanto',
    fixHint: 'por lo tanto',
    explanationPt: 'Em espanhol escreve-se separado em três palavras: "por lo tanto".',
  },
  {
    id: 'es-si-tendria',
    category: 'Condicional',
    regex: /\bsi\s+(yo\s+)?tendr[ií]a\b/gi,
    replace: (_m, y) => `si ${y || ''}tuviera`,
    fixHint: 'si tuviera...',
    explanationPt: 'Nunca use condicional ("-ría") depois de "si"! Use imperfeito do subjuntivo ("si tuviera").',
  },
  {
    id: 'es-ojala-hace',
    category: 'Subjuntivo',
    regex: /\bojal[aá]\s+(?:que\s+)?(?:mañana\s+)?hace\b/gi,
    replace: () => 'ojalá haga',
    fixHint: 'ojalá + subjuntivo (haga)',
    explanationPt: '"Ojalá" exige subjuntivo! Use "ojalá haga", "ojalá salga bien".',
  },
];

function buildSpanishTutorComment({ hasErrors, issuesCount, tutorId, oddiIntensity, seed }) {
  const hash = [...String(seed || '')].reduce((s, c) => s + c.charCodeAt(0), 0);
  const pick = (arr) => arr[hash % arr.length];

  if (hasErrors) {
    if (tutorId === 'oddi') {
      return oddiIntensity === 'raiz'
        ? pick([
            `Segura esse Portunhol aí, campeão! Achei ${issuesCount} escorregão(ões). Olha a correção ali embaixo e para de inventar palavra!`,
            `Ai meu ouvido! Soltou ${issuesCount} erro(s) típico(s) de brasileiro no espanhol. Ajusta isso agora que você consegue muito melhor!`,
            `Quase engoliu um "mucho bueno" ou "embarazada"! Corrigi ${issuesCount} ponto(s) pra você não passar vergonha em Madri.`,
          ])
        : `Boa tentativa! Achei ${issuesCount} pontinho(s) de Portunhol para ajustar. Dá uma olhada na correção!`;
    }
    if (tutorId === 'marcus') {
      return `Identifiquei ${issuesCount} ajuste(s) gramatical(is) importante(s). Revise a forma natural em espanhol abaixo.`;
    }
    if (tutorId === 'jake') {
      return `¡Vas súper bien! Solo corrige ${issuesCount} detalle(s) para sonar todavía más natural.`;
    }
    return `Quase lá! Encontrei ${issuesCount} detalhe(s) para polir e deixar seu espanhol impecável.`;
  }

  if (tutorId === 'oddi') {
    return oddiIntensity === 'raiz'
      ? pick([
          'Olha só… zero Portunhol! Dessa vez nem pude te zoar. Continua nesse ritmo!',
          '¡Olé! Mandou limpinho em espanhol, sem nenhum falso cognato. Tô de olho na próxima!',
        ])
      : 'Mandou muito bem! Frase natural em espanhol e sem erros.';
  }
  if (tutorId === 'marcus') {
    return 'Excelente precisão e fluidez em espanhol.';
  }
  if (tutorId === 'jake') {
    return '¡Buenísimo! Sonaste súper natural.';
  }
  return 'Perfeito! Sua frase está super natural em espanhol.';
}

export function analyzeSpanish(
  text,
  { tutorId = 'oddi', oddiIntensity = 'raiz', targetSentence = '' } = {}
) {
  const original = String(text || '').trim();
  if (!original) {
    return {
      original: '',
      corrected: '',
      naturalVersion: '',
      hasErrors: false,
      verified: false,
      score: null,
      issues: [],
      userTranslationPt: '',
      tutorComment: 'Escreva ou fale uma frase em espanhol para eu corrigir.',
    };
  }

  let corrected = original;
  const issues = [];
  const seenIds = new Set();

  for (const rule of SPANISH_ERROR_RULES) {
    rule.regex.lastIndex = 0;
    const match = rule.regex.exec(corrected);
    if (match) {
      const wrongSnippet = match[0].trim();
      rule.regex.lastIndex = 0;
      const updated = corrected.replace(rule.regex, rule.replace);
      if (updated !== corrected && !seenIds.has(rule.id)) {
        seenIds.add(rule.id);
        issues.push({
          wrong: wrongSnippet,
          fix: rule.fixHint,
          explanationPt: rule.explanationPt,
          category: rule.category,
        });
        corrected = updated;
      }
    }
  }

  // Palavras em português misturadas
  PT_WORDS_ES_REGEX.lastIndex = 0;
  const ptMatches = [...original.matchAll(PT_WORDS_ES_REGEX)];
  if (ptMatches.length > 0) {
    const uniquePt = [...new Set(ptMatches.map((m) => m[0].toLowerCase()))].slice(0, 3);
    for (const w of uniquePt) {
      if (w === 'mas' && !/\bmas\s+(no|si|el|la|yo|tú)\b/i.test(original)) continue;
      const suggestion = PT_TO_ES_MAP[w] || 'termo equivalente em espanhol';
      issues.push({
        wrong: w,
        fix: suggestion,
        explanationPt: `Você misturou "${w}" do português. Em espanhol, use "${suggestion}".`,
        category: 'Portunhol',
      });
    }
  }

  if (corrected.length > 0) {
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
    if (!/[.!?]$/.test(corrected)) corrected += '.';
  }

  if (targetSentence) {
    const norm = (s) =>
      String(s || '')
        .toLowerCase()
        .replace(/[¿¡]/g, ' ')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (norm(original) !== norm(targetSentence) && issues.length === 0) {
      issues.push({
        wrong: original,
        fix: targetSentence,
        explanationPt: 'Sua frase está compreensível, mas compare com a forma exata pedida no exercício.',
        category: 'Comparação',
      });
      corrected = targetSentence;
    }
  }

  const hasErrors = issues.length > 0;
  // Regras locais nunca inventam nota percentual, tradução parcial nem elogio sem validação real da IA.
  const tutorComment = hasErrors
    ? buildSpanishTutorComment({
        hasErrors: true,
        issuesCount: issues.length,
        tutorId,
        oddiIntensity,
        seed: original,
      })
    : '';

  return {
    original,
    corrected: hasErrors ? corrected : '',
    naturalVersion: '',
    hasErrors,
    verified: hasErrors,
    score: null,
    issues,
    userTranslationPt: '',
    tutorComment,
  };
}

const ES_SCENARIO_REPLIES = {
  'es-cafe': [
    {
      es: '¡Perfecto! ¿Lo prefieres caliente o con hielo? ¿Y te apetece añadir una tostada o un cruasán?',
      pt: 'Perfeito! Você prefere quente ou gelado? E quer adicionar uma torrada ou um croissant?',
      suggestions: ['Caliente, por favor, y un cruasán.', 'Con hielo, gracias. ¿Cuánto es todo?', 'Solo el café por ahora, muchas gracias.'],
    },
    {
      es: '¡Marchando! Enseguida te lo traigo. ¿Pagas con tarjeta o en efectivo?',
      pt: 'Já saindo! Já trago pra você. Vai pagar no cartão ou em dinheiro?',
      suggestions: ['Con tarjeta, por favor.', 'En efectivo. ¡Qué buen servicio!', '¿Me traes la cuenta, por favor?'],
    },
  ],
  'es-airport': [
    {
      es: 'Todo en orden. Su vuelo embarca en la puerta doce. ¿Lleva algún líquido en el equipaje de mano?',
      pt: 'Tudo certo. Seu voo embarca no portão doze. Leva algum líquido na bagagem de mão?',
      suggestions: ['No, solo mi portátil y un libro.', '¿A qué hora empieza el embarque?', 'Muchas gracias, ¿dónde está el control de seguridad?'],
    },
  ],
  'es-interview': [
    {
      es: '¡Qué interesante! Cuéntame sobre un logro del que estés especialmente orgulloso en tu último proyecto.',
      pt: 'Que interessante! Me conte sobre uma conquista da qual você tenha muito orgulho no seu último projeto.',
      suggestions: ['Lideré una mejora que ahorró un treinta por ciento de tiempo.', 'Aprendí rápido y ayudé a formar a nuevos compañeros.', 'Me encanta resolver problemas complejos en equipo.'],
    },
  ],
  'es-meeting': [
    {
      es: 'Anotado. Para cumplir el plazo del viernes, ¿hay algún bloqueo o riesgo que debamos atender hoy mismo?',
      pt: 'Anotado. Para cumprir o prazo de sexta, há algum bloqueio ou risco que devemos tratar hoje mesmo?',
      suggestions: ['Ningún bloqueo por mi parte, todo va sobre ruedas.', 'Necesitamos confirmar un detalle con diseño.', 'Si priorizamos lo esencial, llegamos sin problema.'],
    },
  ],
  'es-negotiation': [
    {
      es: 'Entiendo tu punto. Si nos comprometemos a un contrato anual, podríamos ofrecerte un diez por ciento de descuento. ¿Cómo lo ves?',
      pt: 'Entendo seu ponto. Se fecharmos um contrato anual, podemos oferecer dez por cento de desconto. O que acha?',
      suggestions: ['Me parece un buen comienzo; ¿qué tal si revisamos el piloto?', 'Si incluimos soporte prioritario, cerramos hoy mismo.', 'Déjame comentarlo con el equipo financiero.'],
    },
  ],
  'es-debate': [
    {
      es: 'Excelente matiz. Ahora bien, ¿no crees que la velocidad de la tecnología nos deja menos espacio para pensar con calma?',
      pt: 'Excelente nuance. Agora, você não acha que a velocidade da tecnologia nos deixa menos espaço para pensar com calma?',
      suggestions: ['A pesar de la rapidez, todo depende de nuestros hábitos.', 'Sin embargo, podemos usarla para automatizar lo repetitivo.', 'Dicho esto, la curaduría humana vale cada vez más.'],
    },
  ],
  'es-bar-slang': [
    {
      es: '¡Jaja, ya te digo! Esta semana ha sido una locura. ¿Pedimos unas tapas o te apetece algo rápido?',
      pt: 'Haha, nem me fale! Essa semana foi uma loucura. Pedimos umas tapas ou prefere algo rápido?',
      suggestions: ['¡Me apunto a unas tapas, qué buena idea!', 'Me da igual, elige tú que conoces el sitio.', '¡Qué pasada de ambiente hay aquí!'],
    },
  ],
  'es-free': [
    {
      es: '¡Genial! Me encanta hablar de ese tema. ¿Qué fue lo que más te llamó la atención recientemente?',
      pt: 'Demais! Adoro falar desse tema. O que mais te chamou atenção recentemente?',
      suggestions: ['Estuve viendo una serie española buenísima.', 'Estoy planeando mi próximo viaje de vacaciones.', 'Quiero hablar con más confianza en el trabajo.'],
    },
  ],
};

export function generateSpanishConversationTurn({
  message,
  scenarioId = 'es-free',
  level = 'intermediario',
  tutorId = 'oddi',
  oddiIntensity = 'raiz',
  history = [],
}) {
  const ptHandled = handlePortugueseTurn({ message, history, lang: 'es', level });
  if (ptHandled.handled) {
    return {
      ...ptHandled,
      engine: 'local',
      model: 'local-bilingual-es-v2',
    };
  }
  const correction = analyzeSpanish(message, { level, tutorId, oddiIntensity });
  const pool = ES_SCENARIO_REPLIES[scenarioId] || ES_SCENARIO_REPLIES['es-free'];
  const picked = pool[history.length % pool.length];

  let reply = picked.es;
  let replyTranslation = picked.pt;
  if (tutorId === 'oddi' && correction.hasErrors && oddiIntensity === 'raiz') {
    reply = `¡Ojo con ese portuñol! Corrige eso primero. Pero bueno, ${picked.es.charAt(0).toLowerCase()}${picked.es.slice(1)}`;
    replyTranslation = `Olho nesse Portunhol! Corrige isso primeiro. Mas enfim, ${picked.pt.charAt(0).toLowerCase()}${picked.pt.slice(1)}`;
  }

  return {
    reply,
    replyTranslation,
    correction,
    suggestions: picked.suggestions,
    engine: 'local',
    model: 'local-es-rules-v1',
  };
}
