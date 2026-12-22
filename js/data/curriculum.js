/**
 * Currículo estruturado com os 5 níveis completos, 30 capítulos estilo Busuu,
 * 185 lições intensivas (incluindo checkpoints/provas) e 1.850 exercícios.
 * Fase 2 do plano B2: A1 com 40 lições e A2 com 50 (capítulos em phase2/).
 * TODO exercício inclui tradução em PT-BR revelada APÓS responder, IPA,
 * explicação didática e vocabulário para o banco de revisão.
 */

import { EXTRA_LESSONS } from './curriculumExpanded.js?v=20261222l';
import { CHAPTER_LESSONS_A } from './curriculumChaptersA.js?v=20261222l';
import { CHAPTER_LESSONS_B } from './curriculumChaptersB.js?v=20261222l';
import { EXPAND_EN_1 } from './curriculumExpandEn1.js?v=20261222l';
import { EXPAND_EN_2 } from './curriculumExpandEn2.js?v=20261222l';
import { PHASE2_LESSONS, PHASE2_CHAPTERS } from './phase2/index.js?v=20261222l';
import { expandLessonsToBusuuScale } from './lessonExpander.js?v=20261222l';
import {
  LEVELS_ES,
  CHAPTERS_ES,
  LESSONS_ES,
  PLACEMENT_QUESTIONS_ES,
} from './curriculumEs.js?v=20261222l';
import {
  CEFR_BANDS,
  bandForLesson,
  bandMeta,
  auditVocabulary,
  buildExitExamExercises,
} from '../services/learningEngine.js?v=20261222l';

export { CEFR_BANDS, bandForLesson, bandMeta };

export const LANGUAGES = [
  {
    id: 'en',
    name: 'Inglês',
    flag: 'EN',
    shortLabel: 'Inglês',
    accents: [
      { id: 'en-US', label: 'US', name: 'Americano (US)' },
      { id: 'en-GB', label: 'UK', name: 'Britânico (UK)' },
    ],
  },
  {
    id: 'es',
    name: 'Espanhol',
    flag: 'ES',
    shortLabel: 'Espanhol',
    accents: [
      { id: 'es-ES', label: 'ES', name: 'Espanha (ES)' },
      { id: 'es-MX', label: 'MX', name: 'América Latina (MX)' },
    ],
  },
];

export { LEVELS_ES, CHAPTERS_ES, LESSONS_ES, PLACEMENT_QUESTIONS_ES };

export const STUDY_PLANS = [
  { minutes: 5, label: '5 min', tag: 'Expresso', dailyXp: 30, desc: 'Manter a ofensiva viva todo dia.', split: '3 min Trilha · 2 min Revisão' },
  { minutes: 10, label: '10 min', tag: 'Leve', dailyXp: 55, desc: 'Evolução constante sem pesar na rotina.', split: '5 min Trilha · 3 min IA/Dante · 2 min Revisão' },
  { minutes: 15, label: '15 min', tag: 'Recomendado', dailyXp: 80, desc: 'Bom ritmo para construir a base e começar a se virar em situações simples.', split: '6 min Trilha · 4 min IA/Dante · 3 min ELSA · 2 min Anki' },
  { minutes: 20, label: '20 min', tag: 'Forte', dailyXp: 110, desc: 'Avanço consistente para viagem e trabalho, falando um pouco todo dia.', split: '8 min Trilha · 6 min IA/Dante · 4 min ELSA · 2 min Anki' },
  { minutes: 30, label: '30 min', tag: 'Intensivo', dailyXp: 160, desc: 'Ritmo forte de imersão diária. Fluência funcional (B2) pede constância por muitos meses, não dias.', split: '12 min Trilha · 8 min IA/Dante · 6 min ELSA · 4 min Anki' },
];

export const LEVELS = [
  {
    id: 'iniciante',
    order: 1,
    name: 'Iniciante',
    cefr: 'A1–A2',
    color: '#10b981',
    icon: '🌱',
    tagline: 'Sobrevivência, rotina e eliminar os maiores vícios de brasileiro.',
    certificateTitle: 'Fundamentos do Inglês (A1–A2)',
  },
  {
    id: 'intermediario',
    order: 2,
    name: 'Intermediário',
    cefr: 'B1–B2',
    color: '#3b82f6',
    icon: '🚀',
    tagline: 'Conversas reais, passado, trabalho e phrasal verbs essenciais.',
    certificateTitle: 'Comunicação Independente (B1–B2)',
  },
  {
    id: 'avancado',
    order: 3,
    name: 'Avançado',
    cefr: 'C1',
    color: '#8b5cf6',
    icon: '⚡',
    tagline: 'Reuniões, argumentação, condicionais e falsos cognatos sutis.',
    certificateTitle: 'Inglês Avançado & Profissional (C1)',
  },
  {
    id: 'fluente',
    order: 4,
    name: 'Fluente',
    cefr: 'C2',
    color: '#f59e0b',
    icon: '👑',
    tagline: 'Nuances, inversões, persuasão e domínio sem pensar em português.',
    certificateTitle: 'Maestria e Fluência Plena (C2)',
  },
  {
    id: 'nativo',
    order: 5,
    name: 'Nativo',
    cefr: 'Nativo+',
    color: '#ef4444',
    icon: '🔥',
    tagline: 'Gírias, humor, idioms, connected speech e cultura de rua real.',
    certificateTitle: 'Expressão & Cultura Nativa (Nativo+)',
  },
];

const BASE_LESSONS = [
  // =========================================================
  // NÍVEL 1 — INICIANTE (A1–A2)
  // =========================================================
  {
    id: 'beg-1',
    level: 'iniciante',
    order: 1,
    icon: '👋',
    title: 'Apresentações sem Erro de Idade',
    xp: 35,
    durationMin: 4,
    grammarGuide: {
      title: 'Idade e Verbo "to be" no Presente',
      rule: 'Em inglês você NÃO "tem" idade com have. Você "É" sua idade com am/is/are + years old.',
      examples: [
        { en: "I'm 25 years old and I live in São Paulo.", pt: 'Eu tenho 25 anos e moro em São Paulo.' },
        { en: 'She is from Brazil, but she works remotely.', pt: 'Ela é do Brasil, mas trabalha remotamente.' },
      ],
      brTrap: 'Evite "I have 25 years" e "I am live here". Use "I am 25 years old" e "I live here".',
    },
    exercises: [
      {
        id: 'beg-1-e1',
        type: 'multiple-choice',
        promptPt: 'Como dizer corretamente "Eu tenho 24 anos"?',
        options: ['I have 24 years.', 'I am 24 years old.', 'I has 24 years old.', 'I am have 24 years.'],
        correctIndex: 1,
        answerEn: 'I am 24 years old.',
        ipa: '/aɪ æm ˈtwɛnti fɔːr jɪrz oʊld/',
        translationPt: 'Eu tenho 24 anos.',
        explanationPt: 'Idade em inglês sempre usa o verbo "to be" (I am / I\'m), nunca "have".',
        vocab: [{ term: 'years old', pt: 'anos de idade', example: 'He is 30 years old.' }],
      },
      {
        id: 'beg-1-e2',
        type: 'word-bank',
        promptPt: 'Monte a frase: "Prazer em conhecer você, eu sou do Brasil."',
        words: ['Nice', 'to', 'meet', 'you,', 'I', 'am', 'from', 'Brazil.', 'have', 'go'],
        answerEn: 'Nice to meet you, I am from Brazil.',
        ipa: '/naɪs tuː miːt juː aɪ æm frʌm brəˈzɪl/',
        translationPt: 'Prazer em conhecer você, eu sou do Brasil.',
        explanationPt: '"From" indica origem/país. "Nice to meet you" é a saudação padrão quando conhece alguém.',
        vocab: [{ term: 'Nice to meet you', pt: 'Prazer em conhecer você', example: 'Hi Ana, nice to meet you!' }],
      },
      {
        id: 'beg-1-e3',
        type: 'error-hunt',
        promptPt: 'Corrija o erro típico de brasileiro nesta frase:',
        wrongSentence: 'My brother have 20 years and he live with me.',
        answerEn: 'My brother is 20 years old and he lives with me.',
        ipa: '/maɪ ˈbrʌðər ɪz ˈtwɛnti jɪrz oʊld ænd hiː lɪvz wɪð miː/',
        translationPt: 'Meu irmão tem 20 anos e mora comigo.',
        explanationPt: 'Dois ajustes: idade usa "is 20 years old" e na 3ª pessoa ("he") o verbo ganha -s ("lives").',
        vocab: [{ term: 'live with', pt: 'morar com', example: 'I live with my parents.' }],
      },
      {
        id: 'beg-1-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva exatamente o que foi dito:',
        audioText: 'Where are you from?',
        answerEn: 'Where are you from?',
        ipa: '/wɛr ɑːr juː frʌm/',
        translationPt: 'De onde você é?',
        explanationPt: 'Em perguntas com "where" e "to be", o "are" vem antes de "you" e o "from" fecha a frase.',
        vocab: [{ term: 'Where are you from?', pt: 'De onde você é?', example: 'Where are you from? — From Rio.' }],
      },
      {
        id: 'beg-1-e5',
        type: 'speaking',
        promptPt: 'Fale em voz alta (ou digite para testar):',
        targetPhrase: 'Hi, my name is Lucas and I am learning English.',
        answerEn: 'Hi, my name is Lucas and I am learning English.',
        ipa: '/haɪ maɪ neɪm ɪz ˈluːkəs ænd aɪ æm ˈlɜːrnɪŋ ˈɪŋɡlɪʃ/',
        translationPt: 'Oi, meu nome é Lucas e eu estou aprendendo inglês.',
        explanationPt: 'Para algo que você está fazendo no momento atual, use "I am + verbo com -ing" ("I am learning").',
        vocab: [{ term: 'learning English', pt: 'aprendendo inglês', example: 'I am learning English every day.' }],
      },
    ],
  },
  {
    id: 'beg-2',
    level: 'iniciante',
    order: 2,
    icon: '☕',
    title: 'Pedindo Comida e Café',
    xp: 35,
    durationMin: 4,
    grammarGuide: {
      title: 'Pedidos Educados ("Can I have..." / "I\'d like...")',
      rule: 'Evite "Give me" ou "I want" direto no balcão — nativos usam "Can I have...?" ou "I\'d like...".',
      examples: [
        { en: 'Can I have a cup of coffee, please?', pt: 'Posso pedir uma xícara de café, por favor?' },
        { en: "I'd like the check, please.", pt: 'Eu gostaria da conta, por favor.' },
      ],
      brTrap: 'Evite traduzir "tomar café" como "take a coffee" — prefira "have a coffee" ou "get a coffee".',
    },
    exercises: [
      {
        id: 'beg-2-e1',
        type: 'multiple-choice',
        promptPt: 'Qual pedido soa mais natural e educado em uma cafeteria?',
        options: ['Give me a coffee.', 'Take me a coffee.', 'Could I get a medium latte, please?', 'I want buy one coffee.'],
        correctIndex: 2,
        answerEn: 'Could I get a medium latte, please?',
        ipa: '/kʊd aɪ ɡɛt ə ˈmiːdiəm ˈlɑːteɪ pliːz/',
        translationPt: 'Você poderia me ver um latte médio, por favor?',
        explanationPt: '"Could I get..." e "Can I have..." são as formas mais educadas e naturais em cafeterias e restaurantes.',
        vocab: [{ term: 'Could I get...?', pt: 'Poderia me ver...? / Posso pedir...?', example: 'Could I get some water?' }],
      },
      {
        id: 'beg-2-e2',
        type: 'fill-blank',
        promptPt: 'Complete a pergunta sobre preço:',
        template: 'Excuse me, how ___ is this sandwich?',
        options: ['many', 'much', 'long', 'price'],
        answerEn: 'Excuse me, how much is this sandwich?',
        ipa: '/ɪkˈskjuːz miː haʊ mʌtʃ ɪz ðɪs ˈsænwɪtʃ/',
        translationPt: 'Com licença, quanto custa este sanduíche?',
        explanationPt: 'Para perguntar preço em inglês sempre se usa "How much...?" (e nunca "How many").',
        vocab: [{ term: 'How much is...?', pt: 'Quanto custa...?', example: 'How much is the ticket?' }],
      },
      {
        id: 'beg-2-e3',
        type: 'word-bank',
        promptPt: 'Monte a frase: "A conta, por favor. Vou pagar no cartão."',
        words: ['The', 'check,', 'please.', "I'll", 'pay', 'by', 'card.', 'in', 'win'],
        answerEn: "The check, please. I'll pay by card.",
        ipa: '/ðə tʃɛk pliːz aɪl peɪ baɪ kɑːrd/',
        translationPt: 'A conta, por favor. Vou pagar no cartão.',
        explanationPt: 'No inglês americano diz-se "check" (no britânico, "bill"). Para forma de pagamento usa-se "by card" ou "in cash".',
        vocab: [{ term: 'pay by card', pt: 'pagar no cartão', example: 'Can I pay by card here?' }],
      },
      {
        id: 'beg-2-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase em inglês:',
        audioText: 'Would you like milk or sugar?',
        answerEn: 'Would you like milk or sugar?',
        ipa: '/wʊd juː laɪk mɪlk ɔːr ˈʃʊɡər/',
        translationPt: 'Você gostaria de leite ou açúcar?',
        explanationPt: '"Would you like...?" é a maneira polida de oferecer algo em inglês.',
        vocab: [{ term: 'Would you like...?', pt: 'Você gostaria de...?', example: 'Would you like some tea?' }],
      },
      {
        id: 'beg-2-e5',
        type: 'speaking',
        promptPt: 'Fale em voz alta:',
        targetPhrase: 'I would like a glass of water, please.',
        answerEn: 'I would like a glass of water, please.',
        ipa: '/aɪ wʊd laɪk ə ɡlæs əv ˈwɔːtər pliːz/',
        translationPt: 'Eu gostaria de um copo de água, por favor.',
        explanationPt: 'Atenção ao "water": no inglês americano o "t" soa quase como um "r" leve de "arara".',
        vocab: [{ term: 'a glass of water', pt: 'um copo de água', example: 'Could I have a glass of water?' }],
      },
    ],
  },
  {
    id: 'beg-3',
    level: 'iniciante',
    order: 3,
    icon: '⏰',
    title: 'Rotina, Do/Does e Terceira Pessoa',
    xp: 40,
    durationMin: 5,
    grammarGuide: {
      title: 'Presente Simples: "don\'t" vs "doesn\'t"',
      rule: 'Com he, she e it, o verbo ganha -s na afirmativa e usa "does / doesn\'t" em perguntas e negativas.',
      examples: [
        { en: "She doesn't drink coffee at night.", pt: 'Ela não toma café à noite.' },
        { en: 'Does he work on Fridays?', pt: 'Ele trabalha às sextas-feiras?' },
      ],
      brTrap: 'O erro #1 de iniciantes é falar "he don\'t like" ou "does she works?". Sempre lembre: o "does" já carrega o -s!',
    },
    exercises: [
      {
        id: 'beg-3-e1',
        type: 'error-hunt',
        promptPt: 'Ache e corrija o erro nesta frase:',
        wrongSentence: "She don't like wake up early in Monday.",
        answerEn: "She doesn't like to wake up early on Monday.",
        ipa: '/ʃiː ˈdʌzənt laɪk tuː weɪk ʌp ˈɜːrli ɑːn ˈmʌndeɪ/',
        translationPt: 'Ela não gosta de acordar cedo na segunda-feira.',
        explanationPt: 'Com "she" usa-se "doesn\'t", depois de "like" entra "to wake up" (ou "waking up") e dias da semana levam "ON".',
        vocab: [{ term: 'wake up early', pt: 'acordar cedo', example: 'I hate waking up early.' }],
      },
      {
        id: 'beg-3-e2',
        type: 'fill-blank',
        promptPt: 'Complete com o auxiliar correto:',
        template: '___ your friend work from home?',
        options: ['Do', 'Does', 'Is', 'Are'],
        answerEn: 'Does your friend work from home?',
        ipa: '/dʌz jʊr frɛnd wɜːrk frʌm hoʊm/',
        translationPt: 'Seu amigo trabalha de casa?',
        explanationPt: '"Your friend" equivale a "he/she", e há um verbo de ação ("work"), então o auxiliar é "Does".',
        vocab: [{ term: 'work from home', pt: 'trabalhar de casa', example: 'I work from home twice a week.' }],
      },
      {
        id: 'beg-3-e3',
        type: 'multiple-choice',
        promptPt: 'Qual opção está 100% correta?',
        options: ['I go to home at 6 PM.', 'I go home at 6 PM.', 'I going home in 6 PM.', 'I am go home at 6 PM.'],
        correctIndex: 1,
        answerEn: 'I go home at 6 PM.',
        ipa: '/aɪ ɡoʊ hoʊm æt sɪks piː ˈɛm/',
        translationPt: 'Eu vou para casa às 18h.',
        explanationPt: 'A palavra "home" não aceita "to" depois de verbos de movimento ("go home"), e horários usam "at".',
        vocab: [{ term: 'go home', pt: 'ir para casa', example: 'Time to go home!' }],
      },
      {
        id: 'beg-3-e4',
        type: 'listening',
        promptPt: 'Ouça com atenção e digite a frase:',
        audioText: 'He always listens to music at night.',
        answerEn: 'He always listens to music at night.',
        ipa: '/hiː ˈɔːlweɪz ˈlɪsənz tuː ˈmjuːzɪk æt naɪt/',
        translationPt: 'Ele sempre ouve música à noite.',
        explanationPt: 'Note três detalhes: "listens" com -s, "listen TO music" (sempre com to) e "at night".',
        vocab: [{ term: 'listen to music', pt: 'ouvir música', example: 'I listen to music while working.' }],
      },
      {
        id: 'beg-3-e5',
        type: 'speaking',
        promptPt: 'Pronuncie com clareza:',
        targetPhrase: 'I study English every single morning.',
        answerEn: 'I study English every single morning.',
        ipa: '/aɪ ˈstʌdi ˈɪŋɡlɪʃ ˈɛvri ˈsɪŋɡəl ˈmɔːrnɪŋ/',
        translationPt: 'Eu estudo inglês todas as manhãs.',
        explanationPt: '"Every single morning" dá mais ênfase que "every morning" (literalmente: "toda santa manhã").',
        literalNotePt: 'Expressão enfática: "every single..." = cada único / todo santo.',
        vocab: [{ term: 'every single day', pt: 'todos os dias (com ênfase)', example: 'She runs every single day.' }],
      },
    ],
  },

  // =========================================================
  // NÍVEL 2 — INTERMEDIÁRIO (B1–B2)
  // =========================================================
  {
    id: 'int-1',
    level: 'intermediario',
    order: 1,
    icon: '⏮️',
    title: 'Passado Simples e o Mito do "Did"',
    xp: 45,
    durationMin: 5,
    grammarGuide: {
      title: 'Passado Simples: afirmativa vs negativa/pergunta',
      rule: 'Quando "did" ou "didn\'t" entram na frase, eles já marcam o passado — o verbo volta para a forma base!',
      examples: [
        { en: 'I went to Rio last year.', pt: 'Eu fui para o Rio ano passado.' },
        { en: "I didn't go to Rio last year.", pt: 'Eu não fui para o Rio ano passado.' },
      ],
      brTrap: 'Nunca diga "I didn\'t went" ou "Did you saw?". O certo é "I didn\'t go" e "Did you see?".',
    },
    exercises: [
      {
        id: 'int-1-e1',
        type: 'error-hunt',
        promptPt: 'Elimine o erro duplo de passado:',
        wrongSentence: "Did you went to the party? No, I didn't went because I was tired.",
        answerEn: "Did you go to the party? No, I didn't go because I was tired.",
        ipa: '/dɪd juː ɡoʊ tuː ðə ˈpɑːrti noʊ aɪ ˈdɪdənt ɡoʊ bɪˈkɔːz aɪ wʌz taɪərd/',
        translationPt: 'Você foi à festa? Não, eu não fui porque estava cansado.',
        explanationPt: 'Sempre que houver "did" ou "didn\'t", use a forma base "go" (e nunca "went").',
        vocab: [{ term: 'tired', pt: 'cansado', example: 'I am exhausted, not just tired.' }],
      },
      {
        id: 'int-1-e2',
        type: 'multiple-choice',
        promptPt: 'Qual alternativa está correta para "Eu perdi o ônibus ontem"?',
        options: ['I lost the bus yesterday.', 'I missed the bus yesterday.', 'I did miss the bus in yesterday.', 'I loose the bus yesterday.'],
        correctIndex: 1,
        answerEn: 'I missed the bus yesterday.',
        ipa: '/aɪ mɪst ðə bʌs ˈjɛstərdeɪ/',
        translationPt: 'Eu perdi o ônibus ontem.',
        explanationPt: 'Para transporte, prazos ou aulas perdidas usa-se "miss" (passado: "missed"), nunca "lose".',
        vocab: [{ term: 'miss the bus / flight', pt: 'perder o ônibus / voo', example: 'Run, or we will miss the flight!' }],
      },
      {
        id: 'int-1-e3',
        type: 'word-bank',
        promptPt: 'Monte: "Eu fiz um erro, mas aprendi rápido."',
        words: ['I', 'made', 'a', 'mistake,', 'but', 'I', 'learned', 'fast.', 'did', 'win'],
        answerEn: 'I made a mistake, but I learned fast.',
        ipa: '/aɪ meɪd ə mɪˈsteɪk bʌt aɪ lɜːrnd fæst/',
        translationPt: 'Eu cometi um erro, mas aprendi rápido.',
        explanationPt: 'A collocation fixa é "make a mistake" (nunca "do a mistake").',
        vocab: [{ term: 'make a mistake', pt: 'cometer um erro', example: "Don't be afraid to make a mistake." }],
      },
      {
        id: 'int-1-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase:',
        audioText: 'We decided to reschedule the meeting.',
        answerEn: 'We decided to reschedule the meeting.',
        ipa: '/wiː dɪˈsaɪdɪd tuː riːˈskɛdʒuːl ðə ˈmiːtɪŋ/',
        translationPt: 'Nós decidimos remarcar a reunião.',
        explanationPt: 'Atenção à pronúncia de "decided" (/dɪˈsaɪdɪd/) e "reschedule" (remarcar).',
        vocab: [{ term: 'reschedule', pt: 'remarcar / reagendar', example: 'Can we reschedule for Thursday?' }],
      },
      {
        id: 'int-1-e5',
        type: 'speaking',
        promptPt: 'Fale com o -ED correto (som de /t/ em worked e watched):',
        targetPhrase: 'Yesterday I worked late and watched a documentary.',
        answerEn: 'Yesterday I worked late and watched a documentary.',
        ipa: '/ˈjɛstərdeɪ aɪ wɜːrkt leɪt ænd wɑːtʃt ə ˌdɑːkjəˈmɛntəri/',
        translationPt: 'Ontem trabalhei até tarde e assisti a um documentário.',
        explanationPt: '"Worked" termina com som de T ("wêrkt") e "watched" também ("uótcht") — nada de sílaba extra!',
        vocab: [{ term: 'work late', pt: 'trabalhar até tarde', example: 'Sorry, I had to work late.' }],
      },
    ],
  },
  {
    id: 'int-2',
    level: 'intermediario',
    order: 2,
    icon: '💼',
    title: 'Inglês de Trabalho & Reuniões',
    xp: 45,
    durationMin: 5,
    grammarGuide: {
      title: 'Preposições & Expressões de Reunião',
      rule: 'No trabalho em inglês, preposições fixas mudam tudo: good AT, depend ON, explain TO me, look forward TO + -ing.',
      examples: [
        { en: "I'm looking forward to working with you.", pt: 'Estou ansioso para trabalhar com você.' },
        { en: 'It depends on the final budget.', pt: 'Isso depende do orçamento final.' },
      ],
      brTrap: 'Evite "informations", "advices" e "feedbacks" no plural — são palavras incontáveis em inglês!',
    },
    exercises: [
      {
        id: 'int-2-e1',
        type: 'fill-blank',
        promptPt: 'Complete a frase típica de e-mail profissional:',
        template: 'I look forward to ___ from you soon.',
        options: ['hear', 'hearing', 'heard', 'hears'],
        answerEn: 'I look forward to hearing from you soon.',
        ipa: '/aɪ lʊk ˈfɔːrwərd tuː ˈhɪrɪŋ frʌm juː suːn/',
        translationPt: 'Fico no aguardo do seu retorno em breve.',
        explanationPt: 'Em "look forward to", o "to" funciona como preposição, exigindo verbo com -ing ("hearing").',
        vocab: [{ term: 'look forward to + -ing', pt: 'aguardar ansiosamente por', example: 'Looking forward to meeting you!' }],
      },
      {
        id: 'int-2-e2',
        type: 'error-hunt',
        promptPt: 'Corrija os erros de incontáveis e preposição:',
        wrongSentence: 'Can you give me some informations? It depend of the client.',
        answerEn: 'Can you give me some information? It depends on the client.',
        ipa: '/kæn juː ɡɪv miː sʌm ˌɪnfərˈmeɪʃən ɪt dɪˈpɛndz ɑːn ðə ˈklaɪənt/',
        translationPt: 'Você pode me passar algumas informações? Isso depende do cliente.',
        explanationPt: '"Information" nunca leva -s, "it" exige "depends" e a preposição certa é "ON".',
        vocab: [{ term: 'depend on', pt: 'depender de', example: 'Results depend on consistency.' }],
      },
      {
        id: 'int-2-e3',
        type: 'multiple-choice',
        promptPt: 'Qual frase está correta em inglês profissional?',
        options: ['Could you explain me this task?', 'Could you explain to me this task?', 'Could you say me this task?', 'Could you ask me a question for to learn?'],
        correctIndex: 1,
        answerEn: 'Could you explain to me this task?',
        ipa: '/kʊd juː ɪkˈspleɪn tuː miː ðɪs tæsk/',
        translationPt: 'Você poderia me explicar esta tarefa?',
        explanationPt: 'Mais natural ainda: "Could you explain this task to me?" — nunca omita o "to" antes da pessoa em "explain".',
        vocab: [{ term: 'explain something to someone', pt: 'explicar algo a alguém', example: 'Let me explain it to you.' }],
      },
      {
        id: 'int-2-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva exatamente:',
        audioText: "Let's circle back on that tomorrow.",
        answerEn: "Let's circle back on that tomorrow.",
        ipa: '/lɛts ˈsɜːrkəl bæk ɑːn ðæt təˈmɑːroʊ/',
        translationPt: 'Vamos retomar esse assunto amanhã.',
        literalNotePt: 'Expressão corporativa muito usada: "circle back" = voltar a falar sobre o ponto.',
        explanationPt: '"Circle back" é jargão super comum em empresas americanas para adiar uma decisão e revisitar depois.',
        vocab: [{ term: 'circle back', pt: 'retomar um assunto depois', example: "I'll circle back after lunch." }],
      },
      {
        id: 'int-2-e5',
        type: 'speaking',
        promptPt: 'Fale com postura de reunião:',
        targetPhrase: 'We need to stay aligned on our top priorities.',
        answerEn: 'We need to stay aligned on our top priorities.',
        ipa: '/wiː niːd tuː steɪ əˈlaɪnd ɑːn ˈaʊər tɑːp praɪˈɔːrətiz/',
        translationPt: 'Precisamos permanecer alinhados nas nossas principais prioridades.',
        explanationPt: 'Atenção ao "aligned": o "g" é mudo (/əˈlaɪnd/).',
        vocab: [{ term: 'stay aligned', pt: 'manter-se alinhado', example: "Let's stay aligned this sprint." }],
      },
    ],
  },
  {
    id: 'int-3',
    level: 'intermediario',
    order: 3,
    icon: '🔀',
    title: 'Phrasal Verbs que Todo Mundo Usa',
    xp: 50,
    durationMin: 5,
    grammarGuide: {
      title: 'Verbos Compostos (Phrasal Verbs)',
      rule: 'Nativos preferem phrasal verbs curtos a palavras formais latinas (ex.: "put off" em vez de "postpone", "figure out" em vez de "solve").',
      examples: [
        { en: 'We need to figure out this bug fast.', pt: 'Precisamos resolver/descobrir esse bug rápido.' },
        { en: 'Never give up on your goals.', pt: 'Nunca desista dos seus objetivos.' },
      ],
      brTrap: 'Traduzir phrasal verb ao pé da letra não funciona — aprenda sempre dentro de uma frase real.',
    },
    exercises: [
      {
        id: 'int-3-e1',
        type: 'multiple-choice',
        promptPt: 'O que significa "I need to call off the trip"?',
        options: ['Eu preciso confirmar a viagem.', 'Eu preciso cancelar a viagem.', 'Eu preciso ligar durante a viagem.', 'Eu preciso adiar por uma hora.'],
        correctIndex: 1,
        answerEn: 'I need to call off the trip.',
        ipa: '/aɪ niːd tuː kɔːl ɔːf ðə trɪp/',
        translationPt: 'Eu preciso cancelar a viagem.',
        literalNotePt: '"Call off" = cancelar; já "put off" = adiar.',
        explanationPt: 'Diferencie "call off" (cancelar de vez) de "put off" (empurrar para depois/adiar).',
        vocab: [{ term: 'call off', pt: 'cancelar', example: 'They called off the meeting.' }],
      },
      {
        id: 'int-3-e2',
        type: 'fill-blank',
        promptPt: 'Complete com o phrasal verb de "descobrir/resolver":',
        template: "Don't worry, we will ___ it out together.",
        options: ['figure', 'make', 'turn', 'give'],
        answerEn: "Don't worry, we will figure it out together.",
        ipa: '/doʊnt ˈwɜːri wiː wɪl ˈfɪɡjər ɪt aʊt təˈɡɛðər/',
        translationPt: 'Não se preocupe, vamos resolver/descobrir isso juntos.',
        explanationPt: '"Figure out" significa descobrir a solução ou entender algo complexo.',
        vocab: [{ term: 'figure out', pt: 'descobrir / resolver', example: 'I finally figured out the problem.' }],
      },
      {
        id: 'int-3-e3',
        type: 'word-bank',
        promptPt: 'Monte: "Eu esbarrei com um velho amigo ontem."',
        words: ['I', 'ran', 'into', 'an', 'old', 'friend', 'yesterday.', 'went', 'over'],
        answerEn: 'I ran into an old friend yesterday.',
        ipa: '/aɪ ræn ˈɪntuː æn oʊld frɛnd ˈjɛstərdeɪ/',
        translationPt: 'Eu esbarrei com um velho amigo ontem.',
        literalNotePt: '"Run into someone" = encontrar por acaso (não é correr literalmente!).',
        explanationPt: 'Um dos phrasal verbs mais úteis do dia a dia para encontros inesperados.',
        vocab: [{ term: 'run into', pt: 'encontrar por acaso', example: 'Guess who I ran into today!' }],
      },
      {
        id: 'int-3-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase:',
        audioText: 'Please turn off the lights before leaving.',
        answerEn: 'Please turn off the lights before leaving.',
        ipa: '/pliːz tɜːrn ɔːf ðə laɪts bɪˈfɔːr ˈliːvɪŋ/',
        translationPt: 'Por favor, apague as luzes antes de sair.',
        explanationPt: 'Para luzes e eletrônicos, use "turn on / turn off" (nunca "open / close") e depois de "before" vai "-ing".',
        vocab: [{ term: 'turn off', pt: 'desligar / apagar', example: 'Turn off your phone during the movie.' }],
      },
      {
        id: 'int-3-e5',
        type: 'speaking',
        promptPt: 'Fale com ritmo natural:',
        targetPhrase: 'We ran out of coffee this morning.',
        answerEn: 'We ran out of coffee this morning.',
        ipa: '/wiː ræn aʊt əv ˈkɔːfi ðɪs ˈmɔːrnɪŋ/',
        translationPt: 'Nosso café acabou esta manhã.',
        literalNotePt: '"Run out of" = ficar sem / acabar o estoque de algo.',
        explanationPt: 'Em inglês não se diz "the coffee finished" — diga "we ran out of coffee".',
        vocab: [{ term: 'run out of', pt: 'ficar sem / acabar', example: 'We ran out of time.' }],
      },
    ],
  },

  // =========================================================
  // NÍVEL 3 — AVANÇADO (C1)
  // =========================================================
  {
    id: 'adv-1',
    level: 'avancado',
    order: 1,
    icon: '🎭',
    title: 'Falsos Cognatos Perigosos',
    xp: 55,
    durationMin: 6,
    grammarGuide: {
      title: 'Palavras que parecem português, mas NÃO são',
      rule: 'Actually = na verdade (NÃO atualmente). Pretend = fingir (NÃO pretender). Parents = pais (NÃO parentes).',
      examples: [
        { en: 'Currently, I manage a remote product team.', pt: 'Atualmente, eu gerencio um time remoto de produto.' },
        { en: 'I intend to relocate next spring.', pt: 'Eu pretendo mudar de cidade na próxima primavera.' },
      ],
      brTrap: 'Em entrevistas, dizer "I pretend to grow here" literalmente diz "Eu finjo crescer aqui"!',
    },
    exercises: [
      {
        id: 'adv-1-e1',
        type: 'error-hunt',
        promptPt: 'Salve esta frase de entrevista de dois falsos cognatos graves:',
        wrongSentence: 'Actually I work in marketing, and I pretend to lead a team soon.',
        answerEn: 'Currently I work in marketing, and I intend to lead a team soon.',
        ipa: '/ˈkɜːrəntli aɪ wɜːrk ɪn ˈmɑːrkɪtɪŋ ænd aɪ ɪnˈtɛnd tuː liːd ə tiːm suːn/',
        translationPt: 'Atualmente trabalho com marketing e pretendo liderar uma equipe em breve.',
        explanationPt: '"Actually" = na verdade (use "currently") e "pretend" = fingir (use "intend" ou "plan").',
        vocab: [{ term: 'currently', pt: 'atualmente', example: 'We are currently hiring engineers.' }],
      },
      {
        id: 'adv-1-e2',
        type: 'multiple-choice',
        promptPt: 'Qual frase significa "Vou almoçar com meus parentes"?',
        options: ["I'm having lunch with my parents.", "I'm having a snack with my relatives.", "I'm having lunch with my relatives.", "I'm eating lunch with my legends."],
        correctIndex: 2,
        answerEn: "I'm having lunch with my relatives.",
        ipa: '/aɪm ˈhævɪŋ lʌntʃ wɪð maɪ ˈrɛlətɪvz/',
        translationPt: 'Vou almoçar com meus parentes.',
        explanationPt: '"Lunch" = almoço (lanche é "snack") e "relatives" = parentes ("parents" é só pai e mãe).',
        vocab: [{ term: 'relatives', pt: 'parentes (tios, primos etc.)', example: 'All my relatives came for Christmas.' }],
      },
      {
        id: 'adv-1-e3',
        type: 'fill-blank',
        promptPt: 'Complete corretamente (queremos dizer "reclamação/queixa"):',
        template: 'We received a formal ___ regarding the delayed shipment.',
        options: ['compromise', 'complaint', 'fabric', 'resume'],
        answerEn: 'We received a formal complaint regarding the delayed shipment.',
        ipa: '/wiː rɪˈsiːvd ə ˈfɔːrməl kəmˈpleɪnt rɪˈɡɑːrdɪŋ ðə dɪˈleɪd ˈʃɪpmənt/',
        translationPt: 'Recebemos uma reclamação formal referente ao envio atrasado.',
        explanationPt: '"Complaint" = reclamação; "compromise" = chegar a um meio-termo (não compromisso!).',
        vocab: [{ term: 'complaint', pt: 'reclamação / queixa', example: 'File a customer complaint.' }],
      },
      {
        id: 'adv-1-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva com precisão:',
        audioText: 'We need to find a fair compromise that works for both sides.',
        answerEn: 'We need to find a fair compromise that works for both sides.',
        ipa: '/wiː niːd tuː faɪnd ə fɛr ˈkɑːmprəmaɪz ðæt wɜːrks fɔːr boʊθ saɪdz/',
        translationPt: 'Precisamos encontrar um meio-termo justo que funcione para os dois lados.',
        explanationPt: '"Compromise" significa concessão mútua / meio-termo (e não "compromisso de agenda", que é "commitment/appointment").',
        vocab: [{ term: 'compromise', pt: 'acordo / meio-termo', example: 'Healthy teams know how to compromise.' }],
      },
      {
        id: 'adv-1-e5',
        type: 'speaking',
        promptPt: 'Pronuncie com clareza C1:',
        targetPhrase: 'She eventually realized the subtle flaw in the contract.',
        answerEn: 'She eventually realized the subtle flaw in the contract.',
        ipa: '/ʃiː ɪˈvɛntʃuəli ˈriːəlaɪzd ðə ˈsʌtəl flɔː ɪn ðə ˈkɑːntrækt/',
        translationPt: 'Ela acabou percebendo a falha sutil no contrato.',
        explanationPt: '"Eventually" = finalmente/acabou acontecendo (não "talvez"!). "Realized" = percebeu (não "realizou").',
        vocab: [{ term: 'eventually', pt: 'por fim / acabou que', example: 'He eventually agreed.' }],
      },
    ],
  },
  {
    id: 'adv-2',
    level: 'avancado',
    order: 2,
    icon: '⚖️',
    title: 'Condicionais, Hipóteses e Arrependimento',
    xp: 55,
    durationMin: 6,
    grammarGuide: {
      title: '2ª e 3ª Condicional (C1)',
      rule: '2ª condicional (hipótese presente): If + passado simples, would + verbo. 3ª condicional (passado irreal): If + had + particípio, would have + particípio.',
      examples: [
        { en: 'If I had more leverage, I would renegotiate.', pt: 'Se eu tivesse mais poder de barganha, eu renegociaria.' },
        { en: 'If we had tested earlier, we would have caught the bug.', pt: 'Se tivéssemos testado antes, teríamos pego o bug.' },
      ],
      brTrap: 'Jamais coloque "would" dentro da parte do "IF" ("If I would know" está errado — diga "If I knew").',
    },
    exercises: [
      {
        id: 'adv-2-e1',
        type: 'error-hunt',
        promptPt: 'Corrija o clássico erro do "would" dentro da cláusula IF:',
        wrongSentence: 'If I would have known earlier, I would acted differently.',
        answerEn: 'If I had known earlier, I would have acted differently.',
        ipa: '/ɪf aɪ hæd noʊn ˈɜːrliər aɪ wʊd hæv ˈæktɪd ˈdɪfərəntli/',
        translationPt: 'Se eu soubesse antes, teria agido de forma diferente.',
        explanationPt: 'Na 3ª condicional: "If + had + particípio", e na outra metade "would have + particípio".',
        vocab: [{ term: 'If I had known', pt: 'Se eu soubesse (tivesse sabido)', example: 'If I had known, I would have called.' }],
      },
      {
        id: 'adv-2-e2',
        type: 'fill-blank',
        promptPt: 'Complete a 2ª condicional:',
        template: 'If I ___ in your shoes, I would accept the offer.',
        options: ['am', 'was', 'were', 'would be'],
        answerEn: 'If I were in your shoes, I would accept the offer.',
        ipa: '/ɪf aɪ wɜːr ɪn jʊr ʃuːz aɪ wʊd ækˈsɛpt ði ˈɔːfər/',
        translationPt: 'Se eu estivesse no seu lugar, aceitaria a oferta.',
        literalNotePt: 'Idiom: "in your shoes" = no seu lugar.',
        explanationPt: 'No modo subjuntivo formal (C1), "If I were" é o padrão para situações hipotéticas.',
        vocab: [{ term: 'in your shoes', pt: 'no seu lugar', example: 'I would do the same in your shoes.' }],
      },
      {
        id: 'adv-2-e3',
        type: 'multiple-choice',
        promptPt: 'O que "I wish I had spoken up" expressa?',
        options: ['Um desejo para o futuro.', 'Um arrependimento sobre o passado.', 'Uma obrigação presente.', 'Um conselho neutro.'],
        correctIndex: 1,
        answerEn: 'I wish I had spoken up.',
        ipa: '/aɪ wɪʃ aɪ hæd ˈspoʊkən ʌp/',
        translationPt: 'Eu queria ter falado / me posicionado.',
        explanationPt: '"Wish + had + particípio" sempre expressa arrependimento sobre algo que já passou.',
        vocab: [{ term: 'speak up', pt: 'se posicionar / falar mais alto', example: "Don't hesitate to speak up." }],
      },
      {
        id: 'adv-2-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase:',
        audioText: 'We should have addressed the bottleneck last quarter.',
        answerEn: 'We should have addressed the bottleneck last quarter.',
        ipa: '/wiː ʃʊd hæv əˈdrɛst ðə ˈbɑːtəlnɛk læst ˈkwɔːrtər/',
        translationPt: 'Deveríamos ter resolvido o gargalo no trimestre passado.',
        explanationPt: '"Should have + particípio" critica ou reflete sobre uma decisão passada; "bottleneck" = gargalo.',
        vocab: [{ term: 'bottleneck', pt: 'gargalo (operacional)', example: 'Testing became our main bottleneck.' }],
      },
      {
        id: 'adv-2-e5',
        type: 'speaking',
        promptPt: 'Pratique a contração fluida de "would have" ("would\'ve"):',
        targetPhrase: 'Had we planned ahead, this would have been seamless.',
        answerEn: 'Had we planned ahead, this would have been seamless.',
        ipa: '/hæd wiː plænd əˈhɛd ðɪs wʊd hæv biːn ˈsiːmləs/',
        translationPt: 'Se tivéssemos planejado antes, isso teria sido impecável/tranquilo.',
        explanationPt: '"Had we planned" é a forma elegante e avançada (inversão) de dizer "If we had planned".',
        vocab: [{ term: 'seamless', pt: 'fluido / sem atrito', example: 'The onboarding was seamless.' }],
      },
    ],
  },
  {
    id: 'adv-3',
    level: 'avancado',
    order: 3,
    icon: '🧩',
    title: 'Argumentação & Negociação Executiva',
    xp: 60,
    durationMin: 6,
    grammarGuide: {
      title: 'Conectores de Contraste e Diplomacia',
      rule: 'No C1, substitua "but" repetitivo por "nevertheless", "while", "albeit" e suavize discordâncias com "I see your point, however...".',
      examples: [
        { en: 'While the timeline is aggressive, the payoff is substantial.', pt: 'Embora o prazo seja agressivo, o retorno é substancial.' },
        { en: "Let's weigh the trade-offs before committing.", pt: 'Vamos pesar os prós e contras antes de nos comprometermos.' },
      ],
      brTrap: 'Dizer "You are wrong" em negócios em inglês soa hostil. Prefira "I see it a bit differently" ou "I\'d push back slightly on that".',
    },
    exercises: [
      {
        id: 'adv-3-e1',
        type: 'word-bank',
        promptPt: 'Monte a frase diplomática: "Entendo seu ponto, mas precisamos proteger o escopo."',
        words: ['I', 'see', 'your', 'point,', 'yet', 'we', 'must', 'protect', 'the', 'scope.', 'wrong', 'much'],
        answerEn: 'I see your point, yet we must protect the scope.',
        ipa: '/aɪ siː jʊr pɔɪnt jɛt wiː mʌst prəˈtɛkt ðə skoʊp/',
        translationPt: 'Entendo seu ponto, mas precisamos proteger o escopo.',
        explanationPt: '"Yet" funciona como um "porém" sofisticado e mais conciso que "but".',
        vocab: [{ term: 'protect the scope', pt: 'proteger o escopo', example: 'We must avoid scope creep.' }],
      },
      {
        id: 'adv-3-e2',
        type: 'multiple-choice',
        promptPt: 'Qual expressão equivale a "Vamos alinhar expectativas"?',
        options: ["Let's hit the hay.", "Let's get on the same page.", "Let's beat around the bush.", "Let's spill the beans."],
        correctIndex: 1,
        answerEn: "Let's get on the same page.",
        ipa: '/lɛts ɡɛt ɑːn ðə seɪm peɪdʒ/',
        translationPt: 'Vamos ficar na mesma página / alinhar expectativas.',
        explanationPt: 'Idiom essencial no trabalho! "Beat around the bush" = enrolar; "hit the hay" = ir dormir.',
        vocab: [{ term: 'get on the same page', pt: 'alinhar expectativas', example: 'Quick call to get on the same page.' }],
      },
      {
        id: 'adv-3-e3',
        type: 'fill-blank',
        promptPt: 'Complete com o termo de concessão C1:',
        template: 'The pilot succeeded, ___ on a smaller budget than expected.',
        options: ['despite', 'albeit', 'whereas', 'unless'],
        answerEn: 'The pilot succeeded, albeit on a smaller budget than expected.',
        ipa: '/ðə ˈpaɪlət səkˈsiːdɪd ɔːlˈbiːɪt ɑːn ə ˈsmɔːlər ˈbʌdʒɪt ðæn ɪkˈspɛktɪd/',
        translationPt: 'O piloto teve sucesso, ainda que com um orçamento menor que o esperado.',
        explanationPt: '"Albeit" equivale a "embora / ainda que" e é usado antes de um adjetivo ou expressão (sem precisar de verbo).',
        vocab: [{ term: 'albeit', pt: 'embora / ainda que', example: 'It was effective, albeit pricey.' }],
      },
      {
        id: 'adv-3-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase completa:',
        audioText: 'We cannot overlook the long-term downside risk.',
        answerEn: 'We cannot overlook the long-term downside risk.',
        ipa: '/wiː ˈkænɑːt ˌoʊvərˈlʊk ðə lɔːŋ tɜːrm ˈdaʊnsaɪd rɪsk/',
        translationPt: 'Não podemos ignorar o risco negativo de longo prazo.',
        explanationPt: '"Overlook" = deixar passar / ignorar sem querer. "Downside risk" = risco de perda.',
        vocab: [{ term: 'overlook', pt: 'ignorar / deixar passar', example: 'Never overlook small details.' }],
      },
      {
        id: 'adv-3-e5',
        type: 'speaking',
        promptPt: 'Fale com clareza e pausa após "truth":',
        targetPhrase: 'To be fair, the trade-off makes sense at this stage.',
        answerEn: 'To be fair, the trade-off makes sense at this stage.',
        ipa: '/tuː biː fɛr ðə ˈtreɪdˌɔːf meɪks sɛns æt ðɪs steɪdʒ/',
        translationPt: 'Para ser justo, a troca/concessão faz sentido neste estágio.',
        explanationPt: '"Trade-off" é a perda de uma vantagem para ganhar outra — sem tradução perfeita de uma palavra em português.',
        vocab: [{ term: 'trade-off', pt: 'troca / relação custo-benefício', example: 'Speed vs quality is a classic trade-off.' }],
      },
    ],
  },

  // =========================================================
  // NÍVEL 4 — FLUENTE (C2)
  // =========================================================
  {
    id: 'flu-1',
    level: 'fluente',
    order: 1,
    icon: '👑',
    title: 'Inversão Enfática & Retórica C2',
    xp: 65,
    durationMin: 6,
    grammarGuide: {
      title: 'Inversão com Advérbios Negativos',
      rule: 'Quando você começa uma frase com advérbios negativos/restritivos (Never, Rarely, Not only, Little), o verbo auxiliar pula para antes do sujeito!',
      examples: [
        { en: 'Rarely have I seen such clarity under pressure.', pt: 'Raramente vi tanta clareza sob pressão.' },
        { en: 'Not only did she lead the turn-around, but she also mentored the team.', pt: 'Ela não apenas liderou a virada, como também mentorou o time.' },
      ],
      brTrap: 'Não use ordem normal depois de "Not only" no início ("Not only she led..." está errado — precisa de "did she lead").',
    },
    exercises: [
      {
        id: 'flu-1-e1',
        type: 'error-hunt',
        promptPt: 'Corrija a inversão obrigatória nesta frase C2:',
        wrongSentence: 'Not only he missed the deadline, but he also blamed the client.',
        answerEn: 'Not only did he miss the deadline, but he also blamed the client.',
        ipa: '/nɑːt ˈoʊnli dɪd hiː mɪs ðə ˈdɛdlaɪn bʌt hiː ˈɔːlsoʊ bleɪmd ðə ˈklaɪənt/',
        translationPt: 'Ele não só perdeu o prazo, como também culpou o cliente.',
        explanationPt: 'Ao iniciar com "Not only", inverta o auxiliar antes do sujeito ("did he miss").',
        vocab: [{ term: 'Not only... but also', pt: 'Não apenas... mas também', example: 'Not only is it fast, but also secure.' }],
      },
      {
        id: 'flu-1-e2',
        type: 'fill-blank',
        promptPt: 'Complete a inversão elegante:',
        template: 'Seldom ___ a single decision reshaped an entire industry so quickly.',
        options: ['has', 'is', 'did', 'have'],
        answerEn: 'Seldom has a single decision reshaped an entire industry so quickly.',
        ipa: '/ˈsɛldəm hæz ə ˈsɪŋɡəl dɪˈsɪʒən riːˈʃeɪpt æn ɪnˈtaɪər ˈɪndəstri soʊ ˈkwɪkli/',
        translationPt: 'Raramente uma única decisão remodelou uma indústria inteira tão rápido.',
        explanationPt: '"Seldom" (raramente) no início exige inversão; com "reshaped" (particípio) usamos "has".',
        vocab: [{ term: 'seldom', pt: 'raramente', example: 'Seldom do we get a second shot.' }],
      },
      {
        id: 'flu-1-e3',
        type: 'multiple-choice',
        promptPt: 'O que "Little did they know" transmite numa narrativa?',
        options: ['Eles sabiam de tudo desde o início.', 'Eles mal imaginavam (ironia dramática).', 'Eles estudaram pouco para a prova.', 'Eles estavam com pouca pressa.'],
        correctIndex: 1,
        answerEn: 'Little did they know what awaited them.',
        ipa: '/ˈlɪtəl dɪd ðeɪ noʊ wʌt əˈweɪtɪd ðɛm/',
        translationPt: 'Mal imaginavam eles o que os aguardava.',
        explanationPt: 'Recurso clássico de storytelling fluente para criar suspense e contraste irônico.',
        vocab: [{ term: 'Little did they know', pt: 'Mal imaginavam eles', example: 'Little did I know it would change everything.' }],
      },
      {
        id: 'flu-1-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase:',
        audioText: 'By no means should this be taken for granted.',
        answerEn: 'By no means should this be taken for granted.',
        ipa: '/baɪ noʊ miːnz ʃʊd ðɪs biː ˈteɪkən fɔːr ˈɡræntɪd/',
        translationPt: 'De forma alguma isso deve ser dado como garantido.',
        explanationPt: '"By no means" = de modo algum (aciona inversão "should this"); "take for granted" = subestimar / achar garantido.',
        vocab: [{ term: 'take for granted', pt: 'dar como garantido / não valorizar', example: "Don't take good health for granted." }],
      },
      {
        id: 'flu-1-e5',
        type: 'speaking',
        promptPt: 'Entregue com ênfase na palavra "Never":',
        targetPhrase: 'Never before has the margin for error been thinner.',
        answerEn: 'Never before has the margin for error been thinner.',
        ipa: '/ˈnɛvər bɪˈfɔːr hæz ðə ˈmɑːrdʒɪn fɔːr ˈɛrər biːn ˈθɪnər/',
        translationPt: 'Nunca antes a margem de erro foi tão estreita.',
        explanationPt: 'Note a pronúncia do TH em "thinner" (/θɪnər/) e o R suave americano.',
        vocab: [{ term: 'margin for error', pt: 'margem de erro', example: 'Zero margin for error on launch day.' }],
      },
    ],
  },
  {
    id: 'flu-2',
    level: 'fluente',
    order: 2,
    icon: '🧠',
    title: 'Nuances & Precisão Lexical',
    xp: 65,
    durationMin: 6,
    grammarGuide: {
      title: 'Diga Mais com Menos Palavras',
      rule: 'No C2, evita-se "very + adjetivo básico" (very tired, very clear, very important) usando palavras exatas de alto impacto.',
      examples: [
        { en: 'The data paints a stark picture of churn.', pt: 'Os dados pintam um retrato nítido/cru do cancelamento.' },
        { en: 'Her argument was lucid and compelling.', pt: 'O argumento dela foi lúcido e convincente.' },
      ],
      brTrap: 'Evite "very unique" ou "very exhausted" — adjetivos absolutos combinam com "truly", "utterly" ou ficam sozinhos.',
    },
    exercises: [
      {
        id: 'flu-2-e1',
        type: 'multiple-choice',
        promptPt: 'Qual palavra substitui "very vague / unclear" com mais precisão?',
        options: ['Ambiguous', 'Plausible', 'Pragmatic', 'Inevitable'],
        correctIndex: 0,
        answerEn: 'The instructions remained deliberately ambiguous.',
        ipa: '/ði ɪnˈstrʌkʃənz rɪˈmeɪnd dɪˈlɪbərətli æmˈbɪɡjuəs/',
        translationPt: 'As instruções permaneceram deliberadamente ambíguas.',
        explanationPt: '"Ambiguous" = vago/com duplo sentido; "pragmatic" = prático; "plausible" = plausível.',
        vocab: [{ term: 'ambiguous', pt: 'ambíguo / impreciso', example: 'Avoid ambiguous goals.' }],
      },
      {
        id: 'flu-2-e2',
        type: 'word-bank',
        promptPt: 'Monte: "É difícil entender/assimilar o tamanho da mudança."',
        words: ["It's", 'hard', 'to', 'wrap', 'my', 'head', 'around', 'the', 'scale', 'of', 'the', 'shift.', 'very'],
        answerEn: "It's hard to wrap my head around the scale of the shift.",
        ipa: '/ɪts hɑːrd tuː ræp maɪ hɛd əˈraʊnd ðə skeɪl əv ðə ʃɪft/',
        translationPt: 'É difícil assimilar/entender a dimensão da mudança.',
        literalNotePt: 'Expressão fluente: "wrap my head around" = processar mentalmente algo complexo.',
        explanationPt: 'Mais natural e expressivo do que repetir "I don\'t understand" toda hora.',
        vocab: [{ term: 'wrap your head around', pt: 'assimilar / compreender algo difícil', example: 'Still wrapping my head around it.' }],
      },
      {
        id: 'flu-2-e3',
        type: 'fill-blank',
        promptPt: 'Complete com o advérbio adequado para adjetivos extremos:',
        template: 'By the end of the sprint, the entire team was ___ exhausted.',
        options: ['very', 'utterly', 'slightly very', 'more'],
        answerEn: 'By the end of the sprint, the entire team was utterly exhausted.',
        ipa: '/baɪ ði ɛnd əv ðə sprɪnt ði ɪnˈtaɪər tiːm wʌz ˈʌtərli ɪɡˈzɔːstɪd/',
        translationPt: 'No fim da sprint, o time inteiro estava completamente exausto.',
        explanationPt: 'Com adjetivos extremos ("exhausted, impossible, ridiculous"), prefira "utterly" ou "completely" no lugar de "very".',
        vocab: [{ term: 'utterly', pt: 'completamente / totalmente', example: 'An utterly brilliant idea.' }],
      },
      {
        id: 'flu-2-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva com atenção:',
        audioText: 'Convenience often hides subtle long-term costs.',
        answerEn: 'Convenience often hides subtle long-term costs.',
        ipa: '/kənˈviːnjəns ˈɔːfən haɪdz ˈsʌtəl lɔːŋ tɜːrm kɔːsts/',
        translationPt: 'A conveniência frequentemente esconde custos sutis de longo prazo.',
        explanationPt: 'Note que em "often" o T costuma ser mudo e em "subtle" o B é sempre mudo.',
        vocab: [{ term: 'subtle', pt: 'sutil', example: 'There is a subtle difference here.' }],
      },
      {
        id: 'flu-2-e5',
        type: 'speaking',
        promptPt: 'Pronuncie com dicção limpa:',
        targetPhrase: 'Nuance separates fluency from mere accuracy.',
        answerEn: 'Nuance separates fluency from mere accuracy.',
        ipa: '/ˈnuːɑːns ˈsɛpəreɪts ˈfluːənsi frʌm mɪr ˈækjərəsi/',
        translationPt: 'A nuance separa a fluência da mera correção gramatical.',
        explanationPt: '"Mere" = mero/simples. Uma ótima frase-guia para o seu próprio inglês!',
        vocab: [{ term: 'nuance', pt: 'nuance / sutileza', example: 'She catches every cultural nuance.' }],
      },
    ],
  },
  {
    id: 'flu-3',
    level: 'fluente',
    order: 3,
    icon: '🎙️',
    title: 'Persuasão & Debater sem Travar',
    xp: 70,
    durationMin: 6,
    grammarGuide: {
      title: 'Hedging & Contra-argumentação Elegante',
      rule: 'Falantes C2 dosam certeza ("arguably", "tends to", "to some extent") para soar racionais em vez de dogmáticos.',
      examples: [
        { en: 'That claim arguably overstates the impact.', pt: 'Essa afirmação possivelmente/discutivelmente exagera o impacto.' },
        { en: 'I concede the point, yet the data says otherwise.', pt: 'Eu reconheço o ponto, mas os dados dizem o contrário.' },
      ],
      brTrap: 'Evite traduções rígidas de "é óbvio que" ("obviously that..."). Prefira "it stands to reason that" ou "evidence suggests".',
    },
    exercises: [
      {
        id: 'flu-3-e1',
        type: 'multiple-choice',
        promptPt: 'Qual frase rebate um argumento com respeito e firmeza?',
        options: ['You have zero clue.', 'I take your point, though the evidence points elsewhere.', 'That is totally dumb.', 'Agree I am not.'],
        correctIndex: 1,
        answerEn: 'I take your point, though the evidence points elsewhere.',
        ipa: '/aɪ teɪk jʊr pɔɪnt ðoʊ ði ˈɛvɪdəns pɔɪnts ˈɛlswɛr/',
        translationPt: 'Entendo seu argumento, embora as evidências apontem para outro lado.',
        explanationPt: '"I take your point" valida a fala do outro antes de apresentar o contra-argumento.',
        vocab: [{ term: 'take someone’s point', pt: 'reconhecer o argumento', example: 'Fair enough, I take your point.' }],
      },
      {
        id: 'flu-3-e2',
        type: 'fill-blank',
        promptPt: 'Complete com a expressão "dá para argumentar que / possivelmente":',
        template: 'It is ___ the most ambitious overhaul of the decade.',
        options: ['arguably', 'recklessly', 'barely', 'vividly'],
        answerEn: 'It is arguably the most ambitious overhaul of the decade.',
        ipa: '/ɪt ɪz ˈɑːrɡjuəbli ðə moʊst æmˈbɪʃəs ˈoʊvərhɔːl əv ðə ˈdɛkeɪd/',
        translationPt: 'É possivelmente a reformulação mais ambiciosa da década.',
        explanationPt: '"Arguably" protege sua afirmação de ser absoluta — recurso de ouro em artigos e debates C2.',
        vocab: [{ term: 'arguably', pt: 'discutivelmente / possivelmente', example: 'She is arguably the best lead we have.' }],
      },
      {
        id: 'flu-3-e3',
        type: 'error-hunt',
        promptPt: 'Elimine a estrutura traduzida ao pé da letra:',
        wrongSentence: 'I am agree to some extend, but we need more datas.',
        answerEn: 'I agree to some extent, but we need more data.',
        ipa: '/aɪ əˈɡriː tuː sʌm ɪkˈstɛnt bʌt wiː niːd mɔːr ˈdeɪtə/',
        translationPt: 'Concordo até certo ponto, mas precisamos de mais dados.',
        explanationPt: 'Três correções: sem "am" antes de "agree", "extent" (com T, não D) e "data" nunca ganha -s.',
        vocab: [{ term: 'to some extent', pt: 'até certo ponto', example: 'I agree to some extent.' }],
      },
      {
        id: 'flu-3-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva exatamente:',
        audioText: 'Correlation does not imply causation.',
        answerEn: 'Correlation does not imply causation.',
        ipa: '/ˌkɔːrəˈleɪʃən dʌz nɑːt ɪmˈplaɪ kɔːˈzeɪʃən/',
        translationPt: 'Correlação não implica causalidade.',
        explanationPt: 'Clássico de raciocínio crítico em inglês — excelente para reuniões de dados e produto.',
        vocab: [{ term: 'imply', pt: 'implicar / sugerir', example: 'Are you implying a delay?' }],
      },
      {
        id: 'flu-3-e5',
        type: 'speaking',
        promptPt: 'Fale com cadência firme:',
        targetPhrase: 'Let us cut through the noise and focus on outcomes.',
        answerEn: 'Let us cut through the noise and focus on outcomes.',
        ipa: '/lɛt ʌs kʌt θruː ðə nɔɪz ænd ˈfoʊkəs ɑːn ˈaʊtkʌmz/',
        translationPt: 'Vamos cortar o ruído e focar em resultados concretos.',
        literalNotePt: '"Cut through the noise" = ir direto ao ponto ignorando distrações.',
        explanationPt: '"Outcomes" (resultados de impacto) é mais estratégico que "outputs" (entregas soltas).',
        vocab: [{ term: 'cut through the noise', pt: 'ir direto ao que importa', example: 'Great leaders cut through the noise.' }],
      },
    ],
  },

  // =========================================================
  // NÍVEL 5 — NATIVO (Nativo+)
  // =========================================================
  {
    id: 'nat-1',
    level: 'nativo',
    order: 1,
    icon: '🗽',
    title: 'Gírias & Inglês Falado nas Ruas',
    xp: 75,
    durationMin: 6,
    grammarGuide: {
      title: 'Da Escrita para o Inglês Real das Ruas',
      rule: 'Nativos encurtam, ligam palavras e usam gírias: gonna, wanna, gotta, "no cap", "my bad", "down for".',
      examples: [
        { en: "My bad, I totally blanked on that.", pt: 'Foi mal, me deu um branco total nisso.' },
        { en: "I'm down to grab tacos if you're up for it.", pt: 'Topo pegar uns tacos se você animar.' },
      ],
      brTrap: 'Não use gírias como "no cap" ou "gonna" em contratos ou e-mails formais — reserve para fala casual!',
    },
    exercises: [
      {
        id: 'nat-1-e1',
        type: 'multiple-choice',
        promptPt: 'Seu amigo pergunta "You down to grab food?" — o que significa?',
        options: ['Você caiu no chão com a comida?', 'Você topa ir comer alguma coisa?', 'Você está triste com o restaurante?', 'Você já terminou de comer?'],
        correctIndex: 1,
        answerEn: "I'm down to grab some food!",
        ipa: '/aɪm daʊn tuː ɡræb sʌm fuːd/',
        translationPt: 'Eu topo pegar alguma coisa pra comer!',
        literalNotePt: '"Be down for/to" = topar, estar dentro.',
        explanationPt: 'Uma das gírias mais faladas nos EUA em qualquer idade no dia a dia.',
        vocab: [{ term: "I'm down", pt: 'Eu topo / tô dentro', example: 'Movie tonight? — I’m down!' }],
      },
      {
        id: 'nat-1-e2',
        type: 'word-bank',
        promptPt: 'Monte a expressão nativa: "Foi mal, me deu um branco total!"',
        words: ['My', 'bad,', 'I', 'totally', 'blanked', 'on', 'that!', 'sorry', 'head'],
        answerEn: 'My bad, I totally blanked on that!',
        ipa: '/maɪ bæd aɪ ˈtoʊtəli blæŋkt ɑːn ðæt/',
        translationPt: 'Foi mal, me deu um branco total nisso!',
        explanationPt: '"My bad" = foi mal (erro meu). "Blank on something" = esquecer na hora / dar branco.',
        vocab: [{ term: 'my bad', pt: 'foi mal / culpa minha', example: 'Oh, my bad, I sent the wrong link.' }],
      },
      {
        id: 'nat-1-e3',
        type: 'fill-blank',
        promptPt: 'Complete a gíria de encerrar a noite / ir embora:',
        template: "It's getting late, I'm gonna ___ out soon.",
        options: ['head', 'push', 'take', 'say'],
        answerEn: "It's getting late, I'm gonna head out soon.",
        ipa: '/ɪts ˈɡɛtɪŋ leɪt aɪm ˈɡʌnə hɛd aʊt suːn/',
        translationPt: 'Está ficando tarde, vou saindo/indo embora em breve.',
        explanationPt: '"Head out" e "bounce" são formas nativas super comuns de dizer "vou zarpar / tô indo".',
        vocab: [{ term: 'head out', pt: 'sair / ir embora', example: 'Ready to head out?' }],
      },
      {
        id: 'nat-1-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase natural:',
        audioText: 'Long story short, I barely caught my flight.',
        answerEn: 'Long story short, I barely caught my flight.',
        ipa: '/lɔːŋ ˈstɔːri ʃɔːrt aɪ ˈbɛrli kɔːt maɪ flaɪt/',
        translationPt: 'Resumindo a história, quase perdi meu voo (peguei por um triz).',
        explanationPt: '"Long story short" = resumindo a ópera; "barely" = mal / por um triz.',
        vocab: [{ term: 'long story short', pt: 'resumindo a história', example: 'Long story short, we won!' }],
      },
      {
        id: 'nat-1-e5',
        type: 'speaking',
        promptPt: 'Fale solto, como num café entre amigos:',
        targetPhrase: 'No worries at all, we can play it by ear.',
        answerEn: 'No worries at all, we can play it by ear.',
        ipa: '/noʊ ˈwɜːriz æt ɔːl wiː kæn pleɪ ɪt baɪ ɪr/',
        translationPt: 'Sem problema nenhum, a gente vai decidindo na hora / conforme rola.',
        literalNotePt: 'Idiom musical: "play it by ear" = tocar de ouvido → improvisar sem plano fixo.',
        explanationPt: 'Perfeito para mostrar que você realmente pensa em inglês!',
        vocab: [{ term: 'play it by ear', pt: 'decidir na hora / improvisar', example: "Let's play it by ear this weekend." }],
      },
    ],
  },
  {
    id: 'nat-2',
    level: 'nativo',
    order: 2,
    icon: '🎭',
    title: 'Idioms, Humor & Sarcasmo',
    xp: 75,
    durationMin: 6,
    grammarGuide: {
      title: 'Subtexto & Humor Nativo',
      rule: 'Nativos usam metáforas e sarcasmo leve ("break a leg", "tell me about it!", "read the room") em vez de frases literais.',
      examples: [
        { en: 'Tell me about it — my inbox is a war zone.', pt: 'Nem me fale — minha caixa de entrada está uma zona de guerra.' },
        { en: "He didn't quite read the room.", pt: 'Ele não soube ler o clima do ambiente.' },
      ],
      brTrap: 'Se alguém disser "Tell me about it!" no meio de um desabafo, NÃO repita a história — significa "nem me fale, eu sei bem como é!".',
    },
    exercises: [
      {
        id: 'nat-2-e1',
        type: 'multiple-choice',
        promptPt: 'Alguém diz "Traffic is brutal today" e você responde "Tell me about it!". O que você quis dizer?',
        options: ['Me explique melhor como o trânsito funciona.', 'Nem me fale, eu concordo totalmente!', 'Não quero saber disso.', 'Que hora você saiu de casa?'],
        correctIndex: 1,
        answerEn: 'Tell me about it!',
        ipa: '/tɛl miː əˈbaʊɾɪt/',
        translationPt: 'Nem me fale! (Sei muito bem como é!)',
        explanationPt: 'Entonação é tudo: "Tell me about it!" (exclamativo) significa empatia imediata / concordância total.',
        vocab: [{ term: 'Tell me about it!', pt: 'Nem me fale!', example: 'Mondays are rough. — Tell me about it!' }],
      },
      {
        id: 'nat-2-e2',
        type: 'fill-blank',
        promptPt: 'Complete a expressão de "ler o clima do lugar":',
        template: 'That joke bombed — you really have to ___ the room.',
        options: ['read', 'watch', 'paint', 'open'],
        answerEn: 'That joke bombed — you really have to read the room.',
        ipa: '/ðæt dʒoʊk bɑːmd juː ˈrɪəli hæv tuː riːd ðə ruːm/',
        translationPt: 'Aquela piada fracassou — você realmente precisa ler o clima do ambiente.',
        explanationPt: '"Bomb" (gíria) = fracassar feio (especialmente piadas/apresentações). "Read the room" = perceber o clima social.',
        vocab: [{ term: 'read the room', pt: 'perceber o clima do ambiente', example: 'Learn to read the room before pitching.' }],
      },
      {
        id: 'nat-2-e3',
        type: 'word-bank',
        promptPt: 'Monte: "Vou dormir cedo, tô acabado hoje."',
        words: ["I'm", 'gonna', 'call', 'it', 'a', 'night,', "I'm", 'beat.', 'make', 'dead'],
        answerEn: "I'm gonna call it a night, I'm beat.",
        ipa: '/aɪm ˈɡʌnə kɔːl ɪt ə naɪt aɪm biːt/',
        translationPt: 'Vou encerrar por hoje, estou acabado.',
        explanationPt: '"Call it a day/night" = encerrar o expediente ou o rolê; "beat" = exausto.',
        vocab: [{ term: 'call it a night', pt: 'encerrar por hoje', example: "Let's call it a night, guys." }],
      },
      {
        id: 'nat-2-e4',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a expressão:',
        audioText: 'He pulled it off against all odds.',
        answerEn: 'He pulled it off against all odds.',
        ipa: '/hiː pʊld ɪt ɔːf əˈɡɛnst ɔːl ɑːdz/',
        translationPt: 'Ele conseguiu (deu conta do recado) contra todas as probabilidades.',
        explanationPt: '"Pull off" = realizar algo difícil com sucesso; "against all odds" = contra tudo e contra todos.',
        vocab: [{ term: 'pull off', pt: 'conseguir realizar algo difícil', example: 'I cannot believe we pulled it off!' }],
      },
      {
        id: 'nat-2-e5',
        type: 'speaking',
        promptPt: 'Diga com humor natural:',
        targetPhrase: 'Better late than never, I guess.',
        answerEn: 'Better late than never, I guess.',
        ipa: '/ˈbɛtər leɪt ðæn ˈnɛvər aɪ ɡɛs/',
        translationPt: 'Antes tarde do que nunca, eu acho.',
        explanationPt: 'Fechar frases com "I guess" adiciona um leve tom descontraído e irônico bem típico do inglês nativo.',
        vocab: [{ term: 'Better late than never', pt: 'Antes tarde do que nunca', example: 'You finally finished it — better late than never!' }],
      },
    ],
  },
  {
    id: 'nat-3',
    level: 'nativo',
    order: 3,
    icon: '🔥',
    title: 'Velocidade Nativa & Connected Speech',
    xp: 80,
    durationMin: 7,
    grammarGuide: {
      title: 'Por que parece que nativos "engolem sílabas"?',
      rule: 'No inglês falado rápido, consoantes somem, vogais viram schwa (/ə/) e palavras se fundem: "want to" → wanna, "should have" → shoulda, "did you" → didja.',
      examples: [
        { en: 'Did you get a chance to check it out?', pt: 'Você teve chance de dar uma olhada nisso?' },
        { en: 'I should have seen that coming a mile away.', pt: 'Eu devia ter previsto isso de longe.' },
      ],
      brTrap: 'Não tente pronunciar cada letra isoladamente quando ouvir nativos — treine seu ouvido para reconhecer o bloco sonoro inteiro.',
    },
    exercises: [
      {
        id: 'nat-3-e1',
        type: 'multiple-choice',
        promptPt: 'O que um nativo provavelmente falou quando você ouve "Didja grab it?"',
        options: ['Do you grab it?', 'Did you grab it?', 'Did she grab it?', 'Could you grab it?'],
        correctIndex: 1,
        answerEn: 'Did you grab it?',
        ipa: '/ˈdɪdʒə ˈɡræbɪt/',
        translationPt: 'Você pegou (isso)?',
        explanationPt: 'O D de "did" + o Y de "you" se fundem naturalmente em som de DJ ("didja").',
        vocab: [{ term: 'Did you → "didja"', pt: 'Fusão natural na fala rápida', example: 'Did you see that? (Didja see that?)' }],
      },
      {
        id: 'nat-3-e2',
        type: 'listening',
        promptPt: 'Ouça o áudio e escreva a frase completa:',
        audioText: 'Give me a heads-up before you roll out the update.',
        answerEn: 'Give me a heads-up before you roll out the update.',
        ipa: '/ɡɪv miː ə ˈhɛdzʌp bɪˈfɔːr juː roʊl aʊt ði ˈʌpdeɪt/',
        translationPt: 'Me dê um toque/aviso prévio antes de soltar a atualização.',
        explanationPt: '"Heads-up" = aviso prévio (em fala rápida soa "gimme a heads-up"); "roll out" = lançar gradualmente.',
        vocab: [{ term: 'heads-up', pt: 'aviso prévio / toque', example: 'Thanks for the heads-up!' }],
      },
      {
        id: 'nat-3-e3',
        type: 'fill-blank',
        promptPt: 'Complete o idiom "prever algo de longe":',
        template: 'Honestly, I saw that coming a ___ away.',
        options: ['mile', 'meter', 'door', 'week'],
        answerEn: 'Honestly, I saw that coming a mile away.',
        ipa: '/ˈɑːnɪstli aɪ sɔː ðæt ˈkʌmɪŋ ə maɪl əˈweɪ/',
        translationPt: 'Sinceramente, eu vi isso chegando de longe (já esperava).',
        explanationPt: 'Nativos usam "a mile away" mesmo que o contexto não tenha nada a ver com distância física.',
        vocab: [{ term: 'see it coming a mile away', pt: 'prever de longe', example: 'Everyone saw that plot twist a mile away.' }],
      },
      {
        id: 'nat-3-e4',
        type: 'word-bank',
        promptPt: 'Monte a frase com ritmo nativo: "Não me leve a mal, mas eu acho furada."',
        words: ["Don't", 'get', 'me', 'wrong,', 'but', 'I', 'think', "it's", 'a', 'long', 'shot.', 'take', 'bad'],
        answerEn: "Don't get me wrong, but I think it's a long shot.",
        ipa: '/doʊnt ɡɛt miː rɔːŋ bʌt aɪ θɪŋk ɪts ə lɔːŋ ʃɑːt/',
        translationPt: 'Não me leve a mal, mas acho que é um chute muito arriscado / difícil.',
        literalNotePt: '"Long shot" = aposta com baixa chance de dar certo.',
        explanationPt: '"Don\'t get me wrong" é muito mais natural que "Don\'t misunderstand me".',
        vocab: [{ term: 'long shot', pt: 'aposta difícil / chance remota', example: "It's a long shot, but worth trying." }],
      },
      {
        id: 'nat-3-e5',
        type: 'speaking',
        promptPt: 'Desafio final Nativo! Fale fluido conectando "right away":',
        targetPhrase: 'I will look into it and get back to you right away.',
        answerEn: 'I will look into it and get back to you right away.',
        ipa: '/aɪl lʊk ˈɪntuːɪt ænd ɡɛt bæk tə juː ˌraɪɾəˈweɪ/',
        translationPt: 'Vou investigar isso e te retorno imediatamente.',
        explanationPt: 'Junte "look into it" e transforme o T de "right" em R leve para soar "righ-ra-way".',
        vocab: [{ term: 'look into', pt: 'investigar / verificar', example: "I'll look into that bug now." }],
      },
    ],
  },
];

const BASE_CHAPTERS = [
  // INICIANTE (3 capítulos · 18 lições · 3 checkpoints)
  {
    id: 'iniciante-cap-1',
    level: 'iniciante',
    order: 1,
    icon: '🌱',
    title: 'Primeiros Passos & Sobrevivência',
    subtitle: 'Apresentações, pedidos educados, rotina, casa e gostos pessoais.',
    lessonIds: ['beg-1', 'beg-2', 'beg-3', 'beg-4', 'beg-11', 'beg-cp1'],
  },
  {
    id: 'iniciante-cap-2',
    level: 'iniciante',
    order: 2,
    icon: '🏙️',
    title: 'Cidade, Compras & Rotina Real',
    subtitle: 'Direções, compras, saúde, clima/datas e tecnologia no dia a dia.',
    lessonIds: ['beg-5', 'beg-6', 'beg-12', 'beg-13', 'beg-14', 'beg-cp2'],
  },
  {
    id: 'iniciante-cap-3',
    level: 'iniciante',
    order: 3,
    icon: '✈️',
    title: 'Passado, Futuro & Viagem',
    subtitle: 'Was/were/did, futuro, aeroporto, trabalho, conectores e prova para o B1.',
    lessonIds: ['beg-7', 'beg-8', 'beg-9', 'beg-15', 'beg-16', 'beg-10'],
  },
  {
    id: 'iniciante-cap-4',
    level: 'iniciante',
    order: 4,
    icon: '🏠',
    title: 'Casa, Serviços & Vida Prática',
    subtitle: 'Aluguel, banco, supermercado, entregas, farmácia e checkpoint.',
    lessonIds: ['beg-17', 'beg-18', 'beg-19', 'beg-20', 'beg-21', 'beg-cp4'],
  },
  {
    id: 'iniciante-cap-5',
    level: 'iniciante',
    order: 5,
    icon: '🌟',
    title: 'Histórias, Planos & Conversação A2',
    subtitle: 'Fim de semana, convites, comparações, academia, cultura e prova final A2.',
    lessonIds: ['beg-22', 'beg-23', 'beg-24', 'beg-25', 'beg-26', 'beg-cp5'],
  },
  // INTERMEDIÁRIO (3 capítulos · 15 lições · 3 checkpoints)
  {
    id: 'intermediario-cap-1',
    level: 'intermediario',
    order: 1,
    icon: '🕰️',
    title: 'Tempos Verbais & Modais na Prática',
    subtitle: 'Passado simples, Present Perfect, used to e verbos modais essenciais.',
    lessonIds: ['int-1', 'int-4', 'int-8', 'int-9', 'int-cp1'],
  },
  {
    id: 'intermediario-cap-2',
    level: 'intermediario',
    order: 2,
    icon: '💼',
    title: 'Inglês Profissional, Dados & Reuniões',
    subtitle: 'Reuniões, comparativos, e-mails/follow-ups e métricas de BI.',
    lessonIds: ['int-2', 'int-5', 'int-10', 'int-11', 'int-cp2'],
  },
  {
    id: 'intermediario-cap-3',
    level: 'intermediario',
    order: 3,
    icon: '🚀',
    title: 'Fluidez, Phrasal Verbs & Entrevistas',
    subtitle: 'Phrasal verbs, método STAR, voz passiva, conectores B2 e prova final.',
    lessonIds: ['int-3', 'int-6', 'int-12', 'int-13', 'int-7'],
  },
  {
    id: 'intermediario-cap-4',
    level: 'intermediario',
    order: 4,
    icon: '💬',
    title: 'Vida Real, Opiniões & Narrativas B1–B2',
    subtitle: 'Concordar/discordar, past continuous, condicionais, suporte e gerúndio.',
    lessonIds: ['int-14', 'int-15', 'int-16', 'int-17', 'int-18', 'int-cp4'],
  },
  {
    id: 'intermediario-cap-5',
    level: 'intermediario',
    order: 5,
    icon: '🧑‍💻',
    title: 'Carreira Global, Tech & Colaboração B2',
    subtitle: 'Daily standups, reported speech, modais passados, demos, networking e prova B2.',
    lessonIds: ['int-19', 'int-20', 'int-21', 'int-22', 'int-23', 'int-cp5'],
  },
  // AVANÇADO (2 capítulos · 12 lições · 2 checkpoints)
  {
    id: 'avancado-cap-1',
    level: 'avancado',
    order: 1,
    icon: '🎯',
    title: 'Precisão Gramatical & Armadilhas C1',
    subtitle: 'Falsos cognatos, condicionais mistas, phrasal verbs e collocations.',
    lessonIds: ['adv-1', 'adv-2', 'adv-6', 'adv-7', 'adv-8', 'adv-cp1'],
  },
  {
    id: 'avancado-cap-2',
    level: 'avancado',
    order: 2,
    icon: '⚡',
    title: 'Liderança, Negociação & Tech',
    subtitle: 'Negociação, dados, diplomacia, storytelling e entrevistas técnicas.',
    lessonIds: ['adv-3', 'adv-4', 'adv-9', 'adv-10', 'adv-11', 'adv-5'],
  },
  {
    id: 'avancado-cap-3',
    level: 'avancado',
    order: 3,
    icon: '📊',
    title: 'Precisão Executiva & Argumentação C1',
    subtitle: 'Participle clauses, concessão, feedback difícil, finanças e hedging.',
    lessonIds: ['adv-12', 'adv-13', 'adv-14', 'adv-15', 'adv-16', 'adv-cp3'],
  },
  {
    id: 'avancado-cap-4',
    level: 'avancado',
    order: 4,
    icon: '🏗️',
    title: 'Arquitetura, Produto & Liderança C1',
    subtitle: 'Trade-offs, post-mortems, pitch executivo, system design, RFCs e prova C1.',
    lessonIds: ['adv-17', 'adv-18', 'adv-19', 'adv-20', 'adv-21', 'adv-cp4'],
  },
  // FLUENTE (2 capítulos · 10 lições · 2 checkpoints)
  {
    id: 'fluente-cap-1',
    level: 'fluente',
    order: 1,
    icon: '📜',
    title: 'Retórica, Estilo & Estruturas C2',
    subtitle: 'Inversão enfática, cleft sentences, subjuntivo formal e registro.',
    lessonIds: ['flu-1', 'flu-4', 'flu-6', 'flu-7', 'flu-cp1'],
  },
  {
    id: 'fluente-cap-2',
    level: 'fluente',
    order: 2,
    icon: '👑',
    title: 'Persuasão, Nuance & Improviso',
    subtitle: 'Precisão lexical, persuasão, ironia/subtexto e debates complexos.',
    lessonIds: ['flu-2', 'flu-3', 'flu-8', 'flu-9', 'flu-5'],
  },
  {
    id: 'fluente-cap-3',
    level: 'fluente',
    order: 3,
    icon: '✒️',
    title: 'Estilo, Nuance & Escrita de Alto Nível C2',
    subtitle: 'Fronting, nominalização, verbos precisos, metáforas e painéis.',
    lessonIds: ['flu-10', 'flu-11', 'flu-12', 'flu-13', 'flu-14', 'flu-cp3'],
  },
  {
    id: 'fluente-cap-4',
    level: 'fluente',
    order: 4,
    icon: '🧠',
    title: 'Pensamento Crítico, Ética & Cultura C2',
    subtitle: 'Falácias, ética em IA, humor UK/US, ensaios, improviso e prova C2.',
    lessonIds: ['flu-15', 'flu-16', 'flu-17', 'flu-18', 'flu-19', 'flu-cp4'],
  },
  // NATIVO (2 capítulos · 10 lições · 2 checkpoints)
  {
    id: 'nativo-cap-1',
    level: 'nativo',
    order: 1,
    icon: '🔥',
    title: 'Rua, Cinema & Connected Speech',
    subtitle: 'Gírias reais, fala acelerada, reduções e cultura pop/tech.',
    lessonIds: ['nat-1', 'nat-3', 'nat-6', 'nat-7', 'nat-cp1'],
  },
  {
    id: 'nativo-cap-2',
    level: 'nativo',
    order: 2,
    icon: '🌎',
    title: 'Idioms, Humor & Sotaques do Mundo',
    subtitle: 'Idioms, small talk, US vs UK vs AU e storytelling nativo.',
    lessonIds: ['nat-2', 'nat-4', 'nat-8', 'nat-9', 'nat-5'],
  },
  {
    id: 'nativo-cap-3',
    level: 'nativo',
    order: 3,
    icon: '🎧',
    title: 'Vida Cotidiana, Gírias Atuais & Internet',
    subtitle: 'YouTube/podcasts, phrasal verbs de rua, reações, connected speech II e sarcasmo.',
    lessonIds: ['nat-10', 'nat-11', 'nat-12', 'nat-13', 'nat-14', 'nat-cp3'],
  },
  {
    id: 'nativo-cap-4',
    level: 'nativo',
    order: 4,
    icon: '🏆',
    title: 'Cultura, Storytelling & Domínio Total',
    subtitle: 'Esportes na vida real, gírias regionais, piadas, corporate speak e prova Nativo+.',
    lessonIds: ['nat-15', 'nat-16', 'nat-17', 'nat-18', 'nat-19', 'nat-cp4'],
  },
];

// Capítulos da Fase 2 (A1+A2) entram na ordem pedagógica pelos campos
// `order` fracionários (2.1–2.4 depois do cap. 2; 5.1–5.4 depois do cap. 5),
// sem renumerar capítulos nem lições existentes.
export const CHAPTERS = [...BASE_CHAPTERS, ...PHASE2_CHAPTERS].sort((a, b) => {
  const levelOrder = { iniciante: 1, intermediario: 2, avancado: 3, fluente: 4, nativo: 5 };
  const diff = (levelOrder[a.level] || 99) - (levelOrder[b.level] || 99);
  return diff !== 0 ? diff : a.order - b.order;
});

const LEGACY_CHECKPOINT_IDS = new Set(['beg-10', 'int-7', 'adv-5', 'flu-5', 'nat-5']);
const FINAL_EXAM_IDS = new Set(['beg-cp5', 'int-cp5', 'adv-cp4', 'flu-cp4', 'nat-cp4']);

const lessonChapterMap = new Map();
const lessonSeqOrderMap = new Map();
const levelSeqCounter = {};
for (const ch of CHAPTERS) {
  for (const lid of ch.lessonIds) {
    levelSeqCounter[ch.level] = (levelSeqCounter[ch.level] || 0) + 1;
    lessonChapterMap.set(lid, ch.id);
    lessonSeqOrderMap.set(lid, levelSeqCounter[ch.level]);
  }
}

export const LESSONS = expandLessonsToBusuuScale(
  [...BASE_LESSONS, ...EXTRA_LESSONS, ...CHAPTER_LESSONS_A, ...CHAPTER_LESSONS_B, ...EXPAND_EN_1, ...EXPAND_EN_2, ...PHASE2_LESSONS]
    .map((lesson) => ({
      ...lesson,
      chapterId: lessonChapterMap.get(lesson.id) || null,
      order: lessonSeqOrderMap.get(lesson.id) ?? lesson.order,
      isCheckpoint: Boolean(
        lesson.isCheckpoint || LEGACY_CHECKPOINT_IDS.has(lesson.id) || FINAL_EXAM_IDS.has(lesson.id)
      ),
      isFinalExam: FINAL_EXAM_IDS.has(lesson.id),
    }))
    .sort((a, b) => {
      const orderMap = { iniciante: 1, intermediario: 2, avancado: 3, fluente: 4, nativo: 5 };
      const diff = (orderMap[a.level] || 99) - (orderMap[b.level] || 99);
      return diff !== 0 ? diff : a.order - b.order;
    }),
  'en',
  10
);

export function getStudyPlan(minutes) {
  return STUDY_PLANS.find((p) => p.minutes === Number(minutes)) || STUDY_PLANS[2];
}

export function getLevels(lang = 'en') {
  return lang === 'es' ? LEVELS_ES : LEVELS;
}

export function getLessons(lang = 'en') {
  return lang === 'es' ? LESSONS_ES : LESSONS;
}

export function getChapters(lang = 'en') {
  return lang === 'es' ? CHAPTERS_ES : CHAPTERS;
}

export function getPlacementQuestions(lang = 'en') {
  return lang === 'es' ? PLACEMENT_QUESTIONS_ES : PLACEMENT_QUESTIONS;
}

export function getLevelWorkload(levelId, lang = 'en') {
  const list = getLessonsByLevel(levelId, lang);
  const lessonsCount = list.length;
  const exercisesCount = list.reduce((sum, l) => sum + l.exercises.length, 0);
  const totalMinutes = list.reduce((sum, l) => sum + (l.durationMin || 5), 0);
  const chaptersCount = getChaptersByLevel(levelId, lang).length;
  const checkpointsCount = list.filter((l) => l.isCheckpoint).length;
  return { lessonsCount, exercisesCount, totalMinutes, chaptersCount, checkpointsCount };
}

export function getChaptersByLevel(levelId, lang = 'en') {
  return getChapters(lang).filter((c) => c.level === levelId).sort((a, b) => a.order - b.order);
}

export function getChapterById(chapterId, lang = 'en') {
  return (
    getChapters(lang).find((c) => c.id === chapterId) ||
    CHAPTERS.find((c) => c.id === chapterId) ||
    CHAPTERS_ES.find((c) => c.id === chapterId) ||
    null
  );
}

export function getChapterLessons(chapterId, lang = 'en') {
  const ch = getChapterById(chapterId, lang);
  if (!ch) return [];
  return ch.lessonIds.map((id) => getLessonById(id)).filter(Boolean);
}

export function getTotalCourseStats(lang = 'en') {
  const lvls = getLevels(lang);
  const chs = getChapters(lang);
  const ls = getLessons(lang);
  return {
    levelsCount: lvls.length,
    chaptersCount: chs.length,
    lessonsCount: ls.length,
    exercisesCount: ls.reduce((sum, l) => sum + l.exercises.length, 0),
    checkpointsCount: ls.filter((l) => l.isCheckpoint).length,
  };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Gera dinamicamente uma sessão de reforço (6 exercícios) para qualquer capítulo,
 * misturando exercícios reais do capítulo + remixes de escuta/fala + erros recentes.
 */
export function buildChapterPracticeLesson(chapterId, mistakesLog = [], lang = 'en') {
  const ch = getChapterById(chapterId, lang);
  if (!ch) return null;
  const chLessons = getChapterLessons(chapterId, lang);
  const pool = [];
  for (const l of chLessons) {
    for (const ex of l.exercises) {
      pool.push({ ...ex });
    }
  }

  const picked = [];
  const usedIds = new Set();

  // 1) Tentar incluir até 1 erro aberto relacionado ao capítulo
  const openMistakes = (Array.isArray(mistakesLog) ? mistakesLog : []).filter((m) => !m.resolved && m.fix);
  const chapterLessonTitles = new Set(chLessons.map((l) => `Lição: ${l.title}`));
  const matchingMistakes = openMistakes.filter((m) => chapterLessonTitles.has(m.source));
  for (const m of matchingMistakes.slice(0, 1)) {
    const cleanFix = String(m.fix).trim();
    picked.push({
      id: `prac-mistake-${Date.now()}-${picked.length}`,
      type: 'error-hunt',
      promptPt: 'Revisão do seu caderno de erros! Corrija a frase que você errou antes:',
      wrongSentence: m.wrong || cleanFix,
      answerEn: cleanFix,
      ipa: '',
      translationPt: m.translationPt || cleanFix,
      explanationPt: m.explanationPt || 'Revise esta correção salva automaticamente no seu caderno de erros.',
      vocab: [],
    });
  }

  // 2) Sortear exercícios variados do capítulo
  const shuffled = shuffleArray(pool);
  for (const ex of shuffled) {
    if (picked.length >= 4) break;
    if (usedIds.has(ex.id)) continue;
    usedIds.add(ex.id);
    picked.push({ ...ex, id: `prac-${ex.id}-${Date.now()}` });
  }

  // 3) Adicionar até 2 remixes dinâmicos de escuta/fala usando frases reais do capítulo
  const remixCandidates = shuffleArray(pool.filter((ex) => ex.answerEn && ex.answerEn.length >= 14));
  let toggleSpeak = Math.random() > 0.5;
  for (const src of remixCandidates) {
    if (picked.length >= 6) break;
    const remixType = toggleSpeak ? 'speaking' : 'listening';
    toggleSpeak = !toggleSpeak;
    picked.push({
      id: `prac-remix-${src.id}-${picked.length}-${Date.now()}`,
      type: remixType,
      promptPt:
        remixType === 'speaking'
          ? 'Treino extra de Fala — pronuncie em voz alta com ritmo natural:'
          : 'Treino extra de Escuta — ouça e transcreva exatamente a frase:',
      ...(remixType === 'speaking' ? { targetPhrase: src.answerEn } : { audioText: src.answerEn }),
      answerEn: src.answerEn,
      ipa: src.ipa || '',
      translationPt: src.translationPt || '',
      explanationPt: src.explanationPt || 'Reforço dinâmico do capítulo para fixação ativa.',
      vocab: src.vocab || [],
    });
  }

  return {
    id: `practice-${ch.id}-${Date.now()}`,
    level: ch.level,
    chapterId: ch.id,
    order: 99,
    icon: '⚡',
    title: `Treino Extra — Cap. ${ch.order}: ${ch.title}`,
    xp: 40,
    durationMin: 4,
    isPractice: true,
    isCheckpoint: false,
    grammarGuide: {
      title: `Reforço dinâmico: ${ch.title}`,
      rule: 'Prática rápida sorteada com exercícios variados, escuta/fala e revisão de erros deste capítulo.',
      examples: [],
      brTrap: 'Foque em responder antes de olhar a tradução!',
    },
    exercises: picked,
  };
}

/**
 * Gera dinamicamente uma sessão de Treino Infinito (8 exercícios) para o nível ativo,
 * combinando erros abertos, exercícios variados de todas as lições do nível e remixes de escuta/fala.
 */
export function buildLevelInfinitePractice(levelId, mistakesLog = [], lang = 'en') {
  const levelMeta = getLevelMeta(levelId, lang);
  const lvlLessons = getLessonsByLevel(levelId, lang);
  if (!lvlLessons.length) return null;

  const pool = [];
  for (const l of lvlLessons) {
    for (const ex of l.exercises) {
      pool.push({ ...ex });
    }
  }

  const picked = [];
  const usedIds = new Set();

  // 1) Até 2 erros abertos salvos no caderno de erros
  const openMistakes = (Array.isArray(mistakesLog) ? mistakesLog : []).filter((m) => !m.resolved && m.fix);
  for (const m of shuffleArray(openMistakes).slice(0, 2)) {
    const cleanFix = String(m.fix).trim();
    picked.push({
      id: `inf-mistake-${Date.now()}-${picked.length}`,
      type: 'error-hunt',
      promptPt: 'Revisão adaptativa do seu caderno de erros! Corrija a frase abaixo:',
      wrongSentence: m.wrong || cleanFix,
      answerEn: cleanFix,
      ipa: '',
      translationPt: m.translationPt || cleanFix,
      explanationPt: m.explanationPt || 'Revise esta correção salva automaticamente no seu caderno de erros.',
      vocab: [],
    });
  }

  // 2) Até 4 exercícios distintos sorteados do nível inteiro
  const targetPoolCount = Math.min(picked.length + 4, 6);
  for (const ex of shuffleArray(pool)) {
    if (picked.length >= targetPoolCount) break;
    if (usedIds.has(ex.id)) continue;
    usedIds.add(ex.id);
    picked.push({ ...ex, id: `inf-${ex.id}-${Date.now()}-${picked.length}` });
  }

  // 3) Completar até 8 com remixes dinâmicos de escuta/fala usando frases reais do nível
  const remixCandidates = shuffleArray(pool.filter((ex) => ex.answerEn && ex.answerEn.length >= 12));
  let toggleSpeak = Math.random() > 0.5;
  for (const src of remixCandidates) {
    if (picked.length >= 8) break;
    const remixType = toggleSpeak ? 'speaking' : 'listening';
    toggleSpeak = !toggleSpeak;
    picked.push({
      id: `inf-remix-${src.id}-${picked.length}-${Date.now()}`,
      type: remixType,
      promptPt:
        remixType === 'speaking'
          ? 'Treino Infinito (Fala) — pronuncie em voz alta com ritmo natural:'
          : 'Treino Infinito (Escuta) — ouça e transcreva exatamente a frase:',
      ...(remixType === 'speaking' ? { targetPhrase: src.answerEn } : { audioText: src.answerEn }),
      answerEn: src.answerEn,
      ipa: src.ipa || '',
      translationPt: src.translationPt || '',
      explanationPt: src.explanationPt || 'Reforço dinâmico do nível para fixação ativa.',
      vocab: src.vocab || [],
    });
  }

  return {
    id: `infinite-${lang}-${levelId}-${Date.now()}`,
    level: levelId,
    chapterId: null,
    order: 999,
    icon: '♾️',
    title: `Treino Infinito — ${levelMeta.name} (${levelMeta.cefr})`,
    xp: 55,
    durationMin: 6,
    isPractice: true,
    isInfinite: true,
    isCheckpoint: false,
    grammarGuide: {
      title: `Sessão adaptativa: ${levelMeta.name} (${levelMeta.cefr})`,
      rule: 'Cada clique gera 8 novos exercícios misturando seus erros abertos, desafios variados do nível e remixes de escuta e fala.',
      examples: [],
      brTrap: 'Responda com calma antes de olhar a tradução e repita em voz alta!',
    },
    exercises: picked,
  };
}

export function getLessonsByBand(bandId, lang = 'en') {
  return getLessons(lang).filter((lesson) => bandForLesson(lesson) === bandId);
}

export function getBandProgress(bandId, lang = 'en', completedLessons = {}) {
  const lessons = getLessonsByBand(bandId, lang);
  const done = lessons.filter((l) => Boolean(completedLessons[l.id])).length;
  return {
    bandId,
    done,
    total: lessons.length,
    percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0,
    allLessonsDone: lessons.length > 0 && done === lessons.length,
  };
}

export function auditCourseVocabulary(lang = 'en') {
  return auditVocabulary(getLessons(lang));
}

/**
 * Prova de saída da faixa: cumulativa, nota mínima de 70% para considerar
 * a faixa concluída. Não trava acesso — exploração livre continua aberta.
 */
export function buildBandExitExamLesson(bandId, lang = 'en', attempt = 1) {
  const meta = bandMeta(bandId);
  if (!meta) return null;
  const lessons = getLessonsByBand(bandId, lang);
  const exercises = buildExitExamExercises(lessons, { bandId, attempt, count: 12 });
  if (!exercises.length) return null;
  return {
    id: `exit-exam-${lang}-${bandId.toLowerCase()}-${attempt}-${Date.now()}`,
    level: meta.levelId,
    bandId,
    chapterId: null,
    order: 997,
    icon: '🎓',
    title: `Prova de saída ${bandId} — ${meta.label}`,
    xp: 60,
    durationMin: 10,
    isPractice: true,
    isExitExam: true,
    isCheckpoint: false,
    grammarGuide: {
      title: `Prova de saída ${bandId}`,
      rule: 'Questões cumulativas de toda a faixa, misturando escuta, gramática, vocabulário e montar frases. Nota mínima: 70% para considerar a faixa concluída. No fim você recebe o relatório do que faltou e as lições de reforço.',
      examples: [],
      brTrap: 'Sem consulta à tradução antes de responder: a prova mede o que você já domina de verdade.',
    },
    exercises,
  };
}

function pickRotating(items, seedText) {
  if (!items.length) return null;
  let seed = 0;
  for (const ch of String(seedText)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return items[seed % items.length];
}


function shuffledQuestion(questionPt, correct, distractors) {
  const options = shuffleArray([correct, ...distractors]);
  return { questionPt, options, correctIndex: options.indexOf(correct) };
}

/**
 * Treino completo de habilidades (Fase 1): diálogo ouvido antes de ler,
 * leitura com perguntas, ditado, escrita livre e fala espontânea, gerados
 * a partir do conteúdo real do nível — sem remover nem renumerar lições.
 * Conteúdo futuro pode usar os mesmos tipos direto nas lições.
 */
export function buildCompleteSkillPractice(levelId, lang = 'en') {
  const levelMeta = getLevelMeta(levelId, lang);
  const lessons = getLessonsByLevel(levelId, lang).filter(
    (l) => !l.isCheckpoint && (l.grammarGuide?.examples || []).length >= 2
  );
  if (!lessons.length) return null;
  const todayKey = new Date().toISOString().slice(0, 10);
  const base = pickRotating(lessons, `${lang}-${levelId}-${todayKey}`);
  const otherLessons = lessons.filter((l) => l.id !== base.id);
  const examples = (base.grammarGuide.examples || []).filter((e) => e.en && e.pt);
  const vocabPool = [];
  const seenTerms = new Set();
  for (const ex of base.exercises || []) {
    for (const v of ex.vocab || []) {
      const key = String(v.term || '').toLowerCase();
      if (key && !seenTerms.has(key)) {
        seenTerms.add(key);
        vocabPool.push(v);
      }
    }
  }
  const keywords = vocabPool.slice(0, 3).map((v) => v.term);
  const minWords = levelId === 'iniciante' ? 12 : levelId === 'intermediario' ? 25 : 40;
  const langName = lang === 'es' ? 'espanhol' : 'inglês';
  const stamp = Date.now();
  const exercises = [];

  // 1) Diálogo: ouvir antes de ler o texto.
  const dialogueLines = examples.slice(0, 4).map((e, i) => ({
    speaker: i % 2 === 0 ? 'A' : 'B',
    text: e.en,
    translationPt: e.pt,
  }));
  const dialogueDistractors = otherLessons
    .flatMap((l) => (l.grammarGuide?.examples || []).map((e) => e.pt))
    .filter((pt) => pt && pt !== dialogueLines[1]?.translationPt)
    .slice(0, 2);
  if (dialogueLines.length >= 2 && dialogueDistractors.length >= 2) {
    exercises.push({
      id: `skill-dialogue-${stamp}`,
      type: 'dialogue',
      promptPt: 'Ouça o diálogo inteiro antes de ler o texto. Depois responda:',
      lines: dialogueLines,
      questions: [
        shuffledQuestion('O que a segunda fala do diálogo significa?', dialogueLines[1].translationPt, dialogueDistractors),
      ],
      answerEn: dialogueLines.map((l) => l.text).join(' '),
      ipa: '',
      translationPt: dialogueLines.map((l) => l.translationPt).join(' '),
      explanationPt: `Diálogo montado com frases reais da lição "${base.title}". Ouvir antes de ler treina o ouvido sem depender do texto.`,
      vocab: vocabPool.slice(0, 2),
    });
  }

  // 2) Leitura com perguntas de compreensão.
  const passageSentences = [
    ...examples.map((e) => e.en),
    ...vocabPool.map((v) => v.example).filter(Boolean),
  ].slice(0, 5);
  const readingDistractors = otherLessons
    .flatMap((l) => (l.grammarGuide?.examples || []).map((e) => e.en))
    .filter((s) => s && !passageSentences.includes(s))
    .slice(0, 2);
  if (passageSentences.length >= 3 && readingDistractors.length >= 2 && vocabPool.length) {
    exercises.push({
      id: `skill-reading-${stamp}`,
      type: 'reading',
      promptPt: 'Leia o texto com calma e responda às perguntas de compreensão:',
      passage: passageSentences.join(' '),
      questions: [
        shuffledQuestion('Qual destas frases aparece no texto?', passageSentences[0], readingDistractors),
        shuffledQuestion(
          `No contexto do curso, o que significa "${vocabPool[0].term}"?`,
          vocabPool[0].pt,
          vocabPool.slice(1, 3).map((v) => v.pt)
        ),
      ].filter((q) => q.options.length >= 2),
      answerEn: passageSentences[0],
      ipa: '',
      translationPt: examples[0]?.pt || '',
      explanationPt: 'Leitura de verdade: entender o conjunto, não traduzir palavra por palavra.',
      vocab: vocabPool.slice(0, 3),
    });
  }

  // 3) Ditado: ouvir e escrever exatamente.
  const dictationSentence = examples[examples.length - 1];
  if (dictationSentence) {
    exercises.push({
      id: `skill-dictation-${stamp}`,
      type: 'dictation',
      promptPt: `Ditado: ouça e escreva exatamente o que você ouviu em ${langName}.`,
      audioText: dictationSentence.en,
      answerEn: dictationSentence.en,
      ipa: '',
      translationPt: dictationSentence.pt,
      explanationPt: 'Ditado treina escuta e escrita juntas: cada palavra conta.',
      vocab: [],
    });
  }

  // 4) Escrita livre curta com correção.
  exercises.push({
    id: `skill-writing-${stamp}`,
    type: 'free-writing',
    promptPt: `Escreva um texto curto em ${langName} sobre o tema "${base.title}". Use pelo menos ${minWords} palavras${keywords.length ? ` e tente usar: ${keywords.join(', ')}` : ''}.`,
    minWords,
    keywords,
    answerEn: examples[0]?.en || '',
    ipa: '',
    translationPt: examples[0]?.pt || '',
    explanationPt: 'Escrita livre: produzir frases suas, não só escolher a certa. A correção aponta os ajustes sem inventar nota.',
    vocab: vocabPool.slice(0, 3),
  });

  // 5) Fala espontânea: responder a uma pergunta aberta.
  exercises.push({
    id: `skill-open-speaking-${stamp}`,
    type: 'open-speaking',
    promptPt: `Responda falando em ${langName}, com suas próprias palavras (pelo menos ${minWords} palavras). Se não puder usar o microfone, digite — conta como escrita, sem XP de pronúncia.`,
    questionEn:
      lang === 'es'
        ? `Cuéntame algo de tu vida relacionado con este tema: ${base.title}.`
        : `Tell me something from your real life connected to this topic: ${base.title}.`,
    questionPt: `Conte algo da sua vida real ligado ao tema "${base.title}".`,
    minWords,
    keywords,
    answerEn: examples[1]?.en || examples[0]?.en || '',
    ipa: '',
    translationPt: examples[1]?.pt || examples[0]?.pt || '',
    explanationPt: 'Fala espontânea: responder sem roteiro é o que separa repetir frase de conversar de verdade.',
    vocab: vocabPool.slice(0, 2),
  });

  return {
    id: `skill-practice-${lang}-${levelId}-${stamp}`,
    level: levelId,
    chapterId: base.chapterId || null,
    order: 996,
    icon: '🧭',
    title: `Treino completo — ${levelMeta.name} (${levelMeta.cefr})`,
    xp: 50,
    durationMin: 8,
    isPractice: true,
    isSkillPractice: true,
    isCheckpoint: false,
    grammarGuide: {
      title: 'Diálogo, leitura, ditado, escrita e fala espontânea',
      rule: 'Cinco habilidades no mesmo treino, com conteúdo real do seu nível. Ouça antes de ler, escreva e fale com suas palavras.',
      examples: [],
      brTrap: 'Não traduza palavra por palavra: entenda a ideia e produza a sua frase.',
    },
    exercises,
  };
}

export const PLACEMENT_QUESTIONS = [
  {
    level: 'iniciante',
    promptPt: 'Iniciante (1/12) — Qual frase diz corretamente "Eu tenho 22 anos"?',
    options: ['I have 22 years.', 'I am 22 years old.', 'I has 22 years.', 'I is 22 old.'],
    correctIndex: 1,
    answerEn: 'I am 22 years old.',
    translationPt: 'Eu tenho 22 anos.',
  },
  {
    level: 'iniciante',
    isListening: true,
    audioText: 'Where are you from?',
    promptPt: 'Iniciante (Escuta · 2/12) — Ouça o áudio e escolha o que significa:',
    options: ['Onde você trabalha?', 'De onde você é?', 'Quantos anos você tem?', 'Que horas são?'],
    correctIndex: 1,
    answerEn: 'Where are you from?',
    translationPt: 'De onde você é?',
  },
  {
    level: 'iniciante',
    promptPt: 'Iniciante (3/12) — Como pedir café com educação?',
    options: ['Give me coffee now.', 'Can I have a coffee, please?', 'I am take a coffee.', 'Want coffee please.'],
    correctIndex: 1,
    answerEn: 'Can I have a coffee, please?',
    translationPt: 'Posso pedir um café, por favor?',
  },
  {
    level: 'intermediario',
    promptPt: 'Intermediário (4/12) — Complete: "I didn’t ___ to the office yesterday."',
    options: ['went', 'gone', 'go', 'going'],
    correctIndex: 2,
    answerEn: "I didn't go to the office yesterday.",
    translationPt: 'Eu não fui para o escritório ontem.',
  },
  {
    level: 'intermediario',
    isListening: true,
    audioText: 'Breakfast is included in the rate.',
    promptPt: 'Intermediário (Escuta · 5/12) — Ouça o áudio e escolha o que quer dizer:',
    options: ['O café da manhã é pago à parte.', 'O café da manhã está incluído na diária.', 'O checkout termina ao meio-dia.', 'O Wi-Fi está incluído no quarto.'],
    correctIndex: 1,
    answerEn: 'Breakfast is included in the rate.',
    translationPt: 'O café da manhã está incluído na diária.',
  },
  {
    level: 'intermediario',
    promptPt: 'Intermediário (6/12) — Qual frase usa Present Perfect corretamente?',
    options: ['I have worked here since three years.', 'I have worked here for three years.', 'I work here since 2023.', 'I am worked here for three years.'],
    correctIndex: 1,
    answerEn: 'I have worked here for three years.',
    translationPt: 'Eu trabalho aqui há três anos.',
  },
  {
    level: 'avancado',
    promptPt: 'Avançado (7/12) — Qual frase NÃO tem falso cognato?',
    options: [
      'Actually I live in Lisbon and pretend to move.',
      'Currently I live in Lisbon and intend to move.',
      'I will talk to my parents (tios) tonight.',
      'I lost my flight because of traffic.',
    ],
    correctIndex: 1,
    answerEn: 'Currently I live in Lisbon and intend to move.',
    translationPt: 'Atualmente moro em Lisboa e pretendo me mudar.',
  },
  {
    level: 'avancado',
    isListening: true,
    audioText: 'Assuming zero churn is a bold assumption.',
    promptPt: 'Avançado (Escuta · 8/12) — Ouça o áudio e escolha o que significa:',
    options: ['Manter cancelamento zero é garantido.', 'Assumir cancelamento zero é uma suposição arriscada.', 'O orçamento foi aprovado hoje.', 'Reduzir custos exige tempo.'],
    correctIndex: 1,
    answerEn: 'Assuming zero churn is a bold assumption.',
    translationPt: 'Assumir zero cancelamento é uma suposição ousada/arriscada.',
  },
  {
    level: 'avancado',
    promptPt: 'Avançado (9/12) — Escolha a frase correta com "despite":',
    options: ['Despite of the rain, we shipped.', 'Despite the rain, we shipped on time.', 'Despite it rained, we shipped.', 'In despite the rain, we shipped.'],
    correctIndex: 1,
    answerEn: 'Despite the rain, we shipped on time.',
    translationPt: 'Apesar da chuva, entregamos no prazo.',
  },
  {
    level: 'fluente',
    promptPt: 'Fluente (10/12) — Escolha a inversão gramaticalmente correta:',
    options: [
      'Not only he arrived late, but he forgot the deck.',
      'Not only did he arrive late, but he also forgot the deck.',
      'Never I have seen such progress.',
      'Seldom she agrees with the proposal.',
    ],
    correctIndex: 1,
    answerEn: 'Not only did he arrive late, but he also forgot the deck.',
    translationPt: 'Ele não só chegou atrasado, como também esqueceu a apresentação.',
  },
  {
    level: 'fluente',
    promptPt: 'Fluente (11/12) — Qual alternativa expressa arrependimento sobre o passado?',
    options: ['I wish I spoke up.', 'I wish I had spoken up.', 'I hope I speak up.', 'If I speak up tomorrow.'],
    correctIndex: 1,
    answerEn: 'I wish I had spoken up.',
    translationPt: 'Quem dera eu tivesse falado o que pensava.',
  },
  {
    level: 'nativo',
    promptPt: 'Nativo (12/12) — Se alguém diz "Long story short, we pulled it off!", significa:',
    options: [
      'A história demorou demais e desistimos.',
      'Resumindo, conseguimos dar conta mesmo sendo difícil!',
      'Perdemos o prazo por causa do trânsito.',
      'Ficou curto demais para publicar.',
    ],
    correctIndex: 1,
    answerEn: 'Long story short, we pulled it off!',
    translationPt: 'Resumindo a história, conseguimos realizar (mesmo difícil)!',
  },
];

export function classifyMistakeCategory(m) {
  const txt = `${m?.wrong || ''} ${m?.fix || ''} ${m?.explanationPt || ''}`.toLowerCase();
  if (/preposi|\bin\b|\bon\b|\bat\b|\bpor\b|\bpara\b|depend|afraid|focus/.test(txt)) return 'Preposições';
  if (/cognat|actually|pretend|embaraz|propina|largo|vaso|exit|éxito|suceso/.test(txt)) return 'Falsos Cognatos';
  if (/passad|past|did|went|perfect|subjunt|futuro|indefinid|imperfect|tense|verbo|ser\/estar/.test(txt)) return 'Verbos & Tempos';
  if (/pron|sotaque|idade|have \d|years old|gustar|muy|mucho|auxiliar|concord/.test(txt)) return 'Estrutura & Vícios';
  return 'Vocabulário & Expressão';
}

export function buildWeaknessDrillLesson(mistakesLog = [], lang = 'en') {
  const open = (Array.isArray(mistakesLog) ? mistakesLog : []).filter(
    (m) => (m.lang || 'en') === lang && !m.resolved && m.fix
  );
  if (open.length === 0) {
    return buildLevelInfinitePractice('iniciante', [], lang);
  }
  const picked = [];
  for (const m of open.slice(0, 6)) {
    const cleanFix = String(m.fix).trim();
    picked.push({
      id: `weak-${m.id || picked.length}-${Date.now()}`,
      type: 'error-hunt',
      promptPt: `Treino cirúrgico (${classifyMistakeCategory(m)}) — corrija esta frase:`,
      wrongSentence: m.wrong || cleanFix,
      answerEn: cleanFix,
      ipa: '',
      translationPt: m.translationPt || cleanFix,
      explanationPt: m.explanationPt || 'Reforce este ponto para eliminar o erro definitivamente.',
      vocab: [],
    });
  }
  return {
    id: `weakness-drill-${lang}-${Date.now()}`,
    level: 'iniciante',
    chapterId: null,
    order: 998,
    icon: '🎯',
    title: 'Treino Cirúrgico — Pontos Fracos',
    xp: 60,
    durationMin: 5,
    isPractice: true,
    isWeaknessDrill: true,
    isCheckpoint: false,
    grammarGuide: {
      title: 'Foco nos seus erros mais frequentes',
      rule: 'Esta sessão reúne diretamente as frases que você errou na Trilha ou no Chat IA para fixação imediata.',
      examples: [],
      brTrap: 'Digite a frase correta inteira sem espiar — a prática ativa elimina o vício!',
    },
    exercises: picked,
  };
}

export function getLevelMeta(levelId, lang = 'en') {
  const list = getLevels(lang);
  return list.find((l) => l.id === levelId) || list[0];
}

export function getLessonsByLevel(levelId, lang = 'en') {
  return getLessons(lang).filter((l) => l.level === levelId).sort((a, b) => a.order - b.order);
}

export function getLessonById(lessonId) {
  return LESSONS.find((l) => l.id === lessonId) || LESSONS_ES.find((l) => l.id === lessonId) || null;
}

export function getAllVocabItems(lang = 'en') {
  const items = [];
  const seen = new Set();
  for (const lesson of getLessons(lang)) {
    for (const ex of lesson.exercises) {
      for (const v of ex.vocab || []) {
        const key = `${lang}:${v.term.toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          items.push({
            id: `v-${lang}-${v.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            term: v.term,
            pt: v.pt,
            example: v.example,
            level: lesson.level,
            band: bandForLesson(lesson),
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            lang,
          });
        }
      }
    }
  }
  return items;
}
