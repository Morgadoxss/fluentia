/**
 * Assistente bilíngue PT-BR ↔ EN / ES para conversa direta e prática.
 * Regras:
 * 1. Quando o aluno diz em português que não entendeu / pediu tradução / pediu explicação:
 *    responde IMEDIATAMENTE em português do Brasil, explica a última frase com calma,
 *    sem pressionar a falar inglês/espanhol e sem marcar erro.
 * 2. Quando o aluno pergunta "como fala / como se diz / como escreve X?":
 *    ensina de forma direta em português com exemplo curto no idioma alvo.
 * 3. Quando o aluno conversa normalmente em português:
 *    responde naturalmente no idioma alvo (EN ou ES) sobre o mesmo tema, já com
 *    a tradução em português visível logo abaixo e uma dica leve (zero bronca / zero erro!).
 * 4. Quando o aluno escreve em inglês ou espanhol:
 *    retorna { handled: false } para seguir a análise gramatical real e honesta.
 */

const CONFUSION_REGEX =
  /\b(n[ãa]o\s+entendi|entendi\s+nada|n[ãa]o\s+compreendi|n[ãa]o\s+peguei|o\s+que\s+(?:voc[êe]|vc|tu)\s+disse|o\s+que\s+significa|o\s+que\s+quer\s+dizer|traduz(?:ir|a|e)?|tradu[çc][ãa]o|fala\s+em\s+portugu[êe]s|em\s+portugu[êe]s|pode\s+repetir|repete|mais\s+devagar|como\s+assim|me\s+ajuda|t[ôo]\s+perdido|estou\s+perdido|t[ôo]\s+perdida|explica(?:r)?\s+(?:melhor|isso|de\s+novo)?|n[ãa]o\s+sei\s+o\s+que\s+responder|n[ãa]o\s+sei\s+responder|n[ãa]o\s+consegui\s+entender|fala\s+mais\s+simples|mais\s+f[áa]cil)\b/i;

const HOW_TO_SAY_REGEX =
  /\b(?:como\s+(?:se\s+diz|se\s+fala|fala|digo|escreve|posso\s+dizer|dizer)|qual\s+[eé]\s+(?:a\s+tradu[çc][ãa]o\s+de|em\s+(?:ingl[êe]s|espanhol)))\s+["'“”]?([^?"'“”]+?)["'“”]?\s*(?:\s+em\s+(?:ingl[êe]s|espanhol))?\s*\??$/i;

const WHAT_MEANS_REGEX =
  /\bo\s+que\s+(?:significa|quer\s+dizer)\s+["'“”]?([^?"'“”]+?)["'“”]?\s*\??$/i;

const PT_STRONG_WORDS =
  /\b(oi|ol[áa]|e\s*a[íi]|tudo\s+bem|beleza|valeu|obrigad[oa]|desculp[ae]|bom\s+dia|boa\s+tarde|boa\s+noite|eu|voc[êe]|vc|n[ãa]o|sim|quero|queria|preciso|estou|t[ôo]|fui|vou|vamos|trabalhei|trabalho|trabalhando|hoje|ontem|amanh[ãa]|semana|m[êe]s|muito|pouco|tamb[ée]m|legal|massa|dahora|cansad[oa]|animad[oa]|feliz|triste|gosto|adoro|prefiro|filme|filmes|s[ée]rie|s[ée]ries|m[úu]sica|viagem|viajar|comida|caf[ée]|almo[çc]o|jantar|academia|treino|futebol|jogo|jogar|estudar|aprender|ingl[êe]s|espanhol|fam[íi]lia|amigo|amigos|namorad[oa]|esposa|marido|filho|filha|casa|carro|dinheiro|sal[áa]rio|chefe|reuni[ãa]o|entrevista|projeto|dormir|acordei|descansar|fim\s+de\s+semana|final\s+de\s+semana|então|entao|porque|mas|quando|onde|qual|quem|acho|penso|quase|sempre|nunca|agora|depois|antes|ajuda|entendi|compreendi)\b/gi;

const PT_DIACRITIC_REGEX = /[ãõçê]/i;

const EN_ONLY_HINTS =
  /\b(the|and|with|have|has|had|this|that|what|where|when|would|could|should|really|about|because|yesterday|tomorrow|morning|coffee|please|thanks|thank|going|working|want|need|like|love|agree|think|know|don't|i'm|you're|it's|we're|they're|can't|won't|didn't)\b/gi;

const ES_ONLY_HINTS =
  /\b(el|la|los|las|estoy|quiero|necesito|puedo|gracias|hola|buenos|días|muy|pero|porque|también|mañana|ayer|café|trabajo|gusta|hablar|aprender|español|tengo|voy|estás|usted|nosotros|vosotros)\b/gi;

// Dicionário direto para "o que significa X?"
const MEANING_DICT_EN = {
  hello: 'olá / oi',
  hi: 'oi',
  hey: 'oi / e aí (informal)',
  'how are you': 'como você está / tudo bem?',
  "how's it going": 'como estão as coisas / e aí?',
  'what about you': 'e você?',
  'how about you': 'e quanto a você / e você?',
  'nice to meet you': 'prazer em te conhecer',
  please: 'por favor',
  thanks: 'obrigado / valeu',
  'thank you': 'muito obrigado',
  sorry: 'desculpa',
  'excuse me': 'com licença',
  'no problem': 'sem problema',
  'got it': 'entendi / anotado',
  'makes sense': 'faz sentido',
  'sounds good': 'parece ótimo / fechado',
  'take your time': 'sem pressa / no seu tempo',
  'by the way': 'aliás / a propósito',
  usually: 'normalmente / geralmente',
  actually: 'na verdade',
  already: 'já',
  almost: 'quase',
  maybe: 'talvez',
  always: 'sempre',
  never: 'nunca',
  sometimes: 'às vezes',
  today: 'hoje',
  yesterday: 'ontem',
  tomorrow: 'amanhã',
  weekend: 'fim de semana',
  routine: 'rotina',
  work: 'trabalho / trabalhar',
  meeting: 'reunião',
  deadline: 'prazo final',
  schedule: 'agenda / cronograma',
  busy: 'ocupado',
  tired: 'cansado',
  excited: 'animado',
  free: 'livre / grátis',
  movies: 'filmes',
  movie: 'filme',
  music: 'música',
  travel: 'viajar / viagem',
  trip: 'viagem',
  coffee: 'café',
  breakfast: 'café da manhã',
  lunch: 'almoço',
  dinner: 'jantar',
  gym: 'academia',
  workout: 'treino',
  sleep: 'dormir',
  rest: 'descansar',
  practice: 'praticar',
  learn: 'aprender',
  speak: 'falar',
  understand: 'entender',
  repeat: 'repetir',
  slowly: 'devagar',
  anything: 'qualquer coisa / nada (em negativas)',
  something: 'alguma coisa',
  everything: 'tudo',
  nothing: 'nada',
  because: 'porque',
  though: 'porém / embora',
  still: 'ainda',
  yet: 'ainda (em frases negativas/perguntas)',
  enough: 'suficiente',
  really: 'realmente / muito',
  pretty: 'bem / muito (informal) ou bonito',
  cool: 'legal / tranquilo',
  awesome: 'incrível / show',
  fair: 'justo',
  hangout: 'sair / curtir com amigos',
  'hang out': 'sair / passar um tempo',
  'catch up': 'colocar o papo em dia',
  'no worries': 'fica tranquilo / sem estresse',
  'take care': 'se cuida',
  'tell me more': 'me conta mais',
  "what's on your mind": 'o que você tem em mente / no que está pensando?',
  "how was your day": 'como foi o seu dia?',
  "what do you do": 'com o que você trabalha / o que você faz?',
};

const MEANING_DICT_ES = {
  hola: 'oi / olá',
  'qué tal': 'e aí / tudo bem?',
  gracias: 'obrigado',
  'por favor': 'por favor',
  perdón: 'desculpa',
  'lo siento': 'sinto muito / desculpa',
  'no pasa nada': 'não tem problema / tranquilo',
  claro: 'claro / com certeza',
  vale: 'beleza / combinado (Espanha)',
  bueno: 'bom / bem',
  entonces: 'então',
  siempre: 'sempre',
  nunca: 'nunca',
  ahora: 'agora',
  mañana: 'amanhã (ou manhã)',
  ayer: 'ontem',
  hoy: 'hoje',
  trabajo: 'trabalho',
  despacio: 'devagar',
  repetir: 'repetir',
  entender: 'entender',
  aprender: 'aprender',
  hablar: 'falar',
  película: 'filme',
  comida: 'comida',
  café: 'café',
  viajar: 'viajar',
  cansado: 'cansado',
  descansar: 'descansar',
};

// Guia prático PT -> EN / ES para "como fala X?"
const PHRASEBOOK = [
  { match: /^(oi|ol[áa]|e\s*a[íi])$/i, en: 'Hi! / Hey!', es: '¡Hola! / ¿Qué tal?', exEn: 'Hey! How is it going?', exEs: '¡Hola! ¿Cómo estás?' },
  { match: /^tudo\s+bem\??$/i, en: 'How are you? / Are you good?', es: '¿Todo bien? / ¿Qué tal?', exEn: "Hey, how are you doing today?", exEs: 'Hola, ¿todo bien hoy?' },
  { match: /^(obrigad[oa]|muito\s+obrigad[oa]|valeu)$/i, en: 'Thank you! / Thanks!', es: '¡Gracias! / ¡Muchas gracias!', exEn: 'Thank you so much for your help.', exEs: 'Muchas gracias por tu ayuda.' },
  { match: /^de\s+nada$/i, en: "You're welcome! / No problem!", es: '¡De nada! / ¡No hay de qué!', exEn: "You're welcome, anytime!", exEs: 'De nada, cuando quieras.' },
  { match: /^(por\s+favor|pfv)$/i, en: 'Please', es: 'Por favor', exEn: 'Could you help me, please?', exEs: '¿Puedes ayudarme, por favor?' },
  { match: /^(desculp[ae]|foi\s+mal)$/i, en: "Sorry / My bad (informal)", es: 'Perdón / Lo siento', exEn: "Sorry, I didn't hear you clearly.", exEs: 'Perdón, no te escuché bien.' },
  { match: /^com\s+licen[çc]a$/i, en: 'Excuse me', es: 'Con permiso / Disculpa', exEn: 'Excuse me, where is the bathroom?', exEs: 'Disculpa, ¿dónde está el baño?' },
  { match: /^n[ãa]o\s+entendi$/i, en: "I didn't understand / I didn't catch that", es: 'No entendí / No comprendí', exEn: "Sorry, I didn't catch that. Could you repeat?", exEs: 'Perdón, no entendí. ¿Puedes repetir?' },
  { match: /^pode\s+repetir\??$/i, en: 'Could you repeat that?', es: '¿Puedes repetir eso?', exEn: 'Could you repeat that a bit slower?', exEs: '¿Puedes repetir eso más despacio?' },
  { match: /^mais\s+devagar$/i, en: 'Slower / More slowly', es: 'Más despacio', exEn: 'Please speak more slowly.', exEs: 'Por favor, habla más despacio.' },
  { match: /^(bom\s+dia)$/i, en: 'Good morning', es: 'Buenos días', exEn: 'Good morning! Ready for today?', exEs: '¡Buenos días! ¿Listo para hoy?' },
  { match: /^(boa\s+tarde)$/i, en: 'Good afternoon', es: 'Buenas tardes', exEn: 'Good afternoon, nice to talk to you.', exEs: 'Buenas tardes, qué gusto hablar contigo.' },
  { match: /^(boa\s+noite)$/i, en: 'Good evening (ao chegar) / Good night (ao despedir)', es: 'Buenas noches', exEn: 'Good night! Sleep well.', exEs: '¡Buenas noches! Que descanses.' },
  { match: /^(tchau|at[ée]\s+mais|at[ée]\s+logo)$/i, en: 'Bye! / See you later!', es: '¡Chau! / ¡Hasta luego!', exEn: 'See you later! Have a great day.', exEs: '¡Hasta luego! Que tengas un buen día.' },
  { match: /^eu\s+quero(\s+um|\s+uma)?$/i, en: "I want... / I'd like... (mais educado)", es: 'Quiero... / Me gustaría...', exEn: "I'd like a coffee, please.", exEs: 'Me gustaría un café, por favor.' },
  { match: /^quanto\s+custa\??$/i, en: 'How much is it? / How much does it cost?', es: '¿Cuánto cuesta?', exEn: 'Excuse me, how much is this coffee?', exEs: 'Disculpa, ¿cuánto cuesta este café?' },
  { match: /^a\s+conta/i, en: 'The check (EUA) / The bill (Reino Unido)', es: 'La cuenta', exEn: 'Can we have the check, please?', exEs: '¿Nos traes la cuenta, por favor?' },
  { match: /^onde\s+fica/i, en: 'Where is...?', es: '¿Dónde está / queda...?', exEn: 'Where is the nearest subway station?', exEs: '¿Dónde está la estación de metro más cercana?' },
  { match: /^estou\s+cansad[oa]|t[ôo]\s+cansad[oa]$/i, en: "I'm tired", es: 'Estoy cansado/a', exEn: "I'm really tired after work today.", exEs: 'Estoy muy cansado después del trabajo.' },
  { match: /^estou\s+com\s+fome|t[ôo]\s+com\s+fome$/i, en: "I'm hungry", es: 'Tengo hambre', exEn: "I'm hungry, let's grab lunch.", exEs: 'Tengo hambre, vamos a almorzar.' },
  { match: /^estou\s+com\s+sede|t[ôo]\s+com\s+sede$/i, en: "I'm thirsty", es: 'Tengo sed', exEn: "I'm thirsty. Can I get some water?", exEs: 'Tengo sed. ¿Me das agua?' },
  { match: /^trabalhar|trabalho$/i, en: 'Work (verbo e substantivo) / Job (emprego)', es: 'Trabajar / Trabajo', exEn: 'I work from home every day.', exEs: 'Trabajo desde casa todos los días.' },
  { match: /^reuni[ãa]o$/i, en: 'Meeting', es: 'Reunión', exEn: 'I have a quick meeting at 10 AM.', exEs: 'Tengo una reunión rápida a las 10.' },
  { match: /^entrevista$/i, en: 'Interview', es: 'Entrevista', exEn: 'I have a job interview tomorrow.', exEs: 'Tengo una entrevista de trabajo mañana.' },
  { match: /^academia$/i, en: 'Gym', es: 'Gimnasio', exEn: 'I go to the gym after work.', exEs: 'Voy al gimnasio después del trabajo.' },
  { match: /^caf[ée]$/i, en: 'Coffee', es: 'Café', exEn: 'I need a cup of coffee this morning.', exEs: 'Necesito una taza de café esta mañana.' },
  { match: /^[áa]gua$/i, en: 'Water', es: 'Agua', exEn: 'A glass of water, please.', exEs: 'Un vaso de agua, por favor.' },
  { match: /^ajuda|me\s+ajuda$/i, en: 'Help / Help me', es: 'Ayuda / Ayúdame', exEn: 'Can you help me with this?', exEs: '¿Puedes ayudarme con esto?' },
  { match: /^saudade/i, en: 'I miss you / I miss it (não existe um substantivo igual)', es: 'Te extraño / Echo de menos', exEn: 'I really miss my friends.', exEs: 'Extraño mucho a mis amigos.' },
  { match: /^concordo$/i, en: 'I agree (nunca "I am agree")', es: 'Estoy de acuerdo', exEn: 'I totally agree with you.', exEs: 'Estoy totalmente de acuerdo contigo.' },
  { match: /^depende$/i, en: 'It depends', es: 'Depende', exEn: 'It depends on the schedule.', exEs: 'Depende del horario.' },
  { match: /^talvez$/i, en: 'Maybe / Perhaps', es: 'Tal vez / Quizás', exEn: 'Maybe we can talk tomorrow.', exEs: 'Tal vez podemos hablar mañana.' },
  { match: /^fim\s+de\s+semana|final\s+de\s+semana$/i, en: 'Weekend', es: 'Fin de semana', exEn: 'What are your plans for the weekend?', exEs: '¿Cuáles son tus planes para el fin de semana?' },
];

// Tópicos para conversa natural quando o usuário fala em português
const PT_TOPICS = [
  {
    id: 'greeting',
    match: /\b(oi|ol[áa]|e\s*a[íi]|tudo\s+bem|como\s+vai|bom\s+dia|boa\s+tarde|boa\s+noite)\b/i,
    en: {
      reply: "Hey! I'm doing great, thanks for asking. How has your day been so far?",
      pt: 'Oi! Estou ótimo, obrigado por perguntar. Como tem sido o seu dia até agora?',
      bridge: '"Oi, tudo bem?" → "Hi, how are you?"',
      suggestions: ['Meu dia está sendo corrido', 'Hoje está bem tranquilo', 'Não entendi, explica em português'],
    },
    es: {
      reply: '¡Hola! Todo muy bien, gracias por preguntar. ¿Cómo va tu día hasta ahora?',
      pt: 'Oi! Tudo muito bem, obrigado por perguntar. Como está indo o seu dia até agora?',
      bridge: '"Oi, tudo bem?" → "¡Hola! ¿Todo bien?"',
      suggestions: ['Meu dia está corrido', 'Hoje está tranquilo', 'Não entendi, explica em português'],
    },
  },
  {
    id: 'work',
    match: /\b(trabalh\w*|emprego|chefe|empresa|escrit[óo]rio|reuni[ãa]o|entrevista|projeto|sal[áa]rio|carreira|vaga|home\s*office|remoto)\b/i,
    en: {
      reply: "Sounds like a busy work day! What kind of project or task are you focusing on right now?",
      pt: 'Parece um dia cheio no trabalho! Em que tipo de projeto ou tarefa você está focado agora?',
      bridge: '"Trabalhei muito hoje" → "I worked a lot today."',
      suggestions: ['Estou focado em um projeto novo', 'Tive muitas reuniões hoje', 'Como fala "prazo" em inglês?'],
    },
    es: {
      reply: '¡Suena a un día intenso de trabajo! ¿En qué tipo de proyecto o tarea te estás enfocando ahora?',
      pt: 'Parece um dia intenso no trabalho! Em que tipo de projeto ou tarefa você está focado agora?',
      bridge: '"Trabalhei muito hoje" → "Trabajé mucho hoy."',
      suggestions: ['Estou num projeto novo', 'Tive várias reuniões', 'Como fala "prazo" em espanhol?'],
    },
  },
  {
    id: 'tired',
    match: /\b(cansad[oa]|sono|dormi\w*|exaust[oa]|estressad[oa]|corrido|puxado|pregui[çc]a)\b/i,
    en: {
      reply: "I get that! Some days really take a lot of energy. Are you able to rest a bit tonight?",
      pt: 'Te entendo! Alguns dias realmente puxam muita energia. Você vai conseguir descansar um pouco hoje à noite?',
      bridge: '"Estou muito cansado" → "I\'m really tired."',
      suggestions: ['Sim, quero descansar e ver série', 'Ainda tenho coisas para fazer', 'Pode repetir mais devagar?'],
    },
    es: {
      reply: '¡Te entiendo! Algunos días gastan mucha energía. ¿Podrás descansar un poco esta noche?',
      pt: 'Te entendo! Alguns dias gastam muita energia. Você vai conseguir descansar um pouco esta noite?',
      bridge: '"Estou muito cansado" → "Estoy muy cansado."',
      suggestions: ['Quero descansar e ver série', 'Ainda tenho tarefas', 'Não entendi'],
    },
  },
  {
    id: 'travel',
    match: /\b(viag\w*|viaj\w*|aeroporto|voo|hotel|praia|f[ée]rias|pa[íi]s|exterior|europa|eua|estados\s+unidos|londres|madrid)\b/i,
    en: {
      reply: "Traveling is awesome! If you could pick any place to visit next, where would you go?",
      pt: 'Viajar é incrível! Se você pudesse escolher qualquer lugar para visitar, para onde iria?',
      bridge: '"Quero viajar" → "I want to travel."',
      suggestions: ['Quero conhecer os Estados Unidos', 'Prefiro ir para a praia', 'Como fala "mala" em inglês?'],
    },
    es: {
      reply: '¡Viajar es genial! Si pudieras elegir cualquier lugar para visitar, ¿adónde irías?',
      pt: 'Viajar é demais! Se você pudesse escolher qualquer lugar para visitar, para onde iria?',
      bridge: '"Quero viajar" → "Quiero viajar."',
      suggestions: ['Quero conhecer a Espanha', 'Prefiro praia', 'Não entendi'],
    },
  },
  {
    id: 'food',
    match: /\b(comi\w*|comida|caf[ée]|almo[çc]\w*|jant\w*|fome|pizza|hamb[úu]rguer|restaurante|cozinh\w*|doce|cerveja|ch[áa])\b/i,
    en: {
      reply: "Nice, that sounds tasty! Do you usually enjoy cooking at home or ordering food?",
      pt: 'Legal, parece gostoso! Você costuma gostar de cozinhar em casa ou pedir comida?',
      bridge: '"Estou com fome" → "I\'m hungry."',
      suggestions: ['Prefiro pedir comida', 'Gosto de cozinhar no fim de semana', 'Como fala "a conta" em inglês?'],
    },
    es: {
      reply: '¡Qué rico suena eso! ¿Normalmente prefieres cocinar en casa o pedir comida?',
      pt: 'Que gostoso isso! Normalmente você prefere cozinhar em casa ou pedir comida?',
      bridge: '"Estou com fome" → "Tengo hambre."',
      suggestions: ['Prefiro pedir comida', 'Gosto de cozinhar', 'Não entendi'],
    },
  },
  {
    id: 'media',
    match: /\b(film\w*|s[ée]rie\w*|m[úu]sica\w*|show|netflix|youtube|jogo\w*|jogar|videogame|livro\w*|assist\w*)\b/i,
    en: {
      reply: "Oh, nice! What have you been watching, playing, or listening to lately that you really enjoyed?",
      pt: 'Ah, que legal! O que você anda assistindo, jogando ou ouvindo ultimamente que curtiu bastante?',
      bridge: '"Gosto de assistir filmes" → "I like watching movies."',
      suggestions: ['Estou assistindo uma série muito boa', 'Curto jogar no tempo livre', 'Como fala "lenda" em inglês?'],
    },
    es: {
      reply: '¡Qué buena onda! ¿Qué has estado viendo, jugando o escuchando últimamente que te gustó mucho?',
      pt: 'Que legal! O que você tem assistido, jogado ou ouvido ultimamente que curtiu muito?',
      bridge: '"Gosto de ver séries" → "Me gusta ver series."',
      suggestions: ['Estou vendo uma série boa', 'Gosto de jogar', 'Não entendi'],
    },
  },
  {
    id: 'study',
    match: /\b(estud\w*|aprend\w*|ingl[êe]s|espanhol|pratic\w*|flu[êe]nc\w*|aula\w*|curso|li[çc][ãa]o|dif[íi]cil|f[áa]cil|medo|travar)\b/i,
    en: {
      reply: "You're doing the exact right thing by practicing a little every day. What feels hardest for you right now — speaking, listening, or vocabulary?",
      pt: 'Você está fazendo certinho praticando um pouco todo dia. O que parece mais difícil para você agora — falar, ouvir ou vocabulário?',
      bridge: '"Quero aprender inglês" → "I want to learn English."',
      suggestions: ['O mais difícil é entender falando rápido', 'Quero destravar a fala', 'Não entendi, explica em português'],
    },
    es: {
      reply: 'Vas muy bien practicando un poco cada día. ¿Qué te resulta más difícil ahora: hablar, escuchar o vocabulario?',
      pt: 'Você está indo muito bem praticando um pouco todo dia. O que está mais difícil agora: falar, ouvir ou vocabulário?',
      bridge: '"Quero aprender espanhol" → "Quiero aprender español."',
      suggestions: ['Mais difícil é ouvir rápido', 'Quero falar melhor', 'Não entendi'],
    },
  },
  {
    id: 'fitness',
    match: /\b(academia|trein\w*|corr\w*|caminh\w*|futebol|esporte\w*|muscula[çc][ãa]o|sa[úu]de|nata[çc][ãa]o)\b/i,
    en: {
      reply: "That's awesome discipline! How many days a week do you usually work out?",
      pt: 'Que disciplina top! Quantos dias por semana você costuma treinar?',
      bridge: '"Vou para a academia" → "I go to the gym."',
      suggestions: ['Treino umas 4 vezes por semana', 'Estou começando agora', 'Não entendi'],
    },
    es: {
      reply: '¡Qué buena disciplina! ¿Cuántos días a la semana sueles entrenar?',
      pt: 'Que disciplina boa! Quantos dias por semana você costuma treinar?',
      bridge: '"Vou treinar hoje" → "Voy a entrenar hoy."',
      suggestions: ['Treino 4 vezes por semana', 'Estou começando agora', 'Não entendi'],
    },
  },
  {
    id: 'weekend',
    match: /\b(fim\s+de\s+semana|final\s+de\s+semana|s[áa]bado|domingo|sexta|feriado|plano\w*|sair|festa|churrasco|amig\w*|fam[íi]lia)\b/i,
    en: {
      reply: "Sounds fun! Do you have any plans for this weekend, or are you just going to chill at home?",
      pt: 'Parece divertido! Você tem planos para este fim de semana ou só vai relaxar em casa?',
      bridge: '"Vou sair com amigos" → "I\'m going out with friends."',
      suggestions: ['Vou relaxar em casa', 'Vou encontrar amigos', 'Não entendi'],
    },
    es: {
      reply: '¡Suena divertido! ¿Tienes planes para este fin de semana o vas a descansar en casa?',
      pt: 'Parece divertido! Você tem planos para este fim de semana ou vai descansar em casa?',
      bridge: '"Vou sair com amigos" → "Voy a salir con amigos."',
      suggestions: ['Vou ficar em casa', 'Vou ver amigos', 'Não entendi'],
    },
  },
  {
    id: 'thanks',
    match: /\b(obrigad[oa]|valeu|brigado|tmj|beleza|show|massa|legal|perfeito|entendi|agora\s+entendi|ah\s+entendi|t[áa]\s+bom|ok)\b/i,
    en: {
      reply: "Awesome! Glad that helped. Tell me anything else about your day — we can keep going at your own pace.",
      pt: 'Show! Que bom que ajudou. Me conta mais qualquer coisa do seu dia — seguimos no seu ritmo.',
      bridge: '"Agora entendi" → "Now I get it!"',
      suggestions: ['Hoje foi um dia bem corrido', 'Quero praticar sobre trabalho', 'Como fala "bom fim de semana"?'],
    },
    es: {
      reply: '¡Genial! Me alegro de que te sirva. Cuéntame algo más de tu día; seguimos a tu ritmo.',
      pt: 'Demais! Que bom que ajudou. Me conta mais algo do seu dia; seguimos no seu ritmo.',
      bridge: '"Agora entendi" → "¡Ahora lo entiendo!"',
      suggestions: ['Hoje foi corrido', 'Quero falar sobre trabalho', 'Não entendi'],
    },
  },
];

const PT_GENERIC_EN = [
  {
    reply: "Got it! That sounds interesting. Tell me a little more — how are you feeling about it?",
    pt: 'Entendi! Isso parece bem interessante. Me conta um pouco mais — como você está se sentindo sobre isso?',
    suggestions: ['Estou animado com isso', 'Pode repetir mais devagar?', 'Não entendi, explica em português'],
  },
  {
    reply: "Makes total sense! By the way, what do you usually like doing when you have free time?",
    pt: 'Faz todo sentido! Aliás, o que você normalmente gosta de fazer quando tem tempo livre?',
    suggestions: ['Gosto de descansar e ver filmes', 'Curto treinar e ouvir música', 'Não entendi, explica em português'],
  },
];

const PT_GENERIC_ES = [
  {
    reply: '¡Entendido! Suena muy interesante. Cuéntame un poco más: ¿cómo te sientes con eso?',
    pt: 'Entendi! Parece bem interessante. Me conta um pouco mais: como você se sente com isso?',
    suggestions: ['Estou animado com isso', 'Não entendi, explica em português', 'Como fala "tempo livre" em espanhol?'],
  },
  {
    reply: '¡Tiene todo el sentido! Por cierto, ¿qué te gusta hacer normalmente en tu tiempo libre?',
    pt: 'Faz todo sentido! Aliás, o que você costuma gostar de fazer no seu tempo livre?',
    suggestions: ['Gosto de ver filmes', 'Curto descansar', 'Não entendi, explica em português'],
  },
];

function isMostlyPortuguese(text) {
  const clean = String(text || '').trim();
  if (!clean) return false;
  const ptHits = (clean.match(PT_STRONG_WORDS) || []).length;
  const enHits = (clean.match(EN_ONLY_HINTS) || []).length;
  const esHits = (clean.match(ES_ONLY_HINTS) || []).length;
  const hasDiacritic = PT_DIACRITIC_REGEX.test(clean);
  if (hasDiacritic && ptHits >= 1) return true;
  if (ptHits >= 1 && enHits === 0 && esHits === 0) return true;
  if (ptHits >= 2 && ptHits > enHits && ptHits > esHits) return true;
  return false;
}

function findLastAiTurn(history = []) {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i]?.role === 'ai' && history[i]?.text) {
      return history[i];
    }
  }
  return null;
}

function lookupMeaning(rawQuery, lang) {
  const clean = String(rawQuery || '')
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:"'“”()]+/g, '')
    .replace(/\s+/g, ' ');
  const dict = lang === 'es' ? MEANING_DICT_ES : MEANING_DICT_EN;
  if (dict[clean]) return dict[clean];
  for (const [k, v] of Object.entries(dict)) {
    if (clean === k || (k.length >= 4 && clean.includes(k))) return `${k} = ${v}`;
  }
  return null;
}

function lookupPhrasebook(rawQuery, lang) {
  const clean = String(rawQuery || '').trim().replace(/[.!?,;:"'“”()]+/g, '').trim();
  for (const item of PHRASEBOOK) {
    if (item.match.test(clean)) {
      return {
        target: lang === 'es' ? item.es : item.en,
        example: lang === 'es' ? item.exEs : item.exEn,
      };
    }
  }
  return null;
}

export function handlePortugueseTurn({ message, history = [], lang = 'en' } = {}) {
  const text = String(message || '').trim();
  if (!text) return { handled: false };
  const isEs = lang === 'es';
  const targetLangName = isEs ? 'espanhol' : 'inglês';

  // 1. Pergunta direta: "o que significa X?"
  const whatMatch = text.match(WHAT_MEANS_REGEX);
  if (whatMatch) {
    const query = whatMatch[1].trim();
    const found = lookupMeaning(query, lang);
    if (found) {
      return {
        handled: true,
        replyLang: 'pt',
        correction: null,
        autoShowTranslation: false,
        reply: `Sem problema! "${query}" em português significa: ${found}. Quer continuar a conversa ou tirar mais alguma dúvida?`,
        replyTranslation: '',
        suggestions: ['Vamos continuar a conversa', 'Não entendi a frase anterior', 'Como fala "tudo bem"?'],
      };
    }
  }

  // 2. Pedido de tradução / "não entendi" / explicação em português
  if (CONFUSION_REGEX.test(text)) {
    const lastAi = findLastAiTurn(history);
    if (lastAi && lastAi.replyLang !== 'pt') {
      const trText = lastAi.translationPt
        ? ` — em português isso significa: "${lastAi.translationPt}".`
        : '. (Dessa vez a frase não tinha tradução salva; clica em "Devagar" para ouvir com calma.)';
      return {
        handled: true,
        replyLang: 'pt',
        correction: null,
        autoShowTranslation: false,
        reply: `Tranquilo, sem pressa! O que eu falei foi: "${lastAi.text}"${trText} Pode me responder em português mesmo se quiser que eu continuo te ensinando no seu ritmo. Quer seguir a conversa ou perguntar alguma palavra?`,
        replyTranslation: '',
        suggestions: ['Pode repetir mais devagar', 'Vamos continuar a conversa', isEs ? 'Todo bien, seguimos' : "Got it, let's continue"],
      };
    }
    return {
      handled: true,
      replyLang: 'pt',
      correction: null,
      autoShowTranslation: false,
      reply: `Sem problema nenhum! Pode falar comigo em português sempre que precisar. Eu vou conversando com você em ${targetLangName} com a tradução logo abaixo — e quando não entender qualquer frase, é só dizer "não entendi" que eu explico na hora em português.`,
      replyTranslation: '',
      suggestions: ['Oi, tudo bem?', 'Quero conversar sobre trabalho', 'Como fala "obrigado"?'],
    };
  }

  // 3. Pergunta: "como fala / como se diz X?"
  const howMatch = text.match(HOW_TO_SAY_REGEX);
  if (howMatch) {
    const query = howMatch[1].trim();
    const hit = lookupPhrasebook(query, lang);
    if (hit) {
      return {
        handled: true,
        replyLang: 'pt',
        correction: null,
        autoShowTranslation: false,
        reply: `Em ${targetLangName}, "${query}" se diz: "${hit.target}". Exemplo natural: "${hit.example}". Quer testar outro jeito de falar ou voltar para o papo?`,
        replyTranslation: '',
        suggestions: ['Vamos continuar a conversa', isEs ? hit.exEs : hit.exEn, 'Como fala "não entendi"?'],
      };
    }
    return {
      handled: true,
      replyLang: 'pt',
      correction: null,
      autoShowTranslation: false,
      reply: `No modo grátis local eu ainda não tenho a tradução exata de "${query}" pronta no guia rápido, mas pode mandar frases parecidas ou perguntar palavras comuns (como cumprimentos, trabalho, comida, viagem e pedidos) que eu te explico direto em português. Quer seguir a conversa?`,
      replyTranslation: '',
      suggestions: ['Vamos continuar a conversa', 'Como fala "quanto custa"?', 'Como fala "estou cansado"?'],
    };
  }

  // 4. Conversa normal em português: responde no idioma alvo com tradução automática abaixo (zero bronca!)
  if (isMostlyPortuguese(text)) {
    for (const topic of PT_TOPICS) {
      if (topic.match.test(text)) {
        const picked = isEs ? topic.es : topic.en;
        return {
          handled: true,
          replyLang: lang,
          correction: null,
          autoShowTranslation: true,
          ptBridgeTip: picked.bridge,
          reply: picked.reply,
          replyTranslation: picked.pt,
          suggestions: picked.suggestions,
        };
      }
    }
    const pool = isEs ? PT_GENERIC_ES : PT_GENERIC_EN;
    const picked = pool[history.length % pool.length];
    return {
      handled: true,
      replyLang: lang,
      correction: null,
      autoShowTranslation: true,
      reply: picked.reply,
      replyTranslation: picked.pt,
      suggestions: picked.suggestions,
    };
  }

  return { handled: false };
}
