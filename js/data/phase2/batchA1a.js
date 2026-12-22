/* FluentIA — Fase 2, lote A1a: capítulos iniciante-cap-a1-3 e iniciante-cap-a1-4 (A1). */
export const BATCH_A1_A = [
  {
    id: "a1-101",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 101,
    icon: "👋",
    title: "Cumprimentos e despedidas em situações reais",
    xp: 50,
    durationMin: 8,
    objectivePt: "Cumprimentar e se despedir com o tom certo: formal com desconhecidos e no trabalho, informal com amigos.",
    grammarGuide: {
      title: "Formal x informal",
      rule: "Com desconhecidos, clientes e chefes, use Good morning/afternoon/evening e How are you? Com amigos, Hey e How are you doing? funcionam bem. Good night é despedida, nunca cumprimento de chegada.",
      examples: [
        {
          en: "Good morning, Mr. Carter. How are you?",
          pt: "Bom dia, Sr. Carter. Como o senhor está?"
        },
        {
          en: "Hey, Ana! How are you doing?",
          pt: "Oi, Ana! Como você está?"
        }
      ],
      brTrap: "Brasileiro costuma dizer Good night ao chegar num lugar à noite. Errado: ao chegar é Good evening; Good night só ao ir embora ou dormir."
    },
    exercises: [
      {
        id: "a1-101-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo na recepção de um hotel e responda.",
        answerEn: "Good evening. How can I help you?",
        translationPt: "Boa noite. Como posso ajudar?",
        explanationPt: "Good evening é o cumprimento formal ao chegar à noite.",
        ipa: "/ɡʊd ˈivnɪŋ. haʊ kən aɪ hɛlp ju/",
        vocab: [
          {
            term: "good evening",
            pt: "boa noite (ao chegar)",
            example: "Good evening. How can I help you?"
          },
          {
            term: "thank you very much",
            pt: "muito obrigado(a)",
            example: "Thank you very much for your help."
          }
        ],
        lines: [
          {
            speaker: "Tom",
            text: "Good evening. How can I help you?",
            translationPt: "Boa noite. Como posso ajudar?"
          },
          {
            speaker: "Ana",
            text: "Good evening. I have a reservation.",
            translationPt: "Boa noite. Eu tenho uma reserva."
          },
          {
            speaker: "Tom",
            text: "Great. Your room is ready.",
            translationPt: "Ótimo. Seu quarto está pronto."
          },
          {
            speaker: "Ana",
            text: "Thank you very much.",
            translationPt: "Muito obrigada."
          }
        ],
        questions: [
          {
            questionPt: "Como a Ana é cumprimentada ao chegar?",
            options: [
              "Good night",
              "Good evening",
              "Hey there"
            ],
            correctIndex: 1
          },
          {
            questionPt: "O que a Ana tem?",
            options: [
              "Uma reserva",
              "Um problema",
              "Uma pergunta"
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: "a1-101-e2",
        type: "multiple-choice",
        promptPt: "Você chega ao trabalho às 9h e encontra seu chefe. O que você diz, com educação?",
        answerEn: "Good morning. How are you?",
        translationPt: "Bom dia. Como você está?",
        explanationPt: "De manhã, o cumprimento formal é Good morning.",
        ipa: "/ɡʊd ˈmɔrnɪŋ. haʊ ɑr ju/",
        vocab: [
          {
            term: "good morning",
            pt: "bom dia",
            example: "Good morning. How are you?"
          },
          {
            term: "how are you doing?",
            pt: "como você está? (informal)",
            example: "Hey, Ana! How are you doing?"
          }
        ],
        options: [
          "Good night. How are you?",
          "Good morning. How are you?",
          "Hey! What's up, boss?",
          "Good afternoon. How are you?"
        ],
        correctIndex: 1
      },
      {
        id: "a1-101-e3",
        type: "fill-blank",
        promptPt: "Complete a despedida para um amigo que você vê amanhã.",
        answerEn: "See you tomorrow!",
        translationPt: "Até amanhã!",
        explanationPt: "See you + tempo: see you tomorrow, see you later.",
        ipa: "/si ju təˈmɑroʊ/",
        vocab: [
          {
            term: "see you tomorrow",
            pt: "até amanhã",
            example: "See you tomorrow!"
          },
          {
            term: "see you later",
            pt: "até mais tarde / até logo",
            example: "See you later!"
          }
        ],
        template: "See you ___!",
        options: [
          "yesterday",
          "tomorrow",
          "morning",
          "please"
        ],
        correctIndex: 1
      },
      {
        id: "a1-101-e4",
        type: "word-bank",
        promptPt: "Monte a frase para desejar um bom dia a alguém que está saindo.",
        answerEn: "Have a nice day!",
        translationPt: "Tenha um bom dia!",
        explanationPt: "Have a nice day é a despedida gentil mais comum durante o dia.",
        ipa: "/hæv ə naɪs deɪ/",
        vocab: [
          {
            term: "have a nice day",
            pt: "tenha um bom dia",
            example: "Have a nice day!"
          },
          {
            term: "take care",
            pt: "se cuida",
            example: "Take care! See you tomorrow."
          }
        ],
        words: [
          "a",
          "night",
          "nice",
          "are",
          "Have",
          "day"
        ]
      },
      {
        id: "a1-101-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "Excuse me, where is the bathroom?",
        translationPt: "Com licença, onde fica o banheiro?",
        explanationPt: "Excuse me chama a atenção de alguém com educação, antes de perguntar.",
        ipa: "/ɪkˈskjuz mi, wɛr ɪz ðə ˈbæθrum/",
        vocab: [
          {
            term: "excuse me",
            pt: "com licença",
            example: "Excuse me, where is the bathroom?"
          },
          {
            term: "please",
            pt: "por favor",
            example: "Please, sit down."
          }
        ],
        audioText: "Excuse me, where is the bathroom?"
      },
      {
        id: "a1-101-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro: a pessoa chegou a um restaurante às 20h.",
        answerEn: "Good evening, I have a table for two.",
        translationPt: "Boa noite, eu tenho uma mesa para dois.",
        explanationPt: "Ao chegar à noite é Good evening. Good night é só despedida.",
        ipa: "/ɡʊd ˈivnɪŋ, aɪ hæv ə ˈteɪbəl fər tu/",
        vocab: [
          {
            term: "good night",
            pt: "boa noite (despedida)",
            example: "Good night! See you tomorrow."
          },
          {
            term: "good afternoon",
            pt: "boa tarde",
            example: "Good afternoon, Mr. Carter."
          }
        ],
        wrongSentence: "Good night, I have a table for two."
      },
      {
        id: "a1-101-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "Hey, I am fine, thanks.",
        translationPt: "Oi, eu estou bem, obrigado.",
        explanationPt: "I'm fine, thanks é a resposta curta e natural para How are you?",
        ipa: "/heɪ, aɪ æm faɪn, θæŋks/",
        vocab: [
          {
            term: "hey",
            pt: "oi (informal)",
            example: "Hey, I am fine, thanks."
          },
          {
            term: "I'm fine",
            pt: "estou bem",
            example: "Hey, I am fine, thanks."
          }
        ],
        audioText: "Hey, I am fine, thanks."
      },
      {
        id: "a1-101-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta, como se falasse com um amigo.",
        answerEn: "Hey! I am fine, thanks. And you?",
        translationPt: "Oi! Estou bem, obrigado. E você?",
        explanationPt: "Devolver a pergunta com And you? mantém a conversa viva.",
        ipa: "/heɪ! aɪ æm faɪn, θæŋks. ənd ju/",
        vocab: [
          {
            term: "you're welcome",
            pt: "de nada",
            example: "You're welcome."
          }
        ],
        questionEn: "Hey! How are you doing?",
        questionPt: "Oi! Como você está?",
        minWords: 6,
        keywords: [
          "hey",
          "fine",
          "thanks"
        ]
      }
    ]
  },
  {
    id: "a1-102",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 102,
    icon: "💵",
    title: "Números, preços e troco sem travar",
    xp: 50,
    durationMin: 8,
    objectivePt: "Entender preços, pagar em dinheiro ou cartão e conferir o troco sem travar.",
    grammarGuide: {
      title: "Preços com dollars e cents",
      rule: "Preço falado: 12 dollars and 50 cents, ou curto: twelve fifty. Para perguntar o total: What's the total? Troco é change.",
      examples: [
        {
          en: "It is 12 dollars and 50 cents.",
          pt: "São 12 dólares e 50 centavos."
        },
        {
          en: "What's the total, please?",
          pt: "Qual é o total, por favor?"
        }
      ],
      brTrap: "Não confunda bill (nota de dinheiro / conta) com ticket (ingresso). E change aqui é troco, não 'mudança'."
    },
    exercises: [
      {
        id: "a1-102-e1",
        type: "reading",
        promptPt: "Leia o texto sobre uma compra e responda.",
        answerEn: "The shirt is cheap today.",
        translationPt: "A camisa está barata hoje.",
        explanationPt: "Cheap = barato. O oposto, caro, é expensive.",
        ipa: "/ðə ʃɜrt ɪz tʃip təˈdeɪ/",
        vocab: [
          {
            term: "cheap",
            pt: "barato",
            example: "The shirt is cheap today."
          },
          {
            term: "price",
            pt: "preço",
            example: "The price is 15 dollars."
          },
          {
            term: "total",
            pt: "total",
            example: "The total is 55 dollars."
          }
        ],
        passage: "Ana is in a clothes store. The shirt is cheap today, only 15 dollars. The jacket is 40 dollars. Ana pays with a credit card. The total is 55 dollars. She is happy with the price.",
        questions: [
          {
            questionPt: "Quanto custa a camisa hoje?",
            options: [
              "40 dólares",
              "15 dólares",
              "55 dólares"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Como a Ana paga?",
            options: [
              "Em dinheiro",
              "Com cartão de crédito",
              "Com moedas"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-102-e2",
        type: "multiple-choice",
        promptPt: "Você pagou 20 dólares por algo de 17. O que o caixa te devolve?",
        answerEn: "Here is your change: 3 dollars.",
        translationPt: "Aqui está seu troco: 3 dólares.",
        explanationPt: "Change é o troco que volta para você.",
        ipa: "/hɪr ɪz jʊər tʃeɪndʒ: θri ˈdɑlərz/",
        vocab: [
          {
            term: "change",
            pt: "troco",
            example: "Here is your change: 3 dollars."
          },
          {
            term: "dollar",
            pt: "dólar",
            example: "Here is your change: 3 dollars."
          }
        ],
        options: [
          "Here is your price: 3 dollars.",
          "Here is your change: 3 dollars.",
          "Here is your wallet: 3 dollars.",
          "Here is your discount: 3 dollars."
        ],
        correctIndex: 1
      },
      {
        id: "a1-102-e3",
        type: "fill-blank",
        promptPt: "Complete perguntando se há desconto.",
        answerEn: "Is there a discount today?",
        translationPt: "Tem desconto hoje?",
        explanationPt: "Discount é desconto; Is there...? pergunta se existe.",
        ipa: "/ɪz ðɛr ə ˈdɪskaʊnt təˈdeɪ/",
        vocab: [
          {
            term: "discount",
            pt: "desconto",
            example: "Is there a discount today?"
          },
          {
            term: "half price",
            pt: "metade do preço",
            example: "The jacket is half price today."
          }
        ],
        template: "Is there a ___ today?",
        options: [
          "wallet",
          "discount",
          "coin",
          "cent"
        ],
        correctIndex: 1
      },
      {
        id: "a1-102-e4",
        type: "word-bank",
        promptPt: "Monte a frase de quem paga no cartão de débito.",
        answerEn: "I pay with a debit card.",
        translationPt: "Eu pago com cartão de débito.",
        explanationPt: "Pay with + meio de pagamento: with a debit card, with cash.",
        ipa: "/aɪ peɪ wɪð ə ˈdɛbɪt kɑrd/",
        vocab: [
          {
            term: "debit card",
            pt: "cartão de débito",
            example: "I pay with a debit card."
          },
          {
            term: "credit card",
            pt: "cartão de crédito",
            example: "I pay with a credit card."
          }
        ],
        words: [
          "coin",
          "with",
          "card",
          "I",
          "pay",
          "debit",
          "cheap",
          "a"
        ]
      },
      {
        id: "a1-102-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "It is 8 dollars and 25 cents.",
        translationPt: "São 8 dólares e 25 centavos.",
        explanationPt: "Cents são os centavos depois dos dollars.",
        ipa: "/ɪt ɪz eɪt ˈdɑlərz ənd ˈtwɛnti faɪv sɛnts/",
        vocab: [
          {
            term: "cent",
            pt: "centavo",
            example: "It is 8 dollars and 25 cents."
          },
          {
            term: "coin",
            pt: "moeda",
            example: "I have a coin in my pocket."
          }
        ],
        audioText: "It is 8 dollars and 25 cents."
      },
      {
        id: "a1-102-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro de quem entrega uma nota de 50.",
        answerEn: "Here is a 50 dollar bill.",
        translationPt: "Aqui está uma nota de 50 dólares.",
        explanationPt: "Nota de dinheiro é bill. Ticket é ingresso, não nota.",
        ipa: "/hɪr ɪz ə ˈfɪfti ˈdɑlər bɪl/",
        vocab: [
          {
            term: "bill",
            pt: "nota de dinheiro",
            example: "Here is a 50 dollar bill."
          },
          {
            term: "wallet",
            pt: "carteira",
            example: "My wallet is in my bag."
          }
        ],
        wrongSentence: "Here is a 50 dollar ticket."
      },
      {
        id: "a1-102-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "Keep the change, thank you.",
        translationPt: "Fique com o troco, obrigado.",
        explanationPt: "Keep the change é a forma educada de deixar o troco como gorjeta.",
        ipa: "/kip ðə tʃeɪndʒ, θæŋk ju/",
        vocab: [
          {
            term: "keep the change",
            pt: "fique com o troco",
            example: "Keep the change, thank you."
          }
        ],
        audioText: "Keep the change, thank you."
      },
      {
        id: "a1-102-e8",
        type: "free-writing",
        promptPt: "Escreva sobre uma compra: o que você compra, o preço e como paga.",
        answerEn: "I buy a book for 10 dollars. I pay with a credit card. It is 10 dollars in total.",
        translationPt: "Eu compro um livro por 10 dólares. Pago com cartão de crédito. O total é 10 dólares no total.",
        explanationPt: "Use for + preço (for 10 dollars) e pay with + cartão.",
        ipa: "/aɪ baɪ ə bʊk fər tɛn ˈdɑlərz aɪ peɪ wɪð ə ˈkrɛdɪt kɑrd ɪt ɪz tɛn ˈdɑlərz ɪn ˈtoʊtəl/",
        vocab: [
          {
            term: "in total",
            pt: "no total",
            example: "I buy a book for 10 dollars. I pay with a credit card. The total is 10 dollars in total."
          }
        ],
        minWords: 15,
        keywords: [
          "total",
          "pay",
          "dollars"
        ]
      }
    ]
  },
  {
    id: "a1-103",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 103,
    icon: "🕐",
    title: "Horas, dias e compromissos simples",
    xp: 50,
    durationMin: 8,
    objectivePt: "Dizer e entender horas, falar dos dias da semana e marcar compromissos simples.",
    grammarGuide: {
      title: "Horas com o'clock, half past e quarter",
      rule: "Hora cheia: seven o'clock. Meia hora: half past seven (7:30). Quinze minutos: quarter past seven (7:15) e quarter to eight (7:45).",
      examples: [
        {
          en: "The class is at half past seven.",
          pt: "A aula é às sete e meia."
        },
        {
          en: "It is quarter to eight now.",
          pt: "Agora são quinze para as oito."
        }
      ],
      brTrap: "Brasileiro diz 'seven and half'. O certo é half past seven — past vem antes da hora."
    },
    exercises: [
      {
        id: "a1-103-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo sobre um compromisso e responda.",
        answerEn: "The meeting is at three o'clock.",
        translationPt: "A reunião é às três horas.",
        explanationPt: "Para compromisso com hora marcada, use at + hora.",
        ipa: "/ðə ˈmitɪŋ ɪz æt θri əˈklɑk/",
        vocab: [
          {
            term: "o'clock",
            pt: "em ponto (hora cheia)",
            example: "The meeting is at three o'clock."
          },
          {
            term: "today",
            pt: "hoje",
            example: "The meeting is today."
          }
        ],
        lines: [
          {
            speaker: "Ana",
            text: "What time is the meeting today?",
            translationPt: "Que horas é a reunião hoje?"
          },
          {
            speaker: "Tom",
            text: "The meeting is at three o'clock.",
            translationPt: "A reunião é às três horas."
          },
          {
            speaker: "Ana",
            text: "OK. I am free at three.",
            translationPt: "OK. Estou livre às três."
          },
          {
            speaker: "Tom",
            text: "Great. See you there.",
            translationPt: "Ótimo. Te vejo lá."
          }
        ],
        questions: [
          {
            questionPt: "Que horas é a reunião?",
            options: [
              "Às duas",
              "Às três",
              "Às quatro"
            ],
            correctIndex: 1
          },
          {
            questionPt: "A Ana está livre nesse horário?",
            options: [
              "Sim",
              "Não",
              "Ela não sabe"
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: "a1-103-e2",
        type: "multiple-choice",
        promptPt: "São 7:30. Como você diz essa hora do jeito natural?",
        answerEn: "It is half past seven.",
        translationPt: "São sete e meia.",
        explanationPt: "Half past seven = 7:30. Past indica minutos depois da hora.",
        ipa: "/ɪt ɪz hæf pæst ˈsɛvən/",
        vocab: [
          {
            term: "half past",
            pt: "e meia (hora)",
            example: "It is half past seven."
          },
          {
            term: "quarter past",
            pt: "e quinze (hora)",
            example: "It is quarter past seven."
          }
        ],
        options: [
          "It is seven and half.",
          "It is half to seven.",
          "It is half past seven.",
          "It is seven half past."
        ],
        correctIndex: 2
      },
      {
        id: "a1-103-e3",
        type: "fill-blank",
        promptPt: "Complete: o filme começa às 19:45.",
        answerEn: "The movie is at quarter to eight.",
        translationPt: "O filme é às quinze para as oito.",
        explanationPt: "Quarter to eight = 7:45, quinze minutos para as oito.",
        ipa: "/ðə ˈmuvi ɪz æt ˈkwɔrtər tu eɪt/",
        vocab: [
          {
            term: "quarter to",
            pt: "quinze para (hora)",
            example: "The movie is at quarter to eight."
          },
          {
            term: "tonight",
            pt: "hoje à noite",
            example: "The movie is tonight."
          }
        ],
        template: "The movie is at quarter ___ eight.",
        options: [
          "past",
          "to",
          "half",
          "at"
        ],
        correctIndex: 1
      },
      {
        id: "a1-103-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre chegar na hora certa.",
        answerEn: "I am always on time.",
        translationPt: "Eu estou sempre na hora certa.",
        explanationPt: "On time = pontual, na hora marcada.",
        ipa: "/aɪ æm ˈɔlweɪz ɑn taɪm/",
        vocab: [
          {
            term: "on time",
            pt: "na hora certa / pontual",
            example: "I am always on time."
          },
          {
            term: "early",
            pt: "cedo",
            example: "I arrive early every day."
          }
        ],
        words: [
          "am",
          "time",
          "on",
          "early",
          "always",
          "week",
          "I"
        ]
      },
      {
        id: "a1-103-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "We have lunch at noon every day.",
        translationPt: "Nós almoçamos ao meio-dia todos os dias.",
        explanationPt: "Noon é meio-dia; midnight é meia-noite.",
        ipa: "/wi hæv lʌntʃ æt nun ˈɛvri deɪ/",
        vocab: [
          {
            term: "noon",
            pt: "meio-dia",
            example: "We have lunch at noon every day."
          },
          {
            term: "every day",
            pt: "todos os dias",
            example: "We have lunch at noon every day."
          }
        ],
        audioText: "We have lunch at noon every day."
      },
      {
        id: "a1-103-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro sobre o horário de dormir.",
        answerEn: "I go to bed at midnight.",
        translationPt: "Eu vou dormir à meia-noite.",
        explanationPt: "Midnight é meia-noite. Não existe 'twelve night' para hora.",
        ipa: "/aɪ ɡoʊ tu bɛd æt ˈmɪdnaɪt/",
        vocab: [
          {
            term: "midnight",
            pt: "meia-noite",
            example: "I go to bed at midnight."
          },
          {
            term: "late",
            pt: "tarde / atrasado",
            example: "I am late today."
          }
        ],
        wrongSentence: "I go to bed at twelve night."
      },
      {
        id: "a1-103-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "I work every weekday this week.",
        translationPt: "Eu trabalho todo dia útil esta semana.",
        explanationPt: "Weekday é dia útil, de segunda a sexta.",
        ipa: "/aɪ wɜrk ˈɛvri ˈwikdeɪ ðɪs wik/",
        vocab: [
          {
            term: "weekday",
            pt: "dia útil",
            example: "I work every weekday this week."
          },
          {
            term: "this week",
            pt: "esta semana",
            example: "I work every weekday this week."
          }
        ],
        audioText: "I work every weekday this week."
      },
      {
        id: "a1-103-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta sobre sua semana que vem.",
        answerEn: "Next week I work every day. I start early.",
        translationPt: "Semana que vem eu trabalho todos os dias. Começo cedo.",
        explanationPt: "Para plano já combinado, usa-se o presente contínuo: What are you doing next week?",
        ipa: "/nɛkst wik aɪ wɜrk ˈɛvri deɪ. aɪ stɑrt ˈɜrli/",
        vocab: [
          {
            term: "next week",
            pt: "semana que vem",
            example: "Next week I work every day. I start early."
          }
        ],
        questionEn: "What are you doing next week?",
        questionPt: "O que você faz semana que vem?",
        minWords: 8,
        keywords: [
          "next week",
          "every day",
          "early"
        ]
      }
    ]
  },
  {
    id: "a1-104",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 104,
    icon: "🧑",
    title: "Descrevendo pessoas (aparência e jeito)",
    xp: 50,
    durationMin: 8,
    objectivePt: "Descrever como uma pessoa é por fora e por dentro, para identificar alguém e falar de quem você conhece.",
    grammarGuide: {
      title: "He/She is + adjetivo; has para cabelo e olhos",
      rule: "Jeito e corpo usam is: She is tall and friendly. Cabelo, olhos e barba usam has: He has curly hair and a beard.",
      examples: [
        {
          en: "She is tall and kind.",
          pt: "Ela é alta e gentil."
        },
        {
          en: "He has straight hair and glasses.",
          pt: "Ele tem cabelo liso e usa óculos."
        }
      ],
      brTrap: "Não diga 'She has tall'. Altura e jeito são com is; has é para o que a pessoa 'tem' no corpo: cabelo, olhos, barba."
    },
    exercises: [
      {
        id: "a1-104-e1",
        type: "reading",
        promptPt: "Leia a descrição e responda.",
        answerEn: "My sister is young and funny.",
        translationPt: "Minha irmã é jovem e engraçada.",
        explanationPt: "Young = jovem; funny = engraçado(a), que faz rir.",
        ipa: "/maɪ ˈsɪstər ɪz jʌŋ ənd ˈfʌni/",
        vocab: [
          {
            term: "young",
            pt: "jovem",
            example: "My sister is young and funny."
          },
          {
            term: "funny",
            pt: "engraçado(a)",
            example: "My sister is young and funny."
          },
          {
            term: "slim",
            pt: "magro(a) / esbelto(a)",
            example: "She is tall and slim."
          }
        ],
        passage: "My sister is young and funny. She is tall and slim, with long straight hair. She has a big smile. She is not shy. She talks to everybody and she is very kind to children and old people.",
        questions: [
          {
            questionPt: "Como é o cabelo da irmã?",
            options: [
              "Curto e cacheado",
              "Longo e liso",
              "Loiro e curto"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Ela é tímida?",
            options: [
              "Sim, muito",
              "Não",
              "O texto não diz"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-104-e2",
        type: "multiple-choice",
        promptPt: "Você procura seu amigo numa festa. Como você o descreve?",
        answerEn: "He is tall and has a beard.",
        translationPt: "Ele é alto e tem barba.",
        explanationPt: "Tall com is; beard com has.",
        ipa: "/hi ɪz tɔl ənd hæz ə bɪrd/",
        vocab: [
          {
            term: "tall",
            pt: "alto(a)",
            example: "He is tall and has a beard."
          },
          {
            term: "beard",
            pt: "barba",
            example: "He is tall and has a beard."
          }
        ],
        options: [
          "He has tall and is a beard.",
          "He is tall and has a beard.",
          "He is beard and has tall.",
          "He tall and beard."
        ],
        correctIndex: 1
      },
      {
        id: "a1-104-e3",
        type: "fill-blank",
        promptPt: "Complete descrevendo o cabelo dela.",
        answerEn: "She has curly hair.",
        translationPt: "Ela tem cabelo cacheado.",
        explanationPt: "Curly hair = cabelo cacheado; straight hair = cabelo liso.",
        ipa: "/ʃi hæz ˈkɜrli hɛr/",
        vocab: [
          {
            term: "curly hair",
            pt: "cabelo cacheado",
            example: "She has curly hair."
          },
          {
            term: "straight hair",
            pt: "cabelo liso",
            example: "She has straight hair."
          }
        ],
        template: "She has ___ hair.",
        options: [
          "friendly",
          "curly",
          "kind",
          "shy"
        ],
        correctIndex: 1
      },
      {
        id: "a1-104-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre o jeito dele.",
        answerEn: "He is friendly and very kind.",
        translationPt: "Ele é simpático e muito gentil.",
        explanationPt: "Friendly é simpático/amigável; kind é gentil/bondoso.",
        ipa: "/hi ɪz ˈfrɛndli ənd ˈvɛri kaɪnd/",
        vocab: [
          {
            term: "friendly",
            pt: "simpático(a) / amigável",
            example: "He is friendly and very kind."
          },
          {
            term: "kind",
            pt: "gentil / bondoso(a)",
            example: "He is friendly and very kind."
          }
        ],
        words: [
          "is",
          "and",
          "friendly",
          "hair",
          "kind",
          "tall",
          "very",
          "He"
        ]
      },
      {
        id: "a1-104-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "The man with glasses is my teacher.",
        translationPt: "O homem de óculos é meu professor.",
        explanationPt: "With glasses = de óculos, para identificar a pessoa.",
        ipa: "/ðə mæn wɪð ˈɡlæsɪz ɪz maɪ ˈtitʃər/",
        vocab: [
          {
            term: "glasses",
            pt: "óculos",
            example: "The man with glasses is my teacher."
          },
          {
            term: "smile",
            pt: "sorriso",
            example: "She has a big smile."
          }
        ],
        audioText: "The man with glasses is my teacher."
      },
      {
        id: "a1-104-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro descrevendo o irmão dela.",
        answerEn: "Her brother is short and strong.",
        translationPt: "O irmão dela é baixo e forte.",
        explanationPt: "Short aqui é baixo (altura). Strong é forte.",
        ipa: "/hɜr ˈbrʌðər ɪz ʃɔrt ənd strɔŋ/",
        vocab: [
          {
            term: "short",
            pt: "baixo(a)",
            example: "Her brother is short and strong."
          },
          {
            term: "strong",
            pt: "forte",
            example: "Her brother is short and strong."
          }
        ],
        wrongSentence: "Her brother has short and strong."
      },
      {
        id: "a1-104-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "She is shy but very friendly.",
        translationPt: "Ela é tímida, mas muito simpática.",
        explanationPt: "But liga ideias opostas: shy but friendly.",
        ipa: "/ʃi ɪz ʃaɪ bʌt ˈvɛri ˈfrɛndli/",
        vocab: [
          {
            term: "shy",
            pt: "tímido(a)",
            example: "She is shy but very friendly."
          }
        ],
        audioText: "She is shy but very friendly."
      },
      {
        id: "a1-104-e8",
        type: "free-writing",
        promptPt: "Escreva descrevendo uma pessoa da sua família: aparência e jeito.",
        answerEn: "My mother is short and kind. She has curly hair and a nice smile. She is friendly with everybody.",
        translationPt: "Minha mãe é baixa e gentil. Ela tem cabelo cacheado e um sorriso bonito. Ela é simpática com todo mundo.",
        explanationPt: "Misture is (jeito/altura) e has (cabelo/sorriso).",
        ipa: "/maɪ ˈmʌðər ɪz ʃɔrt ənd kaɪnd ʃi hæz ˈkɜrli hɛr ənd ə naɪs smaɪl ʃi ɪz ˈfrɛndli wɪð ˈɛvribɑdi/",
        vocab: [
          {
            term: "blonde",
            pt: "loiro(a)",
            example: "My sister is blonde."
          }
        ],
        minWords: 15,
        keywords: [
          "kind",
          "hair",
          "smile"
        ]
      }
    ]
  },
  {
    id: "a1-105",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 105,
    icon: "🏠",
    title: "Cômodos e objetos da casa",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar dos cômodos e dos objetos principais da casa, por exemplo ao visitar ou alugar um lugar.",
    grammarGuide: {
      title: "There is / There are na casa",
      rule: "There is + singular: There is a sofa in the living room. There are + plural: There are two chairs in the kitchen.",
      examples: [
        {
          en: "There is a big mirror in the bathroom.",
          pt: "Tem um espelho grande no banheiro."
        },
        {
          en: "There are four chairs in the dining room.",
          pt: "Tem quatro cadeiras na sala de jantar."
        }
      ],
      brTrap: "Não traduza 'tem' por have aqui. Para dizer que algo existe num lugar, é there is/are."
    },
    exercises: [
      {
        id: "a1-105-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo visitando um apartamento e responda.",
        answerEn: "The kitchen is big and clean.",
        translationPt: "A cozinha é grande e limpa.",
        explanationPt: "Kitchen é cozinha, o cômodo de cozinhar.",
        ipa: "/ðə ˈkɪtʃən ɪz bɪɡ ənd klin/",
        vocab: [
          {
            term: "kitchen",
            pt: "cozinha",
            example: "The kitchen is big and clean."
          },
          {
            term: "bathroom",
            pt: "banheiro",
            example: "The bathroom is clean."
          },
          {
            term: "shower",
            pt: "chuveiro",
            example: "The bathroom has a shower."
          }
        ],
        lines: [
          {
            speaker: "Ana",
            text: "Is the kitchen big?",
            translationPt: "A cozinha é grande?"
          },
          {
            speaker: "Tom",
            text: "Yes, the kitchen is big and clean.",
            translationPt: "Sim, a cozinha é grande e limpa."
          },
          {
            speaker: "Ana",
            text: "And the bathroom?",
            translationPt: "E o banheiro?"
          },
          {
            speaker: "Tom",
            text: "The bathroom has a shower.",
            translationPt: "O banheiro tem um chuveiro."
          }
        ],
        questions: [
          {
            questionPt: "Como é a cozinha?",
            options: [
              "Pequena",
              "Grande e limpa",
              "Escura"
            ],
            correctIndex: 1
          },
          {
            questionPt: "O que o banheiro tem?",
            options: [
              "Uma banheira",
              "Um chuveiro",
              "Um espelho grande"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-105-e2",
        type: "multiple-choice",
        promptPt: "Onde você guarda a comida gelada?",
        answerEn: "The food is in the fridge.",
        translationPt: "A comida está na geladeira.",
        explanationPt: "Fridge é geladeira (forma curta de refrigerator).",
        ipa: "/ðə fud ɪz ɪn ðə frɪdʒ/",
        vocab: [
          {
            term: "fridge",
            pt: "geladeira",
            example: "The food is in the fridge."
          },
          {
            term: "stove",
            pt: "fogão",
            example: "The stove is in the kitchen."
          }
        ],
        options: [
          "The food is in the stove.",
          "The food is in the fridge.",
          "The food is in the mirror.",
          "The food is in the wardrobe."
        ],
        correctIndex: 1
      },
      {
        id: "a1-105-e3",
        type: "fill-blank",
        promptPt: "Complete: a mesa fica na sala de jantar.",
        answerEn: "The table is in the dining room.",
        translationPt: "A mesa fica na sala de jantar.",
        explanationPt: "Dining room é a sala de jantar; table é mesa.",
        ipa: "/ðə ˈteɪbəl ɪz ɪn ðə ˈdaɪnɪŋ rum/",
        vocab: [
          {
            term: "table",
            pt: "mesa",
            example: "The table is in the dining room."
          },
          {
            term: "dining room",
            pt: "sala de jantar",
            example: "The table is in the dining room."
          }
        ],
        template: "The ___ is in the dining room.",
        options: [
          "bed",
          "table",
          "shower",
          "garden"
        ],
        correctIndex: 1
      },
      {
        id: "a1-105-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre o sofá.",
        answerEn: "There is a sofa near the window.",
        translationPt: "Tem um sofá perto da janela.",
        explanationPt: "There is apresenta algo que existe no lugar.",
        ipa: "/ðɛr ɪz ə ˈsoʊfə nɪr ðə ˈwɪndoʊ/",
        vocab: [
          {
            term: "sofa",
            pt: "sofá",
            example: "There is a sofa near the window."
          },
          {
            term: "chair",
            pt: "cadeira",
            example: "There is a chair near the table."
          }
        ],
        words: [
          "sofa",
          "the",
          "is",
          "window",
          "chairs",
          "a",
          "kitchen",
          "There",
          "near"
        ]
      },
      {
        id: "a1-105-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "My bed is next to the wardrobe.",
        translationPt: "Minha cama fica ao lado do guarda-roupa.",
        explanationPt: "Next to = ao lado de. Wardrobe é guarda-roupa.",
        ipa: "/maɪ bɛd ɪz nɛkst tu ðə ˈwɔrdroʊb/",
        vocab: [
          {
            term: "bed",
            pt: "cama",
            example: "My bed is next to the wardrobe."
          },
          {
            term: "wardrobe",
            pt: "guarda-roupa",
            example: "My bed is next to the wardrobe."
          }
        ],
        audioText: "My bed is next to the wardrobe."
      },
      {
        id: "a1-105-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro sobre o espelho.",
        answerEn: "There is a mirror in the hallway.",
        translationPt: "Tem um espelho no corredor.",
        explanationPt: "Para existir num lugar: there is, não have.",
        ipa: "/ðɛr ɪz ə ˈmɪrər ɪn ðə ˈhɔlweɪ/",
        vocab: [
          {
            term: "mirror",
            pt: "espelho",
            example: "There is a mirror in the hallway."
          },
          {
            term: "hallway",
            pt: "corredor",
            example: "There is a mirror in the hallway."
          }
        ],
        wrongSentence: "Have a mirror in the hallway."
      },
      {
        id: "a1-105-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "We have coffee on the balcony.",
        translationPt: "Nós tomamos café na sacada.",
        explanationPt: "Balcony é sacada/varanda do apartamento.",
        ipa: "/wi hæv ˈkɔfi ɑn ðə ˈbælkəni/",
        vocab: [
          {
            term: "balcony",
            pt: "sacada / varanda",
            example: "We have coffee on the balcony."
          }
        ],
        audioText: "We have coffee on the balcony."
      },
      {
        id: "a1-105-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta descrevendo sua casa.",
        answerEn: "My house has a garden and a big kitchen.",
        translationPt: "Minha casa tem um jardim e uma cozinha grande.",
        explanationPt: "Has funciona para a casa: My house has...",
        ipa: "/maɪ haʊs hæz ə ˈɡɑrdən ənd ə bɪɡ ˈkɪtʃən/",
        vocab: [
          {
            term: "garden",
            pt: "jardim",
            example: "My house has a garden and a big kitchen."
          }
        ],
        questionEn: "Tell me about your house.",
        questionPt: "Me conte sobre sua casa.",
        minWords: 8,
        keywords: [
          "kitchen",
          "garden",
          "big"
        ]
      }
    ]
  },
  {
    id: "a1-106",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 106,
    icon: "🧹",
    title: "Tarefas de casa e quem faz o quê",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar das tarefas de casa e dividir quem faz o quê em casa.",
    grammarGuide: {
      title: "Presente simples para rotina: I cook, she cooks",
      rule: "Rotina usa presente simples. Com he/she, o verbo ganha s: She cooks dinner. I wash the dishes.",
      examples: [
        {
          en: "I wash the dishes every night.",
          pt: "Eu lavo a louça toda noite."
        },
        {
          en: "He takes out the trash.",
          pt: "Ele tira o lixo."
        }
      ],
      brTrap: "Não esqueça o s com he/she: 'She cook' está errado; o certo é She cooks."
    },
    exercises: [
      {
        id: "a1-106-e1",
        type: "reading",
        promptPt: "Leia sobre a rotina da casa e responda.",
        answerEn: "Ana cooks dinner on weekdays.",
        translationPt: "A Ana cozinha o jantar nos dias úteis.",
        explanationPt: "Cook dinner = fazer o jantar.",
        ipa: "/ˈænə kʊks ˈdɪnər ɑn ˈwikdeɪz/",
        vocab: [
          {
            term: "cook dinner",
            pt: "fazer o jantar",
            example: "Ana cooks dinner on weekdays."
          },
          {
            term: "wash the dishes",
            pt: "lavar a louça",
            example: "Tom washes the dishes after dinner."
          },
          {
            term: "tidy up",
            pt: "arrumar / organizar",
            example: "We tidy up on Sunday."
          }
        ],
        passage: "Ana and Tom share a house. Ana cooks dinner on weekdays. Tom washes the dishes after dinner. On Saturdays, Ana does the laundry and Tom vacuums the floor. They tidy up together on Sunday morning.",
        questions: [
          {
            questionPt: "Quem lava a louça?",
            options: [
              "A Ana",
              "O Tom",
              "Os dois juntos"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Quando eles arrumam a casa juntos?",
            options: [
              "No sábado",
              "No domingo de manhã",
              "Nos dias úteis"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-106-e2",
        type: "multiple-choice",
        promptPt: "O lixo está cheio. O que você faz?",
        answerEn: "I take out the trash.",
        translationPt: "Eu tiro o lixo.",
        explanationPt: "Take out the trash é a expressão fixa para tirar o lixo.",
        ipa: "/aɪ teɪk aʊt ðə træʃ/",
        vocab: [
          {
            term: "take out the trash",
            pt: "tirar o lixo",
            example: "I take out the trash."
          },
          {
            term: "do the laundry",
            pt: "lavar a roupa",
            example: "Ana does the laundry on Saturday."
          }
        ],
        options: [
          "I take out the trash.",
          "I make the trash.",
          "I wash the trash.",
          "I cook the trash."
        ],
        correctIndex: 0
      },
      {
        id: "a1-106-e3",
        type: "fill-blank",
        promptPt: "Complete: ela passa aspirador no sábado.",
        answerEn: "She vacuums the floor on Saturday.",
        translationPt: "Ela passa aspirador no chão no sábado.",
        explanationPt: "Vacuum the floor = passar aspirador; com she, vacuums.",
        ipa: "/ʃi ˈvækjuːmz ðə flɔr ɑn ˈsætərdeɪ/",
        vocab: [
          {
            term: "vacuum the floor",
            pt: "passar aspirador no chão",
            example: "She vacuums the floor on Saturday."
          },
          {
            term: "sweep the floor",
            pt: "varrer o chão",
            example: "I sweep the floor in the morning."
          }
        ],
        template: "She ___ the floor on Saturday.",
        options: [
          "vacuum",
          "vacuums",
          "vacuuming",
          "to vacuum"
        ],
        correctIndex: 1
      },
      {
        id: "a1-106-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre arrumar a cama.",
        answerEn: "I make the bed every morning.",
        translationPt: "Eu arrumo a cama toda manhã.",
        explanationPt: "Make the bed é arrumar a cama, não 'do the bed'.",
        ipa: "/aɪ meɪk ðə bɛd ˈɛvri ˈmɔrnɪŋ/",
        vocab: [
          {
            term: "make the bed",
            pt: "arrumar a cama",
            example: "I make the bed every morning."
          },
          {
            term: "set the table",
            pt: "pôr a mesa",
            example: "I set the table for dinner."
          }
        ],
        words: [
          "dishes",
          "bed",
          "every",
          "make",
          "laundry",
          "morning",
          "I",
          "the"
        ]
      },
      {
        id: "a1-106-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "Please water the plants today.",
        translationPt: "Por favor, regue as plantas hoje.",
        explanationPt: "Water como verbo é regar.",
        ipa: "/pliz ˈwɔtər ðə plænts təˈdeɪ/",
        vocab: [
          {
            term: "water the plants",
            pt: "regar as plantas",
            example: "Please water the plants today."
          },
          {
            term: "clean the bathroom",
            pt: "limpar o banheiro",
            example: "Please clean the bathroom today."
          }
        ],
        audioText: "Please water the plants today."
      },
      {
        id: "a1-106-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro sobre passar roupa.",
        answerEn: "He does the ironing on Sunday.",
        translationPt: "Ele passa a roupa no domingo.",
        explanationPt: "Do the ironing é passar roupa; com he, does.",
        ipa: "/hi dʌz ði ˈaɪərnɪŋ ɑn ˈsʌndeɪ/",
        vocab: [
          {
            term: "do the ironing",
            pt: "passar a roupa",
            example: "He does the ironing on Sunday."
          },
          {
            term: "mop the floor",
            pt: "passar pano no chão",
            example: "He mops the floor on Sunday."
          }
        ],
        wrongSentence: "He do the ironing on Sunday."
      },
      {
        id: "a1-106-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "We hang out the laundry outside.",
        translationPt: "Nós estendemos a roupa lá fora.",
        explanationPt: "Hang out the laundry = estender a roupa no varal.",
        ipa: "/wi hæŋ aʊt ðə ˈlɔndri aʊtˈsaɪd/",
        vocab: [
          {
            term: "hang out the laundry",
            pt: "estender a roupa",
            example: "We hang out the laundry outside."
          }
        ],
        audioText: "We hang out the laundry outside."
      },
      {
        id: "a1-106-e8",
        type: "free-writing",
        promptPt: "Escreva quem faz o quê na sua casa.",
        answerEn: "I cook dinner and my sister washes the dishes. My father takes out the trash. We tidy up on Saturday.",
        translationPt: "Eu faço o jantar e minha irmã lava a louça. Meu pai tira o lixo. Nós arrumamos a casa no sábado.",
        explanationPt: "Lembre do s: my sister washes, my father takes.",
        ipa: "/aɪ kʊk ˈdɪnər ənd maɪ ˈsɪstər ˈwɑʃɪz ðə ˈdɪʃɪz maɪ ˈfɑðər teɪks aʊt ðə træʃ wi ˈtaɪdi ʌp ɑn ˈsætərdeɪ/",
        vocab: [
          {
            term: "dust the shelves",
            pt: "tirar o pó das prateleiras",
            example: "I dust the shelves every week."
          }
        ],
        minWords: 15,
        keywords: [
          "cook",
          "dishes",
          "trash"
        ]
      }
    ]
  },
  {
    id: "a1-107",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-3",
    order: 107,
    icon: "🏁",
    title: "Checkpoint: pessoas, casa e rotina",
    xp: 50,
    durationMin: 8,
    objectivePt: "Revisar cumprimentos, preços, horas, descrições, casa e tarefas em situações misturadas.",
    grammarGuide: {
      title: "Revisão rápida do capítulo",
      rule: "Good evening ao chegar, Good night ao sair. There is/are para a casa. He/she + verbo com s para rotina.",
      examples: [
        {
          en: "Good evening! She cooks dinner at seven.",
          pt: "Boa noite! Ela faz o jantar às sete."
        },
        {
          en: "There is a sofa in the kitchen? No, in the living room.",
          pt: "Tem um sofá na cozinha? Não, na sala de estar."
        }
      ],
      brTrap: "Os três erros do capítulo: Good night ao chegar, have para 'tem' na casa, e esquecer o s com he/she."
    },
    exercises: [
      {
        id: "a1-107-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo e responda.",
        answerEn: "Good evening, Mrs. Lee. How are you?",
        translationPt: "Boa noite, Sra. Lee. Como a senhora está?",
        explanationPt: "Formal ao chegar à noite: Good evening.",
        ipa: "/ɡʊd ˈivnɪŋ, ˈmɪsɪz li. haʊ ɑr ju/",
        vocab: [
          {
            term: "good evening",
            pt: "boa noite (ao chegar)",
            example: "Good evening, Mrs. Lee. How are you?"
          },
          {
            term: "set the table",
            pt: "pôr a mesa",
            example: "I set the table for dinner."
          }
        ],
        lines: [
          {
            speaker: "Ana",
            text: "Good evening, Mrs. Lee. How are you?",
            translationPt: "Boa noite, Sra. Lee. Como a senhora está?"
          },
          {
            speaker: "Mrs. Lee",
            text: "I am fine, thanks. Dinner is at seven.",
            translationPt: "Estou bem, obrigada. O jantar é às sete."
          },
          {
            speaker: "Ana",
            text: "Great. I set the table.",
            translationPt: "Ótimo. Eu ponho a mesa."
          },
          {
            speaker: "Tom",
            text: "Thank you very much.",
            translationPt: "Muito obrigado."
          }
        ],
        questions: [
          {
            questionPt: "Que horas é o jantar?",
            options: [
              "Às seis",
              "Às sete",
              "Às oito"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Quem põe a mesa?",
            options: [
              "A Ana",
              "O Tom",
              "A Sra. Lee"
            ],
            correctIndex: 0
          }
        ]
      },
      {
        id: "a1-107-e2",
        type: "multiple-choice",
        promptPt: "Você paga 10 dólares por algo de 6. O caixa diz:",
        answerEn: "Here is your change: 4 dollars.",
        translationPt: "Aqui está seu troco: 4 dólares.",
        explanationPt: "Change é troco.",
        ipa: "/hɪr ɪz jʊər tʃeɪndʒ: fɔr ˈdɑlərz/",
        vocab: [
          {
            term: "change",
            pt: "troco",
            example: "Here is your change: 4 dollars."
          }
        ],
        options: [
          "Here is your change: 4 dollars.",
          "Here is your price: 4 dollars.",
          "Here is your cheap: 4 dollars.",
          "Here is your coin: 4 dollars."
        ],
        correctIndex: 0
      },
      {
        id: "a1-107-e3",
        type: "fill-blank",
        promptPt: "Complete a hora: 8:30.",
        answerEn: "The class is at half past eight.",
        translationPt: "A aula é às oito e meia.",
        explanationPt: "Half past eight = 8:30.",
        ipa: "/ðə klæs ɪz æt hæf pæst eɪt/",
        vocab: [
          {
            term: "half past",
            pt: "e meia (hora)",
            example: "The class is at half past eight."
          }
        ],
        template: "The class is at ___ past eight.",
        options: [
          "quarter",
          "half",
          "noon",
          "late"
        ],
        correctIndex: 1
      },
      {
        id: "a1-107-e4",
        type: "word-bank",
        promptPt: "Monte: 'Ela é alta e tem cabelo cacheado.'",
        answerEn: "She is tall and has curly hair.",
        translationPt: "Ela é alta e tem cabelo cacheado.",
        explanationPt: "Is para altura, has para cabelo.",
        ipa: "/ʃi ɪz tɔl ənd hæz ˈkɜrli hɛr/",
        vocab: [
          {
            term: "tall",
            pt: "alto(a)",
            example: "She is tall and has curly hair."
          },
          {
            term: "curly hair",
            pt: "cabelo cacheado",
            example: "She is tall and has curly hair."
          }
        ],
        words: [
          "is",
          "hair",
          "She",
          "curly",
          "has",
          "friendly",
          "and",
          "bed",
          "tall"
        ]
      },
      {
        id: "a1-107-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "There is a mirror in the bathroom.",
        translationPt: "Tem um espelho no banheiro.",
        explanationPt: "There is para algo que existe no lugar.",
        ipa: "/ðɛr ɪz ə ˈmɪrər ɪn ðə ˈbæθrum/",
        vocab: [
          {
            term: "mirror",
            pt: "espelho",
            example: "There is a mirror in the bathroom."
          },
          {
            term: "bathroom",
            pt: "banheiro",
            example: "There is a mirror in the bathroom."
          }
        ],
        audioText: "There is a mirror in the bathroom."
      },
      {
        id: "a1-107-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro de rotina.",
        answerEn: "He washes the dishes every night.",
        translationPt: "Ele lava a louça toda noite.",
        explanationPt: "Com he, o verbo ganha s/es: washes.",
        ipa: "/hi ˈwɑʃɪz ðə ˈdɪʃɪz ˈɛvri naɪt/",
        vocab: [
          {
            term: "wash the dishes",
            pt: "lavar a louça",
            example: "He washes the dishes every night."
          }
        ],
        wrongSentence: "He wash the dishes every night."
      },
      {
        id: "a1-107-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "See you tomorrow at noon, Ana.",
        translationPt: "Te vejo amanhã ao meio-dia, Ana.",
        explanationPt: "See you tomorrow + at noon marca o encontro.",
        ipa: "/si ju təˈmɑroʊ æt nun, ˈænə/",
        vocab: [
          {
            term: "see you tomorrow",
            pt: "até amanhã",
            example: "See you tomorrow at noon, Ana."
          },
          {
            term: "noon",
            pt: "meio-dia",
            example: "See you tomorrow at noon, Ana."
          }
        ],
        audioText: "See you tomorrow at noon, Ana."
      },
      {
        id: "a1-107-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta sobre sua casa e rotina.",
        answerEn: "I cook dinner and I tidy up on Saturday.",
        translationPt: "Eu faço o jantar e arrumo a casa no sábado.",
        explanationPt: "Rotina no presente simples, direto.",
        ipa: "/aɪ kʊk ˈdɪnər ənd aɪ ˈtaɪdi ʌp ɑn ˈsætərdeɪ/",
        vocab: [
          {
            term: "cook dinner",
            pt: "fazer o jantar",
            example: "I cook dinner and I tidy up on Saturday."
          },
          {
            term: "tidy up",
            pt: "arrumar / organizar",
            example: "I cook dinner and I tidy up on Saturday."
          }
        ],
        questionEn: "What do you do at home?",
        questionPt: "O que você faz em casa?",
        minWords: 8,
        keywords: [
          "cook dinner",
          "tidy up",
          "Saturday"
        ]
      }
    ],
    isCheckpoint: true
  },
  {
    id: "a1-108",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 108,
    icon: "🧺",
    title: "Comida em casa: geladeira, despensa e lista de compras",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar do que tem e do que falta em casa e montar uma lista de compras simples.",
    grammarGuide: {
      title: "Some e any com comida",
      rule: "Some em frases afirmativas: We have some rice. Any é o padrão em perguntas e negativas: Do we have any eggs? We don't have any milk. (Some em pergunta aparece quando você espera um 'sim'.)",
      examples: [
        {
          en: "We have some cheese in the fridge.",
          pt: "Temos um pouco de queijo na geladeira."
        },
        {
          en: "Do we have any bread?",
          pt: "Temos pão?"
        }
      ],
      brTrap: "Não diga 'We have any milk' afirmando. Afirmativa pede some; any é pergunta e negação."
    },
    exercises: [
      {
        id: "a1-108-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo sobre a lista de compras e responda.",
        answerEn: "We need milk, eggs and bread.",
        translationPt: "Precisamos de leite, ovos e pão.",
        explanationPt: "We need + itens é o jeito direto de montar a lista.",
        ipa: "/wi nid mɪlk, ɛɡz ənd brɛd/",
        vocab: [
          {
            term: "milk",
            pt: "leite",
            example: "We need milk, eggs and bread."
          },
          {
            term: "eggs",
            pt: "ovos",
            example: "We need milk, eggs and bread."
          },
          {
            term: "shopping list",
            pt: "lista de compras",
            example: "Put cheese on the shopping list."
          }
        ],
        lines: [
          {
            speaker: "Ana",
            text: "What do we need from the store?",
            translationPt: "O que precisamos da loja?"
          },
          {
            speaker: "Tom",
            text: "We need milk, eggs and bread.",
            translationPt: "Precisamos de leite, ovos e pão."
          },
          {
            speaker: "Ana",
            text: "Do we have any cheese?",
            translationPt: "Temos queijo?"
          },
          {
            speaker: "Tom",
            text: "No. Put cheese on the shopping list.",
            translationPt: "Não. Coloca queijo na lista de compras."
          }
        ],
        questions: [
          {
            questionPt: "O que eles precisam comprar?",
            options: [
              "Leite, ovos e pão",
              "Arroz e feijão",
              "Café e açúcar"
            ],
            correctIndex: 0
          },
          {
            questionPt: "Tem queijo em casa?",
            options: [
              "Sim",
              "Não",
              "Um pouco"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-108-e2",
        type: "multiple-choice",
        promptPt: "Falta pão em casa. O que você diz?",
        answerEn: "We don't have any bread.",
        translationPt: "Não temos pão.",
        explanationPt: "Negativa com any: don't have any bread.",
        ipa: "/wi doʊnt hæv ˈɛni brɛd/",
        vocab: [
          {
            term: "bread",
            pt: "pão",
            example: "We don't have any bread."
          },
          {
            term: "cheese",
            pt: "queijo",
            example: "Do we have any cheese?"
          }
        ],
        options: [
          "We don't have some bread.",
          "We don't have any bread.",
          "We doesn't have any bread.",
          "We not have any bread."
        ],
        correctIndex: 1
      },
      {
        id: "a1-108-e3",
        type: "fill-blank",
        promptPt: "Complete afirmando que tem arroz.",
        answerEn: "We have some rice at home.",
        translationPt: "Temos arroz em casa.",
        explanationPt: "Afirmativa usa some antes de comida incontável.",
        ipa: "/wi hæv sʌm raɪs æt hoʊm/",
        vocab: [
          {
            term: "rice",
            pt: "arroz",
            example: "We have some rice at home."
          },
          {
            term: "beans",
            pt: "feijão",
            example: "We have some beans at home."
          }
        ],
        template: "We have ___ rice at home.",
        options: [
          "any",
          "some",
          "many",
          "a"
        ],
        correctIndex: 1
      },
      {
        id: "a1-108-e4",
        type: "word-bank",
        promptPt: "Monte: 'Eu como pão com manteiga no café da manhã.'",
        answerEn: "I eat bread and butter for breakfast.",
        translationPt: "Eu como pão com manteiga no café da manhã.",
        explanationPt: "Bread and butter é a dupla clássica do café da manhã.",
        ipa: "/aɪ it brɛd ənd ˈbʌtər fər ˈbrɛkfəst/",
        vocab: [
          {
            term: "butter",
            pt: "manteiga",
            example: "I eat bread and butter for breakfast."
          },
          {
            term: "coffee",
            pt: "café",
            example: "I drink coffee for breakfast."
          }
        ],
        words: [
          "eat",
          "butter",
          "for",
          "and",
          "rice",
          "bread",
          "salt",
          "I",
          "breakfast"
        ]
      },
      {
        id: "a1-108-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "The chicken is in the fridge.",
        translationPt: "O frango está na geladeira.",
        explanationPt: "Chicken é frango, a carne e o animal.",
        ipa: "/ðə ˈtʃɪkən ɪz ɪn ðə frɪdʒ/",
        vocab: [
          {
            term: "chicken",
            pt: "frango",
            example: "The chicken is in the fridge."
          },
          {
            term: "vegetables",
            pt: "legumes / verduras",
            example: "We need vegetables from the store."
          }
        ],
        audioText: "The chicken is in the fridge."
      },
      {
        id: "a1-108-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro da pergunta sobre açúcar.",
        answerEn: "Do we have any sugar?",
        translationPt: "Temos açúcar?",
        explanationPt: "Pergunta usa any: Do we have any...?",
        ipa: "/du wi hæv ˈɛni ˈʃʊɡər/",
        vocab: [
          {
            term: "sugar",
            pt: "açúcar",
            example: "Do we have any sugar?"
          },
          {
            term: "salt",
            pt: "sal",
            example: "Do we have any salt?"
          }
        ],
        wrongSentence: "Do we have a sugar?"
      },
      {
        id: "a1-108-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "I buy apples and juice today.",
        translationPt: "Eu compro maçãs e suco hoje.",
        explanationPt: "Apples no plural para itens contáveis da lista.",
        ipa: "/aɪ baɪ ˈæpəlz ənd dʒus təˈdeɪ/",
        vocab: [
          {
            term: "apples",
            pt: "maçãs",
            example: "I buy apples and juice today."
          },
          {
            term: "juice",
            pt: "suco",
            example: "I buy apples and juice today."
          }
        ],
        audioText: "I buy apples and juice today."
      },
      {
        id: "a1-108-e8",
        type: "free-writing",
        promptPt: "Escreva sua lista de compras e o que já tem em casa.",
        answerEn: "We have some rice and beans at home. I need milk, eggs, bread and cheese from the store today.",
        translationPt: "Temos arroz e feijão em casa. Preciso de leite, ovos, pão e queijo da loja hoje.",
        explanationPt: "Some para o que tem; need para o que falta.",
        ipa: "/wi hæv sʌm raɪs ənd binz æt hoʊm aɪ nid mɪlk ɛɡz brɛd ənd tʃiz frəm ðə stɔr təˈdeɪ/",
        vocab: [
          {
            term: "beans",
            pt: "feijão",
            example: "We have some rice and beans at home."
          }
        ],
        minWords: 15,
        keywords: [
          "rice",
          "milk",
          "bread"
        ]
      }
    ]
  },
  {
    id: "a1-109",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 109,
    icon: "🍽️",
    title: "No restaurante: cardápio, pedidos e restrições",
    xp: 50,
    durationMin: 8,
    objectivePt: "Pedir mesa, ler o cardápio, fazer o pedido e avisar o que você não come.",
    grammarGuide: {
      title: "Pedidos educados: Can I have...? / I'd like...",
      rule: "Para pedir: Can I have the menu, please? I'd like the chicken, please. I'd like é a forma curta de I would like, educada e direta.",
      examples: [
        {
          en: "Can I have the menu, please?",
          pt: "Posso ver o cardápio, por favor?"
        },
        {
          en: "I'd like the soup, please.",
          pt: "Eu gostaria da sopa, por favor."
        }
      ],
      brTrap: "Evite 'I want' no restaurante: soa como ordem. I'd like e Can I have...? são o padrão educado."
    },
    exercises: [
      {
        id: "a1-109-e1",
        type: "reading",
        promptPt: "Leia sobre um jantar e responda.",
        answerEn: "Ana orders vegetables and rice.",
        translationPt: "A Ana pede o frango com arroz.",
        explanationPt: "Order é pedir (comida); with rice é com arroz.",
        ipa: "/ˈænə ˈɔrdərz ðə ˈtʃɪkən wɪð raɪs/",
        vocab: [
          {
            term: "menu",
            pt: "cardápio",
            example: "Can I have the menu, please?"
          },
          {
            term: "waiter",
            pt: "garçom",
            example: "The waiter brings the menu."
          },
          {
            term: "vegetarian",
            pt: "vegetariano(a)",
            example: "Ana is vegetarian."
          }
        ],
        passage: "Ana and Tom are at a small restaurant. The waiter brings the menu. Ana is vegetarian, so she orders vegetables and rice. Tom orders the chicken. For dessert, they share a chocolate cake. The food is very good.",
        questions: [
          {
            questionPt: "Por que a Ana pede legumes e arroz?",
            options: [
              "Ela é vegetariana",
              "Ela não gosta de arroz",
              "O frango acabou"
            ],
            correctIndex: 0
          },
          {
            questionPt: "O que eles pedem de sobremesa?",
            options: [
              "Sorvete",
              "Bolo de chocolate",
              "Frutas"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-109-e2",
        type: "multiple-choice",
        promptPt: "Você chega ao restaurante com sua namorada. O que você diz?",
        answerEn: "A table for two, please.",
        translationPt: "Uma mesa para dois, por favor.",
        explanationPt: "A table for two é a frase pronta na entrada.",
        ipa: "/ə ˈteɪbəl fər tu, pliz/",
        vocab: [
          {
            term: "table for two",
            pt: "mesa para dois",
            example: "A table for two, please."
          },
          {
            term: "dessert",
            pt: "sobremesa",
            example: "For dessert, we share a cake."
          }
        ],
        options: [
          "A table for two, please.",
          "Two tables for me, please.",
          "A menu for two, please.",
          "A waiter for two, please."
        ],
        correctIndex: 0
      },
      {
        id: "a1-109-e3",
        type: "fill-blank",
        promptPt: "Complete o pedido de água sem gás.",
        answerEn: "Can I have still water, please?",
        translationPt: "Posso pedir água sem gás, por favor?",
        explanationPt: "Still water é água sem gás; sparkling é com gás.",
        ipa: "/kən aɪ hæv stɪl ˈwɔtər, pliz/",
        vocab: [
          {
            term: "still water",
            pt: "água sem gás",
            example: "Can I have still water, please?"
          },
          {
            term: "sparkling water",
            pt: "água com gás",
            example: "Can I have sparkling water, please?"
          }
        ],
        template: "Can I have ___ water, please?",
        options: [
          "spicy",
          "still",
          "ready",
          "main"
        ],
        correctIndex: 1
      },
      {
        id: "a1-109-e4",
        type: "word-bank",
        promptPt: "Monte a frase de quem já escolheu.",
        answerEn: "We are ready to order now.",
        translationPt: "Estamos prontos para pedir agora.",
        explanationPt: "Ready to order avisa o garçom que você já escolheu.",
        ipa: "/wi ɑr ˈrɛdi tu ˈɔrdər naʊ/",
        vocab: [
          {
            term: "ready to order",
            pt: "pronto para pedir",
            example: "We are ready to order now."
          },
          {
            term: "main course",
            pt: "prato principal",
            example: "The main course is chicken with rice."
          }
        ],
        words: [
          "menu",
          "order",
          "ready",
          "are",
          "We",
          "now",
          "to",
          "spicy"
        ]
      },
      {
        id: "a1-109-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "The soup is a little spicy.",
        translationPt: "A sopa é um pouco apimentada.",
        explanationPt: "Spicy é apimentado; a little é um pouco.",
        ipa: "/ðə sup ɪz ə ˈlɪtəl ˈspaɪsi/",
        vocab: [
          {
            term: "spicy",
            pt: "apimentado",
            example: "The soup is a little spicy."
          },
          {
            term: "starter",
            pt: "entrada (prato)",
            example: "The soup is the starter."
          }
        ],
        audioText: "The soup is a little spicy."
      },
      {
        id: "a1-109-e6",
        type: "error-hunt",
        promptPt: "Corrija o pedido mal-educado.",
        answerEn: "I'd like the fish, please.",
        translationPt: "Eu gostaria do peixe, por favor.",
        explanationPt: "I'd like substitui o I want, que soa como ordem.",
        ipa: "/aɪd laɪk ðə fɪʃ, pliz/",
        vocab: [
          {
            term: "today's special",
            pt: "prato do dia",
            example: "Today's special is fish."
          },
          {
            term: "side dish",
            pt: "acompanhamento",
            example: "Rice is the side dish."
          }
        ],
        wrongSentence: "I want the fish now."
      },
      {
        id: "a1-109-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "I like my steak well done.",
        translationPt: "Eu gosto do meu bife bem passado.",
        explanationPt: "Well done é o ponto bem passado da carne.",
        ipa: "/aɪ laɪk maɪ steɪk wɛl dʌn/",
        vocab: [
          {
            term: "well done",
            pt: "bem passado (carne)",
            example: "I like my steak well done."
          }
        ],
        audioText: "I like my steak well done."
      },
      {
        id: "a1-109-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta como se estivesse pedindo.",
        answerEn: "I'd like the chicken with rice, please.",
        translationPt: "Eu gostaria do frango com arroz, por favor.",
        explanationPt: "I'd like + prato + please fecha o pedido.",
        ipa: "/aɪd laɪk ðə ˈtʃɪkən wɪð raɪs, pliz/",
        vocab: [
          {
            term: "enjoy your meal",
            pt: "bom apetite",
            example: "Enjoy your meal!"
          }
        ],
        questionEn: "What would you like to eat?",
        questionPt: "O que você gostaria de comer?",
        minWords: 6,
        keywords: [
          "I'd like",
          "chicken",
          "please"
        ]
      }
    ]
  },
  {
    id: "a1-110",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 110,
    icon: "👕",
    title: "Roupas: tamanhos, cores e provador",
    xp: 50,
    durationMin: 8,
    objectivePt: "Comprar roupa falando de tamanho e cor, e pedir o provador sem travar.",
    grammarGuide: {
      title: "Tamanho: What size...? / too + adjetivo",
      rule: "Para perguntar tamanho: What size do you wear? Para problema: It's too tight (apertado demais), too loose (largo demais), too big, too small.",
      examples: [
        {
          en: "What size is this shirt?",
          pt: "Qual é o tamanho desta camisa?"
        },
        {
          en: "These pants are too tight.",
          pt: "Esta calça está apertada demais."
        }
      ],
      brTrap: "Tamanho de roupa e sapato é size: What size do you wear?"
    },
    exercises: [
      {
        id: "a1-110-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo na loja de roupas e responda.",
        answerEn: "Where is the fitting room?",
        translationPt: "Onde fica o provador?",
        explanationPt: "Fitting room é o provador da loja.",
        ipa: "/wɛr ɪz ðə ˈfɪtɪŋ rum/",
        vocab: [
          {
            term: "fitting room",
            pt: "provador",
            example: "Where is the fitting room?"
          },
          {
            term: "dress",
            pt: "vestido",
            example: "This dress is a medium."
          },
          {
            term: "medium",
            pt: "médio (tamanho M)",
            example: "I wear size medium."
          }
        ],
        lines: [
          {
            speaker: "Ana",
            text: "Excuse me, where is the fitting room?",
            translationPt: "Com licença, onde fica o provador?"
          },
          {
            speaker: "Tom",
            text: "It is over there, near the shoes.",
            translationPt: "Fica ali, perto dos sapatos."
          },
          {
            speaker: "Ana",
            text: "Thank you. This dress is a medium.",
            translationPt: "Obrigada. Este vestido é médio."
          },
          {
            speaker: "Tom",
            text: "We have small and large too.",
            translationPt: "Temos pequeno e grande também."
          }
        ],
        questions: [
          {
            questionPt: "Onde fica o provador?",
            options: [
              "Perto da entrada",
              "Perto dos sapatos",
              "No segundo andar"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Qual é o tamanho do vestido?",
            options: [
              "Pequeno",
              "Médio",
              "Grande"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-110-e2",
        type: "multiple-choice",
        promptPt: "A camisa aperta nos ombros. O que você diz?",
        answerEn: "This shirt is too tight.",
        translationPt: "Esta camisa está apertada demais.",
        explanationPt: "Too tight = apertado demais.",
        ipa: "/ðɪs ʃɜrt ɪz tu taɪt/",
        vocab: [
          {
            term: "shirt",
            pt: "camisa",
            example: "This shirt is too tight."
          },
          {
            term: "too tight",
            pt: "apertado demais",
            example: "This shirt is too tight."
          }
        ],
        options: [
          "This shirt is too tight.",
          "This shirt is too loose.",
          "This shirt is too cotton.",
          "This shirt is too size."
        ],
        correctIndex: 0
      },
      {
        id: "a1-110-e3",
        type: "fill-blank",
        promptPt: "Complete pedindo o tamanho grande.",
        answerEn: "Do you have this jacket in large?",
        translationPt: "Vocês têm esta jaqueta no tamanho grande?",
        explanationPt: "In large/small/medium indica o tamanho procurado.",
        ipa: "/du ju hæv ðɪs ˈdʒækɪt ɪn lɑrdʒ/",
        vocab: [
          {
            term: "jacket",
            pt: "jaqueta",
            example: "Do you have this jacket in large?"
          },
          {
            term: "large",
            pt: "grande (tamanho G)",
            example: "Do you have this jacket in large?"
          }
        ],
        template: "Do you have this jacket in ___?",
        options: [
          "large",
          "loose",
          "cotton",
          "shoes"
        ],
        correctIndex: 0
      },
      {
        id: "a1-110-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre a calça larga.",
        answerEn: "These pants are too loose for me.",
        translationPt: "Esta calça está larga demais para mim.",
        explanationPt: "Pants é plural: these pants are...",
        ipa: "/ðiz pænts ɑr tu lus fər mi/",
        vocab: [
          {
            term: "pants",
            pt: "calça",
            example: "These pants are too loose for me."
          },
          {
            term: "too loose",
            pt: "largo demais",
            example: "These pants are too loose for me."
          }
        ],
        words: [
          "shirt",
          "for",
          "tight",
          "pants",
          "me",
          "too",
          "loose",
          "These",
          "are"
        ]
      },
      {
        id: "a1-110-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "I wear size medium in shirts.",
        translationPt: "Eu uso tamanho médio em camisas.",
        explanationPt: "Wear size + tamanho é como você fala o seu tamanho.",
        ipa: "/aɪ wɛr saɪz ˈmidiəm ɪn ʃɜrts/",
        vocab: [
          {
            term: "size",
            pt: "tamanho",
            example: "I wear size medium in shirts."
          },
          {
            term: "small",
            pt: "pequeno (tamanho P)",
            example: "We have small and large too."
          }
        ],
        audioText: "I wear size medium in shirts."
      },
      {
        id: "a1-110-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro sobre o tecido.",
        answerEn: "This skirt is cotton.",
        translationPt: "Esta saia é de algodão.",
        explanationPt: "Tecido vem direto depois de is: is cotton.",
        ipa: "/ðɪs skɜrt ɪz ˈkɑtən/",
        vocab: [
          {
            term: "skirt",
            pt: "saia",
            example: "This skirt is cotton."
          },
          {
            term: "cotton",
            pt: "algodão",
            example: "This skirt is cotton."
          }
        ],
        wrongSentence: "This skirt is of cotton."
      },
      {
        id: "a1-110-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "My new shoes are very comfortable.",
        translationPt: "Meus sapatos novos são muito confortáveis.",
        explanationPt: "Shoes é plural: shoes are...",
        ipa: "/maɪ nu ʃuz ɑr ˈvɛri ˈkʌmfərtəbəl/",
        vocab: [
          {
            term: "shoes",
            pt: "sapatos",
            example: "My new shoes are very comfortable."
          }
        ],
        audioText: "My new shoes are very comfortable."
      },
      {
        id: "a1-110-e8",
        type: "free-writing",
        promptPt: "Escreva sobre uma roupa que você quer comprar: peça, cor e tamanho.",
        answerEn: "I want a blue jacket in medium. My old jacket is too small now. I like cotton clothes.",
        translationPt: "Quero uma jaqueta azul tamanho médio. Minha jaqueta velha está pequena demais agora. Gosto de roupas de algodão.",
        explanationPt: "Cor antes da peça: a blue jacket. Tamanho com in: in medium.",
        ipa: "/aɪ wɑnt ə blu ˈdʒækɪt ɪn ˈmidiəm maɪ oʊld ˈdʒækɪt ɪz tu smɔl naʊ aɪ laɪk ˈkɑtən kloʊðz/",
        vocab: [
          {
            term: "coat",
            pt: "casaco",
            example: "My coat is black."
          }
        ],
        minWords: 15,
        keywords: [
          "jacket",
          "medium",
          "small"
        ]
      }
    ]
  },
  {
    id: "a1-111",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 111,
    icon: "🏙️",
    title: "Lugares da cidade e o que dá pra fazer neles",
    xp: 50,
    durationMin: 8,
    objectivePt: "Nomear os lugares principais da cidade e dizer o que você faz em cada um.",
    grammarGuide: {
      title: "Go to + lugar; at the + lugar",
      rule: "Movimento: I go to the park. Estar no lugar: I am at the park. Escola e trabalho dispensam the quando é a sua: I go to school.",
      examples: [
        {
          en: "We go to the cinema on Friday.",
          pt: "Nós vamos ao cinema na sexta."
        },
        {
          en: "She is at the library now.",
          pt: "Ela está na biblioteca agora."
        }
      ],
      brTrap: "Não diga 'I go to the home'. Casa é go home, sem to e sem the."
    },
    exercises: [
      {
        id: "a1-111-e1",
        type: "reading",
        promptPt: "Leia sobre o bairro da Ana e responda.",
        answerEn: "There is a park near her house.",
        translationPt: "Tem um parque perto da casa dela.",
        explanationPt: "Near = perto de. There is apresenta o lugar.",
        ipa: "/ðɛr ɪz ə pɑrk nɪr hɜr haʊs/",
        vocab: [
          {
            term: "park",
            pt: "parque",
            example: "There is a park near her house."
          },
          {
            term: "market",
            pt: "mercado / feira",
            example: "There is a small market on her street."
          },
          {
            term: "gym",
            pt: "academia",
            example: "She goes to the gym in the morning."
          }
        ],
        passage: "Ana lives in a nice part of the city. There is a park near her house and a small market on her street. She goes to the gym in the morning. On Sundays, she visits the museum with her sister.",
        questions: [
          {
            questionPt: "O que tem perto da casa da Ana?",
            options: [
              "Um parque",
              "Um hospital",
              "Um banco"
            ],
            correctIndex: 0
          },
          {
            questionPt: "O que ela faz no domingo?",
            options: [
              "Vai à academia",
              "Visita o museu",
              "Vai ao mercado"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-111-e2",
        type: "multiple-choice",
        promptPt: "Você quer ler e estudar em silêncio. Para onde você vai?",
        answerEn: "I go to the library.",
        translationPt: "Eu vou à biblioteca.",
        explanationPt: "Library é biblioteca, não livraria.",
        ipa: "/aɪ ɡoʊ tu ðə ˈlaɪbrɛri/",
        vocab: [
          {
            term: "library",
            pt: "biblioteca",
            example: "I go to the library."
          },
          {
            term: "bank",
            pt: "banco",
            example: "The bank is near the park."
          }
        ],
        options: [
          "I go to the library.",
          "I go to the bank.",
          "I go to the hospital.",
          "I go to the bridge."
        ],
        correctIndex: 0
      },
      {
        id: "a1-111-e3",
        type: "fill-blank",
        promptPt: "Complete: o ônibus para aqui.",
        answerEn: "The bus stop is near the school.",
        translationPt: "O ponto de ônibus fica perto da escola.",
        explanationPt: "Bus stop é ponto de ônibus.",
        ipa: "/ðə bʌs stɑp ɪz nɪr ðə skul/",
        vocab: [
          {
            term: "bus stop",
            pt: "ponto de ônibus",
            example: "The bus stop is near the school."
          },
          {
            term: "school",
            pt: "escola",
            example: "The bus stop is near the school."
          }
        ],
        template: "The bus ___ is near the school.",
        options: [
          "driver",
          "stop",
          "square",
          "river"
        ],
        correctIndex: 1
      },
      {
        id: "a1-111-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre o cinema.",
        answerEn: "We watch movies at the cinema.",
        translationPt: "Nós assistimos a filmes no cinema.",
        explanationPt: "At the cinema para estar lá assistindo.",
        ipa: "/wi wɑtʃ ˈmuviz æt ðə ˈsɪnəmə/",
        vocab: [
          {
            term: "cinema",
            pt: "cinema",
            example: "We watch movies at the cinema."
          },
          {
            term: "museum",
            pt: "museu",
            example: "We visit the museum on Sunday."
          }
        ],
        words: [
          "at",
          "movies",
          "We",
          "park",
          "gym",
          "cinema",
          "watch",
          "the"
        ]
      },
      {
        id: "a1-111-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "The hospital is across the river.",
        translationPt: "O hospital fica do outro lado do rio.",
        explanationPt: "Across the river = do outro lado do rio.",
        ipa: "/ðə ˈhɑspɪtəl ɪz əˈkrɔs ðə ˈrɪvər/",
        vocab: [
          {
            term: "hospital",
            pt: "hospital",
            example: "The hospital is across the river."
          },
          {
            term: "river",
            pt: "rio",
            example: "The hospital is across the river."
          }
        ],
        audioText: "The hospital is across the river."
      },
      {
        id: "a1-111-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro sobre ir para casa.",
        answerEn: "I go home at six.",
        translationPt: "Eu vou para casa às seis.",
        explanationPt: "Go home não leva to nem the.",
        ipa: "/aɪ ɡoʊ hoʊm æt sɪks/",
        vocab: [
          {
            term: "supermarket",
            pt: "supermercado",
            example: "I go to the supermarket today."
          }
        ],
        wrongSentence: "I go to the home at six."
      },
      {
        id: "a1-111-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "The train station is very big.",
        translationPt: "A estação de trem é muito grande.",
        explanationPt: "Train station é estação de trem.",
        ipa: "/ðə treɪn ˈsteɪʃən ɪz ˈvɛri bɪɡ/",
        vocab: [
          {
            term: "train station",
            pt: "estação de trem",
            example: "The train station is very big."
          }
        ],
        audioText: "The train station is very big."
      },
      {
        id: "a1-111-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta sobre sua cidade.",
        answerEn: "I go to the park and the market near my house.",
        translationPt: "Eu vou ao parque e ao mercado perto da minha casa.",
        explanationPt: "Go to + lugar para os lugares da sua rotina.",
        ipa: "/aɪ ɡoʊ tu ðə pɑrk ənd ðə ˈmɑrkɪt nɪr maɪ haʊs/",
        vocab: [
          {
            term: "bridge",
            pt: "ponte",
            example: "The bridge is over the river."
          },
          {
            term: "square",
            pt: "praça",
            example: "The square is near my house."
          }
        ],
        questionEn: "What places do you go to in your city?",
        questionPt: "A quais lugares você vai na sua cidade?",
        minWords: 8,
        keywords: [
          "park",
          "market",
          "near"
        ]
      }
    ]
  },
  {
    id: "a1-112",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 112,
    icon: "🚌",
    title: "Transporte na cidade: ônibus, metrô e táxi/app",
    xp: 50,
    durationMin: 8,
    objectivePt: "Se locomover na cidade: pegar ônibus e metrô, chamar táxi ou carro de app e entender o básico do trajeto.",
    grammarGuide: {
      title: "Take the bus/subway; by bus, by taxi",
      rule: "Pegar transporte: take the bus, take the subway. Meio de transporte: by bus, by taxi, on foot (a pé).",
      examples: [
        {
          en: "I take the subway to work.",
          pt: "Eu pego o metrô para o trabalho."
        },
        {
          en: "We go by taxi at night.",
          pt: "Nós vamos de táxi à noite."
        }
      ],
      brTrap: "Não diga 'I go of bus'. Meio de transporte é by: by bus, by car. A pé é on foot."
    },
    exercises: [
      {
        id: "a1-112-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo sobre o trajeto e responda.",
        answerEn: "The subway is fast and cheap.",
        translationPt: "O metrô é rápido e barato.",
        explanationPt: "Subway é metrô nos Estados Unidos.",
        ipa: "/ðə ˈsʌbweɪ ɪz fæst ənd tʃip/",
        vocab: [
          {
            term: "subway",
            pt: "metrô",
            example: "The subway is fast and cheap."
          },
          {
            term: "bus",
            pt: "ônibus",
            example: "I take the bus to work."
          }
        ],
        lines: [
          {
            speaker: "Ana",
            text: "How do you go to work?",
            translationPt: "Como você vai para o trabalho?"
          },
          {
            speaker: "Tom",
            text: "I take the subway every day.",
            translationPt: "Eu pego o metrô todos os dias."
          },
          {
            speaker: "Ana",
            text: "Is it fast?",
            translationPt: "É rápido?"
          },
          {
            speaker: "Tom",
            text: "Yes, the subway is fast and cheap.",
            translationPt: "Sim, o metrô é rápido e barato."
          }
        ],
        questions: [
          {
            questionPt: "Como o Tom vai ao trabalho?",
            options: [
              "De ônibus",
              "De metrô",
              "De táxi"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Como é o metrô, segundo ele?",
            options: [
              "Lento e caro",
              "Rápido e barato",
              "Sempre cheio"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-112-e2",
        type: "multiple-choice",
        promptPt: "Está chovendo e você está atrasado. O que você faz?",
        answerEn: "I call a taxi now.",
        translationPt: "Eu chamo um táxi agora.",
        explanationPt: "Call a taxi é chamar um táxi ou carro de app.",
        ipa: "/aɪ kɔl ə ˈtæksi naʊ/",
        vocab: [
          {
            term: "taxi",
            pt: "táxi",
            example: "I call a taxi now."
          },
          {
            term: "call a taxi",
            pt: "chamar um táxi",
            example: "I call a taxi now."
          }
        ],
        options: [
          "I call a taxi now.",
          "I take a traffic now.",
          "I drive a passenger now.",
          "I walk a subway now."
        ],
        correctIndex: 0
      },
      {
        id: "a1-112-e3",
        type: "fill-blank",
        promptPt: "Complete falando do motorista.",
        answerEn: "The driver is very friendly.",
        translationPt: "O motorista é muito simpático.",
        explanationPt: "Driver é motorista; passenger é passageiro.",
        ipa: "/ðə ˈdraɪvər ɪz ˈvɛri ˈfrɛndli/",
        vocab: [
          {
            term: "driver",
            pt: "motorista",
            example: "The driver is very friendly."
          },
          {
            term: "passenger",
            pt: "passageiro",
            example: "The passenger is near the driver."
          }
        ],
        template: "The ___ is very friendly.",
        options: [
          "driver",
          "fare",
          "street",
          "map"
        ],
        correctIndex: 0
      },
      {
        id: "a1-112-e4",
        type: "word-bank",
        promptPt: "Monte a frase sobre a estação.",
        answerEn: "The subway station is near here.",
        translationPt: "A estação de metrô fica perto daqui.",
        explanationPt: "Subway station é estação de metrô.",
        ipa: "/ðə ˈsʌbweɪ ˈsteɪʃən ɪz nɪr hɪr/",
        vocab: [
          {
            term: "subway station",
            pt: "estação de metrô",
            example: "The subway station is near here."
          },
          {
            term: "street",
            pt: "rua",
            example: "The station is on this street."
          }
        ],
        words: [
          "The",
          "is",
          "traffic",
          "taxi",
          "near",
          "here",
          "station",
          "subway"
        ]
      },
      {
        id: "a1-112-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "The fare is three dollars today.",
        translationPt: "A passagem custa três dólares hoje.",
        explanationPt: "Fare é o preço da passagem de ônibus/metrô.",
        ipa: "/ðə fɛr ɪz θri ˈdɑlərz təˈdeɪ/",
        vocab: [
          {
            term: "fare",
            pt: "passagem (preço)",
            example: "The fare is three dollars today."
          },
          {
            term: "bus pass",
            pt: "passe de ônibus",
            example: "I have a bus pass."
          }
        ],
        audioText: "The fare is three dollars today."
      },
      {
        id: "a1-112-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro sobre ir de ônibus.",
        answerEn: "I go to school by bus.",
        translationPt: "Eu vou para a escola de ônibus.",
        explanationPt: "Meio de transporte com by: by bus.",
        ipa: "/aɪ ɡoʊ tu skul baɪ bʌs/",
        vocab: [
          {
            term: "ride",
            pt: "carona / trajeto",
            example: "I get a ride with my friend."
          },
          {
            term: "trip",
            pt: "viagem / trajeto",
            example: "The trip is fast."
          }
        ],
        wrongSentence: "I go to school of bus."
      },
      {
        id: "a1-112-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "The traffic is bad this morning.",
        translationPt: "O trânsito está ruim esta manhã.",
        explanationPt: "Traffic é trânsito; bad traffic é trânsito ruim.",
        ipa: "/ðə ˈtræfɪk ɪz bæd ðɪs ˈmɔrnɪŋ/",
        vocab: [
          {
            term: "traffic",
            pt: "trânsito",
            example: "The traffic is bad this morning."
          }
        ],
        audioText: "The traffic is bad this morning."
      },
      {
        id: "a1-112-e8",
        type: "free-writing",
        promptPt: "Escreva como você se locomove na sua cidade.",
        answerEn: "I take the bus to work every day. The traffic is bad in the morning. On Sunday, I get a ride with my friend.",
        translationPt: "Eu pego ônibus para o trabalho todos os dias. O trânsito é ruim de manhã. No domingo, pego carona com meu amigo.",
        explanationPt: "Take the bus para pegar; by bus para o meio.",
        ipa: "/aɪ teɪk ðə bʌs tu wɜrk ˈɛvri deɪ ðə ˈtræfɪk ɪz bæd ɪn ðə ˈmɔrnɪŋ ɑn ˈsʌndeɪ aɪ ɡɛt ə raɪd wɪð maɪ frɛnd/",
        vocab: [
          {
            term: "traffic light",
            pt: "semáforo",
            example: "The traffic light is red."
          },
          {
            term: "map",
            pt: "mapa",
            example: "I look at the map."
          }
        ],
        minWords: 15,
        keywords: [
          "bus",
          "traffic",
          "work"
        ]
      }
    ]
  },
  {
    id: "a1-113",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 113,
    icon: "🎟️",
    title: "Comprando ingressos e entradas",
    xp: 50,
    durationMin: 8,
    objectivePt: "Comprar ingresso para filme, show ou jogo, perguntar preço de estudante e horários.",
    grammarGuide: {
      title: "How much is a ticket? / Two tickets, please",
      rule: "Preço do ingresso: How much is a ticket? Comprar: Two tickets for the movie, please. Esgotado: sold out.",
      examples: [
        {
          en: "How much is a ticket for the show?",
          pt: "Quanto custa um ingresso para o show?"
        },
        {
          en: "Two tickets for tonight, please.",
          pt: "Dois ingressos para hoje à noite, por favor."
        }
      ],
      brTrap: "Ticket é ingresso; bill é conta/nota. Não peça 'two bills' na bilheteria."
    },
    exercises: [
      {
        id: "a1-113-e1",
        type: "reading",
        promptPt: "Leia sobre a compra de ingressos e responda.",
        answerEn: "They buy tickets for a concert.",
        translationPt: "Eles compram ingressos para um show.",
        explanationPt: "Concert é show de música; ticket é ingresso.",
        ipa: "/ðeɪ baɪ ˈtɪkɪts fər ə ˈkɑnsərt/",
        vocab: [
          {
            term: "ticket",
            pt: "ingresso",
            example: "They buy tickets for a concert."
          },
          {
            term: "concert",
            pt: "show (de música)",
            example: "They buy tickets for a concert."
          },
          {
            term: "book online",
            pt: "reservar/comprar online",
            example: "They book online."
          }
        ],
        passage: "Ana and Tom love music. They buy tickets for a concert on Saturday. The tickets are not expensive. Ana is a student, so her ticket is half price. They book online and choose seats near the front.",
        questions: [
          {
            questionPt: "Para que eles compram ingressos?",
            options: [
              "Um filme",
              "Um show",
              "Um jogo"
            ],
            correctIndex: 1
          },
          {
            questionPt: "Por que o ingresso da Ana é mais barato?",
            options: [
              "Ela compra online",
              "Ela é estudante",
              "Ela compra dois"
            ],
            correctIndex: 1
          }
        ]
      },
      {
        id: "a1-113-e2",
        type: "multiple-choice",
        promptPt: "Você está na bilheteria com um amigo. O que você diz?",
        answerEn: "Two tickets for the movie, please.",
        translationPt: "Dois ingressos para o filme, por favor.",
        explanationPt: "Número + tickets for + evento + please.",
        ipa: "/tu ˈtɪkɪts fər ðə ˈmuvi, pliz/",
        vocab: [
          {
            term: "movie",
            pt: "filme",
            example: "Two tickets for the movie, please."
          }
        ],
        options: [
          "Two tickets for the movie, please.",
          "Two bills for the movie, please.",
          "Two movies for the ticket, please.",
          "Two shows for the movie, please."
        ],
        correctIndex: 0
      },
      {
        id: "a1-113-e3",
        type: "fill-blank",
        promptPt: "Complete: os ingressos acabaram.",
        answerEn: "Sorry, the show is sold out.",
        translationPt: "Desculpe, o show está esgotado.",
        explanationPt: "Sold out = esgotado, sem ingressos.",
        ipa: "/ˈsɑri, ðə ʃoʊ ɪz soʊld aʊt/",
        vocab: [
          {
            term: "sold out",
            pt: "esgotado",
            example: "Sorry, the show is sold out."
          },
          {
            term: "available",
            pt: "disponível",
            example: "Tickets are available today."
          }
        ],
        template: "Sorry, the show is ___ out.",
        options: [
          "sold",
          "free",
          "open",
          "ready"
        ],
        correctIndex: 0
      },
      {
        id: "a1-113-e4",
        type: "word-bank",
        promptPt: "Monte a pergunta sobre preço de estudante.",
        answerEn: "Is there a student price today?",
        translationPt: "Tem preço de estudante hoje?",
        explanationPt: "Student price é o preço com desconto para estudante.",
        ipa: "/ɪz ðɛr ə ˈstudənt praɪs təˈdeɪ/",
        vocab: [
          {
            term: "student price",
            pt: "preço de estudante",
            example: "Is there a student price today?"
          },
          {
            term: "box office",
            pt: "bilheteria",
            example: "The box office is over there."
          }
        ],
        words: [
          "student",
          "a",
          "price",
          "today",
          "there",
          "row",
          "Is",
          "ticket"
        ]
      },
      {
        id: "a1-113-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "Your seat is in row five.",
        translationPt: "Seu assento fica na fileira cinco.",
        explanationPt: "Row é fileira; seat é assento.",
        ipa: "/jʊər sit ɪz ɪn roʊ faɪv/",
        vocab: [
          {
            term: "seat",
            pt: "assento",
            example: "Your seat is in row five."
          },
          {
            term: "row",
            pt: "fileira",
            example: "Your seat is in row five."
          }
        ],
        audioText: "Your seat is in row five."
      },
      {
        id: "a1-113-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro na entrada do museu.",
        answerEn: "The entrance is over there.",
        translationPt: "A entrada fica ali.",
        explanationPt: "Entrance é entrada; exit é saída.",
        ipa: "/ði ˈɛntrəns ɪz ˈoʊvər ðɛr/",
        vocab: [
          {
            term: "entrance",
            pt: "entrada",
            example: "The entrance is over there."
          },
          {
            term: "exit",
            pt: "saída",
            example: "The exit is over there."
          }
        ],
        wrongSentence: "The exit is over there, we go in here."
      },
      {
        id: "a1-113-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "The museum has free entry today.",
        translationPt: "O museu tem entrada gratuita hoje.",
        explanationPt: "Free entry é entrada gratuita.",
        ipa: "/ðə mjuˈziəm hæz fri ˈɛntri təˈdeɪ/",
        vocab: [
          {
            term: "free entry",
            pt: "entrada gratuita",
            example: "The museum has free entry today."
          }
        ],
        audioText: "The museum has free entry today."
      },
      {
        id: "a1-113-e8",
        type: "open-speaking",
        promptPt: "Responda em voz alta comprando ingressos.",
        answerEn: "Two tickets for tonight, please. How much is it?",
        translationPt: "Dois ingressos para hoje à noite, por favor. Quanto custa?",
        explanationPt: "Pedido + pergunta de preço, direto na bilheteria.",
        ipa: "/tu ˈtɪkɪts fər təˈnaɪt, pliz. haʊ mʌtʃ ɪz ɪt/",
        vocab: [
          {
            term: "opening hours",
            pt: "horário de funcionamento",
            example: "What are the opening hours?"
          },
          {
            term: "how many",
            pt: "quantos(as)",
            example: "How many tickets do you want?"
          }
        ],
        questionEn: "How many tickets do you want?",
        questionPt: "Quantos ingressos você quer?",
        minWords: 8,
        keywords: [
          "tickets",
          "tonight",
          "please"
        ]
      }
    ]
  },
  {
    id: "a1-114",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-4",
    order: 114,
    icon: "🏁",
    title: "Checkpoint: comida, cidade e transporte",
    xp: 50,
    durationMin: 8,
    objectivePt: "Revisar comida em casa, restaurante, roupas, lugares da cidade, transporte e ingressos.",
    grammarGuide: {
      title: "Revisão rápida do capítulo",
      rule: "Some na afirmativa, any na pergunta/negação. I'd like para pedir. By bus/taxi para transporte. Ticket é ingresso, bill é conta.",
      examples: [
        {
          en: "I'd like the chicken, please.",
          pt: "Eu gostaria do frango, por favor."
        },
        {
          en: "We don't have any milk at home.",
          pt: "Não temos leite em casa."
        }
      ],
      brTrap: "Os erros do capítulo: any afirmando, I want no restaurante, go of bus, e bill no lugar de ticket."
    },
    exercises: [
      {
        id: "a1-114-e1",
        type: "dialogue",
        promptPt: "Leia o diálogo e responda.",
        answerEn: "I'd like the fish with vegetables.",
        translationPt: "Eu gostaria do peixe com legumes.",
        explanationPt: "I'd like é o pedido educado no restaurante.",
        ipa: "/aɪd laɪk ðə fɪʃ wɪð ˈvɛdʒtəbəlz/",
        vocab: [
          {
            term: "ready to order",
            pt: "pronto para pedir",
            example: "Are you ready to order?"
          },
          {
            term: "still water",
            pt: "água sem gás",
            example: "Still water, please."
          },
          {
            term: "vegetables",
            pt: "legumes / verduras",
            example: "I'd like the fish with vegetables."
          }
        ],
        lines: [
          {
            speaker: "Tom",
            text: "Are you ready to order?",
            translationPt: "Vocês estão prontos para pedir?"
          },
          {
            speaker: "Ana",
            text: "Yes. I'd like the fish with vegetables.",
            translationPt: "Sim. Eu gostaria do peixe com legumes."
          },
          {
            speaker: "Tom",
            text: "And to drink?",
            translationPt: "E para beber?"
          },
          {
            speaker: "Ana",
            text: "Still water, please.",
            translationPt: "Água sem gás, por favor."
          }
        ],
        questions: [
          {
            questionPt: "O que a Ana pede para comer?",
            options: [
              "Frango com arroz",
              "Peixe com legumes",
              "Sopa"
            ],
            correctIndex: 1
          },
          {
            questionPt: "O que ela pede para beber?",
            options: [
              "Suco",
              "Água com gás",
              "Água sem gás"
            ],
            correctIndex: 2
          }
        ]
      },
      {
        id: "a1-114-e2",
        type: "multiple-choice",
        promptPt: "Faltam ovos em casa. O que você diz?",
        answerEn: "We don't have any eggs.",
        translationPt: "Não temos ovos.",
        explanationPt: "Negativa pede any.",
        ipa: "/wi doʊnt hæv ˈɛni ɛɡz/",
        vocab: [
          {
            term: "eggs",
            pt: "ovos",
            example: "We don't have any eggs."
          }
        ],
        options: [
          "We don't have some eggs.",
          "We don't have any eggs.",
          "We doesn't have any eggs.",
          "We not have any eggs."
        ],
        correctIndex: 1
      },
      {
        id: "a1-114-e3",
        type: "fill-blank",
        promptPt: "Complete: a jaqueta aperta demais.",
        answerEn: "This jacket is too tight.",
        translationPt: "Esta jaqueta está apertada demais.",
        explanationPt: "Too tight = apertado demais.",
        ipa: "/ðɪs ˈdʒækɪt ɪz tu taɪt/",
        vocab: [
          {
            term: "jacket",
            pt: "jaqueta",
            example: "This jacket is too tight."
          },
          {
            term: "too tight",
            pt: "apertado demais",
            example: "This jacket is too tight."
          }
        ],
        template: "This jacket is too ___.",
        options: [
          "tight",
          "loose",
          "medium",
          "cotton"
        ],
        correctIndex: 0
      },
      {
        id: "a1-114-e4",
        type: "word-bank",
        promptPt: "Monte: 'Eu pego o metrô até o museu.'",
        answerEn: "I take the subway to the museum.",
        translationPt: "Eu pego o metrô até o museu.",
        explanationPt: "Take the subway para pegar o metrô.",
        ipa: "/aɪ teɪk ðə ˈsʌbweɪ tu ðə mjuˈziəm/",
        vocab: [
          {
            term: "subway",
            pt: "metrô",
            example: "I take the subway to the museum."
          },
          {
            term: "museum",
            pt: "museu",
            example: "I take the subway to the museum."
          }
        ],
        words: [
          "to",
          "bus",
          "I",
          "museum",
          "the",
          "the",
          "ticket",
          "subway",
          "take"
        ]
      },
      {
        id: "a1-114-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu.",
        answerEn: "Two tickets for the concert, please.",
        translationPt: "Dois ingressos para o show, por favor.",
        explanationPt: "Tickets para ingressos de show.",
        ipa: "/tu ˈtɪkɪts fər ðə ˈkɑnsərt, pliz/",
        vocab: [
          {
            term: "ticket",
            pt: "ingresso",
            example: "Two tickets for the concert, please."
          },
          {
            term: "concert",
            pt: "show (de música)",
            example: "Two tickets for the concert, please."
          }
        ],
        audioText: "Two tickets for the concert, please."
      },
      {
        id: "a1-114-e6",
        type: "error-hunt",
        promptPt: "Corrija o erro de transporte.",
        answerEn: "We go to the park by bus.",
        translationPt: "Nós vamos ao parque de ônibus.",
        explanationPt: "Meio de transporte com by.",
        ipa: "/wi ɡoʊ tu ðə pɑrk baɪ bʌs/",
        vocab: [
          {
            term: "park",
            pt: "parque",
            example: "We go to the park by bus."
          },
          {
            term: "bus",
            pt: "ônibus",
            example: "We go to the park by bus."
          }
        ],
        wrongSentence: "We go to the park of bus."
      },
      {
        id: "a1-114-e7",
        type: "dictation",
        promptPt: "Ouça e escreva a frase que você ouviu.",
        answerEn: "The fitting room is over there.",
        translationPt: "O provador fica ali.",
        explanationPt: "Fitting room é provador.",
        ipa: "/ðə ˈfɪtɪŋ rum ɪz ˈoʊvər ðɛr/",
        vocab: [
          {
            term: "fitting room",
            pt: "provador",
            example: "The fitting room is over there."
          }
        ],
        audioText: "The fitting room is over there."
      },
      {
        id: "a1-114-e8",
        type: "free-writing",
        promptPt: "Escreva um plano de sábado: comida, cidade e transporte.",
        answerEn: "On Saturday I go to the market by bus. I buy bread, cheese and fruit. At night, we watch a movie at the cinema.",
        translationPt: "No sábado eu vou ao mercado de ônibus. Compro pão, queijo e fruta. À noite, assistimos a um filme no cinema.",
        explanationPt: "By bus para transporte; go to para lugares.",
        ipa: "/ɑn ˈsætərdeɪ aɪ ɡoʊ tu ðə ˈmɑrkɪt baɪ bʌs aɪ baɪ brɛd tʃiz ənd frut æt naɪt wi wɑtʃ ə ˈmuvi æt ðə ˈsɪnəmə/",
        vocab: [
          {
            term: "market",
            pt: "mercado / feira",
            example: "On Saturday I go to the market by bus. I buy bread, cheese and fruit. At night, we watch a movie at the cinema."
          },
          {
            term: "movie",
            pt: "filme",
            example: "On Saturday I go to the market by bus. I buy bread, cheese and fruit. At night, we watch a movie at the cinema."
          },
          {
            term: "bread",
            pt: "pão",
            example: "On Saturday I go to the market by bus. I buy bread, cheese and fruit. At night, we watch a movie at the cinema."
          }
        ],
        minWords: 15,
        keywords: [
          "market",
          "bus",
          "movie"
        ]
      }
    ],
    isCheckpoint: true
  }
];
