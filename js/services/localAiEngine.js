import { analyzeSpanish, generateSpanishConversationTurn } from './localAiSpanish.js?v=20261222i';
import { handlePortugueseTurn } from './bilingualAssistant.js?v=20261222i';

/**
 * Motor local inteligente de correção de inglês (foco PT-BR -> EN)
 * e conversação multi-turno com 4 personalidades (incluindo Modo Dante).
 * Funciona 100% sem chave externa.
 */

const PT_WORDS_REGEX =
  /\b(voce|você|nao|não|tudo|bem|obrigado|obrigada|estou|quero|preciso|posso|fazer|trabalho|casa|amigo|amiga|agora|depois|muito|pouco|porque|entao|então|talvez|sempre|nunca|aqui|ali|amanha|amanhã|ontem|hoje|agua|água|cafe|café|dinheiro|pessoas|falar|entender|desculpa|por favor|com|sem|para|mais|menos|bom|boa|otimo|ótimo|legal|tambem|também|mesmo|ainda|ja|já|so|só)\b/gi;

const PT_WORD_TRANSLATIONS = {
  voce: 'you',
  'você': 'you',
  nao: 'not / no',
  'não': 'not / no',
  tudo: 'everything',
  bem: 'well',
  obrigado: 'thank you',
  obrigada: 'thank you',
  estou: 'I am',
  quero: 'I want',
  preciso: 'I need',
  posso: 'I can',
  fazer: 'do / make',
  trabalho: 'work / job',
  casa: 'home / house',
  amigo: 'friend',
  amiga: 'friend',
  agora: 'now',
  depois: 'later / after',
  muito: 'very / a lot',
  pouco: 'a little',
  porque: 'because / why',
  entao: 'so / then',
  'então': 'so / then',
  talvez: 'maybe',
  sempre: 'always',
  nunca: 'never',
  aqui: 'here',
  ali: 'there',
  amanha: 'tomorrow',
  'amanhã': 'tomorrow',
  ontem: 'yesterday',
  hoje: 'today',
  agua: 'water',
  'água': 'water',
  cafe: 'coffee',
  'café': 'coffee',
  dinheiro: 'money',
  pessoas: 'people',
  falar: 'speak',
  entender: 'understand',
  desculpa: 'sorry',
  com: 'with',
  sem: 'without',
  para: 'for / to',
  mais: 'more',
  menos: 'less',
  bom: 'good',
  boa: 'good',
  otimo: 'great',
  'ótimo': 'great',
  legal: 'cool / nice',
  tambem: 'also / too',
  'também': 'also / too',
  mesmo: 'really / same',
  ainda: 'still / yet',
  ja: 'already',
  'já': 'already',
  so: 'only / just',
  'só': 'only / just',
};

/**
 * Mais de 50 regras reais de interferência PT-BR -> EN e gramática.
 */
const ERROR_RULES = [
  // Idade (ter X anos -> be X years old)
  {
    id: 'age-have',
    category: 'Decalque do PT',
    regex: /\b(i|you|we|they)\s+have\s+(\d{1,3})\s+years?(?:\s+old)?\b/gi,
    replace: (_m, subj, age) => {
      const s = subj.toLowerCase();
      const verb = s === 'i' ? 'am' : 'are';
      const cap = s === 'i' ? 'I' : subj;
      return `${cap} ${verb} ${age} years old`;
    },
    fixHint: 'am/are [idade] years old',
    explanationPt: 'Em inglês não se "tem" idade com "have", e sim se "é" com o verbo "to be" (am/is/are) + "years old".',
  },
  {
    id: 'age-has',
    category: 'Decalque do PT',
    regex: /\b(he|she)\s+has\s+(\d{1,3})\s+years?(?:\s+old)?\b/gi,
    replace: (_m, subj, age) => `${subj} is ${age} years old`,
    fixHint: 'he/she is [idade] years old',
    explanationPt: 'Para idade com "he/she", use "is" em vez de "has", e finalize com "years old".',
  },
  {
    id: 'age-missing-old',
    category: 'Expressão',
    regex: /\b(i am|i'm|he is|he's|she is|she's|you are|you're|we are|they are)\s+(\d{1,3})\s+years\b(?!\s+old)/gi,
    replace: (_m, start, age) => `${start} ${age} years old`,
    fixHint: '[to be] [idade] years old',
    explanationPt: 'Quando usar a palavra "years" para dizer a idade, precisa fechar com "old" (ou diga apenas "I\'m 25").',
  },

  // Concordância sujeito-verbo
  {
    id: 'he-dont',
    category: 'Concordância',
    regex: /\b(he|she|it)\s+don['’]?t\b/gi,
    replace: (_m, subj) => `${subj} doesn't`,
    fixHint: "he/she/it doesn't",
    explanationPt: 'Na 3ª pessoa do singular (he, she, it), a negativa no presente usa "doesn\'t", nunca "don\'t".',
  },
  {
    id: 'i-is',
    category: 'Concordância',
    regex: /\bi\s+is\b/gi,
    replace: () => 'I am',
    fixHint: 'I am',
    explanationPt: 'O pronome "I" sempre pede "am" no presente.',
  },
  {
    id: 'you-we-they-is',
    category: 'Concordância',
    regex: /\b(you|we|they)\s+is\b/gi,
    replace: (_m, subj) => `${subj} are`,
    fixHint: 'you/we/they are',
    explanationPt: 'Com "you", "we" e "they", use sempre "are" em vez de "is".',
  },
  {
    id: 'he-she-are',
    category: 'Concordância',
    regex: /\b(he|she|it)\s+are\b/gi,
    replace: (_m, subj) => `${subj} is`,
    fixHint: 'he/she/it is',
    explanationPt: 'Com "he", "she" e "it", o correto no presente é "is".',
  },
  {
    id: 'you-we-they-was',
    category: 'Concordância',
    regex: /\b(you|we|they)\s+was\b/gi,
    replace: (_m, subj) => `${subj} were`,
    fixHint: 'you/we/they were',
    explanationPt: 'No passado do verbo "to be", "you/we/they" sempre usam "were".',
  },
  {
    id: 'he-she-have',
    category: 'Concordância',
    regex: /\b(he|she|it)\s+have\b/gi,
    replace: (_m, subj) => `${subj} has`,
    fixHint: 'he/she/it has',
    explanationPt: 'Na 3ª pessoa do singular (he, she, it), o verbo "have" vira "has".',
  },
  {
    id: 'he-she-go',
    category: 'Concordância',
    regex: /\b(he|she)\s+go\s+to\b/gi,
    replace: (_m, subj) => `${subj} goes to`,
    fixHint: 'he/she goes to',
    explanationPt: 'No presente simples, verbos com "he/she/it" ganham "-s/-es" (goes).',
  },
  {
    id: 'he-she-like',
    category: 'Concordância',
    regex: /\b(he|she)\s+like\b/gi,
    replace: (_m, subj) => `${subj} likes`,
    fixHint: 'he/she likes',
    explanationPt: 'Faltou o "-s" da 3ª pessoa do singular em "likes".',
  },
  {
    id: 'he-she-work',
    category: 'Concordância',
    regex: /\b(he|she)\s+work\b/gi,
    replace: (_m, subj) => `${subj} works`,
    fixHint: 'he/she works',
    explanationPt: 'Com "he/she", o verbo no presente recebe "-s" (works).',
  },
  {
    id: 'he-she-want',
    category: 'Concordância',
    regex: /\b(he|she)\s+want\b/gi,
    replace: (_m, subj) => `${subj} wants`,
    fixHint: 'he/she wants',
    explanationPt: 'Com "he/she", o verbo precisa do "-s" (wants).',
  },
  {
    id: 'he-she-need',
    category: 'Concordância',
    regex: /\b(he|she)\s+need\b/gi,
    replace: (_m, subj) => `${subj} needs`,
    fixHint: 'he/she needs',
    explanationPt: 'Com "he/she", adicione "-s" no presente (needs).',
  },
  {
    id: 'i-are',
    category: 'Concordância',
    regex: /\bi\s+are\b/gi,
    replace: () => 'I am',
    fixHint: 'I am',
    explanationPt: 'O sujeito "I" combina exclusivamente com "am".',
  },
  {
    id: 'people-is',
    category: 'Concordância',
    regex: /\bpeople\s+is\b/gi,
    replace: () => 'people are',
    fixHint: 'people are',
    explanationPt: '"People" já é plural (pessoas), então sempre pede "are".',
  },
  {
    id: 'everybody-are',
    category: 'Concordância',
    regex: /\b(everybody|everyone|nobody|somebody|someone)\s+are\b/gi,
    replace: (_m, subj) => `${subj} is`,
    fixHint: 'everybody/everyone is',
    explanationPt: 'Pronomes como "everyone/everybody" funcionam no singular em inglês e pedem "is".',
  },

  // Verbo "to be" indevido
  {
    id: 'am-agree',
    category: 'Verbo to be indevido',
    regex: /\b(i am|i'm|you are|you're|we are|we're|they are|they're|he is|she is)\s+agree\b/gi,
    replace: (_m, start) => {
      const s = start.toLowerCase();
      if (s.startsWith('i')) return 'I agree';
      if (s.startsWith('he')) return 'he agrees';
      if (s.startsWith('she')) return 'she agrees';
      const pron = s.split(' ')[0].replace("'re", '');
      return `${pron} agree`;
    },
    fixHint: 'I agree (sem "am")',
    explanationPt: '"Agree" já é verbo (concordar). Não coloque "am/is/are" antes dele.',
  },
  {
    id: 'am-live',
    category: 'Verbo to be indevido',
    regex: /\b(i am|i'm)\s+live\b/gi,
    replace: () => 'I live',
    fixHint: 'I live',
    explanationPt: 'Não use "am" antes de verbos comuns no presente simples. Diga "I live" (ou "I am living" para algo temporário).',
  },
  {
    id: 'am-work',
    category: 'Verbo to be indevido',
    regex: /\b(i am|i'm)\s+work\b/gi,
    replace: () => 'I work',
    fixHint: 'I work',
    explanationPt: 'Sem "am" antes de "work" no presente simples: use "I work" ou "I am working" (agora).',
  },
  {
    id: 'am-have',
    category: 'Verbo to be indevido',
    regex: /\b(i am|i'm)\s+have\b/gi,
    replace: () => 'I have',
    fixHint: 'I have',
    explanationPt: 'Nunca misture "am" + "have" no sentido de possuir. Use direto "I have".',
  },
  {
    id: 'am-like',
    category: 'Verbo to be indevido',
    regex: /\b(i am|i'm)\s+like\b/gi,
    replace: () => 'I like',
    fixHint: 'I like',
    explanationPt: '"Like" já é verbo: diga "I like" em vez de "I am like".',
  },
  {
    id: 'am-born',
    category: 'Tempo verbal',
    regex: /\b(i am|i'm)\s+born\b/gi,
    replace: () => 'I was born',
    fixHint: 'I was born',
    explanationPt: 'Nascer aconteceu no passado, então em inglês sempre é "I was born".',
  },

  // Sujeito oculto / There is-are
  {
    id: 'have-many-people',
    category: 'Sujeito / Existir',
    regex: /\bhave\s+(many|a lot of|some|several|two|three|four|five|\d+)\s+(people|persons|things|cars|options|problems|questions|ideas)\b/gi,
    replace: (_m, qty, noun) => `there are ${qty} ${noun}`,
    fixHint: 'there are ...',
    explanationPt: 'No sentido de "existir/haver", inglês não usa "have" sozinho. Use "there is" (singular) ou "there are" (plural).',
  },
  {
    id: 'has-problem',
    category: 'Sujeito / Existir',
    regex: /^has\s+(a|one|some|many)\b/i,
    replace: (_m, det) => `There is ${det}`,
    fixHint: 'There is ... / There are ...',
    explanationPt: 'Em inglês, "tem/há" no sentido de existir é "there is" ou "there are".',
  },
  {
    id: 'missing-it-start',
    category: 'Sujeito oculto',
    regex: /^(is)\s+(very|really|so|too|good|bad|nice|hard|easy|important|possible|funny|great|cold|hot|late|early|true|false)\b/i,
    replace: (_m, _v, adj) => `It is ${adj}`,
    fixHint: 'It is ...',
    explanationPt: 'Em inglês não existe sujeito oculto! Quando não há pessoa, comece com "It is" (ou "It\'s").',
  },
  {
    id: 'because-is',
    category: 'Sujeito oculto',
    regex: /\bbecause\s+is\b/gi,
    replace: () => 'because it is',
    fixHint: 'because it is',
    explanationPt: 'Faltou o sujeito "it" antes de "is". Em inglês todo verbo precisa de sujeito.',
  },
  {
    id: 'i-think-is',
    category: 'Sujeito oculto',
    regex: /\b(i think|i believe)\s+is\b/gi,
    replace: (_m, lead) => `${lead} it is`,
    fixHint: 'I think it is',
    explanationPt: 'Não omita o "it" depois de "I think": diga "I think it is...".',
  },

  // Auxiliares (do/does/did/don't/didn't)
  {
    id: 'did-went',
    category: 'Auxiliar + Passado',
    regex: /\b(did|didn['’]?t)\s+(you|i|he|she|we|they)?\s*went\b/gi,
    replace: (_m, aux, subj) => (subj ? `${aux} ${subj} go` : `${aux} go`),
    fixHint: 'did / didn\'t ... go',
    explanationPt: 'Depois de "did" ou "didn\'t", o verbo principal volta para a forma base ("go"), nunca "went".',
  },
  {
    id: 'did-saw',
    category: 'Auxiliar + Passado',
    regex: /\b(did|didn['’]?t)\s+(you|i|he|she|we|they)?\s*saw\b/gi,
    replace: (_m, aux, subj) => (subj ? `${aux} ${subj} see` : `${aux} see`),
    fixHint: 'did / didn\'t ... see',
    explanationPt: 'O auxiliar "did/didn\'t" já marca o passado, então use "see" (não "saw").',
  },
  {
    id: 'did-ate',
    category: 'Auxiliar + Passado',
    regex: /\b(did|didn['’]?t)\s+(you|i|he|she|we|they)?\s*ate\b/gi,
    replace: (_m, aux, subj) => (subj ? `${aux} ${subj} eat` : `${aux} eat`),
    fixHint: 'did / didn\'t ... eat',
    explanationPt: 'Depois de "did/didn\'t", use o verbo no infinitivo sem "to": "eat".',
  },
  {
    id: 'did-bought',
    category: 'Auxiliar + Passado',
    regex: /\b(did|didn['’]?t)\s+(you|i|he|she|we|they)?\s*bought\b/gi,
    replace: (_m, aux, subj) => (subj ? `${aux} ${subj} buy` : `${aux} buy`),
    fixHint: 'did / didn\'t ... buy',
    explanationPt: 'Com "did/didn\'t", use a forma base "buy" em vez de "bought".',
  },
  {
    id: 'did-made',
    category: 'Auxiliar + Passado',
    regex: /\b(did|didn['’]?t)\s+(you|i|he|she|we|they)?\s*made\b/gi,
    replace: (_m, aux, subj) => (subj ? `${aux} ${subj} make` : `${aux} make`),
    fixHint: 'did / didn\'t ... make',
    explanationPt: 'Com "did/didn\'t", o verbo volta para "make".',
  },
  {
    id: 'did-had',
    category: 'Auxiliar + Passado',
    regex: /\b(did|didn['’]?t)\s+(you|i|he|she|we|they)?\s*had\b/gi,
    replace: (_m, aux, subj) => (subj ? `${aux} ${subj} have` : `${aux} have`),
    fixHint: 'did / didn\'t ... have',
    explanationPt: 'Com "did/didn\'t", use "have" (não "had").',
  },
  {
    id: 'did-was',
    category: 'Auxiliar + Passado',
    regex: /\b(didn['’]?t)\s+was\b/gi,
    replace: () => "wasn't",
    fixHint: "wasn't",
    explanationPt: 'O verbo "to be" não usa "didn\'t": a negativa no passado é "wasn\'t / weren\'t".',
  },
  {
    id: 'does-works',
    category: 'Auxiliar + 3ª pessoa',
    regex: /\bdoes\s+(he|she|it)\s+(works|likes|wants|needs|goes|lives|speaks|plays)\b/gi,
    replace: (_m, subj, verb) => {
      const base = verb.toLowerCase() === 'goes' ? 'go' : verb.slice(0, -1);
      return `does ${subj} ${base}`;
    },
    fixHint: 'does he/she [verbo sem -s]',
    explanationPt: 'Quando "does" já está na frase, ele absorve o "-s". O verbo seguinte fica na forma base.',
  },
  {
    id: 'no-verb',
    category: 'Negação',
    regex: /\b(i|you|we|they)\s+no\s+(like|want|know|have|need|understand|speak|work|live|go)\b/gi,
    replace: (_m, subj, verb) => `${subj} don't ${verb}`,
    fixHint: "don't [verbo]",
    explanationPt: 'Para negar verbos em inglês, use "don\'t" (e não apenas "no" antes do verbo).',
  },
  {
    id: 'not-have',
    category: 'Negação',
    regex: /\bi\s+not\s+(have|like|want|know|understand)\b/gi,
    replace: (_m, verb) => `I don't ${verb}`,
    fixHint: "I don't [verbo]",
    explanationPt: 'Em inglês precisa do auxiliar "don\'t" para negar no presente.',
  },
  {
    id: 'can-to',
    category: 'Modal verb',
    regex: /\b(can|could|should|must|will|would)\s+to\s+([a-z]+)\b/gi,
    replace: (_m, modal, verb) => `${modal} ${verb}`,
    fixHint: '[modal] + verbo (sem "to")',
    explanationPt: 'Depois de modais (can, should, will, must, would) nunca entra "to" antes do verbo.',
  },
  {
    id: 'dont-have-nothing',
    category: 'Dupla negação',
    regex: /\bdon['’]?t\s+have\s+nothing\b/gi,
    replace: () => "don't have anything",
    fixHint: "don't have anything",
    explanationPt: 'Em inglês padrão evita-se dupla negação ("don\'t + nothing"). Diga "don\'t have anything" ou "have nothing".',
  },

  // Preposições e regência
  {
    id: 'good-in',
    category: 'Preposição',
    regex: /\bgood\s+in\s+(english|math|speaking|writing|sports|music|cooking|programming|coding|it|that)\b/gi,
    replace: (_m, topic) => `good at ${topic}`,
    fixHint: 'good at',
    explanationPt: 'Para falar de habilidade em algo, a preposição certa é "good AT", não "good in".',
  },
  {
    id: 'married-with',
    category: 'Preposição',
    regex: /\bmarried\s+with\b/gi,
    replace: () => 'married to',
    fixHint: 'married to',
    explanationPt: 'Em inglês você é casado "TO" alguém ("married to"), nunca "married with".',
  },
  {
    id: 'depend-of',
    category: 'Preposição',
    regex: /\bdepend(s)?\s+of\b/gi,
    replace: (_m, s) => `depend${s || ''} on`,
    fixHint: 'depend on',
    explanationPt: 'O verbo "depend" sempre pede "on" (depend on), nunca "of".',
  },
  {
    id: 'think-in',
    category: 'Preposição',
    regex: /\bthink(ing)?\s+in\s+(you|it|that|this|moving|going|changing|buying|doing|traveling)\b/gi,
    replace: (_m, ing, obj) => `think${ing || ''} about ${obj}`,
    fixHint: 'think about / think of',
    explanationPt: 'Em inglês você pensa "ABOUT" ou "OF" algo, nunca "in" (isso é decalque de "pensar em").',
  },
  {
    id: 'listen-music',
    category: 'Preposição',
    regex: /\blisten(ing|ed)?\s+(music|you|me|him|her|the radio|a podcast|podcasts)\b/gi,
    replace: (_m, suf, obj) => `listen${suf || ''} to ${obj}`,
    fixHint: 'listen to',
    explanationPt: 'Sempre que houver complemento depois de "listen", precisa do "to" (listen to music).',
  },
  {
    id: 'explain-me',
    category: 'Preposição',
    regex: /\bexplain\s+(me|him|her|us|them)\b/gi,
    replace: (_m, obj) => `explain to ${obj}`,
    fixHint: 'explain to me',
    explanationPt: 'Em inglês sempre se diz "explain TO someone" (ou "explain it to me").',
  },
  {
    id: 'go-to-home',
    category: 'Preposição',
    regex: /\b(go|going|went|gone|come|coming|back)\s+to\s+home\b/gi,
    replace: (_m, verb) => `${verb} home`,
    fixHint: 'go home (sem "to")',
    explanationPt: 'A palavra "home" não leva "to" depois de verbos de movimento: diga direto "go home".',
  },
  {
    id: 'arrive-in-time',
    category: 'Preposição',
    regex: /\b(in|at)\s+monday|in\s+tuesday|in\s+wednesday|in\s+thursday|in\s+friday|in\s+saturday|in\s+sunday\b/gi,
    replace: (m) => m.replace(/^(in|at)\s+/i, 'on '),
    fixHint: 'on Monday / on Friday',
    explanationPt: 'Para dias da semana, a preposição correta em inglês é sempre "ON".',
  },
  {
    id: 'in-the-night',
    category: 'Preposição',
    regex: /\bin\s+the\s+night\b/gi,
    replace: () => 'at night',
    fixHint: 'at night',
    explanationPt: 'Com "night" em sentido geral, usa-se "at night" (e não "in the night").',
  },
  {
    id: 'wait-you',
    category: 'Preposição',
    regex: /\bwait(ing)?\s+(you|me|him|her|the bus|a reply|an email)\b/gi,
    replace: (_m, ing, obj) => `wait${ing || ''} for ${obj}`,
    fixHint: 'wait for',
    explanationPt: 'Em inglês você espera "FOR" alguém ou algo ("waiting for you").',
  },
  {
    id: 'look-forward-inf',
    category: 'Gerúndio',
    regex: /\blook(ing)?\s+forward\s+to\s+(see|hear|meet|work|talk|visit|go|travel)\b/gi,
    replace: (_m, ing, verb) => {
      const form = verb.toLowerCase() === 'see' ? 'seeing' : verb.toLowerCase() === 'go' ? 'going' : `${verb}ing`;
      return `look${ing || ''} forward to ${form}`;
    },
    fixHint: 'look forward to + -ing',
    explanationPt: 'Em "look forward to", o "to" é preposição! Por isso o verbo seguinte vai para o "-ing" (ex.: "seeing you").',
  },
  {
    id: 'interested-on',
    category: 'Preposição',
    regex: /\binterested\s+(on|for|of)\b/gi,
    replace: () => 'interested in',
    fixHint: 'interested in',
    explanationPt: 'O certo é "interested IN" (interessado em).',
  },
  {
    id: 'afraid-about',
    category: 'Preposição',
    regex: /\bafraid\s+(about|from)\b/gi,
    replace: () => 'afraid of',
    fixHint: 'afraid of',
    explanationPt: 'Para medo, use sempre "afraid OF".',
  },
  {
    id: 'different-of',
    category: 'Preposição',
    regex: /\bdifferent\s+of\b/gi,
    replace: () => 'different from',
    fixHint: 'different from',
    explanationPt: 'Em inglês é "different FROM" (ou "than" no inglês americano), nunca "different of".',
  },

  // Comparativos e incontáveis
  {
    id: 'more-better',
    category: 'Comparativo',
    regex: /\bmore\s+better\b/gi,
    replace: () => 'much better',
    fixHint: 'better / much better',
    explanationPt: '"Better" já é comparativo de "good". Nunca junte "more better" — use "better" ou "much better".',
  },
  {
    id: 'more-big',
    category: 'Comparativo',
    regex: /\bmore\s+(big|small|fast|slow|easy|hard|cheap|tall|short|old|young|good|bad)\b/gi,
    replace: (_m, adj) => {
      const map = {
        big: 'bigger',
        small: 'smaller',
        fast: 'faster',
        slow: 'slower',
        easy: 'easier',
        hard: 'harder',
        cheap: 'cheaper',
        tall: 'taller',
        short: 'shorter',
        old: 'older',
        young: 'younger',
        good: 'better',
        bad: 'worse',
      };
      return map[adj.toLowerCase()] || adj;
    },
    fixHint: 'adjetivo curto + -er',
    explanationPt: 'Adjetivos curtos ganham "-er" (bigger, faster, easier) em vez de "more".',
  },
  {
    id: 'uncountable-plurals',
    category: 'Incontáveis',
    regex: /\b(informations|advices|equipments|furnitures|feedbacks|knowledges|luggages|peoples)\b/gi,
    replace: (w) => w.slice(0, -1),
    fixHint: 'information / advice / feedback / people',
    explanationPt: 'Essa palavra é incontável (ou já é plural, como "people") em inglês e NÃO recebe "-s".',
  },
  {
    id: 'much-people',
    category: 'Quantificadores',
    regex: /\bmuch\s+(people|friends|problems|things|books|cars|ideas|days|years|hours)\b/gi,
    replace: (_m, noun) => `many ${noun}`,
    fixHint: 'many [plural contável]',
    explanationPt: '"Much" é para coisas incontáveis (much water). Para plural contável use "many" ou "a lot of".',
  },
  {
    id: 'a-advice',
    category: 'Incontáveis',
    regex: /\ban?\s+advice\b/gi,
    replace: () => 'some advice',
    fixHint: 'some advice / a piece of advice',
    explanationPt: '"Advice" é incontável em inglês, então diga "some advice" ou "a piece of advice".',
  },

  // Decalques clássicos do português (collocations)
  {
    id: 'make-party',
    category: 'Collocation',
    regex: /\bmake\s+a\s+party\b/gi,
    replace: () => 'throw a party',
    fixHint: 'throw a party / have a party',
    explanationPt: 'Nativos não dizem "make a party", e sim "throw a party" ou "have a party".',
  },
  {
    id: 'make-question',
    category: 'Collocation',
    regex: /\bmake\s+a\s+question\b/gi,
    replace: () => 'ask a question',
    fixHint: 'ask a question',
    explanationPt: 'Perguntas se "ask" (ask a question), nunca "make a question".',
  },
  {
    id: 'make-photo',
    category: 'Collocation',
    regex: /\bmake\s+a\s+(photo|picture|pic)\b/gi,
    replace: (_m, n) => `take a ${n}`,
    fixHint: 'take a photo / picture',
    explanationPt: 'Em inglês você "TAKE" uma foto (take a photo), não "make".',
  },
  {
    id: 'lose-bus',
    category: 'Collocation',
    regex: /\b(lose|lost)\s+the\s+(bus|flight|train|plane|deadline|class)\b/gi,
    replace: (_m, v, obj) => `${v.toLowerCase() === 'lost' ? 'missed' : 'miss'} the ${obj}`,
    fixHint: 'miss the bus / flight',
    explanationPt: 'Para perder transporte, aula ou prazo, usa-se "miss" (e não "lose").',
  },
  {
    id: 'win-money',
    category: 'Collocation',
    regex: /\bwin\s+money\b/gi,
    replace: () => 'earn money',
    fixHint: 'earn money / make money',
    explanationPt: '"Win money" é ganhar na loteria/aposta. Para salário e trabalho, use "earn money" ou "make money".',
  },
  {
    id: 'open-light',
    category: 'Collocation',
    regex: /\bopen\s+the\s+(light|lights|tv|computer|ac)\b/gi,
    replace: (_m, obj) => `turn on the ${obj}`,
    fixHint: 'turn on the light',
    explanationPt: 'Para eletrônicos e luzes, use "turn on / turn off", nunca "open / close".',
  },
  {
    id: 'take-coffee',
    category: 'Collocation',
    regex: /\btake\s+a\s+coffee\b/gi,
    replace: () => 'have a coffee',
    fixHint: 'have a coffee / get a coffee',
    explanationPt: 'Mais natural em inglês dizer "have a coffee" ou "grab a coffee" do que "take a coffee".',
  },
  {
    id: 'do-mistake',
    category: 'Collocation',
    regex: /\bdo\s+a\s+mistake\b/gi,
    replace: () => 'make a mistake',
    fixHint: 'make a mistake',
    explanationPt: 'O par fixo em inglês é "make a mistake" (cometer um erro), nunca "do".',
  },
  {
    id: 'make-homework',
    category: 'Collocation',
    regex: /\bmake\s+(my|the|his|her)?\s*homework\b/gi,
    replace: (_m, det) => `do ${det ? det + ' ' : ''}homework`,
    fixHint: 'do homework',
    explanationPt: 'Tarefas e exercícios usam "do": "do my homework".',
  },
  {
    id: 'say-me',
    category: 'Verbos say/tell',
    regex: /\bsay\s+me\b/gi,
    replace: () => 'tell me',
    fixHint: 'tell me',
    explanationPt: 'Quando você indica PARA QUEM fala, use "tell" (tell me), e não "say me".',
  },
  {
    id: 'remember-me',
    category: 'Falso uso',
    regex: /\bi\s+don['’]?t\s+remember\s+of\b/gi,
    replace: () => "I don't remember",
    fixHint: 'remember + algo (sem "of")',
    explanationPt: '"Remember" não pede preposição "of": diga direto "I don\'t remember that".',
  },
  {
    id: 'very-delicious',
    category: 'Naturalidade',
    regex: /\bvery\s+(delicious|amazing|terrible|freezing|huge|perfect|exhausted)\b/gi,
    replace: (_m, adj) => `absolutely ${adj}`,
    fixHint: 'absolutely / really + adjetivo forte',
    explanationPt: 'Adjetivos extremos (delicious, huge, exhausted) combinam com "absolutely" ou "really", não "very".',
  },
  {
    id: 'false-cognate-parents',
    category: 'Falso cognato',
    regex: /\bmy\s+parents\s+live\s+far\s*\(relatives\)/gi,
    replace: () => 'my relatives live far',
    fixHint: 'relatives = parentes / parents = pais',
    explanationPt: '"Parents" significa pai e mãe. Parentes (tios, primos) são "relatives".',
  },
  {
    id: 'false-cognate-pretend',
    category: 'Falso cognato',
    regex: /\bi\s+pretend\s+to\s+(go|travel|buy|work|study|learn|move|change|quit|start)\b/gi,
    replace: (_m, verb) => `I intend to ${verb}`,
    fixHint: 'intend / plan to (pretend = fingir)',
    explanationPt: 'Falso cognato clássico! "Pretend" significa FINGIR. Para dizer "pretendo", use "I intend to" ou "I plan to".',
  },
  {
    id: 'false-cognate-push',
    category: 'Falso cognato',
    regex: /\bpush\s+the\s+door\s+to\s+pull\b/gi,
    replace: () => 'pull the door',
    fixHint: 'push = empurrar / pull = puxar',
    explanationPt: 'Lembre-se: "push" é empurrar e "pull" é puxar.',
  },
  {
    id: 'actually-today',
    category: 'Falso cognato',
    regex: /\bactually\s+i\s+(live|work|study|am\s+working|am\s+studying)\b/gi,
    replace: (_m, rest) => `currently I ${rest}`,
    fixHint: 'currently (actually = na verdade)',
    explanationPt: 'Cuidado! "Actually" significa "na verdade". Para "atualmente", use "currently" ou "right now".',
  },
  {
    id: 'for-to-inf',
    category: 'Estrutura',
    regex: /\bfor\s+to\s+([a-z]+)\b/gi,
    replace: (_m, v) => `to ${v}`,
    fixHint: 'to + verbo (sem "for")',
    explanationPt: 'Para indicar propósito com verbo, use apenas "to" (ou "in order to"), nunca "for to".',
  },
  {
    id: 'for-buy',
    category: 'Estrutura',
    regex: /\bfor\s+(buy|learn|get|make|work|eat|drink|study|talk|meet|practice|improve)\b/gi,
    replace: (_m, v) => `to ${v}`,
    fixHint: 'to + verbo',
    explanationPt: 'Para expressar objetivo antes de verbo, use "to" ("to learn English"), não "for".',
  },
  {
    id: 'lowercase-i',
    category: 'Escrita',
    regex: /(?:^|\s)(i)(?=\s|['’]|$)/g,
    replace: (m) => m.replace('i', 'I'),
    fixHint: 'I (sempre maiúsculo)',
    explanationPt: 'O pronome pessoal "I" (eu) é sempre escrito com letra maiúscula em inglês.',
  },
  {
    id: 'gonna-formal',
    category: 'Gíria/Contrações',
    regex: /\bi\s+want\s+speak\b/gi,
    replace: () => 'I want to speak',
    fixHint: 'want to + verbo',
    explanationPt: 'O verbo "want" pede "to" antes de outro verbo ("I want to speak").',
  },
  {
    id: 'need-verb-no-to',
    category: 'Infinitivo',
    regex: /\b(i|you|we|they)\s+need\s+(go|work|study|eat|sleep|talk|learn|buy|leave|practice|improve)\b/gi,
    replace: (_m, s, v) => `${s} need to ${v}`,
    fixHint: 'need to + verbo',
    explanationPt: 'Antes de outro verbo, "need" sempre precisa do "to" ("I need to practice").',
  },
  {
    id: 'like-verb-no-to',
    category: 'Infinitivo',
    regex: /\bi\s+like\s+(go|play|watch|eat|drink|travel|listen)\b/gi,
    replace: (_m, v) => `I like to ${v}`,
    fixHint: 'like to + verbo / like + -ing',
    explanationPt: 'Depois de "like", use "to + verbo" (like to go) ou "-ing" (like going).',
  },
  {
    id: 'last-night-wrong',
    category: 'Tempo verbal',
    regex: /\bin\s+the\s+yesterday\b/gi,
    replace: () => 'yesterday',
    fixHint: 'yesterday (sem "in the")',
    explanationPt: 'Não se usa preposição nem artigo antes de "yesterday", "today" ou "tomorrow".',
  },
  {
    id: 'double-subject-my-friend-he',
    category: 'Sujeito duplicado',
    regex: /\b(my\s+(?:friend|brother|sister|boss|mom|dad))\s+(he|she)\s+/gi,
    replace: (_m, subj) => `${subj} `,
    fixHint: 'não repita o pronome depois do sujeito',
    explanationPt: 'Evite repetir o sujeito ("my friend he..."). Em inglês diga direto "my friend works...".',
  },
  // Passado irregular regularizado (erros muito comuns de brasileiros)
  ...[
    ['goed', 'went', 'go'],
    ['eated', 'ate', 'eat'],
    ['buyed', 'bought', 'buy'],
    ['seed', 'saw', 'see'],
    ['maked', 'made', 'make'],
    ['taked', 'took', 'take'],
    ['comed', 'came', 'come'],
    ['runned', 'ran', 'run'],
    ['writed', 'wrote', 'write'],
    ['speaked', 'spoke', 'speak'],
    ['drinked', 'drank', 'drink'],
    ['sleeped', 'slept', 'sleep'],
    ['thinked', 'thought', 'think'],
    ['bringed', 'brought', 'bring'],
    ['catched', 'caught', 'catch'],
    ['teached', 'taught', 'teach'],
    ['finded', 'found', 'find'],
    ['gived', 'gave', 'give'],
    ['knowed', 'knew', 'know'],
    ['falled', 'fell', 'fall'],
    ['feeled', 'felt', 'feel'],
  ].map(([wrong, right, base]) => ({
    id: `irreg-${wrong}`,
    category: 'Verbo irregular',
    regex: new RegExp(`\\b${wrong}\\b`, 'gi'),
    replace: (m) => (m[0] === m[0].toUpperCase() ? right.charAt(0).toUpperCase() + right.slice(1) : right),
    fixHint: right,
    explanationPt: `"${base.charAt(0).toUpperCase() + base.slice(1)}" é um verbo irregular: no passado simples o correto é "${right}", nunca "${wrong}".`,
  })),
];

const GLOSSARY_TRANSLATE = [
  [/\bi am (\d+) years old\b/gi, 'eu tenho $1 anos'],
  [/\bi'm (\d+) years old\b/gi, 'eu tenho $1 anos'],
  [/\bhello\b|\bhi\b|\bhey\b/gi, 'oi'],
  [/\bgood morning\b/gi, 'bom dia'],
  [/\bgood afternoon\b/gi, 'boa tarde'],
  [/\bgood evening\b/gi, 'boa noite'],
  [/\bhow are you\b/gi, 'como você está'],
  [/\bi agree\b/gi, 'eu concordo'],
  [/\bi want to\b/gi, 'eu quero'],
  [/\bi need to\b/gi, 'eu preciso'],
  [/\bi would like\b/gi, 'eu gostaria'],
  [/\bcan i have\b|\bcould i get\b/gi, 'posso pedir'],
  [/\bcoffee\b/gi, 'café'],
  [/\bwater\b/gi, 'água'],
  [/\bplease\b/gi, 'por favor'],
  [/\bthank you\b|\bthanks\b/gi, 'obrigado'],
  [/\bsorry\b/gi, 'desculpa'],
  [/\bmy name is\b/gi, 'meu nome é'],
  [/\bwork\b/gi, 'trabalho / trabalhar'],
  [/\binterview\b/gi, 'entrevista'],
  [/\bmeeting\b/gi, 'reunião'],
  [/\bairport\b/gi, 'aeroporto'],
  [/\bflight\b/gi, 'voo'],
  [/\bpassport\b/gi, 'passaporte'],
  [/\benglish\b/gi, 'inglês'],
  [/\btoday\b/gi, 'hoje'],
  [/\btomorrow\b/gi, 'amanhã'],
  [/\byesterday\b/gi, 'ontem'],
  [/\bdon't like\b|\bdoesn't like\b/gi, 'não gosta de'],
  [/\blike\b/gi, 'gosto / gostar'],
  [/\bgood\b/gi, 'bom'],
  [/\band\b/gi, 'e'],
  [/\bbecause\b/gi, 'porque'],
  [/\bvery\b/gi, 'muito'],
  [/\bpeople\b/gi, 'pessoas'],
  [/\bhome\b/gi, 'casa'],
  [/\bmoney\b/gi, 'dinheiro'],
  [/\bfriends?\b/gi, 'amigo(s)'],
];

function roughTranslateToPt(text) {
  const lower = text.trim().toLowerCase();
  if (!lower) return '';
  const hits = [];
  for (const [rx, pt] of GLOSSARY_TRANSLATE) {
    rx.lastIndex = 0;
    const match = rx.exec(lower);
    if (match) {
      let resolved = pt;
      if (resolved.includes('$1') && match[1]) {
        resolved = resolved.replace('$1', match[1]);
      }
      hits.push(resolved);
    }
    rx.lastIndex = 0;
  }
  if (hits.length === 0) {
    return 'Tradução livre: use uma chave Gemini opcional para tradução contextual frase a frase em qualquer assunto.';
  }
  return `Sentido geral em PT: "${text}" → elementos-chave: ${[...new Set(hits)].slice(0, 6).join(', ')}.`;
}

function buildNaturalVersion(corrected, level) {
  let natural = corrected;
  natural = natural
    .replace(/\bI am\b/g, "I'm")
    .replace(/\bI would like\b/g, "I'd love")
    .replace(/\bdo not\b/gi, "don't")
    .replace(/\bdoes not\b/gi, "doesn't")
    .replace(/\bcan not\b|\bcannot\b/gi, "can't")
    .replace(/\bI want to get\b/gi, "I'd like to grab")
    .replace(/\bGive me\b/gi, 'Could I get')
    .replace(/\bVery good\b/gi, 'Awesome')
    .replace(/\bI am fine\b/gi, "I'm doing great");
  return natural;
}

function pickRandom(list, seedText = '') {
  if (!list.length) return '';
  let sum = 0;
  for (let i = 0; i < seedText.length; i += 1) sum += seedText.charCodeAt(i);
  return list[sum % list.length];
}

function buildTutorComment({ hasErrors, issuesCount, tutorId, oddiIntensity, seed }) {
  const isRaiz = oddiIntensity !== 'leve';

  if (hasErrors) {
    if (tutorId === 'oddi') {
      return isRaiz
        ? pickRandom(
            [
              `Ô, pelo amor de Deus! ${issuesCount} escorregada(s) aí que até meu teclado travou. Olha o conserto embaixo e grava isso na testa!`,
              `Que tradução direta do português foi essa, meu chapa?! Meteu ${issuesCount} erro(s) clássico(s) de brasileiro. Corrige e tenta de novo sem passar vergonha!`,
              `Calma lá, campeão! Achei ${issuesCount} detalhe(s) berrando aqui. Não tá proibido errar, só tá proibido repetir o mesmo erro daqui a 2 minutos!`,
              `Segura a emoção! ${issuesCount} tropeço(s) na mesma frase. Lê a correção, escuta o áudio e para de traduzir palavra por palavra!`,
            ],
            seed
          )
        : pickRandom(
            [
              `Boa tentativa, mas te peguei em ${issuesCount} vacilo(s) clássico(s)! Dá uma olhada no ajuste abaixo e manda ver na próxima.`,
              `Quase lá! ${issuesCount} detalhe(s) entregaram o sotaque do português no texto. Corrige e bora seguir firme!`,
            ],
            seed
          );
    }
    if (tutorId === 'marcus') {
      return `Identifiquei ${issuesCount} ajuste(s) importante(s) para deixar sua frase precisa e profissional. Revise os pontos abaixo e incorpore na próxima resposta.`;
    }
    if (tutorId === 'jake') {
      return `Quase natural, bro! Rolou ${issuesCount} detalhezinho que entrega quem está traduzindo do português. Olha como a gente fala de verdade aqui embaixo!`;
    }
    return `Ótima tentativa! Encontrei ${issuesCount} pontinho(s) para ajustar e deixar seu inglês ainda mais natural. Veja as dicas logo abaixo!`;
  }

  // Sem erros detectados
  if (tutorId === 'oddi') {
    return isRaiz
      ? pickRandom(
          [
            'Olha só… até que enfim mandou bem! Zero erro detectado. Não acostuma não, que vou continuar te cobrando!',
            'Milagre do dia! Mandou limpinho, sem erro clássico de brasileiro. Bora ver se você sustenta isso na próxima!',
            'Aí sim, respeito! Nem tive o prazer de te dar bronca dessa vez. Continua subindo o nível!',
          ],
          seed
        )
      : 'Mandou muito bem! Frase limpa e natural — nem o Dante encontrou motivo pra reclamar.';
  }
  if (tutorId === 'marcus') {
    return 'Excelente clareza e precisão gramatical. Mantendo esse padrão você soa confiante em qualquer ambiente.';
  }
  if (tutorId === 'jake') {
    return "Clean and natural! That sounded smooth — let's keep rolling!";
  }
  return 'Mandou muito bem! Sua frase está correta e super clara. Continue assim!';
}

export function analyzeEnglish(text, opts = {}) {
  if (opts?.lang === 'es') {
    return analyzeSpanish(text, opts);
  }
  const { level = 'intermediario', tutorId = 'oddi', oddiIntensity = 'raiz', targetSentence = '' } = opts;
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
      tutorComment: 'Escreva ou fale uma frase em inglês para eu corrigir.',
    };
  }

  let corrected = original;
  const issues = [];
  const seenIds = new Set();

  for (const rule of ERROR_RULES) {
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

  // Detectar palavras soltas em português
  PT_WORDS_REGEX.lastIndex = 0;
  const ptMatches = [...original.matchAll(PT_WORDS_REGEX)];
  if (ptMatches.length > 0) {
    const uniquePt = [...new Set(ptMatches.map((m) => m[0].toLowerCase()))].slice(0, 3);
    for (const w of uniquePt) {
      const suggestion = PT_WORD_TRANSLATIONS[w] || 'termo equivalente em inglês';
      issues.push({
        wrong: w,
        fix: suggestion,
        explanationPt: `Você misturou a palavra "${w}" em português. Tente substituir por "${suggestion}".`,
        category: 'Português no meio',
      });
    }
  }

  // Pontuação e inicial maiúscula
  if (corrected.length > 0) {
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
    if (!/[.!?]$/.test(corrected)) corrected += '.';
  }

  // Checagem contra targetSentence se fornecido
  if (targetSentence) {
    const norm = (s) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s']/g, '')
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
    ? buildTutorComment({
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

const SCENARIO_FLOWS = {
  cafe: [
    {
      match: /coffee|latte|cappuccino|espresso|tea|water|drink|order/i,
      iniciante: {
        en: 'Great choice! What size would you like — small, medium, or large? And do you want milk or sugar?',
        pt: 'Ótima escolha! Qual tamanho você quer — pequeno, médio ou grande? E você quer leite ou açúcar?',
        suggestions: ['A medium coffee with milk, please.', 'Large latte, no sugar, thanks.', 'Small tea, please. How much is it?'],
      },
      intermediario: {
        en: 'Got it! Would you like that hot or iced, and would you care to add a pastry or sandwich with your order?',
        pt: 'Anotado! Você prefere quente ou gelado, e gostaria de adicionar algum doce ou sanduíche no pedido?',
        suggestions: ['Iced, please! Do you have croissants?', 'Hot, please. What pastry do you recommend?', 'Just the drink for now, thanks.'],
      },
      avancado: {
        en: "Coming right up. We're featuring a single-origin Ethiopian roast today — would you like to try that instead of our house blend?",
        pt: 'Já saindo! Hoje estamos com um café etíope de origem única em destaque — quer provar esse no lugar do blend da casa?',
        suggestions: ["Sure, I'd love to give it a shot!", 'What are the tasting notes on that one?', "I'll stick with the house blend, appreciate it."],
      },
    },
    {
      match: /milk|sugar|small|medium|large|iced|hot|croissant|sandwich|bill|pay|card|cash|much/i,
      iniciante: {
        en: 'Perfect! Your total is $6.50. Are you paying by card or cash? Also, what is your name for the cup?',
        pt: 'Perfeito! O total é US$ 6,50. Vai pagar no cartão ou dinheiro? E qual é seu nome para o copo?',
        suggestions: ['By card, please. My name is Lucas.', 'Can I pay with cash? Here you go.', 'Card, please! Thank you very much.'],
      },
      intermediario: {
        en: "Awesome! That comes out to $8.75. You can tap your card right here. Anything else I can get you while it's brewing?",
        pt: 'Show! Deu US$ 8,75. Pode aproximar seu cartão bem aqui. Mais alguma coisa enquanto preparo?',
        suggestions: ['Could I also get a cup of tap water?', "No, that's everything. Do you have Wi-Fi?", 'Keep the change, have a great day!'],
      },
      avancado: {
        en: "Right on — I'll put that on the bar shortly. Just out of curiosity, are you heading to work or enjoying a day off around here?",
        pt: 'Fechou — coloco no balcão em instantes. Só por curiosidade, está indo trabalhar ou curtindo um dia de folga por aqui?',
        suggestions: ["Working remotely today — love the vibe here.", "Just passing through before a meeting.", "Taking a well-deserved break this afternoon."],
      },
    },
  ],
  airport: [
    {
      match: /passport|ticket|flight|check|bag|luggage|window|aisle/i,
      iniciante: {
        en: 'Thank you. Do you have any bags to check in, and would you like a window seat or an aisle seat?',
        pt: 'Obrigado. Você tem alguma mala para despachar e prefere assento na janela ou no corredor?',
        suggestions: ['Yes, one bag. Window seat, please.', 'Only a backpack. Aisle seat, please.', 'What time does boarding start?'],
      },
      intermediario: {
        en: "I've pulled up your reservation. Your flight is currently on time at Gate B12. Do you have any electronics or liquids in your carry-on?",
        pt: 'Já encontrei sua reserva. Seu voo está no horário no portão B12. Tem algum eletrônico ou líquido na bagagem de mão?',
        suggestions: ['Just my laptop and a phone charger.', 'No liquids over 100ml. Where is security?', 'Is there an upgrade available for this flight?'],
      },
      avancado: {
        en: "Your boarding pass is all set, though weather up north might cause a brief delay on the tarmac. Would you like standby notifications via SMS?",
        pt: 'Seu cartão de embarque está pronto, mas o clima ao norte pode causar um leve atraso na pista. Gostaria de alertas por SMS?',
        suggestions: ['Yes, please sign me up for those updates.', "I have a tight layover — what are my backup options?", 'Appreciate the heads-up!'],
      },
    },
    {
      match: /gate|delay|security|laptop|upgrade|seat|time|board/i,
      iniciante: {
        en: 'Boarding starts at 3:15 PM at Gate 7. Go straight and turn left after security. Have a safe flight!',
        pt: 'O embarque começa às 15h15 no portão 7. Siga reto e vire à esquerda depois da segurança. Boa viagem!',
        suggestions: ['Thank you! Is there a coffee shop near Gate 7?', 'Can I bring a water bottle?', 'Great, thanks for your help!'],
      },
      intermediario: {
        en: 'Security is right down that corridor. Make sure to take your laptop out of your bag. Is this trip for business or vacation?',
        pt: 'A segurança fica logo naquele corredor. Lembre-se de tirar o notebook da mala. A viagem é a trabalho ou férias?',
        suggestions: ["It's for vacation — super excited!", 'Business trip, I have a conference tomorrow.', 'Visiting some friends I haven\'t seen in years.'],
      },
      avancado: {
        en: "Noted. I've flagged your itinerary with priority rebooking just in case the connection gets tight. Feel free to head to Lounge A.",
        pt: 'Anotado. Marquei seu itinerário com remarcação prioritária caso a conexão aperte. Pode ficar à vontade no Lounge A.',
        suggestions: ['That takes a huge weight off my shoulders, thanks.', 'How far is Lounge A from Gate B12?', 'I appreciate the proactive help!'],
      },
    },
  ],
  interview: [
    {
      match: /experience|work|job|project|developer|design|sales|team|year|company|skill/i,
      iniciante: {
        en: 'That sounds really nice! Why do you want to work at our company, and what is your biggest strength?',
        pt: 'Isso parece muito bom! Por que você quer trabalhar na nossa empresa e qual é o seu maior ponto forte?',
        suggestions: ['I learn very fast and I love teamwork.', 'I want to grow my career in a great team.', 'I am very organized and responsible.'],
      },
      intermediario: {
        en: 'Great background! Can you tell me about a difficult problem you solved at work and what the result was?',
        pt: 'Ótima trajetória! Pode me contar sobre um problema difícil que você resolveu no trabalho e qual foi o resultado?',
        suggestions: ['Last year, I automated a report and saved five hours a week.', 'We missed a deadline, so I reorganized the team tasks.', 'I helped a frustrated customer turn into a loyal client.'],
      },
      avancado: {
        en: "Impressive impact. Looking ahead, how do you prioritize competing stakeholder demands when resources are stretched thin?",
        pt: 'Impacto impressionante. Pensando adiante, como você prioriza demandas conflitantes de stakeholders quando os recursos estão curtos?',
        suggestions: ['I anchor priorities to business impact and align early on trade-offs.', 'I quantify risk, negotiate scope transparently, and protect core milestones.', 'I usually facilitate a quick data-driven alignment call.'],
      },
    },
    {
      match: /strength|weakness|salary|remote|question|learn|team|result|problem|deadline|priorit/i,
      iniciante: {
        en: 'I like your answer! When are you available to start, and do you have any questions for me?',
        pt: 'Gostei da sua resposta! Quando você pode começar e tem alguma pergunta para mim?',
        suggestions: ['I can start next month. What are the next steps?', 'Is this position fully remote?', 'How big is the team right now?'],
      },
      intermediario: {
        en: 'Solid approach. What are your salary expectations, and how do you feel about collaborating asynchronously across time zones?',
        pt: 'Abordagem sólida. Qual sua pretensão salarial e como você lida com colaboração assíncrona entre fusos horários?',
        suggestions: ["I'm very comfortable with async communication and clear docs.", "I'm flexible and focused on finding the right total package.", 'What does a successful first 90 days look like here?'],
      },
      avancado: {
        en: "That aligns well with our operating cadence. Before we wrap up, what's the one thing you'd challenge about how teams typically ship products?",
        pt: 'Isso combina bem com nosso ritmo. Antes de encerrar, qual é a principal prática que você questionaria na forma como times costumam entregar produtos?',
        suggestions: ['Teams often ship outputs over outcomes — I like validating impact early.', 'Over-meeting kills deep focus; clearer written specs move things faster.', 'Ignoring technical debt until it stalls every sprint.'],
      },
    },
  ],
  meeting: [
    {
      match: /deadline|sprint|update|delay|project|task|report|budget|team|block/i,
      intermediario: {
        en: "Thanks for the update. Should we push the launch date back by a few days, or cut a minor feature to stay on schedule?",
        pt: 'Obrigado pela atualização. Devemos adiar o lançamento em alguns dias ou cortar um recurso menor para manter o prazo?',
        suggestions: ["Let's cut the minor feature and hit Friday's deadline.", 'A two-day buffer would reduce quality risks significantly.', 'I can confirm with engineering before we commit.'],
      },
      avancado: {
        en: "Good flag. Let's weigh the downside risk: if we ship lean, do we compromise adoption, or is it a recoverable gap for v1.1?",
        pt: 'Bom alerta. Vamos pesar o risco: se entregarmos mais enxuto, comprometemos a adoção ou é uma lacuna fácil de recuperar na v1.1?',
        suggestions: ["It's totally recoverable in v1.1 — core value stays intact.", "Actually, customers expect this feature on day one.", "Let's test the lean version with our beta cohort first."],
      },
    },
  ],
  negotiation: [
    {
      match: /price|budget|discount|cost|offer|deal|contract|terms|timeline|value/i,
      avancado: {
        en: "I hear you on the budget ceiling. We can't drop the unit rate arbitrarily, but what if we locked in an annual commitment for a 12% volume break?",
        pt: 'Entendo o teto de orçamento de vocês. Não conseguimos baixar o valor unitário do nada, mas e se fecharmos um compromisso anual com 12% de desconto por volume?',
        suggestions: ['If we do annual, can we include onboarding at no extra cost?', 'Let me float that internally — could we add a 60-day pilot clause?', "Meet me at 15% and we'll sign before end of quarter."],
      },
    },
  ],
  debate: [
    {
      match: /ai|technology|remote|work|agree|disagree|think|believe|society|future|opinion/i,
      fluente: {
        en: "That's a fair angle, yet isn't there a blind spot there? Convenience often erodes the friction that actually builds mastery and judgment.",
        pt: 'É um ângulo justo, mas não existe um ponto cego aí? A conveniência costuma corroer o atrito que, na prática, constrói domínio e senso crítico.',
        suggestions: ['Point taken — it hinges on whether people use it as a crutch or a lever.', 'I’d push back on that: tools historically free us for higher-order work.', 'That tension is precisely why guardrails matter so much.'],
      },
    },
  ],
  'bar-slang': [
    {
      match: /weekend|drink|beer|music|city|work|tired|crazy|awesome|cool|bro|buddy/i,
      nativo: {
        en: "No kidding, man! This week totally kicked my butt too. You down to grab another round or are we calling it an early night?",
        pt: 'Nem me fala, cara! Essa semana acabou comigo também. Topa pegar mais uma rodada ou vamos encerrar cedo hoje?',
        suggestions: ["I'm down for one more, then I gotta bounce.", 'Honestly, I might call it — long day tomorrow.', 'Twist my arm! What are you having?'],
      },
    },
  ],
  free: [],
};

const LEVEL_FALLBACK_REPLIES = {
  iniciante: [
    {
      en: "Nice! Tell me more — what do you usually do after work or school?",
      pt: 'Legal! Me conta mais — o que você costuma fazer depois do trabalho ou da escola?',
      suggestions: ['I usually watch series and study English.', 'I like to play games and rest at home.', 'I go to the gym every evening.'],
    },
    {
      en: 'Got it! Do you like practicing English by speaking or by writing?',
      pt: 'Entendi! Você gosta mais de praticar inglês falando ou escrevendo?',
      suggestions: ['I prefer speaking because it is fun.', 'I like both speaking and writing.', 'Speaking is hard, so I want to practice more.'],
    },
  ],
  intermediario: [
    {
      en: "That makes sense! If you could travel anywhere next month, where would you go and why?",
      pt: 'Faz sentido! Se você pudesse viajar para qualquer lugar no mês que vem, para onde iria e por quê?',
      suggestions: ["I'd love to visit Japan for the food and culture.", 'Maybe London so I can practice my English in real life.', 'Somewhere quiet near the beach to unplug for a week.'],
    },
    {
      en: "Interesting point! What's one habit that has really helped you improve lately?",
      pt: 'Ponto interessante! Qual hábito tem te ajudado de verdade a melhorar ultimamente?',
      suggestions: ['Listening to podcasts on my commute every morning.', 'Speaking out loud for ten minutes a day.', 'Reviewing my mistakes right after conversations.'],
    },
  ],
  avancado: [
    {
      en: "That's a compelling perspective. How do you think that plays out when people have conflicting priorities?",
      pt: 'Essa é uma perspectiva bem convincente. Como você acha que isso funciona quando as pessoas têm prioridades conflitantes?',
      suggestions: ['It comes down to setting transparent expectations early on.', "Usually, aligning on shared metrics cuts through the noise.", "In practice, trade-offs are inevitable — communication decides the outcome."],
    },
    {
      en: "I'm curious — what made you change your mind about that compared to a few years ago?",
      pt: 'Estou curioso — o que fez você mudar de ideia sobre isso comparado a alguns anos atrás?',
      suggestions: ['Hands-on experience humbled a lot of my early assumptions.', 'Working with diverse teams opened up angles I never saw before.', 'Seeing the long-term consequences made the nuance obvious.'],
    },
  ],
  fluente: [
    {
      en: "I love how nuanced that is. Still, would you say the trade-off holds up under real-world pressure, or does idealism fade fast?",
      pt: 'Gosto de como isso tem nuance. Ainda assim, você diria que esse trade-off se sustenta sob pressão real ou o idealismo evapora rápido?',
      suggestions: ['Under pressure, systems beat willpower every single time.', 'It holds up only if leadership models the exact behavior.', 'Fair critique — idealism tends to crumble without concrete incentives.'],
    },
  ],
  nativo: [
    {
      en: "Haha, I feel that to my core! Honestly, sometimes you just gotta roll with the punches and laugh it off. What's the plan for the rest of the week?",
      pt: 'Haha, sinto isso na alma! Sinceramente, às vezes só resta lidar com os imprevistos e levar na esportiva. Qual o plano pro resto da semana?',
      suggestions: ['Just trying to keep my head above water till Friday!', 'Taking it one day at a time, honestly.', 'Might lay low and recharge this weekend.'],
    },
  ],
};

const SCENARIO_FALLBACKS = {
  cafe: [
    {
      en: 'Got it! By the way, what can I brew for you today — coffee, latte, or maybe a cold tea?',
      pt: 'Anotado! Aliás, o que posso preparar pra você hoje — café, latte ou talvez um chá gelado?',
      suggestions: ['A medium latte with oat milk, please.', 'Just a black coffee, thanks!', 'Do you have any iced drinks?'],
    },
  ],
  airport: [
    {
      en: 'Understood. Could you please place your passport on the counter and let me know if you are checking any bags?',
      pt: 'Entendido. Pode colocar seu passaporte no balcão e me avisar se vai despachar alguma mala?',
      suggestions: ['Here is my passport. One bag to check in.', 'No checked bags, just a carry-on.', 'Which gate is my flight departing from?'],
    },
  ],
  interview: [
    {
      en: 'Thanks for sharing that! Relating it back to this role, what achievement are you most proud of?',
      pt: 'Obrigado por compartilhar! Conectando com esta vaga, qual conquista mais te dá orgulho?',
      suggestions: ['I led a project that cut delivery time by 30%.', 'I learned fast and helped onboard new teammates.', 'I solved a recurring customer issue on my own.'],
    },
  ],
  meeting: [
    {
      en: 'Noted! Keeping our focus on Friday’s release, is anything currently blocking your tasks?',
      pt: 'Anotado! Mantendo o foco no lançamento de sexta, tem algo bloqueando suas tarefas agora?',
      suggestions: ['No blockers on my side — ready to ship!', 'Waiting on design review before wrapping up.', 'Testing is taking longer than expected.'],
    },
  ],
};

function pickContextualReply(scenarioId, level, message, historyLen) {
  const flows = SCENARIO_FLOWS[scenarioId] || [];
  for (const branch of flows) {
    if (branch.match.test(message)) {
      const candidate =
        branch[level] ||
        branch.avancado ||
        branch.intermediario ||
        branch.fluente ||
        branch.nativo ||
        branch.iniciante;
      if (candidate) return candidate;
    }
  }
  if (SCENARIO_FALLBACKS[scenarioId]?.length) {
    return SCENARIO_FALLBACKS[scenarioId][historyLen % SCENARIO_FALLBACKS[scenarioId].length];
  }
  const pool = LEVEL_FALLBACK_REPLIES[level] || LEVEL_FALLBACK_REPLIES.intermediario;
  return pool[historyLen % pool.length];
}

export function generateConversationTurn(opts = {}) {
  if (opts?.lang === 'es') {
    return generateSpanishConversationTurn(opts);
  }
  const {
    message,
    scenarioId = 'free',
    level = 'intermediario',
    tutorId = 'oddi',
    oddiIntensity = 'raiz',
    history = [],
  } = opts;
  const ptHandled = handlePortugueseTurn({ message, history, lang: 'en', level });
  if (ptHandled.handled) {
    return {
      ...ptHandled,
      engine: 'local',
      model: 'local-bilingual-v2',
    };
  }
  const correction = analyzeEnglish(message, { level, tutorId, oddiIntensity });
  const contextual = pickContextualReply(scenarioId, level, message, history.length);

  // Adicionar gancho curto no tom do Dante / tutor dentro da conversa em inglês (opcional e natural)
  let reply = contextual.en;
  let replyTranslation = contextual.pt;

  if (tutorId === 'oddi' && correction.hasErrors && oddiIntensity === 'raiz') {
    reply = `Whoa, hold on — fix that tiny slip first! Anyway, ${contextual.en.charAt(0).toLowerCase()}${contextual.en.slice(1)}`;
    replyTranslation = `Eita, peraí — conserta esse escorregão primeiro! Enfim, ${contextual.pt.charAt(0).toLowerCase()}${contextual.pt.slice(1)}`;
  }

  return {
    reply,
    replyTranslation,
    correction,
    suggestions: contextual.suggestions,
    engine: 'local',
    model: 'local-ptbr-rules-v1',
  };
}
