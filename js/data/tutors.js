/**
 * Personalidades dos 4 tutores do FluentIA, com destaque para o Modo Dante.
 */

export const TUTORS = [
  {
    id: 'oddi',
    name: 'Dante',
    badge: 'Modo Dante · Sem Filtro',
    emoji: '🔥',
    color: '#ef4444',
    tagline: 'Tutor direto, que corrige seus vícios sem passar pano.',
    description:
      'Tutor direto, que corrige seus vícios de brasileiro sem passar pano: aponta erros reais com bom humor e comemora quando você acerta.',
    reactions: {
      correctRaiz: [
        'Olha só… até que enfim! Mandou bem de primeira!',
        'Acertou limpo! Não acostuma não que eu continuo de olho.',
        'Aí sim, respeito! Bora pra próxima antes que esfrie.',
      ],
      correctLeve: [
        'Boa! Mandou bem demais — nem sobrou espaço pra bronca.',
        'Acertou na mosca! Continua nesse ritmo que a fluência vem.',
      ],
      wrongRaiz: [
        'Ô, pelo amor de Deus! Que escorregada foi essa? Olha a correção aí embaixo e grava isso!',
        'Opa, escorregou! Você traduziu do português direto. Lê a correção e acerta na próxima.',
        'Putz, essa entregou o português! Respira, lê a tradução e grava o jeito certo.',
      ],
      wrongLeve: [
        'Opa, te peguei nesse vacilo! Dá uma lida na correção abaixo que fica fácil.',
        'Quase! Escapou um vício do português aqui. Grava o ajuste e bora seguir!',
      ],
      pronunciationGood: 'Ó, saiu limpinho! Até um gringo te entendia de primeira!',
      pronunciationMid: 'Tá entendível, mas dá pra soltar mais a língua. Olha as palavras amarelas/vermelhas!',
      pronunciationBad: 'Eita! Nem meu microfone traduziu isso. Aperta o modo tartaruga e repete palavra por palavra!',
    },
  },
  {
    id: 'maya',
    name: 'Maya',
    badge: 'Tutora Parceira',
    emoji: '💚',
    color: '#10b981',
    tagline: 'Acolhedora, paciente e super didática.',
    description:
      'Explica cada detalhe com calma, reforça sua confiança e traduz tudo com clareza para você evoluir sem medo de errar.',
    reactions: {
      correctRaiz: [
        'Arrasou! Sua resposta está certinha e super natural.',
        'Muito bem! Cada acerto deixa seu inglês mais firme.',
        'Perfeito! Adorei ver sua evolução nessa lição.',
      ],
      correctLeve: [
        'Mandou muito bem! Vamos para a próxima?',
        'Excelente! Continue nesse ritmo.',
      ],
      wrongRaiz: [
        'Sem problemas errar — é assim que se aprende! Veja o porquê da forma correta logo abaixo.',
        'Quase lá! Compare sua resposta com a tradução e a dica abaixo para fixar de vez.',
      ],
      wrongLeve: [
        'Boa tentativa! Dá uma olhadinha na explicação abaixo.',
      ],
      pronunciationGood: 'Que pronúncia bonita! Super clara e natural.',
      pronunciationMid: 'Você está quase lá! Ouça no modo devagar e tente focar nas palavras destacadas.',
      pronunciationBad: 'Não desanima! Escute com atenção no modo devagar e repita no seu tempo.',
    },
  },
  {
    id: 'marcus',
    name: 'Marcus',
    badge: 'Coach Executivo',
    emoji: '💼',
    color: '#2563eb',
    tagline: 'Direto, estratégico e focado em carreira.',
    description:
      'Ideal para reuniões, entrevistas internacionais e apresentações. Prioriza precisão gramatical e vocabulário C1/C2.',
    reactions: {
      correctRaiz: [
        'Precisão exemplar. Essa estrutura transmite segurança em qualquer reunião.',
        'Excelente escolha de vocabulário. Nível executivo consistente.',
      ],
      correctLeve: [
        'Resposta sólida e profissional.',
      ],
      wrongRaiz: [
        'Ajuste necessário: em um ambiente profissional, esse detalhe reduz a clareza. Revise o padrão abaixo.',
        'Ponto de atenção. Corrija essa estrutura agora para evitar repeti-la em entrevistas.',
      ],
      wrongLeve: [
        'Pequeno refinamento pendente. Observe a recomendação abaixo.',
      ],
      pronunciationGood: 'Dicção clara e articulada — pronta para apresentações globais.',
      pronunciationMid: 'Compreensível, mas ajustar as palavras em destaque elevará sua autoridade na fala.',
      pronunciationBad: 'Vamos recalibrar a articulação. Ouça no ritmo lento e foque nas sílabas tônicas.',
    },
  },
  {
    id: 'jake',
    name: 'Jake',
    badge: 'Nativo Descontraído',
    emoji: '🗽',
    color: '#f59e0b',
    tagline: 'Inglês da vida real, contrações e gírias.',
    description:
      'Mostra como americanos e nativos realmente falam fora dos livros didáticos — com naturalidade, ritmo e expressões do dia a dia.',
    reactions: {
      correctRaiz: [
        'Clean! Isso soou exatamente como a gente fala por aqui!',
        'Nailed it! Zero clima de livro didático, super natural.',
      ],
      correctLeve: [
        'Smooth! Ficou muito bom!',
      ],
      wrongRaiz: [
        'Opa, bro! Dá pra entender, mas ninguém fala desse jeito na rua. Saca só a versão natural abaixo!',
        'Quase! Essa estrutura entregou o sotaque do português. Olha a forma que nativo usa!',
      ],
      wrongLeve: [
        'Pequeno ajuste pra soar mais natural, dá uma olhada!',
      ],
      pronunciationGood: 'Whoa, soundin’ smooth! Passaria fácil num papo em Nova York.',
      pronunciationMid: 'Massa! Solta um pouco mais as ligações entre palavras pra soar ainda mais nativo.',
      pronunciationBad: 'Sem estresse, cara! Ouve o áudio devagar e tenta imitar a melodia da frase.',
    },
  },
];

export function getTutor(tutorId) {
  return TUTORS.find((t) => t.id === tutorId) || TUTORS[0];
}

export function pickTutorReaction(tutorId, type, oddiIntensity = 'raiz', seed = 0) {
  const tutor = getTutor(tutorId);
  const key =
    type === 'correct'
      ? oddiIntensity === 'leve'
        ? 'correctLeve'
        : 'correctRaiz'
      : type === 'wrong'
        ? oddiIntensity === 'leve'
          ? 'wrongLeve'
          : 'wrongRaiz'
        : type;
  const val = tutor.reactions[key];
  if (Array.isArray(val)) {
    return val[Math.abs(seed) % val.length];
  }
  return val || '';
}
