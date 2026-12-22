export const BATCH_A1_B = [
  {
    id: "a1-115",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 115,
    icon: "🏫",
    title: "Na escola/curso: sala, materiais e pedidos ao professor",
    xp: 50,
    durationMin: 8,
    objectivePt: "Pedir ajuda ao professor, falar da sala de aula e dos seus materiais de estudo.",
    grammarGuide: {
      title: "Pedidos educados com please e can",
      rule: "Use \"Please\" + verbo para pedir com educação e \"Can you...?\" para pedir algo ao professor.",
      examples: [
        {
          en: "Please raise your hand and repeat the question.",
          pt: "Por favor, levante a mão e repita a pergunta."
        },
        {
          en: "Can you repeat the question, please?",
          pt: "Você pode repetir a pergunta, por favor?"
        }
      ],
      brTrap: "Não diga \"Repeat you\": o certo é \"Repeat, please\". Para pedir devagar: \"Speak slowly\" (ou \"Speak slower\")."
    },
    exercises: [
      {
        id: "a1-115-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"A sala de aula tem uma mesa grande para o professor.\"?",
        options: ["The classroom have a big desk for the teacher.", "The classroom has a big desk for the teacher.", "The classroom has a big desk to the teacher.", "Classroom the has a desk big for teacher."],
        correctIndex: 1,
        answerEn: "The classroom has a big desk for the teacher.",
        translationPt: "A sala de aula tem uma mesa grande para o professor.",
        explanationPt: "\"Classroom\" é a sala de aula e \"desk\" é a mesa de estudo. Com \"the classroom\" (ele/ela), o verbo é \"has\".",
        ipa: "/ðə ˈklæsruːm hæz ə bɪɡ dɛsk fɔːr ðə ˈtiːtʃər/",
        vocab: [
          {
            term: "classroom",
            pt: "sala de aula",
            example: "The classroom has a big desk for the teacher."
          },
          {
            term: "desk",
            pt: "mesa (de estudo/trabalho)",
            example: "The classroom has a big desk for the teacher."
          }
        ]
      },
      {
        id: "a1-115-e2",
        type: "fill-blank",
        promptPt: "Complete com o material certo:",
        template: "I write in my ___ with a pencil.",
        options: ["backpack", "library", "notebook", "exam"],
        correctIndex: 2,
        answerEn: "I write in my notebook with a pencil.",
        translationPt: "Eu escrevo no meu caderno com um lápis.",
        explanationPt: "\"Notebook\" é caderno e \"pencil\" é lápis. Escrever com algo usa \"with\".",
        ipa: "/aɪ raɪt ɪn maɪ ˈnoʊtbʊk wɪð ə ˈpɛnsəl/",
        vocab: [
          {
            term: "notebook",
            pt: "caderno",
            example: "I write in my notebook with a pencil."
          },
          {
            term: "pencil",
            pt: "lápis",
            example: "I write in my notebook with a pencil."
          }
        ]
      },
      {
        id: "a1-115-e3",
        type: "word-bank",
        promptPt: "Monte: \"Minha lição de casa está na minha mochila.\"",
        words: ["backpack.", "homework", "my", "are", "is", "on", "in", "My"],
        answerEn: "My homework is in my backpack.",
        translationPt: "Minha lição de casa está na minha mochila.",
        explanationPt: "\"Homework\" é lição de casa (não leva \"s\") e \"backpack\" é mochila.",
        ipa: "/maɪ ˈhoʊmwɜːrk ɪz ɪn maɪ ˈbækpæk/",
        vocab: [
          {
            term: "backpack",
            pt: "mochila",
            example: "My homework is in my backpack."
          },
          {
            term: "homework",
            pt: "lição de casa",
            example: "My homework is in my backpack."
          }
        ]
      },
      {
        id: "a1-115-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "I study in the library after class.",
            translationPt: "Eu estudo na biblioteca depois da aula."
          },
          {
            speaker: "Tom",
            text: "Do you study with a classmate?",
            translationPt: "Você estuda com um colega de classe?"
          },
          {
            speaker: "Ana",
            text: "Yes, I study with my classmate Maria.",
            translationPt: "Sim, eu estudo com minha colega Maria."
          },
          {
            speaker: "Tom",
            text: "Great. The library is quiet.",
            translationPt: "Ótimo. A biblioteca é silenciosa."
          }
        ],
        questions: [
          {
            questionPt: "Onde Ana estuda depois da aula?",
            options: ["Na biblioteca", "Em casa", "No parque"],
            correctIndex: 0
          },
          {
            questionPt: "Com quem Ana estuda?",
            options: ["Com o professor", "Com a colega Maria", "Sozinha"],
            correctIndex: 1
          }
        ],
        answerEn: "Ana studies with her classmate in the library.",
        translationPt: "Ana estuda com a colega dela na biblioteca.",
        explanationPt: "\"Classmate\" é colega de classe e \"library\" é biblioteca. Com \"Ana\" (she), o verbo ganha \"s\": studies.",
        ipa: "/ˈɑːnə ˈstʌdiz wɪð hɜːr ˈklæsmeɪt ɪn ðə ˈlaɪbrɛri/",
        vocab: [
          {
            term: "classmate",
            pt: "colega de classe",
            example: "Ana studies with her classmate in the library."
          },
          {
            term: "library",
            pt: "biblioteca",
            example: "Ana studies with her classmate in the library."
          }
        ]
      },
      {
        id: "a1-115-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "I use a dictionary before the exam.",
        answerEn: "I use a dictionary before the exam.",
        translationPt: "Eu uso um dicionário antes da prova.",
        explanationPt: "\"Dictionary\" é dicionário, \"before\" é antes e \"exam\" é prova.",
        ipa: "/aɪ juːz ə ˈdɪkʃəˌnɛri bɪˈfɔːr ði ɪɡˈzæm/",
        vocab: [
          {
            term: "dictionary",
            pt: "dicionário",
            example: "I use a dictionary before the exam."
          },
          {
            term: "exam",
            pt: "prova; exame",
            example: "I use a dictionary before the exam."
          }
        ]
      },
      {
        id: "a1-115-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "I have a question about your answer.",
        answerEn: "I have a question about your answer.",
        translationPt: "Eu tenho uma pergunta sobre a sua resposta.",
        explanationPt: "\"Question\" é pergunta e \"answer\" é resposta. \"About\" significa sobre.",
        ipa: "/aɪ hæv ə ˈkwɛstʃən əˈbaʊt jɔːr ˈænsər/",
        vocab: [
          {
            term: "question",
            pt: "pergunta",
            example: "I have a question about your answer."
          },
          {
            term: "answer",
            pt: "resposta; responder",
            example: "I have a question about your answer."
          }
        ]
      },
      {
        id: "a1-115-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "Please raise you hand and repeat the question.",
        answerEn: "Please raise your hand and repeat the question.",
        translationPt: "Por favor, levante a mão e repita a pergunta.",
        explanationPt: "Antes de \"hand\" usa-se \"your\" (sua), não \"you\" (você). \"Raise your hand\" é levantar a mão.",
        ipa: "/pliːz reɪz jɔːr hænd ænd rɪˈpiːt ðə ˈkwɛstʃən/",
        vocab: [
          {
            term: "raise your hand",
            pt: "levantar a mão",
            example: "Please raise your hand and repeat the question."
          },
          {
            term: "repeat",
            pt: "repetir",
            example: "Please raise your hand and repeat the question."
          }
        ]
      },
      {
        id: "a1-115-e8",
        type: "free-writing",
        promptPt: "Escreva sobre sua aula de inglês: onde você estuda, o que faz em casa e um pedido ao professor.",
        minWords: 15,
        keywords: ["classroom", "homework", "speak slowly"],
        answerEn: "I study in a small classroom. I do my homework at home. Please speak slowly in class.",
        translationPt: "Eu estudo em uma sala de aula pequena. Faço minha lição de casa em casa. Por favor, fale devagar na aula.",
        explanationPt: "Use \"speak slowly\" para pedir que a pessoa fale devagar. \"Do homework\" é fazer a lição de casa.",
        ipa: "/aɪ ˈstʌdi ɪn ə smɔːl ˈklæsruːm aɪ duː maɪ ˈhoʊmwɜːrk æt hoʊm pliːz spiːk ˈsloʊli ɪn klæs/",
        vocab: [
          {
            term: "speak slowly",
            pt: "falar devagar",
            example: "I study in a small classroom. I do my homework at home. Please speak slowly in class."
          }
        ]
      }
    ]
  },
  {
    id: "a1-116",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 116,
    icon: "👩‍⚕️",
    title: "Profissões e lugares de trabalho",
    xp: 50,
    durationMin: 8,
    objectivePt: "Dizer a sua profissão, perguntar a dos outros e dizer onde cada pessoa trabalha.",
    grammarGuide: {
      title: "Profissões com a/an",
      rule: "Antes de profissão no singular, use \"a\" ou \"an\": \"She is a nurse\", \"He is an engineer\".",
      examples: [
        {
          en: "The nurse works in a hospital.",
          pt: "A enfermeira trabalha em um hospital."
        },
        {
          en: "She is an engineer.",
          pt: "Ela é engenheira."
        }
      ],
      brTrap: "Não diga \"I am nurse\": profissão pede \"a/an\". Use \"an\" antes de som de vogal: an engineer, an office."
    },
    exercises: [
      {
        id: "a1-116-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"A enfermeira trabalha em um hospital.\"?",
        options: ["The nurse works in a hospital.", "The nurse work in a hospital.", "The nurse works on a hospital.", "Nurse the works in hospital a."],
        correctIndex: 0,
        answerEn: "The nurse works in a hospital.",
        translationPt: "A enfermeira trabalha em um hospital.",
        explanationPt: "Com \"the nurse\" (she), o verbo ganha \"s\": works. \"Hospital\" é hospital.",
        ipa: "/ðə nɜːrs wɜːrks ɪn ə ˈhɑːspɪtəl/",
        vocab: [
          {
            term: "nurse",
            pt: "enfermeiro(a)",
            example: "The nurse works in a hospital."
          },
          {
            term: "hospital",
            pt: "hospital",
            example: "The nurse works in a hospital."
          }
        ]
      },
      {
        id: "a1-116-e2",
        type: "fill-blank",
        promptPt: "Complete com a profissão certa:",
        template: "The ___ works in an office near my house.",
        options: ["hospital", "doctor", "factory", "farm"],
        correctIndex: 1,
        answerEn: "The doctor works in an office near my house.",
        translationPt: "O médico trabalha em um consultório perto da minha casa.",
        explanationPt: "\"Doctor\" é médico e \"office\" pode ser escritório ou consultório. Antes de som de vogal, use \"an\".",
        ipa: "/ðə ˈdɑːktər wɜːrks ɪn ən ˈɔːfɪs nɪr maɪ haʊs/",
        vocab: [
          {
            term: "doctor",
            pt: "médico(a)",
            example: "The doctor works in an office near my house."
          },
          {
            term: "office",
            pt: "escritório; consultório",
            example: "The doctor works in an office near my house."
          }
        ]
      },
      {
        id: "a1-116-e3",
        type: "word-bank",
        promptPt: "Monte: \"O motorista leva caixas para a fábrica.\"",
        words: ["driver", "take", "to", "factory.", "boxes", "the", "in", "takes", "The"],
        answerEn: "The driver takes boxes to the factory.",
        translationPt: "O motorista leva caixas para a fábrica.",
        explanationPt: "\"Driver\" é motorista e \"factory\" é fábrica. Levar algo para um lugar usa \"take ... to\".",
        ipa: "/ðə ˈdraɪvər teɪks ˈbɑːksɪz tə ðə ˈfæktəri/",
        vocab: [
          {
            term: "driver",
            pt: "motorista",
            example: "The driver takes boxes to the factory."
          },
          {
            term: "factory",
            pt: "fábrica",
            example: "The driver takes boxes to the factory."
          }
        ]
      },
      {
        id: "a1-116-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "The cook buys vegetables from a farm.",
            translationPt: "O cozinheiro compra legumes de uma fazenda."
          },
          {
            speaker: "Tom",
            text: "Is the farm near the city?",
            translationPt: "A fazenda fica perto da cidade?"
          },
          {
            speaker: "Ana",
            text: "Yes, it is near the city.",
            translationPt: "Sim, fica perto da cidade."
          },
          {
            speaker: "Tom",
            text: "The food is very good here.",
            translationPt: "A comida é muito boa aqui."
          }
        ],
        questions: [
          {
            questionPt: "De onde o cozinheiro compra legumes?",
            options: ["Do mercado", "De uma fazenda", "De um hospital"],
            correctIndex: 1
          },
          {
            questionPt: "A fazenda fica onde?",
            options: ["Longe da cidade", "Perto da cidade", "Na cidade"],
            correctIndex: 1
          }
        ],
        answerEn: "The cook buys vegetables from a farm.",
        translationPt: "O cozinheiro compra legumes de uma fazenda.",
        explanationPt: "\"Cook\" é cozinheiro e \"farm\" é fazenda. Comprar de alguém/lugar usa \"buy ... from\".",
        ipa: "/ðə kʊk baɪz ˈvɛdʒtəbəlz frʌm ə fɑːrm/",
        vocab: [
          {
            term: "cook",
            pt: "cozinheiro(a)",
            example: "The cook buys vegetables from a farm."
          },
          {
            term: "farm",
            pt: "fazenda; sítio",
            example: "The cook buys vegetables from a farm."
          }
        ]
      },
      {
        id: "a1-116-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "The waiter and the cashier work here.",
        answerEn: "The waiter and the cashier work here.",
        translationPt: "O garçom e o caixa trabalham aqui.",
        explanationPt: "\"Waiter\" é garçom e \"cashier\" é o caixa. Duas pessoas = verbo sem \"s\": work.",
        ipa: "/ðə ˈweɪtər ænd ðə kæˈʃɪr wɜːrk hɪr/",
        vocab: [
          {
            term: "waiter",
            pt: "garçom",
            example: "The waiter and the cashier work here."
          },
          {
            term: "cashier",
            pt: "caixa (profissão)",
            example: "The waiter and the cashier work here."
          }
        ]
      },
      {
        id: "a1-116-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "The engineer helps the farmer with machines.",
        answerEn: "The engineer helps the farmer with machines.",
        translationPt: "O engenheiro ajuda o fazendeiro com as máquinas.",
        explanationPt: "\"Engineer\" é engenheiro e \"farmer\" é fazendeiro/agricultor. Ajudar com algo usa \"help ... with\".",
        ipa: "/ðə ˌɛndʒɪˈnɪr hɛlps ðə ˈfɑːrmər wɪð məˈʃiːnz/",
        vocab: [
          {
            term: "engineer",
            pt: "engenheiro(a)",
            example: "The engineer helps the farmer with machines."
          },
          {
            term: "farmer",
            pt: "fazendeiro(a); agricultor(a)",
            example: "The engineer helps the farmer with machines."
          }
        ]
      },
      {
        id: "a1-116-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "The police officer and the firefighter helps people.",
        answerEn: "The police officer and the firefighter help people.",
        translationPt: "O policial e o bombeiro ajudam as pessoas.",
        explanationPt: "Duas pessoas (they) pedem verbo sem \"s\": help. \"Police officer\" é policial e \"firefighter\" é bombeiro.",
        ipa: "/ðə pəˈliːs ˈɔːfɪsər ænd ðə ˈfaɪərˌfaɪtər hɛlp ˈpiːpəl/",
        vocab: [
          {
            term: "police officer",
            pt: "policial",
            example: "The police officer and the firefighter help people."
          },
          {
            term: "firefighter",
            pt: "bombeiro(a)",
            example: "The police officer and the firefighter help people."
          }
        ]
      },
      {
        id: "a1-116-e8",
        type: "free-writing",
        promptPt: "Escreva sobre a profissão de alguém da sua família: o que a pessoa faz e onde trabalha.",
        minWords: 15,
        keywords: ["hairdresser", "sister", "works"],
        answerEn: "My sister is a hairdresser. She works in a small shop near our house every day.",
        translationPt: "Minha irmã é cabeleireira. Ela trabalha em uma lojinha perto da nossa casa todos os dias.",
        explanationPt: "Profissão pede \"a\": a hairdresser. Com \"she\", o verbo ganha \"s\": works.",
        ipa: "/maɪ ˈsɪstər ɪz ə ˈhɛrˌdrɛsər ʃi wɜːrks ɪn ə smɔːl ʃɑːp nɪr aʊər haʊs ˈɛvri deɪ/",
        vocab: [
          {
            term: "hairdresser",
            pt: "cabeleireiro(a)",
            example: "My sister is a hairdresser. She works in a small shop near our house every day."
          }
        ]
      }
    ]
  },
  {
    id: "a1-117",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 117,
    icon: "🗓️",
    title: "Rotina de trabalho e estudos (horários e tarefas)",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar da sua rotina de trabalho e estudos, dos horários e das tarefas do dia.",
    grammarGuide: {
      title: "Rotina no presente simples",
      rule: "Para rotina, use o presente simples: \"I start class at seven\", \"She works on weekdays\". Horário usa \"at\".",
      examples: [
        {
          en: "Friday is a weekday, not my day off.",
          pt: "Sexta-feira é dia útil, não é meu dia de folga."
        },
        {
          en: "I finish class at six.",
          pt: "Eu termino a aula às seis."
        }
      ],
      brTrap: "Não diga \"in the seven hours\": horário é \"at seven\". E \"day off\" é o jeito mais comum de dizer folga."
    },
    exercises: [
      {
        id: "a1-117-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Minha agenda tem uma tarefa importante hoje.\"?",
        options: ["My schedule have one important task today.", "My schedule has one task important today.", "My schedule has one important task today.", "Schedule my has important one task today."],
        correctIndex: 2,
        answerEn: "My schedule has one important task today.",
        translationPt: "Minha agenda tem uma tarefa importante hoje.",
        explanationPt: "\"Schedule\" é agenda/programação e \"task\" é tarefa. Com \"my schedule\" (it), o verbo é \"has\".",
        ipa: "/maɪ ˈskɛdʒuːl hæz wʌn ɪmˈpɔːrtənt tæsk təˈdeɪ/",
        vocab: [
          {
            term: "schedule",
            pt: "agenda; horário; programação",
            example: "My schedule has one important task today."
          },
          {
            term: "task",
            pt: "tarefa",
            example: "My schedule has one important task today."
          }
        ]
      },
      {
        id: "a1-117-e2",
        type: "fill-blank",
        promptPt: "Complete com a forma certa do verbo:",
        template: "I ___ English after my lunch break every day.",
        options: ["practice", "practices", "practicing", "practiced"],
        correctIndex: 0,
        answerEn: "I practice English after my lunch break every day.",
        translationPt: "Eu pratico inglês depois da minha pausa para o almoço.",
        explanationPt: "Com \"I\", o verbo fica na forma base: practice. \"Lunch break\" é a pausa para o almoço.",
        ipa: "/aɪ ˈpræktɪs ˈɪŋɡlɪʃ ˈæftər maɪ lʌntʃ breɪk/",
        vocab: [
          {
            term: "lunch break",
            pt: "pausa para o almoço",
            example: "I practice English after my lunch break."
          },
          {
            term: "practice",
            pt: "praticar; prática",
            example: "I practice English after my lunch break."
          }
        ]
      },
      {
        id: "a1-117-e3",
        type: "word-bank",
        promptPt: "Monte: \"Sexta-feira é dia útil, não é meu dia de folga.\"",
        words: ["are", "in", "Friday", "off.", "day", "weekday,", "my", "is", "a", "not"],
        answerEn: "Friday is a weekday, not my day off.",
        translationPt: "Sexta-feira é dia útil, não é meu dia de folga.",
        explanationPt: "\"Weekday\" é dia útil e \"day off\" é dia de folga.",
        ipa: "/ˈfraɪdeɪ ɪz ə ˈwiːkdeɪ nɑːt maɪ deɪ ɔːf/",
        vocab: [
          {
            term: "weekday",
            pt: "dia útil (segunda a sexta)",
            example: "Friday is a weekday, not my day off."
          },
          {
            term: "day off",
            pt: "dia de folga",
            example: "Friday is a weekday, not my day off."
          }
        ]
      },
      {
        id: "a1-117-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "Are you busy today, Tom?",
            translationPt: "Você está ocupado hoje, Tom?"
          },
          {
            speaker: "Tom",
            text: "Yes, but my boss helps me.",
            translationPt: "Sim, mas meu chefe me ajuda."
          },
          {
            speaker: "Ana",
            text: "Good. My boss is busy too.",
            translationPt: "Que bom. Meu chefe também está ocupado."
          },
          {
            speaker: "Tom",
            text: "We finish at six today.",
            translationPt: "Nós terminamos às seis hoje."
          }
        ],
        questions: [
          {
            questionPt: "Tom está ocupado hoje?",
            options: ["Não", "Sim", "Só de manhã"],
            correctIndex: 1
          },
          {
            questionPt: "Quem ajuda Tom?",
            options: ["Ana", "O chefe dele", "Ninguém"],
            correctIndex: 1
          }
        ],
        answerEn: "Tom is busy, but his boss helps him.",
        translationPt: "Tom está ocupado, mas o chefe dele o ajuda.",
        explanationPt: "\"Busy\" é ocupado e \"boss\" é chefe. Com \"his boss\" (he), o verbo ganha \"s\": helps.",
        ipa: "/tɑːm ɪz ˈbɪzi bʌt hɪz bɔːs hɛlps hɪm/",
        vocab: [
          {
            term: "busy",
            pt: "ocupado(a)",
            example: "Tom is busy, but his boss helps him."
          },
          {
            term: "boss",
            pt: "chefe",
            example: "Tom is busy, but his boss helps him."
          }
        ]
      },
      {
        id: "a1-117-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "My coworker is on my team.",
        answerEn: "My coworker is on my team.",
        translationPt: "Meu colega de trabalho está na minha equipe.",
        explanationPt: "\"Coworker\" é colega de trabalho e \"team\" é equipe. Estar em uma equipe usa \"on the team\".",
        ipa: "/maɪ ˈkoʊˌwɜːrkər ɪz ɑːn maɪ tiːm/",
        vocab: [
          {
            term: "coworker",
            pt: "colega de trabalho",
            example: "My coworker is on my team."
          },
          {
            term: "team",
            pt: "equipe; time",
            example: "My coworker is on my team."
          }
        ]
      },
      {
        id: "a1-117-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "My notes are on the computer today.",
        answerEn: "My notes are on the computer today.",
        translationPt: "Minhas anotações estão no computador hoje.",
        explanationPt: "\"Notes\" são anotações e \"computer\" é computador. \"On the computer\" é no computador.",
        ipa: "/maɪ noʊts ɑːr ɑːn ðə kəmˈpjuːtər təˈdeɪ/",
        vocab: [
          {
            term: "notes",
            pt: "anotações",
            example: "My notes are on the computer today."
          },
          {
            term: "computer",
            pt: "computador",
            example: "My notes are on the computer today."
          }
        ]
      },
      {
        id: "a1-117-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "I make a call before to start class.",
        answerEn: "I make a call before I start class.",
        translationPt: "Eu faço uma ligação antes de começar a aula.",
        explanationPt: "Depois de \"before\" com sujeito, use frase completa: before I start. \"Make a call\" é fazer uma ligação.",
        ipa: "/aɪ meɪk ə kɔːl bɪˈfɔːr aɪ stɑːrt klæs/",
        vocab: [
          {
            term: "make a call",
            pt: "fazer uma ligação",
            example: "I make a call before I start class."
          },
          {
            term: "start class",
            pt: "começar a aula",
            example: "I make a call before I start class."
          }
        ]
      },
      {
        id: "a1-117-e8",
        type: "open-speaking",
        promptPt: "Responda falando da sua rotina:",
        questionEn: "What time do you finish class?",
        questionPt: "A que horas você termina a aula?",
        minWords: 12,
        keywords: ["finish class", "six", "home"],
        answerEn: "I finish class at six. Then I go home and rest with my family.",
        translationPt: "Eu termino a aula às seis. Depois vou para casa e descanso com minha família.",
        explanationPt: "Horário usa \"at\": at six. \"Finish class\" é terminar a aula.",
        ipa: "/aɪ ˈfɪnɪʃ klæs æt sɪks ðɛn aɪ ɡoʊ hoʊm ænd rɛst wɪð maɪ ˈfæməli/",
        vocab: [
          {
            term: "finish class",
            pt: "terminar a aula",
            example: "I finish class at six. Then I go home and rest with my family."
          }
        ]
      }
    ]
  },
  {
    id: "a1-118",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 118,
    icon: "⚽",
    title: "Esportes e exercícios: o que você pratica",
    xp: 50,
    durationMin: 8,
    objectivePt: "Dizer quais esportes você pratica, onde e com quem.",
    grammarGuide: {
      title: "Play, go e do nos esportes",
      rule: "Use \"play\" com jogos de bola (play soccer), \"go\" com atividades em -ing (go swimming) e \"do\" com exercise.",
      examples: [
        {
          en: "I play soccer, but my brother plays basketball.",
          pt: "Eu jogo futebol, mas meu irmão joga basquete."
        },
        {
          en: "I like swimming and running on weekends.",
          pt: "Eu gosto de nadar e correr nos fins de semana."
        }
      ],
      brTrap: "Não diga \"play swimming\" nem \"make exercise\": o certo é \"go swimming\" e \"do exercise\"."
    },
    exercises: [
      {
        id: "a1-118-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Eu jogo futebol, mas meu irmão joga basquete.\"?",
        options: ["I play soccer, but my brother play basketball.", "I play soccer, but my brother plays basketball.", "I make soccer, but my brother makes basketball.", "I play the soccer, but my brother plays the basketball."],
        correctIndex: 1,
        answerEn: "I play soccer, but my brother plays basketball.",
        translationPt: "Eu jogo futebol, mas meu irmão joga basquete.",
        explanationPt: "Esporte de bola usa \"play\". Com \"my brother\" (he), o verbo ganha \"s\": plays.",
        ipa: "/aɪ pleɪ ˈsɑːkər bʌt maɪ ˈbrʌðər pleɪz ˈbæskɪtˌbɔːl/",
        vocab: [
          {
            term: "soccer",
            pt: "futebol",
            example: "I play soccer, but my brother plays basketball."
          },
          {
            term: "basketball",
            pt: "basquete",
            example: "I play soccer, but my brother plays basketball."
          }
        ]
      },
      {
        id: "a1-118-e2",
        type: "fill-blank",
        promptPt: "Complete com o esporte certo:",
        template: "We play ___ on Saturday and tennis on Sunday.",
        options: ["swimming", "running", "cycling", "volleyball"],
        correctIndex: 3,
        answerEn: "We play volleyball on Saturday and tennis on Sunday.",
        translationPt: "Nós jogamos vôlei no sábado e tênis no domingo.",
        explanationPt: "Com \"play\" entram esportes de bola como volleyball e tennis. Dias da semana usam \"on\".",
        ipa: "/wi pleɪ ˈvɑːliˌbɔːl ɑːn ˈsætərdeɪ ænd ˈtɛnɪs ɑːn ˈsʌndeɪ/",
        vocab: [
          {
            term: "volleyball",
            pt: "vôlei",
            example: "We play volleyball on Saturday and tennis on Sunday."
          },
          {
            term: "tennis",
            pt: "tênis (esporte)",
            example: "We play volleyball on Saturday and tennis on Sunday."
          }
        ]
      },
      {
        id: "a1-118-e3",
        type: "word-bank",
        promptPt: "Monte: \"Eu gosto de nadar e correr nos fins de semana.\"",
        words: ["running", "on", "swimming", "in", "and", "swim", "I", "like", "weekends."],
        answerEn: "I like swimming and running on weekends.",
        translationPt: "Eu gosto de nadar e correr nos fins de semana.",
        explanationPt: "Depois de \"like\", o verbo vem com -ing: swimming, running.",
        ipa: "/aɪ laɪk ˈswɪmɪŋ ænd ˈrʌnɪŋ ɑːn ˈwiːkˌɛndz/",
        vocab: [
          {
            term: "swimming",
            pt: "natação; nadar",
            example: "I like swimming and running on weekends."
          },
          {
            term: "running",
            pt: "corrida; correr",
            example: "I like swimming and running on weekends."
          }
        ]
      },
      {
        id: "a1-118-e4",
        type: "reading",
        promptPt: "Leia o texto e responda:",
        passage: "Ana likes sports. On Monday and Wednesday, she goes cycling in the park near her house. On Friday, she trains at the gym with her sister. She drinks water and stretches after exercise. On Sunday, Ana rests at home with her family.",
        questions: [
          {
            questionPt: "O que Ana faz na segunda e na quarta?",
            options: ["Joga futebol", "Anda de bicicleta", "Nada na piscina"],
            correctIndex: 1
          },
          {
            questionPt: "Com quem Ana treina na academia?",
            options: ["Com a irmã", "Sozinha", "Com o técnico"],
            correctIndex: 0
          }
        ],
        answerEn: "Ana goes cycling and trains at the gym.",
        translationPt: "Ana anda de bicicleta e treina na academia.",
        explanationPt: "\"Go cycling\" é andar de bicicleta e \"gym\" é academia. Com \"Ana\" (she): goes, trains.",
        ipa: "/ˈɑːnə ɡoʊz ˈsaɪklɪŋ ænd treɪnz æt ðə dʒɪm/",
        vocab: [
          {
            term: "cycling",
            pt: "ciclismo; andar de bicicleta",
            example: "Ana goes cycling and trains at the gym."
          },
          {
            term: "gym",
            pt: "academia",
            example: "Ana goes cycling and trains at the gym."
          }
        ]
      },
      {
        id: "a1-118-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "The player kicks the ball to me.",
        answerEn: "The player kicks the ball to me.",
        translationPt: "O jogador chuta a bola para mim.",
        explanationPt: "\"Player\" é jogador, \"kick\" é chutar e \"ball\" é bola.",
        ipa: "/ðə ˈpleɪər kɪks ðə bɔːl tə miː/",
        vocab: [
          {
            term: "ball",
            pt: "bola",
            example: "The player kicks the ball to me."
          },
          {
            term: "player",
            pt: "jogador(a)",
            example: "The player kicks the ball to me."
          }
        ]
      },
      {
        id: "a1-118-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "Our coach gives us exercises every day.",
        answerEn: "Our coach gives us exercises every day.",
        translationPt: "Nosso treinador nos passa exercício todos os dias.",
        explanationPt: "\"Coach\" é treinador/técnico e \"exercise\" é exercício físico (sem \"s\" aqui).",
        ipa: "/aʊər koʊtʃ ɡɪvz ʌs ˈɛksərˌsaɪz ˈɛvri deɪ/",
        vocab: [
          {
            term: "coach",
            pt: "técnico(a); treinador(a)",
            example: "Our coach gives us exercises every day."
          },
          {
            term: "exercise",
            pt: "exercício físico",
            example: "Our coach gives us exercises every day."
          }
        ]
      },
      {
        id: "a1-118-e7",
        type: "speaking",
        promptPt: "Repita a frase em voz alta:",
        targetPhrase: "We stretch before the match today.",
        answerEn: "We stretch before the match today.",
        translationPt: "Nós alongamos antes da partida hoje.",
        explanationPt: "\"Stretch\" é alongar e \"match\" é partida. Alongar antes do jogo evita dor.",
        ipa: "/wi strɛtʃ bɪˈfɔːr ðə mætʃ təˈdeɪ/",
        vocab: [
          {
            term: "stretch",
            pt: "alongar(-se)",
            example: "We stretch before the match today."
          },
          {
            term: "match",
            pt: "partida; jogo",
            example: "We stretch before the match today."
          }
        ]
      },
      {
        id: "a1-118-e8",
        type: "free-writing",
        promptPt: "Escreva sobre os esportes que você pratica e onde.",
        minWords: 15,
        keywords: ["pool", "soccer", "swim"],
        answerEn: "I swim in the pool on hot days. I also play soccer with my friends.",
        translationPt: "Eu nado na piscina em dias quentes. Também jogo futebol com meus amigos.",
        explanationPt: "\"Pool\" é piscina. Nadar nela usa \"in the pool\".",
        ipa: "/aɪ swɪm ɪn ðə puːl ɑːn hɑːt deɪz aɪ ˈɔːlsoʊ pleɪ ˈsɑːkər wɪð maɪ frɛndz/",
        vocab: [
          {
            term: "pool",
            pt: "piscina",
            example: "I swim in the pool on hot days. I also play soccer with my friends."
          }
        ]
      }
    ]
  },
  {
    id: "a1-119",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 119,
    icon: "🎬",
    title: "Música, filmes e séries: gostos com detalhe",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar dos seus gostos de música, filmes e séries com mais detalhe.",
    grammarGuide: {
      title: "Like/love + substantivo ou -ing",
      rule: "Use \"like/love\" + substantivo ou verbo com -ing: \"I like this song\", \"I love watching series\".",
      examples: [
        {
          en: "This song is by my favorite singer.",
          pt: "Esta música é do meu cantor favorito."
        },
        {
          en: "I love watching movies at home.",
          pt: "Eu adoro assistir a filmes em casa."
        }
      ],
      brTrap: "Não diga \"listen music\": ouvir música é \"listen to music\". Para filme/série, \"watch\" é o mais comum; \"see a movie\" também existe (ir ao cinema)."
    },
    exercises: [
      {
        id: "a1-119-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Esta música é do meu cantor favorito.\"?",
        options: ["This song is of my favorite singer.", "This song is by my favorite singer.", "This song is my favorite singer.", "This song are by my favorite singer."],
        correctIndex: 1,
        answerEn: "This song is by my favorite singer.",
        translationPt: "Esta música é do meu cantor favorito.",
        explanationPt: "\"Song\" é a música/canção e \"singer\" é o cantor. Autoria usa \"by\".",
        ipa: "/ðɪs sɔːŋ ɪz baɪ maɪ ˈfeɪvərɪt ˈsɪŋər/",
        vocab: [
          {
            term: "song",
            pt: "música; canção",
            example: "This song is by my favorite singer."
          },
          {
            term: "singer",
            pt: "cantor(a)",
            example: "This song is by my favorite singer."
          }
        ]
      },
      {
        id: "a1-119-e2",
        type: "fill-blank",
        promptPt: "Complete com o instrumento certo:",
        template: "The band has a ___ and drums.",
        options: ["guitar", "movie", "episode", "subtitles"],
        correctIndex: 0,
        answerEn: "The band has a guitar and drums.",
        translationPt: "A banda tem uma guitarra e bateria.",
        explanationPt: "\"Band\" é banda e \"guitar\" é violão/guitarra. \"Drums\" é bateria.",
        ipa: "/ðə bænd hæz ə ɡɪˈtɑːr ænd drʌmz/",
        vocab: [
          {
            term: "band",
            pt: "banda",
            example: "The band has a guitar and drums."
          },
          {
            term: "guitar",
            pt: "violão; guitarra",
            example: "The band has a guitar and drums."
          }
        ]
      },
      {
        id: "a1-119-e3",
        type: "word-bank",
        promptPt: "Monte: \"Ela toca piano e assiste a um filme à noite.\"",
        words: ["and", "piano", "a", "play", "movie", "at", "plays", "watches", "night.", "She", "see"],
        answerEn: "She plays piano and watches a movie at night.",
        translationPt: "Ela toca piano e assiste a um filme à noite.",
        explanationPt: "Tocar instrumento usa \"play\" (play piano) e assistir a filme usa \"watch\".",
        ipa: "/ʃi pleɪz piˈænoʊ ænd ˈwɑːtʃɪz ə ˈmuːvi æt naɪt/",
        vocab: [
          {
            term: "piano",
            pt: "piano",
            example: "She plays piano and watches a movie at night."
          },
          {
            term: "movie",
            pt: "filme",
            example: "She plays piano and watches a movie at night."
          }
        ]
      },
      {
        id: "a1-119-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "The actor is in a new TV series.",
            translationPt: "O ator está em uma nova série de TV."
          },
          {
            speaker: "Tom",
            text: "Is the series good?",
            translationPt: "A série é boa?"
          },
          {
            speaker: "Ana",
            text: "Yes, it is very good.",
            translationPt: "Sim, é muito boa."
          },
          {
            speaker: "Tom",
            text: "I'll watch it tonight.",
            translationPt: "Eu assisto hoje à noite."
          }
        ],
        questions: [
          {
            questionPt: "Onde o ator está?",
            options: ["Em um filme antigo", "Em uma nova série de TV", "Em uma banda"],
            correctIndex: 1
          },
          {
            questionPt: "Quando Tom assiste à série?",
            options: ["Hoje à noite", "Amanhã", "No domingo"],
            correctIndex: 0
          }
        ],
        answerEn: "The actor is in a new TV series.",
        translationPt: "O ator está em uma nova série de TV.",
        explanationPt: "\"Actor\" é ator e \"TV series\" é série de TV (series não muda no plural).",
        ipa: "/ði ˈæktər ɪz ɪn ə nuː ˌtiːˈviː ˈsɪriːz/",
        vocab: [
          {
            term: "actor",
            pt: "ator",
            example: "The actor is in a new TV series."
          },
          {
            term: "TV series",
            pt: "série de TV",
            example: "The actor is in a new TV series."
          }
        ]
      },
      {
        id: "a1-119-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "This episode is from a funny comedy.",
        answerEn: "This episode is from a funny comedy.",
        translationPt: "Este episódio é uma comédia engraçada.",
        explanationPt: "\"Episode\" é episódio e \"comedy\" é comédia. \"Funny\" é engraçado.",
        ipa: "/ðɪs ˈɛpɪˌsoʊd ɪz ə ˈfʌni ˈkɑːmədi/",
        vocab: [
          {
            term: "episode",
            pt: "episódio",
            example: "This episode is from a funny comedy."
          },
          {
            term: "comedy",
            pt: "comédia",
            example: "This episode is from a funny comedy."
          }
        ]
      },
      {
        id: "a1-119-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "I prefer drama to an action movie.",
        answerEn: "I prefer drama to an action movie.",
        translationPt: "Eu prefiro drama a um filme de ação.",
        explanationPt: "\"Prefer X to Y\" é preferir X a Y. \"Action movie\" é filme de ação.",
        ipa: "/aɪ prɪˈfɜːr ˈdrɑːmə tə ən ˈækʃən ˈmuːvi/",
        vocab: [
          {
            term: "drama",
            pt: "drama",
            example: "I prefer drama to an action movie."
          },
          {
            term: "action movie",
            pt: "filme de ação",
            example: "I prefer drama to an action movie."
          }
        ]
      },
      {
        id: "a1-119-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "I watch movies with subtitles and a headphones.",
        answerEn: "I watch movies with subtitles and headphones.",
        translationPt: "Eu assisto a filmes com legendas e fones de ouvido.",
        explanationPt: "\"Headphones\" já é plural, então não leva \"a\". \"Subtitles\" são as legendas.",
        ipa: "/aɪ wɑːtʃ ˈmuːviz wɪð ˈsʌbˌtaɪtəlz ænd ˈhɛdˌfoʊnz/",
        vocab: [
          {
            term: "subtitles",
            pt: "legendas",
            example: "I watch movies with subtitles and headphones."
          },
          {
            term: "headphones",
            pt: "fones de ouvido",
            example: "I watch movies with subtitles and headphones."
          }
        ]
      },
      {
        id: "a1-119-e8",
        type: "open-speaking",
        promptPt: "Responda falando dos seus gostos:",
        questionEn: "What music do you listen to?",
        questionPt: "Que música você ouve?",
        minWords: 12,
        keywords: ["playlist", "songs", "listen"],
        answerEn: "My playlist has calm songs. I listen to it at home after work every night.",
        translationPt: "Minha lista de músicas tem canções calmas. Eu a ouço em casa depois do trabalho toda noite.",
        explanationPt: "\"Playlist\" é a lista de músicas. Ouvir usa \"listen to\".",
        ipa: "/maɪ ˈpleɪˌlɪst hæz kɑːm sɔːŋz aɪ ˈlɪsən tu ɪt æt hoʊm ˈæftər wɜːrk ˈɛvri naɪt/",
        vocab: [
          {
            term: "playlist",
            pt: "lista de músicas",
            example: "My playlist has calm songs. I listen to it at home after work every night."
          }
        ]
      }
    ]
  },
  {
    id: "a1-120",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 120,
    icon: "🐶",
    title: "Animais de estimação e natureza perto de casa",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar do seu animal de estimação e da natureza perto da sua casa.",
    grammarGuide: {
      title: "There is / there are na natureza",
      rule: "Use \"there is\" para uma coisa e \"there are\" para várias: \"There is a tree in the park\".",
      examples: [
        {
          en: "There is a big tree in the park.",
          pt: "Há uma árvore grande no parque."
        },
        {
          en: "There are flowers near my house.",
          pt: "Há flores perto da minha casa."
        }
      ],
      brTrap: "Não diga \"Have a tree in the park\" para \"há\": o certo é \"There is a tree\". \"Have\" é ter posse."
    },
    exercises: [
      {
        id: "a1-120-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Meu cachorro brinca com o gato.\"?",
        options: ["My dog plays with the cat.", "My dog play with the cat.", "My dog plays with cat the.", "Dog my plays with the cat."],
        correctIndex: 0,
        answerEn: "My dog plays with the cat.",
        translationPt: "Meu cachorro brinca com o gato.",
        explanationPt: "Com \"my dog\" (it), o verbo ganha \"s\": plays.",
        ipa: "/maɪ dɔːɡ pleɪz wɪð ðə kæt/",
        vocab: [
          {
            term: "dog",
            pt: "cachorro",
            example: "My dog plays with the cat."
          },
          {
            term: "cat",
            pt: "gato",
            example: "My dog plays with the cat."
          }
        ]
      },
      {
        id: "a1-120-e2",
        type: "fill-blank",
        promptPt: "Complete com o animal certo:",
        template: "The ___ flies, and the fish swims.",
        options: ["dog", "cat", "bird", "puppy"],
        correctIndex: 2,
        answerEn: "The bird flies, and the fish swims.",
        translationPt: "O pássaro voa, e o peixe nada.",
        explanationPt: "\"Bird\" é pássaro (voa: flies) e \"fish\" é peixe (nada: swims).",
        ipa: "/ðə bɜːrd flaɪz ænd ðə fɪʃ swɪmz/",
        vocab: [
          {
            term: "bird",
            pt: "pássaro",
            example: "The bird flies, and the fish swims."
          },
          {
            term: "fish",
            pt: "peixe",
            example: "The bird flies, and the fish swims."
          }
        ]
      },
      {
        id: "a1-120-e3",
        type: "word-bank",
        promptPt: "Monte: \"Nosso animal de estimação é um filhotinho.\"",
        words: ["pet", "is", "are", "puppy.", "a", "Our", "big", "small"],
        answerEn: "Our pet is a small puppy.",
        translationPt: "Nosso animal de estimação é um filhote de cachorro pequeno.",
        explanationPt: "\"Pet\" é animal de estimação e \"puppy\" é filhote de cachorro.",
        ipa: "/aʊər pɛt ɪz ə smɔːl ˈpʌpi/",
        vocab: [
          {
            term: "pet",
            pt: "animal de estimação",
            example: "Our pet is a small puppy."
          },
          {
            term: "puppy",
            pt: "filhote de cachorro",
            example: "Our pet is a small puppy."
          }
        ]
      },
      {
        id: "a1-120-e4",
        type: "reading",
        promptPt: "Leia o texto e responda:",
        passage: "I have a cat and a dog at home. Every morning, I feed my cat in the kitchen. After breakfast, I walk the dog near my house. My dog loves the park and the grass. In the evening, my cat sleeps on my bed.",
        questions: [
          {
            questionPt: "O que a pessoa faz depois do café da manhã?",
            options: ["Alimenta o gato", "Passeia com o cachorro", "Dorme"],
            correctIndex: 1
          },
          {
            questionPt: "Onde o gato dorme à noite?",
            options: ["No parque", "Na cozinha", "Na cama"],
            correctIndex: 2
          }
        ],
        answerEn: "I feed my cat and walk the dog every day.",
        translationPt: "Eu alimento meu gato e passeio com o cachorro todos os dias.",
        explanationPt: "\"Feed\" é alimentar/dar comida e \"walk the dog\" é passear com o cachorro.",
        ipa: "/aɪ fiːd maɪ kæt ænd wɔːk ðə dɔːɡ ˈɛvri deɪ/",
        vocab: [
          {
            term: "feed",
            pt: "alimentar; dar comida",
            example: "I feed my cat and walk the dog every day."
          },
          {
            term: "walk the dog",
            pt: "passear com o cachorro",
            example: "I feed my cat and walk the dog every day."
          }
        ]
      },
      {
        id: "a1-120-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "There is a big tree in the park.",
        answerEn: "There is a big tree in the park.",
        translationPt: "Há uma árvore grande no parque.",
        explanationPt: "\"There is\" apresenta uma coisa. \"Tree\" é árvore e \"park\" é parque.",
        ipa: "/ðɛr ɪz ə bɪɡ triː ɪn ðə pɑːrk/",
        vocab: [
          {
            term: "park",
            pt: "parque",
            example: "There is a big tree in the park."
          },
          {
            term: "tree",
            pt: "árvore",
            example: "There is a big tree in the park."
          }
        ]
      },
      {
        id: "a1-120-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "The flower is near the green grass.",
        answerEn: "The flower is near the green grass.",
        translationPt: "A flor está perto da grama verde.",
        explanationPt: "\"Flower\" é flor e \"grass\" é grama. Perto de é \"near\", sem \"of\".",
        ipa: "/ðə ˈflaʊər ɪz nɪr ðə ɡriːn ɡræs/",
        vocab: [
          {
            term: "flower",
            pt: "flor",
            example: "The flower is near the green grass."
          },
          {
            term: "grass",
            pt: "grama; capim",
            example: "The flower is near the green grass."
          }
        ]
      },
      {
        id: "a1-120-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "There is a river near of the lake.",
        answerEn: "There is a river near the lake.",
        translationPt: "Há um rio perto do lago.",
        explanationPt: "\"Near\" já significa perto de, sem \"of\". \"River\" é rio e \"lake\" é lago.",
        ipa: "/ðɛr ɪz ə ˈrɪvər nɪr ðə leɪk/",
        vocab: [
          {
            term: "river",
            pt: "rio",
            example: "There is a river near the lake."
          },
          {
            term: "lake",
            pt: "lago",
            example: "There is a river near the lake."
          }
        ]
      },
      {
        id: "a1-120-e8",
        type: "free-writing",
        promptPt: "Escreva sobre a natureza perto da sua casa e um animal.",
        minWords: 15,
        keywords: ["mountain", "park", "dog"],
        answerEn: "I see a mountain near my house. I walk in the park with my dog.",
        translationPt: "Eu vejo uma montanha perto da minha casa. Eu caminho no parque com meu cachorro.",
        explanationPt: "\"Mountain\" é montanha. Caminhar em um parque usa \"walk in the park\".",
        ipa: "/aɪ siː ə ˈmaʊntən nɪr maɪ haʊs aɪ wɔːk ɪn ðə pɑːrk wɪð maɪ dɔːɡ/",
        vocab: [
          {
            term: "mountain",
            pt: "montanha",
            example: "I see a mountain near my house. I walk in the park with my dog."
          }
        ]
      }
    ]
  },
  {
    id: "a1-121",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-5",
    order: 121,
    icon: "✅",
    title: "Checkpoint do capítulo",
    xp: 80,
    durationMin: 10,
    objectivePt: "Revisar escola, profissões, rotina, esportes, gostos e animais do capítulo.",
    grammarGuide: {
      title: "Revisão: presente simples e like",
      rule: "Rotina e fatos usam presente simples; gostos usam \"like\" + substantivo ou -ing.",
      examples: [
        {
          en: "I do my homework in the classroom.",
          pt: "Eu faço minha lição de casa na sala de aula."
        },
        {
          en: "Ana plays soccer and likes swimming.",
          pt: "Ana joga futebol e gosta de nadar."
        }
      ],
      brTrap: "Lembre: com he/she/it o verbo ganha \"s\" (plays, likes, works); com I/you/we/they, não."
    },
    isCheckpoint: true,
    exercises: [
      {
        id: "a1-121-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Eu faço minha lição de casa na sala de aula.\"?",
        options: ["I make my homework in the classroom.", "I do my homework in the classroom.", "I do my homework on the classroom.", "I does my homework in the classroom."],
        correctIndex: 1,
        answerEn: "I do my homework in the classroom.",
        translationPt: "Eu faço minha lição de casa na sala de aula.",
        explanationPt: "\"Do homework\" é fazer a lição de casa. Na sala usa \"in the classroom\".",
        ipa: "/aɪ duː maɪ ˈhoʊmwɜːrk ɪn ðə ˈklæsruːm/",
        vocab: [
          {
            term: "classroom",
            pt: "sala de aula",
            example: "I do my homework in the classroom."
          },
          {
            term: "homework",
            pt: "lição de casa",
            example: "I do my homework in the classroom."
          }
        ]
      },
      {
        id: "a1-121-e2",
        type: "fill-blank",
        promptPt: "Complete com a profissão certa:",
        template: "The ___ and the engineer work today.",
        options: ["nurse", "classroom", "soccer", "park"],
        correctIndex: 0,
        answerEn: "The nurse and the engineer work today.",
        translationPt: "A enfermeira e o engenheiro trabalham hoje.",
        explanationPt: "Duas pessoas pedem verbo sem \"s\": work.",
        ipa: "/ðə nɜːrs ænd ðə ˌɛndʒɪˈnɪr wɜːrk təˈdeɪ/",
        vocab: [
          {
            term: "nurse",
            pt: "enfermeiro(a)",
            example: "The nurse and the engineer work today."
          },
          {
            term: "engineer",
            pt: "engenheiro(a)",
            example: "The nurse and the engineer work today."
          }
        ]
      },
      {
        id: "a1-121-e3",
        type: "word-bank",
        promptPt: "Monte: \"Estou ocupado, mas minha agenda está livre hoje.\"",
        words: ["schedule", "free", "but", "are", "am", "busy,", "my", "in", "I", "today.", "is"],
        answerEn: "I am busy, but my schedule is free today.",
        translationPt: "Estou ocupado, mas minha agenda está livre hoje.",
        explanationPt: "\"Busy\" é ocupado e \"schedule\" é agenda. Livre, para agenda, é \"free\".",
        ipa: "/aɪ æm ˈbɪzi bʌt maɪ ˈskɛdʒuːl ɪz friː təˈdeɪ/",
        vocab: [
          {
            term: "schedule",
            pt: "agenda; horário",
            example: "I am busy, but my schedule is free today."
          },
          {
            term: "busy",
            pt: "ocupado(a)",
            example: "I am busy, but my schedule is free today."
          }
        ]
      },
      {
        id: "a1-121-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "I play soccer on Saturday.",
            translationPt: "Eu jogo futebol no sábado."
          },
          {
            speaker: "Tom",
            text: "Do you like swimming too?",
            translationPt: "Você também gosta de nadar?"
          },
          {
            speaker: "Ana",
            text: "Yes, I love swimming.",
            translationPt: "Sim, eu adoro nadar."
          },
          {
            speaker: "Tom",
            text: "Great. See you on Saturday.",
            translationPt: "Ótimo. Até sábado."
          }
        ],
        questions: [
          {
            questionPt: "O que Ana joga no sábado?",
            options: ["Basquete", "Futebol", "Vôlei"],
            correctIndex: 1
          },
          {
            questionPt: "Ana gosta de nadar?",
            options: ["Sim, adora", "Não", "Só no verão"],
            correctIndex: 0
          }
        ],
        answerEn: "Ana plays soccer and likes swimming.",
        translationPt: "Ana joga futebol e gosta de nadar.",
        explanationPt: "Com \"Ana\" (she): plays, likes. Depois de \"like\", verbo com -ing: swimming.",
        ipa: "/ˈɑːnə pleɪz ˈsɑːkər ænd laɪks ˈswɪmɪŋ/",
        vocab: [
          {
            term: "soccer",
            pt: "futebol",
            example: "Ana plays soccer and likes swimming."
          },
          {
            term: "swimming",
            pt: "natação; nadar",
            example: "Ana plays soccer and likes swimming."
          }
        ]
      },
      {
        id: "a1-121-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "This song is from a movie.",
        answerEn: "This song is from a movie.",
        translationPt: "Esta música é de um filme.",
        explanationPt: "\"Song\" é música/canção e \"movie\" é filme. Origem usa \"from\".",
        ipa: "/ðɪs sɔːŋ ɪz frʌm ə ˈmuːvi/",
        vocab: [
          {
            term: "song",
            pt: "música; canção",
            example: "This song is from a movie."
          },
          {
            term: "movie",
            pt: "filme",
            example: "This song is from a movie."
          }
        ]
      },
      {
        id: "a1-121-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "My dog runs in the park today.",
        answerEn: "My dog runs in the park today.",
        translationPt: "Meu cachorro corre no parque hoje.",
        explanationPt: "Com \"my dog\" (it), o verbo ganha \"s\": runs.",
        ipa: "/maɪ dɔːɡ rʌnz ɪn ðə pɑːrk təˈdeɪ/",
        vocab: [
          {
            term: "dog",
            pt: "cachorro",
            example: "My dog runs in the park today."
          },
          {
            term: "park",
            pt: "parque",
            example: "My dog runs in the park today."
          }
        ]
      },
      {
        id: "a1-121-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "I have a question to my team.",
        answerEn: "I have a question for my team.",
        translationPt: "Eu tenho uma pergunta para a minha equipe.",
        explanationPt: "Pergunta para alguém usa \"for\", não \"to\": a question for my team.",
        ipa: "/aɪ hæv ə ˈkwɛstʃən fɔːr maɪ tiːm/",
        vocab: [
          {
            term: "question",
            pt: "pergunta",
            example: "I have a question for my team."
          },
          {
            term: "team",
            pt: "equipe; time",
            example: "I have a question for my team."
          }
        ]
      },
      {
        id: "a1-121-e8",
        type: "free-writing",
        promptPt: "Escreva um resumo da sua semana: estudos, música e um esporte.",
        minWords: 15,
        keywords: ["playlist", "homework", "soccer"],
        answerEn: "I do my homework and study English every day. My playlist has happy songs. I play soccer on Saturday.",
        translationPt: "Eu faço minha lição de casa e estudo inglês todos os dias. Minha lista de músicas tem canções alegres. Eu jogo futebol no sábado.",
        explanationPt: "\"Playlist\" é lista de músicas e ouvir música é \"listen to music\".",
        ipa: "/aɪ duː maɪ ˈhoʊmwɜːrk ænd ˈstʌdi ˈɪŋɡlɪʃ ˈɛvri deɪ maɪ ˈpleɪˌlɪst hæz ˈhæpi sɔːŋz aɪ pleɪ ˈsɑːkər ɑːn ˈsætərdeɪ/",
        vocab: [
          {
            term: "playlist",
            pt: "lista de músicas",
            example: "My playlist has happy songs. I listen to music at home and study English every day."
          }
        ]
      }
    ]
  },
  {
    id: "a1-122",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 122,
    icon: "🤕",
    title: "Corpo e dores: dizendo onde dói",
    xp: 50,
    durationMin: 8,
    objectivePt: "Dizer qual parte do corpo dói e pedir ajuda básica.",
    grammarGuide: {
      title: "My ___ hurts / I have a headache",
      rule: "Para dor localizada: \"My back hurts\". Para dor de cabeça: \"I have a headache\".",
      examples: [
        {
          en: "My head and my back hurt today.",
          pt: "Minha cabeça e minhas costas doem hoje."
        },
        {
          en: "I have a headache today.",
          pt: "Eu estou com dor de cabeça hoje."
        }
      ],
      brTrap: "Para dor de cabeça, o jeito comum é \"I have a headache\" ou \"My head hurts\"."
    },
    exercises: [
      {
        id: "a1-122-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Minha cabeça e minhas costas doem hoje.\"?",
        options: ["My head and my back hurts today.", "My head and my back is hurt today.", "My head and my back hurt today.", "Head my and back my hurt today."],
        correctIndex: 2,
        answerEn: "My head and my back hurt today.",
        translationPt: "Minha cabeça e minhas costas doem hoje.",
        explanationPt: "Duas partes do corpo = sujeito plural, verbo sem \"s\": hurt.",
        ipa: "/maɪ hɛd ænd maɪ bæk hɜːrt təˈdeɪ/",
        vocab: [
          {
            term: "head",
            pt: "cabeça",
            example: "My head and my back hurt today."
          },
          {
            term: "back",
            pt: "costas",
            example: "My head and my back hurt today."
          }
        ]
      },
      {
        id: "a1-122-e2",
        type: "fill-blank",
        promptPt: "Complete com a forma certa:",
        template: "My ___ hurts, but my leg is fine.",
        options: ["arms", "arm", "hands", "feet"],
        correctIndex: 1,
        answerEn: "My arm hurts, but my leg is fine.",
        translationPt: "Meu braço dói, mas minha perna está bem.",
        explanationPt: "Uma parte do corpo no singular pede \"hurts\". \"Arm\" é braço e \"leg\" é perna.",
        ipa: "/maɪ ɑːrm hɜːrts bʌt maɪ lɛɡ ɪz faɪn/",
        vocab: [
          {
            term: "arm",
            pt: "braço",
            example: "My arm hurts, but my leg is fine."
          },
          {
            term: "leg",
            pt: "perna",
            example: "My arm hurts, but my leg is fine."
          }
        ]
      },
      {
        id: "a1-122-e3",
        type: "word-bank",
        promptPt: "Monte: \"Meu joelho e meu ombro doem hoje.\"",
        words: ["hurts", "knee", "in", "hurt", "and", "today.", "My", "my", "shoulder"],
        answerEn: "My knee and my shoulder hurt today.",
        translationPt: "Meu joelho e meu ombro doem hoje.",
        explanationPt: "\"Knee\" é joelho (o \"k\" não se pronuncia) e \"shoulder\" é ombro.",
        ipa: "/maɪ niː ænd maɪ ˈʃoʊldər hɜːrt təˈdeɪ/",
        vocab: [
          {
            term: "knee",
            pt: "joelho",
            example: "My knee and my shoulder hurt today."
          },
          {
            term: "shoulder",
            pt: "ombro",
            example: "My knee and my shoulder hurt today."
          }
        ]
      },
      {
        id: "a1-122-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "My neck hurts today.",
            translationPt: "Meu pescoço dói hoje."
          },
          {
            speaker: "Tom",
            text: "My tooth hurts too.",
            translationPt: "Meu dente também dói."
          },
          {
            speaker: "Ana",
            text: "You need a doctor, Tom.",
            translationPt: "Você precisa de um médico, Tom."
          },
          {
            speaker: "Tom",
            text: "Yes, I'll go today.",
            translationPt: "Sim, eu vou hoje."
          }
        ],
        questions: [
          {
            questionPt: "O que dói em Ana?",
            options: ["O dente", "O pescoço", "O joelho"],
            correctIndex: 1
          },
          {
            questionPt: "O que dói em Tom?",
            options: ["O pescoço", "O ombro", "O dente"],
            correctIndex: 2
          }
        ],
        answerEn: "Ana has pain in her neck, and Tom has pain in his tooth.",
        translationPt: "Ana tem dor no pescoço, e Tom tem dor no dente.",
        explanationPt: "\"Neck\" é pescoço e \"tooth\" é dente. Dor em um lugar: \"pain in\".",
        ipa: "/ˈɑːnə hæz peɪn ɪn hɜːr nɛk ænd tɑːm hæz peɪn ɪn hɪz tuːθ/",
        vocab: [
          {
            term: "neck",
            pt: "pescoço",
            example: "Ana has pain in her neck, and Tom has pain in his tooth."
          },
          {
            term: "tooth",
            pt: "dente",
            example: "Ana has pain in her neck, and Tom has pain in his tooth."
          }
        ]
      },
      {
        id: "a1-122-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "My stomach hurts and my eye is red.",
        answerEn: "My stomach hurts and my eye is red.",
        translationPt: "Meu estômago dói e meu olho está vermelho.",
        explanationPt: "\"Stomach\" é estômago/barriga e \"eye\" é olho.",
        ipa: "/maɪ ˈstʌmək hɜːrts ænd maɪ aɪ ɪz rɛd/",
        vocab: [
          {
            term: "stomach",
            pt: "estômago; barriga",
            example: "My stomach hurts and my eye is red."
          },
          {
            term: "eye",
            pt: "olho",
            example: "My stomach hurts and my eye is red."
          }
        ]
      },
      {
        id: "a1-122-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "My ear and my hand hurt today.",
        answerEn: "My ear and my hand hurt today.",
        translationPt: "Minha orelha e minha mão doem hoje.",
        explanationPt: "\"Ear\" é orelha/ouvido e \"hand\" é mão. Duas partes = hurt, sem \"s\".",
        ipa: "/maɪ ɪr ænd maɪ hænd hɜːrt təˈdeɪ/",
        vocab: [
          {
            term: "ear",
            pt: "orelha; ouvido",
            example: "My ear and my hand hurt today."
          },
          {
            term: "hand",
            pt: "mão",
            example: "My ear and my hand hurt today."
          }
        ]
      },
      {
        id: "a1-122-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "My foot hurt today.",
        answerEn: "My foot hurts today.",
        translationPt: "Meu pé dói hoje.",
        explanationPt: "Uma parte do corpo no singular pede \"hurts\" no presente. \"Foot\" é pé.",
        ipa: "/maɪ fʊt hɜːrts təˈdeɪ/",
        vocab: [
          {
            term: "foot",
            pt: "pé",
            example: "My foot hurts today."
          },
          {
            term: "hurt",
            pt: "doer; machucar",
            example: "My foot hurts today."
          }
        ]
      },
      {
        id: "a1-122-e8",
        type: "open-speaking",
        promptPt: "Responda falando de como você está:",
        questionEn: "How do you feel today?",
        questionPt: "Como você se sente hoje?",
        minWords: 12,
        keywords: ["headache", "water", "rest"],
        answerEn: "I have a headache today. I need water and rest at home with my family.",
        translationPt: "Eu estou com dor de cabeça hoje. Preciso de água e descanso em casa com minha família.",
        explanationPt: "Dor de cabeça é \"a headache\": I have a headache.",
        ipa: "/aɪ hæv ə ˈhɛdˌeɪk təˈdeɪ aɪ niːd ˈwɔːtər ænd rɛst æt hoʊm wɪð maɪ ˈfæməli/",
        vocab: [
          {
            term: "headache",
            pt: "dor de cabeça",
            example: "I have a headache today. I need water and rest at home with my family."
          }
        ]
      }
    ]
  },
  {
    id: "a1-123",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 123,
    icon: "🌦️",
    title: "Clima e estações: o que vestir e fazer",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar do clima e das estações e dizer o que vestir em cada situação.",
    grammarGuide: {
      title: "It is + clima; wear para vestir",
      rule: "Clima usa \"It is\": \"It is hot\", \"It is cold\". Vestir uma roupa é \"wear\": \"I wear a jacket\".",
      examples: [
        {
          en: "Spring is warm and summer is hot.",
          pt: "A primavera é amena e o verão é quente."
        },
        {
          en: "I wear a jacket, not a coat, today.",
          pt: "Eu uso uma jaqueta, não um casaco, hoje."
        }
      ],
      brTrap: "Não diga \"Have sun\" nem \"Make cold\": clima é \"It is sunny/cold\". E \"I am hot\" é eu estou com calor."
    },
    exercises: [
      {
        id: "a1-123-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Hoje tem chuva, mas não tem neve.\"?",
        options: ["It is rainy today, but there is no snow.", "There is rain today, but not snow.", "Have rain today, but no snow.", "There are rain today, but no snow."],
        correctIndex: 0,
        answerEn: "It is rainy today, but there is no snow.",
        translationPt: "Hoje tem chuva, mas não tem neve.",
        explanationPt: "\"Rain\" é chuva e \"snow\" é neve. Sem neve: \"no snow\".",
        ipa: "/ðɛr ɪz reɪn təˈdeɪ bʌt noʊ snoʊ/",
        vocab: [
          {
            term: "rain",
            pt: "chuva",
            example: "It is rainy today, but there is no snow."
          },
          {
            term: "snow",
            pt: "neve",
            example: "It is rainy today, but there is no snow."
          }
        ]
      },
      {
        id: "a1-123-e2",
        type: "fill-blank",
        promptPt: "Complete com a palavra certa:",
        template: "The ___ moves the cloud in the sky.",
        options: ["jacket", "coat", "wind", "gloves"],
        correctIndex: 2,
        answerEn: "The wind moves the cloud in the sky.",
        translationPt: "O vento move a nuvem no céu.",
        explanationPt: "\"Wind\" é vento e \"cloud\" é nuvem. Com \"the wind\" (it): moves.",
        ipa: "/ðə wɪnd muːvz ðə klaʊd ɪn ðə skaɪ/",
        vocab: [
          {
            term: "wind",
            pt: "vento",
            example: "The wind moves the cloud in the sky."
          },
          {
            term: "cloud",
            pt: "nuvem",
            example: "The wind moves the cloud in the sky."
          }
        ]
      },
      {
        id: "a1-123-e3",
        type: "word-bank",
        promptPt: "Monte: \"Depois da tempestade, o dia fica quente.\"",
        words: ["cold", "the", "storm,", "hot.", "the", "After", "before", "day", "is"],
        answerEn: "After the storm, the day is hot.",
        translationPt: "Depois da tempestade, o dia fica quente.",
        explanationPt: "\"Storm\" é tempestade e \"hot\" é quente.",
        ipa: "/ˈæftər ðə stɔːrm ðə deɪ ɪz hɑːt/",
        vocab: [
          {
            term: "storm",
            pt: "tempestade",
            example: "After the storm, the day is hot."
          },
          {
            term: "hot",
            pt: "quente",
            example: "After the storm, the day is hot."
          }
        ]
      },
      {
        id: "a1-123-e4",
        type: "reading",
        promptPt: "Leia o texto e responda:",
        passage: "In my city, winter is cold and windy. People wear coats and gloves in the morning. Spring is warm, and flowers are in the park. Summer is hot, so children swim in the pool. I like spring best.",
        questions: [
          {
            questionPt: "Como é o inverno na cidade?",
            options: ["Quente", "Frio e com vento", "Chuvoso e quente"],
            correctIndex: 1
          },
          {
            questionPt: "O que as crianças fazem no verão?",
            options: ["Usam luvas", "Nadam na piscina", "Ficam em casa"],
            correctIndex: 1
          }
        ],
        answerEn: "Winter is cold, but spring is warm.",
        translationPt: "O inverno é frio, mas a primavera é amena.",
        explanationPt: "\"Cold\" é frio e \"warm\" é ameno/quentinho, entre frio e quente.",
        ipa: "/ˈwɪntər ɪz koʊld bʌt sprɪŋ ɪz wɔːrm/",
        vocab: [
          {
            term: "cold",
            pt: "frio",
            example: "Winter is cold, but spring is warm."
          },
          {
            term: "warm",
            pt: "ameno; quentinho",
            example: "Winter is cold, but spring is warm."
          }
        ]
      },
      {
        id: "a1-123-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "Spring is warm and summer is hot.",
        answerEn: "Spring is warm and summer is hot.",
        translationPt: "A primavera é amena e o verão é quente.",
        explanationPt: "\"Spring\" é primavera e \"summer\" é verão.",
        ipa: "/sprɪŋ ɪz wɔːrm ænd ˈsʌmər ɪz hɑːt/",
        vocab: [
          {
            term: "spring",
            pt: "primavera",
            example: "Spring is warm and summer is hot."
          },
          {
            term: "summer",
            pt: "verão",
            example: "Spring is warm and summer is hot."
          }
        ]
      },
      {
        id: "a1-123-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "Winter is cold and autumn is cool.",
        answerEn: "Winter is cold and autumn is cool.",
        translationPt: "O inverno é frio e o outono é fresco.",
        explanationPt: "\"Winter\" é inverno e \"autumn\" é outono. \"Cool\" é fresco.",
        ipa: "/ˈwɪntər ɪz koʊld ænd ˈɔːtəm ɪz kuːl/",
        vocab: [
          {
            term: "winter",
            pt: "inverno",
            example: "Winter is cold and autumn is cool."
          },
          {
            term: "autumn",
            pt: "outono",
            example: "Winter is cold and autumn is cool."
          }
        ]
      },
      {
        id: "a1-123-e7",
        type: "speaking",
        promptPt: "Repita a frase em voz alta:",
        targetPhrase: "I wear a jacket, not a coat, today.",
        answerEn: "I wear a jacket, not a coat, today.",
        translationPt: "Eu uso uma jaqueta, não um casaco, hoje.",
        explanationPt: "\"Jacket\" é jaqueta (leve) e \"coat\" é casaco (pesado). Vestir é \"wear\".",
        ipa: "/aɪ wɛr ə ˈdʒækɪt nɑːt ə koʊt təˈdeɪ/",
        vocab: [
          {
            term: "jacket",
            pt: "jaqueta",
            example: "I wear a jacket, not a coat, today."
          },
          {
            term: "coat",
            pt: "casaco",
            example: "I wear a jacket, not a coat, today."
          }
        ]
      },
      {
        id: "a1-123-e8",
        type: "free-writing",
        promptPt: "Escreva sobre o que você veste no inverno e no verão.",
        minWords: 15,
        keywords: ["gloves", "winter", "coat"],
        answerEn: "I wear gloves in winter. I also wear a coat and drink hot tea at home. In summer, I wear a T-shirt.",
        translationPt: "Eu uso luvas no inverno. Também uso um casaco e bebo chá quente em casa. No verão, uso camiseta.",
        explanationPt: "\"Gloves\" são luvas (plural). No inverno usa \"in winter\".",
        ipa: "/aɪ wɛr ɡlʌvz ɪn ˈwɪntər aɪ ˈɔːlsoʊ wɛr ə koʊt ænd drɪŋk hɑːt tiː æt hoʊm ɪn ˈsʌmər aɪ wɛr ə ˈtiːʃɜːrt/",
        vocab: [
          {
            term: "gloves",
            pt: "luvas",
            example: "I wear gloves in winter. I also wear a coat and drink hot tea at home."
          }
        ]
      }
    ]
  },
  {
    id: "a1-124",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 124,
    icon: "😊",
    title: "Sentimentos e estados (cansado, com fome, com pressa...)",
    xp: 50,
    durationMin: 8,
    objectivePt: "Dizer como você se sente: com fome, com sono, nervoso, com pressa e mais.",
    grammarGuide: {
      title: "I am + sentimento/estado",
      rule: "Estados usam \"I am\": \"I am hungry\", \"I am nervous\", \"I am in a hurry\".",
      examples: [
        {
          en: "I am hungry and thirsty now.",
          pt: "Eu estou com fome e com sede agora."
        },
        {
          en: "I am in a hurry and stressed today.",
          pt: "Eu estou com pressa e estressado hoje."
        }
      ],
      brTrap: "Não diga \"I have hungry\" nem \"I am with hurry\": o certo é \"I am hungry\" e \"I am in a hurry\"."
    },
    exercises: [
      {
        id: "a1-124-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Eu estou com fome e com sede agora.\"?",
        options: ["I have hungry and thirsty now.", "I am hungry and thirsty now.", "I am hunger and thirst now.", "I have hunger and thirsty now."],
        correctIndex: 1,
        answerEn: "I am hungry and thirsty now.",
        translationPt: "Eu estou com fome e com sede agora.",
        explanationPt: "Fome e sede usam \"I am\": hungry, thirsty. Não use \"have\".",
        ipa: "/aɪ æm ˈhʌŋɡri ænd ˈθɜːrsti naʊ/",
        vocab: [
          {
            term: "hungry",
            pt: "com fome",
            example: "I am hungry and thirsty now."
          },
          {
            term: "thirsty",
            pt: "com sede",
            example: "I am hungry and thirsty now."
          }
        ]
      },
      {
        id: "a1-124-e2",
        type: "fill-blank",
        promptPt: "Complete com o estado certo:",
        template: "I feel ___ and want to sleep, but I am happy.",
        options: ["sleepy", "sleep", "sleeps", "sleeping"],
        correctIndex: 0,
        answerEn: "I feel sleepy and want to sleep, but I am happy.",
        translationPt: "Eu estou com sono e quero dormir, mas estou feliz.",
        explanationPt: "\"Sleepy\" é com sono e \"happy\" é feliz. Querer dormir usa \"want to sleep\".",
        ipa: "/aɪ fiːl ˈsliːpi ænd wɑːnt tə sliːp bʌt aɪ æm ˈhæpi/",
        vocab: [
          {
            term: "sleepy",
            pt: "com sono",
            example: "I feel sleepy and want to sleep, but I am happy."
          },
          {
            term: "happy",
            pt: "feliz; alegre",
            example: "I feel sleepy and want to sleep, but I am happy."
          }
        ]
      },
      {
        id: "a1-124-e3",
        type: "word-bank",
        promptPt: "Monte: \"Ele está triste, não bravo, hoje.\"",
        words: ["happy", "angry,", "are", "today.", "sad,", "He", "is", "not"],
        answerEn: "He is sad, not angry, today.",
        translationPt: "Ele está triste, não bravo, hoje.",
        explanationPt: "\"Sad\" é triste e \"angry\" é bravo/com raiva.",
        ipa: "/hi ɪz sæd nɑːt ˈæŋɡri təˈdeɪ/",
        vocab: [
          {
            term: "sad",
            pt: "triste",
            example: "He is sad, not angry, today."
          },
          {
            term: "angry",
            pt: "bravo(a); com raiva",
            example: "He is sad, not angry, today."
          }
        ]
      },
      {
        id: "a1-124-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "I am nervous about the exam.",
            translationPt: "Eu estou nervosa com a prova."
          },
          {
            speaker: "Tom",
            text: "Stay calm, Ana. You studied a lot.",
            translationPt: "Fique calma, Ana. Você estuda muito."
          },
          {
            speaker: "Ana",
            text: "Thank you, Tom. I feel better.",
            translationPt: "Obrigada, Tom. Eu me sinto melhor."
          },
          {
            speaker: "Tom",
            text: "Good luck to you today.",
            translationPt: "Boa sorte para você hoje."
          }
        ],
        questions: [
          {
            questionPt: "Como Ana se sente com a prova?",
            options: ["Calma", "Nervosa", "Feliz"],
            correctIndex: 1
          },
          {
            questionPt: "O que Tom diz para Ana?",
            options: ["Para ficar calma", "Para ir para casa", "Para dormir"],
            correctIndex: 0
          }
        ],
        answerEn: "Ana is nervous, but Tom is calm.",
        translationPt: "Ana está nervosa, mas Tom está calmo.",
        explanationPt: "\"Nervous\" é nervoso e \"calm\" é calmo. Nervoso com algo: \"nervous about\".",
        ipa: "/ˈɑːnə ɪz ˈnɜːrvəs bʌt tɑːm ɪz kɑːm/",
        vocab: [
          {
            term: "nervous",
            pt: "nervoso(a)",
            example: "Ana is nervous, but Tom is calm."
          },
          {
            term: "calm",
            pt: "calmo(a)",
            example: "Ana is nervous, but Tom is calm."
          }
        ]
      },
      {
        id: "a1-124-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "I am worried and excited about tomorrow.",
        answerEn: "I am worried and excited about tomorrow.",
        translationPt: "Eu estou preocupado e animado com amanhã.",
        explanationPt: "\"Worried\" é preocupado e \"excited\" é animado/empolgado.",
        ipa: "/aɪ æm ˈwɜːrid ænd ɪkˈsaɪtɪd əˈbaʊt təˈmɑːroʊ/",
        vocab: [
          {
            term: "worried",
            pt: "preocupado(a)",
            example: "I am worried and excited about tomorrow."
          },
          {
            term: "excited",
            pt: "animado(a); empolgado(a)",
            example: "I am worried and excited about tomorrow."
          }
        ]
      },
      {
        id: "a1-124-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "I am surprised because she is sick.",
        answerEn: "I am surprised because she is sick.",
        translationPt: "Eu estou surpreso porque ela está doente.",
        explanationPt: "\"Surprised\" é surpreso e \"sick\" é doente/passando mal. \"Because\" é porque.",
        ipa: "/aɪ æm sərˈpraɪzd bɪˈkɔːz ʃi ɪz sɪk/",
        vocab: [
          {
            term: "surprised",
            pt: "surpreso(a)",
            example: "I am surprised because she is sick."
          },
          {
            term: "sick",
            pt: "doente; passando mal",
            example: "I am surprised because she is sick."
          }
        ]
      },
      {
        id: "a1-124-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "I am with hurry and stressed today.",
        answerEn: "I am in a hurry and stressed today.",
        translationPt: "Eu estou com pressa e estressado hoje.",
        explanationPt: "Com pressa é \"in a hurry\", não \"with hurry\". \"Stressed\" é estressado.",
        ipa: "/aɪ æm ɪn ə ˈhɜːri ænd strɛst təˈdeɪ/",
        vocab: [
          {
            term: "in a hurry",
            pt: "com pressa",
            example: "I am in a hurry and stressed today."
          },
          {
            term: "stressed",
            pt: "estressado(a)",
            example: "I am in a hurry and stressed today."
          }
        ]
      },
      {
        id: "a1-124-e8",
        type: "open-speaking",
        promptPt: "Responda falando de como você se sente:",
        questionEn: "How do you feel today?",
        questionPt: "Como você se sente hoje?",
        minWords: 12,
        keywords: ["lonely", "friend", "talk"],
        answerEn: "I feel lonely today. I call my friend and we talk at home for an hour.",
        translationPt: "Eu me sinto sozinho hoje. Ligo para meu amigo e conversamos em casa por uma hora.",
        explanationPt: "\"Lonely\" é sentir-se sozinho/solitário. Sentir-se usa \"feel\".",
        ipa: "/aɪ fiːl ˈloʊnli təˈdeɪ aɪ kɔːl maɪ frɛnd ænd wi tɔːk æt hoʊm fɔːr ən ˈaʊər/",
        vocab: [
          {
            term: "lonely",
            pt: "sozinho(a); solitário(a)",
            example: "I feel lonely today. I call my friend and we talk at home for an hour."
          }
        ]
      }
    ]
  },
  {
    id: "a1-125",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 125,
    icon: "🤝",
    title: "Pedindo ajuda e oferecendo ajuda",
    xp: 50,
    durationMin: 8,
    objectivePt: "Pedir ajuda, oferecer ajuda e agradecer de forma educada.",
    grammarGuide: {
      title: "Can you...? para pedir ajuda",
      rule: "Peça ajuda com \"Can you + verbo?\": \"Can you help me?\". Ofereça com \"I can help you\".",
      examples: [
        {
          en: "I need help. Can you help me, please?",
          pt: "Eu preciso de ajuda. Você pode me ajudar, por favor?"
        },
        {
          en: "Can you carry this bag and hold the door?",
          pt: "Você pode carregar esta sacola e segurar a porta?"
        }
      ],
      brTrap: "Não diga \"Can you help to me?\": ajudar alguém é \"help me\", sem \"to\". E \"give me a hand\" é dar uma força."
    },
    exercises: [
      {
        id: "a1-125-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Eu preciso de ajuda. Você pode me ajudar, por favor?\"?",
        options: ["I need help. Can you help to me, please?", "I need a help. Can you help me, please?", "I need help. Can you help me, please?", "I need help. Can you helps me, please?"],
        correctIndex: 2,
        answerEn: "I need help. Can you help me, please?",
        translationPt: "Eu preciso de ajuda. Você pode me ajudar, por favor?",
        explanationPt: "\"Need help\" é precisar de ajuda. Pedir usa \"Can you help me?\"",
        ipa: "/aɪ niːd hɛlp kæn ju hɛlp mi pliːz/",
        vocab: [
          {
            term: "help",
            pt: "ajudar; ajuda",
            example: "I need help. Can you help me, please?"
          },
          {
            term: "need help",
            pt: "precisar de ajuda",
            example: "I need help. Can you help me, please?"
          }
        ]
      },
      {
        id: "a1-125-e2",
        type: "fill-blank",
        promptPt: "Complete com a forma certa do verbo:",
        template: "Can you ___ this bag and hold the door?",
        options: ["carry", "carries", "carrying", "carried"],
        correctIndex: 0,
        answerEn: "Can you carry this bag and hold the door?",
        translationPt: "Você pode carregar esta sacola e segurar a porta?",
        explanationPt: "Depois de \"can\", o verbo fica na forma base: carry, hold. \"Carry\" é carregar e \"hold\" é segurar.",
        ipa: "/kæn ju ˈkæri ðɪs bæɡ ænd hoʊld ðə dɔːr/",
        vocab: [
          {
            term: "carry",
            pt: "carregar",
            example: "Can you carry this bag and hold the door?"
          },
          {
            term: "hold",
            pt: "segurar",
            example: "Can you carry this bag and hold the door?"
          }
        ]
      },
      {
        id: "a1-125-e3",
        type: "word-bank",
        promptPt: "Monte: \"Esta sacola está pesada e eu estou perdido.\"",
        words: ["This", "heavy", "bag", "and", "are", "lost.", "am", "I", "light", "is"],
        answerEn: "This bag is heavy and I am lost.",
        translationPt: "Esta sacola está pesada e eu estou perdido.",
        explanationPt: "\"Heavy\" é pesado e \"lost\" é perdido.",
        ipa: "/ðɪs bæɡ ɪz ˈhɛvi ænd aɪ æm lɔːst/",
        vocab: [
          {
            term: "heavy",
            pt: "pesado(a)",
            example: "This bag is heavy and I am lost."
          },
          {
            term: "lost",
            pt: "perdido(a)",
            example: "This bag is heavy and I am lost."
          }
        ]
      },
      {
        id: "a1-125-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Tom",
            text: "Excuse me. I am lost.",
            translationPt: "Com licença. Eu estou perdido."
          },
          {
            speaker: "Ana",
            text: "Please wait a moment.",
            translationPt: "Por favor, espere um momento."
          },
          {
            speaker: "Ana",
            text: "I can find the street.",
            translationPt: "Eu consigo encontrar a rua."
          },
          {
            speaker: "Tom",
            text: "Thanks a lot, Ana.",
            translationPt: "Muito obrigado, Ana."
          }
        ],
        questions: [
          {
            questionPt: "Qual é o problema de Tom?",
            options: ["Ele está perdido", "Ele está com fome", "Ele está atrasado"],
            correctIndex: 0
          },
          {
            questionPt: "O que Ana consegue fazer?",
            options: ["Carregar a sacola", "Encontrar a rua", "Abrir a porta"],
            correctIndex: 1
          }
        ],
        answerEn: "Please wait a moment. I can find the street.",
        translationPt: "Por favor, espere um momento. Eu consigo encontrar a rua.",
        explanationPt: "\"Wait a moment\" é esperar um momento e \"find\" é encontrar/achar.",
        ipa: "/pliːz weɪt ə ˈmoʊmənt aɪ kæn faɪnd ðə striːt/",
        vocab: [
          {
            term: "find",
            pt: "encontrar; achar",
            example: "Please wait a moment. I can find the street."
          },
          {
            term: "wait a moment",
            pt: "esperar um momento",
            example: "Please wait a moment. I can find the street."
          }
        ]
      },
      {
        id: "a1-125-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "Of course. No problem at all.",
        answerEn: "Of course. No problem at all.",
        translationPt: "Claro. Sem problema nenhum.",
        explanationPt: "\"Of course\" é claro/com certeza e \"no problem\" é sem problema.",
        ipa: "/əv kɔːrs noʊ ˈprɑːbləm æt ɔːl/",
        vocab: [
          {
            term: "of course",
            pt: "claro; com certeza",
            example: "Of course. No problem at all."
          },
          {
            term: "no problem",
            pt: "sem problema",
            example: "Of course. No problem at all."
          }
        ]
      },
      {
        id: "a1-125-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "Thanks a lot. Can you give me a hand?",
        answerEn: "Thanks a lot. Can you give me a hand?",
        translationPt: "Muito obrigado. Você pode me dar uma força?",
        explanationPt: "\"Thanks a lot\" é muito obrigado e \"give me a hand\" é me dar uma força.",
        ipa: "/θæŋks ə lɑːt kæn ju ɡɪv mi ə hænd/",
        vocab: [
          {
            term: "thanks a lot",
            pt: "muito obrigado(a)",
            example: "Thanks a lot. Can you give me a hand?"
          },
          {
            term: "give me a hand",
            pt: "me dar uma força",
            example: "Thanks a lot. Can you give me a hand?"
          }
        ]
      },
      {
        id: "a1-125-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "I search a map in my bag.",
        answerEn: "I look for a map in my bag.",
        translationPt: "Eu procuro um mapa na minha bolsa.",
        explanationPt: "Procurar algo é \"look for\". \"Search\" sozinho não funciona assim. \"Map\" é mapa.",
        ipa: "/aɪ lʊk fɔːr ə mæp ɪn maɪ bæɡ/",
        vocab: [
          {
            term: "look for",
            pt: "procurar",
            example: "I look for a map in my bag."
          },
          {
            term: "map",
            pt: "mapa",
            example: "I look for a map in my bag."
          }
        ]
      },
      {
        id: "a1-125-e8",
        type: "open-speaking",
        promptPt: "Responda sobre ajudar e agradecer:",
        questionEn: "What do you say when someone helps you?",
        questionPt: "O que você diz depois de uma ajuda?",
        minWords: 12,
        keywords: ["thank you", "you're welcome", "friend"],
        answerEn: "I say thank you very much. My friend says, 'You're welcome,' and we smile together.",
        translationPt: "Eu digo muito obrigado. Meu amigo diz \"de nada\" e nós sorrimos juntos.",
        explanationPt: "Responder a um obrigado é \"You're welcome\" (de nada).",
        ipa: "/aɪ seɪ θæŋk ju ˈvɛri mʌtʃ maɪ frɛnd sɛz jʊr ˈwɛlkəm ænd wi smaɪl təˈɡɛðər/",
        vocab: [
          {
            term: "you're welcome",
            pt: "de nada",
            example: "I say thank you very much. My friend says, 'You're welcome,' and we smile together."
          }
        ]
      }
    ]
  },
  {
    id: "a1-126",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 126,
    icon: "🎂",
    title: "Aniversários, festas e presentes",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar de aniversários e festas, convidar pessoas e dar presentes.",
    grammarGuide: {
      title: "On + dia; at + festa",
      rule: "Dia da festa usa \"on\": \"on Saturday\". Na festa usa \"at\": \"at the party\".",
      examples: [
        {
          en: "My birthday party is on Saturday.",
          pt: "Minha festa de aniversário é no sábado."
        },
        {
          en: "We sing and take a photo together.",
          pt: "Nós cantamos e tiramos uma foto juntos."
        }
      ],
      brTrap: "Não diga \"in Saturday\" nem \"make a photo\": o certo é \"on Saturday\" e \"take a photo\"."
    },
    exercises: [
      {
        id: "a1-126-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Minha festa de aniversário é no sábado.\"?",
        options: ["My birthday party is in Saturday.", "My birthday party is on Saturday.", "My birthday party are on Saturday.", "Party birthday my is on Saturday."],
        correctIndex: 1,
        answerEn: "My birthday party is on Saturday.",
        translationPt: "Minha festa de aniversário é no sábado.",
        explanationPt: "\"Birthday\" é aniversário e \"party\" é festa. Dia da semana usa \"on\".",
        ipa: "/maɪ ˈbɜːrθdeɪ ˈpɑːrti ɪz ɑːn ˈsætərdeɪ/",
        vocab: [
          {
            term: "birthday",
            pt: "aniversário",
            example: "My birthday party is on Saturday."
          },
          {
            term: "party",
            pt: "festa",
            example: "My birthday party is on Saturday."
          }
        ]
      },
      {
        id: "a1-126-e2",
        type: "fill-blank",
        promptPt: "Complete com a forma certa:",
        template: "I have a ___ and a cake for Ana.",
        options: ["gifts", "gifted", "gift", "gifting"],
        correctIndex: 2,
        answerEn: "I have a gift and a cake for Ana.",
        translationPt: "Eu tenho um presente e um bolo para a Ana.",
        explanationPt: "Depois de \"a\", o substantivo fica no singular: a gift, a cake.",
        ipa: "/aɪ hæv ə ɡɪft ænd ə keɪk fɔːr ˈɑːnə/",
        vocab: [
          {
            term: "gift",
            pt: "presente",
            example: "I have a gift and a cake for Ana."
          },
          {
            term: "cake",
            pt: "bolo",
            example: "I have a gift and a cake for Ana."
          }
        ]
      },
      {
        id: "a1-126-e3",
        type: "word-bank",
        promptPt: "Monte: \"A vela está perto do balão.\"",
        words: ["the", "is", "near", "far", "The", "are", "balloon.", "candle"],
        answerEn: "The candle is near the balloon.",
        translationPt: "A vela está perto do balão.",
        explanationPt: "\"Candle\" é vela e \"balloon\" é balão/bexiga.",
        ipa: "/ðə ˈkændəl ɪz nɪr ðə bəˈluːn/",
        vocab: [
          {
            term: "candle",
            pt: "vela",
            example: "The candle is near the balloon."
          },
          {
            term: "balloon",
            pt: "balão; bexiga",
            example: "The candle is near the balloon."
          }
        ]
      },
      {
        id: "a1-126-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "Would you like to come to my party, Tom?",
            translationPt: "Você quer vir à minha festa, Tom?"
          },
          {
            speaker: "Tom",
            text: "Thanks! Who else is coming?",
            translationPt: "Obrigado! Quem mais vai?"
          },
          {
            speaker: "Ana",
            text: "My family and some friends. You are my guest, too.",
            translationPt: "Minha família e alguns amigos. Você também é meu convidado."
          },
          {
            speaker: "Tom",
            text: "Great. See you on Saturday.",
            translationPt: "Ótimo. Até sábado."
          }
        ],
        questions: [
          {
            questionPt: "Para onde Ana convida Tom?",
            options: ["Para a festa dela", "Para a escola", "Para o parque"],
            correctIndex: 0
          },
          {
            questionPt: "Tom é o quê na festa?",
            options: ["O cantor", "Um convidado", "O cozinheiro"],
            correctIndex: 1
          }
        ],
        answerEn: "Ana invites Tom. He is a guest at the party.",
        translationPt: "Ana convida Tom. Ele é um convidado na festa.",
        explanationPt: "\"Invite\" é convidar e \"guest\" é convidado. Com \"Ana\": invites.",
        ipa: "/ˈɑːnə ɪnˈvaɪts tɑːm hi ɪz ə ɡɛst æt ðə ˈpɑːrti/",
        vocab: [
          {
            term: "invite",
            pt: "convidar",
            example: "Ana invites Tom. He is a guest at the party."
          },
          {
            term: "guest",
            pt: "convidado(a)",
            example: "Ana invites Tom. He is a guest at the party."
          }
        ]
      },
      {
        id: "a1-126-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "We celebrate with a birthday card and cake.",
        answerEn: "We celebrate with a birthday card and cake.",
        translationPt: "Nós comemoramos com um cartão de aniversário e bolo.",
        explanationPt: "\"Celebrate\" é comemorar e \"birthday card\" é cartão de aniversário.",
        ipa: "/wi ˈsɛlɪˌbreɪt wɪð ə ˈbɜːrθdeɪ kɑːrd ænd keɪk/",
        vocab: [
          {
            term: "celebrate",
            pt: "comemorar; celebrar",
            example: "We celebrate with a birthday card and cake."
          },
          {
            term: "birthday card",
            pt: "cartão de aniversário",
            example: "We celebrate with a birthday card and cake."
          }
        ]
      },
      {
        id: "a1-126-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "We eat chocolate and dance at parties.",
        answerEn: "We eat chocolate and dance at parties.",
        translationPt: "Nós comemos chocolate e dançamos em festas.",
        explanationPt: "\"Chocolate\" é chocolate e \"dance\" é dançar. Em festas usa \"at parties\".",
        ipa: "/wi iːt ˈtʃɔːklət ænd dæns æt ˈpɑːrtiz/",
        vocab: [
          {
            term: "chocolate",
            pt: "chocolate",
            example: "We eat chocolate and dance at parties."
          },
          {
            term: "dance",
            pt: "dançar",
            example: "We eat chocolate and dance at parties."
          }
        ]
      },
      {
        id: "a1-126-e7",
        type: "speaking",
        promptPt: "Repita a frase em voz alta:",
        targetPhrase: "We sing and take a photo together.",
        answerEn: "We sing and take a photo together.",
        translationPt: "Nós cantamos e tiramos uma foto juntos.",
        explanationPt: "\"Sing\" é cantar e tirar foto é \"take a photo\".",
        ipa: "/wi sɪŋ ænd teɪk ə ˈfoʊtoʊ təˈɡɛðər/",
        vocab: [
          {
            term: "sing",
            pt: "cantar",
            example: "We sing and take a photo together."
          },
          {
            term: "take a photo",
            pt: "tirar uma foto",
            example: "We sing and take a photo together."
          }
        ]
      },
      {
        id: "a1-126-e8",
        type: "free-writing",
        promptPt: "Escreva uma mensagem de aniversário para um amigo.",
        minWords: 15,
        keywords: ["happy birthday", "great day", "family"],
        answerEn: "Happy birthday, Ana! I hope you have a great day with your family and friends.",
        translationPt: "Feliz aniversário, Ana! Espero que você tenha um ótimo dia com sua família e amigos.",
        explanationPt: "\"Happy birthday\" é feliz aniversário. Desejar um bom dia: \"have a great day\".",
        ipa: "/ˈhæpi ˈbɜːrθdeɪ ˈɑːnə aɪ hoʊp ju hæv ə ɡreɪt deɪ wɪð jɔːr ˈfæməli ænd frɛndz/",
        vocab: [
          {
            term: "happy birthday",
            pt: "feliz aniversário",
            example: "Happy birthday, Ana! I hope you have a great day with your family and friends."
          }
        ]
      }
    ]
  },
  {
    id: "a1-127",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 127,
    icon: "📱",
    title: "Telefone e mensagens: recados curtos",
    xp: 50,
    durationMin: 8,
    objectivePt: "Falar ao telefone, deixar recados curtos e enviar mensagens.",
    grammarGuide: {
      title: "Call/text + pessoa, sem \"to\"",
      rule: "Ligar/mandar mensagem para alguém não usa \"to\": \"I call Ana\", \"I text my friends\". Enviar mensagem usa \"send a message to Ana\".",
      examples: [
        {
          en: "My phone has a new message.",
          pt: "Meu telefone tem uma mensagem nova."
        },
        {
          en: "I text my friends every day.",
          pt: "Eu mando mensagem para meus amigos todos os dias."
        }
      ],
      brTrap: "Não diga \"call to Ana\" nem \"answer to the phone\": o certo é \"call Ana\" e \"answer the phone\"."
    },
    exercises: [
      {
        id: "a1-127-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Meu telefone tem uma mensagem nova.\"?",
        options: ["My phone has a new message.", "My phone have a new message.", "My phone has a message new.", "Phone my has new a message."],
        correctIndex: 0,
        answerEn: "My phone has a new message.",
        translationPt: "Meu telefone tem uma mensagem nova.",
        explanationPt: "Com \"my phone\" (it), o verbo é \"has\". \"Message\" é mensagem/recado.",
        ipa: "/maɪ foʊn hæz ə nuː ˈmɛsɪdʒ/",
        vocab: [
          {
            term: "phone",
            pt: "telefone; celular",
            example: "My phone has a new message."
          },
          {
            term: "message",
            pt: "mensagem; recado",
            example: "My phone has a new message."
          }
        ]
      },
      {
        id: "a1-127-e2",
        type: "fill-blank",
        promptPt: "Complete com a forma certa do verbo:",
        template: "I ___ Ana, and her phone rings.",
        options: ["calls", "calling", "called", "call"],
        correctIndex: 3,
        answerEn: "I call Ana, and her phone rings.",
        translationPt: "Eu ligo para a Ana, e o telefone dela toca.",
        explanationPt: "Com \"I\", o verbo fica na forma base: call. Telefone tocar é \"ring\" (rings com it).",
        ipa: "/aɪ kɔːl ˈɑːnə ænd hɜːr foʊn rɪŋz/",
        vocab: [
          {
            term: "call",
            pt: "ligar; ligação",
            example: "I call Ana, and her phone rings."
          },
          {
            term: "ring",
            pt: "tocar (telefone)",
            example: "I call Ana, and her phone rings."
          }
        ]
      },
      {
        id: "a1-127-e3",
        type: "word-bank",
        promptPt: "Monte: \"Por favor, atenda o telefone ou deixe um correio de voz.\"",
        words: ["leave", "answer", "or", "Please", "voicemail.", "answers", "a", "phone", "in", "the"],
        answerEn: "Please answer the phone or leave a voicemail.",
        translationPt: "Por favor, atenda o telefone ou deixe um correio de voz.",
        explanationPt: "\"Answer the phone\" é atender o telefone e \"voicemail\" é correio de voz.",
        ipa: "/pliːz ˈænsər ðə foʊn ɔːr liːv ə ˈvɔɪsˌmeɪl/",
        vocab: [
          {
            term: "answer the phone",
            pt: "atender o telefone",
            example: "Please answer the phone or leave a voicemail."
          },
          {
            term: "voicemail",
            pt: "correio de voz; caixa postal",
            example: "Please answer the phone or leave a voicemail."
          }
        ]
      },
      {
        id: "a1-127-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Ana",
            text: "Hello. Is Tom there?",
            translationPt: "Alô. O Tom está aí?"
          },
          {
            speaker: "Man",
            text: "Sorry, this is the wrong number.",
            translationPt: "Desculpe, este é o número errado."
          },
          {
            speaker: "Ana",
            text: "Can I leave a message?",
            translationPt: "Posso deixar um recado?"
          },
          {
            speaker: "Man",
            text: "Sorry, I do not know Tom.",
            translationPt: "Desculpe, eu não conheço o Tom."
          }
        ],
        questions: [
          {
            questionPt: "Qual é o problema da ligação?",
            options: ["Número errado", "Bateria fraca", "Sem sinal"],
            correctIndex: 0
          },
          {
            questionPt: "O que Ana pergunta se pode fazer?",
            options: ["Ligar depois", "Deixar um recado", "Enviar uma foto"],
            correctIndex: 1
          }
        ],
        answerEn: "It is the wrong number, so Ana wants to leave a message.",
        translationPt: "É o número errado, então Ana quer deixar um recado.",
        explanationPt: "\"Wrong number\" é número errado e \"leave a message\" é deixar um recado.",
        ipa: "/ɪt ɪz ðə rɔːŋ ˈnʌmbər soʊ ˈɑːnə wɑːnts tə liːv ə ˈmɛsɪdʒ/",
        vocab: [
          {
            term: "wrong number",
            pt: "número errado",
            example: "It is the wrong number, so Ana wants to leave a message."
          },
          {
            term: "leave a message",
            pt: "deixar um recado",
            example: "It is the wrong number, so Ana wants to leave a message."
          }
        ]
      },
      {
        id: "a1-127-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "My battery is low, so I send a message.",
        answerEn: "My battery is low, so I send a message.",
        translationPt: "Minha bateria está fraca, então eu envio uma mensagem.",
        explanationPt: "\"Battery\" é bateria; fraca é \"low\". Enviar mensagem é \"send a message\".",
        ipa: "/maɪ ˈbætəri ɪz loʊ soʊ aɪ sɛnd ə ˈmɛsɪdʒ/",
        vocab: [
          {
            term: "send a message",
            pt: "enviar uma mensagem",
            example: "My battery is low, so I send a message."
          },
          {
            term: "battery",
            pt: "bateria",
            example: "My battery is low, so I send a message."
          }
        ]
      },
      {
        id: "a1-127-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "The charger is near the phone screen.",
        answerEn: "The charger is near the phone screen.",
        translationPt: "O carregador está perto da tela do telefone.",
        explanationPt: "\"Charger\" é carregador e \"screen\" é tela.",
        ipa: "/ðə ˈtʃɑːrdʒər ɪz nɪr ðə foʊn skriːn/",
        vocab: [
          {
            term: "charger",
            pt: "carregador",
            example: "The charger is near the phone screen."
          },
          {
            term: "screen",
            pt: "tela",
            example: "The charger is near the phone screen."
          }
        ]
      },
      {
        id: "a1-127-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "I have a missed call of my contact Ana.",
        answerEn: "I have a missed call from my contact Ana.",
        translationPt: "Eu tenho uma ligação perdida do meu contato Ana.",
        explanationPt: "Ligação de alguém usa \"from\", não \"of\". \"Missed call\" é ligação perdida e \"contact\" é contato.",
        ipa: "/aɪ hæv ə mɪst kɔːl frʌm maɪ ˈkɑːntækt ˈɑːnə/",
        vocab: [
          {
            term: "contact",
            pt: "contato",
            example: "I have a missed call from my contact Ana."
          },
          {
            term: "missed call",
            pt: "ligação perdida",
            example: "I have a missed call from my contact Ana."
          }
        ]
      },
      {
        id: "a1-127-e8",
        type: "open-speaking",
        promptPt: "Responda falando de mensagens:",
        questionEn: "How do you talk to friends?",
        questionPt: "Como você fala com os amigos?",
        minWords: 12,
        keywords: ["text", "friends", "call"],
        answerEn: "I text my friends every day. I also call my family on Sundays at home.",
        translationPt: "Eu mando mensagem para meus amigos todos os dias. Também ligo para minha família aos domingos em casa.",
        explanationPt: "\"Text\" é mandar mensagem de texto, sem \"to\": text my friends.",
        ipa: "/aɪ tɛkst maɪ frɛndz ˈɛvri deɪ aɪ ˈɔːlsoʊ kɔːl maɪ ˈfæməli ɑːn ˈsʌndeɪz æt hoʊm/",
        vocab: [
          {
            term: "text",
            pt: "mandar mensagem de texto",
            example: "I text my friends every day. I also call my family on Sundays at home."
          }
        ]
      }
    ]
  },
  {
    id: "a1-128",
    level: "iniciante",
    bandId: "A1",
    chapterId: "iniciante-cap-a1-6",
    order: 128,
    icon: "🏁",
    title: "Checkpoint final A1",
    xp: 80,
    durationMin: 10,
    objectivePt: "Revisar os dois capítulos: escola, trabalho, esportes, gostos, corpo, clima, sentimentos, ajuda, festas e telefone.",
    grammarGuide: {
      title: "Revisão geral do A1",
      rule: "Presente simples para rotina, \"I am\" para estados, \"can\" para pedidos e \"there is/are\" para apresentar coisas.",
      examples: [
        {
          en: "I do homework before soccer practice.",
          pt: "Eu faço a lição de casa antes do treino de futebol."
        },
        {
          en: "I send a message to my friend.",
          pt: "Eu envio uma mensagem para meu amigo."
        }
      ],
      brTrap: "Erros para evitar: \"I have hungry\", \"call to Ana\" e esquecer o \"s\" com he/she/it (plays, works, hurts)."
    },
    isCheckpoint: true,
    exercises: [
      {
        id: "a1-128-e1",
        type: "multiple-choice",
        promptPt: "Como se diz \"Eu faço a lição de casa antes do treino de futebol.\"?",
        options: ["I make homework before soccer practice.", "I do homework before soccer practice.", "I do homework before of soccer practice.", "I does homework before soccer practice."],
        correctIndex: 1,
        answerEn: "I do homework before soccer practice.",
        translationPt: "Eu faço a lição de casa antes do treino de futebol.",
        explanationPt: "\"Do homework\" é fazer a lição de casa e \"before\" é antes.",
        ipa: "/aɪ duː ˈhoʊmwɜːrk bɪˈfɔːr ˈsɑːkər ˈpræktɪs/",
        vocab: [
          {
            term: "homework",
            pt: "lição de casa",
            example: "I do homework before soccer practice."
          },
          {
            term: "soccer",
            pt: "futebol",
            example: "I do homework before soccer practice."
          }
        ]
      },
      {
        id: "a1-128-e2",
        type: "fill-blank",
        promptPt: "Complete com a forma certa:",
        template: "We're watching a ___ in the park tonight.",
        options: ["movie", "movies", "movie is", "watch movie"],
        correctIndex: 0,
        answerEn: "We're watching a movie in the park tonight.",
        translationPt: "Nós assistimos a um filme no parque hoje à noite.",
        explanationPt: "Depois de \"a\", o substantivo fica no singular: a movie. No parque usa \"in the park\".",
        ipa: "/wi wɑːtʃ ə ˈmuːvi ɪn ðə pɑːrk təˈnaɪt/",
        vocab: [
          {
            term: "movie",
            pt: "filme",
            example: "We watch a movie in the park tonight."
          },
          {
            term: "park",
            pt: "parque",
            example: "We watch a movie in the park tonight."
          }
        ]
      },
      {
        id: "a1-128-e3",
        type: "word-bank",
        promptPt: "Monte: \"No inverno, eu frequentemente tenho dor de cabeça.\"",
        words: ["In", "winter,", "often", "on", "a", "have", "I", "headache.", "headaches"],
        answerEn: "In winter, I often have a headache.",
        translationPt: "No inverno, eu frequentemente tenho dor de cabeça.",
        explanationPt: "Estação usa \"in\": in winter. Dor de cabeça é \"a headache\".",
        ipa: "/ɪn ˈwɪntər aɪ ˈɔːfən hæv ə ˈhɛdˌeɪk/",
        vocab: [
          {
            term: "headache",
            pt: "dor de cabeça",
            example: "In winter, I often have a headache."
          },
          {
            term: "winter",
            pt: "inverno",
            example: "In winter, I often have a headache."
          }
        ]
      },
      {
        id: "a1-128-e4",
        type: "dialogue",
        promptPt: "Ouça ou leia o diálogo e responda:",
        lines: [
          {
            speaker: "Tom",
            text: "I am hungry, Ana.",
            translationPt: "Eu estou com fome, Ana."
          },
          {
            speaker: "Ana",
            text: "I can help you, Tom.",
            translationPt: "Eu posso ajudar você, Tom."
          },
          {
            speaker: "Ana",
            text: "We have cake at home.",
            translationPt: "Nós temos bolo em casa."
          },
          {
            speaker: "Tom",
            text: "Thanks a lot, Ana.",
            translationPt: "Muito obrigado, Ana."
          }
        ],
        questions: [
          {
            questionPt: "Como Tom se sente?",
            options: ["Com sono", "Com fome", "Nervoso"],
            correctIndex: 1
          },
          {
            questionPt: "O que Ana pode fazer?",
            options: ["Ajudar Tom", "Ligar para Tom", "Convidar Tom"],
            correctIndex: 0
          }
        ],
        answerEn: "Tom is hungry, and Ana can help him.",
        translationPt: "Tom está com fome, e Ana pode ajudá-lo.",
        explanationPt: "Com fome é \"hungry\" com \"am/is\". Ajudar alguém é \"help him\", sem \"to\".",
        ipa: "/tɑːm ɪz ˈhʌŋɡri ænd ˈɑːnə kæn hɛlp hɪm/",
        vocab: [
          {
            term: "hungry",
            pt: "com fome",
            example: "Tom is hungry, and Ana can help him."
          },
          {
            term: "help",
            pt: "ajudar; ajuda",
            example: "Tom is hungry, and Ana can help him."
          }
        ]
      },
      {
        id: "a1-128-e5",
        type: "listening",
        promptPt: "Ouça e escolha o que você ouviu:",
        audioText: "My birthday message is on my phone.",
        answerEn: "My birthday message is on my phone.",
        translationPt: "Minha mensagem de aniversário está no meu telefone.",
        explanationPt: "\"Birthday\" é aniversário e \"phone\" é telefone/celular.",
        ipa: "/maɪ ˈbɜːrθdeɪ ˈmɛsɪdʒ ɪz ɑːn maɪ foʊn/",
        vocab: [
          {
            term: "birthday",
            pt: "aniversário",
            example: "My birthday message is on my phone."
          },
          {
            term: "phone",
            pt: "telefone; celular",
            example: "My birthday message is on my phone."
          }
        ]
      },
      {
        id: "a1-128-e6",
        type: "dictation",
        promptPt: "Ouça e escreva a frase:",
        audioText: "The nurse visits our classroom today.",
        answerEn: "The nurse visits our classroom today.",
        translationPt: "A enfermeira visita nossa sala de aula hoje.",
        explanationPt: "Com \"the nurse\" (she), o verbo ganha \"s\": visits.",
        ipa: "/ðə nɜːrs ˈvɪzɪts aʊər ˈklæsruːm təˈdeɪ/",
        vocab: [
          {
            term: "classroom",
            pt: "sala de aula",
            example: "The nurse visits our classroom today."
          },
          {
            term: "nurse",
            pt: "enfermeiro(a)",
            example: "The nurse visits our classroom today."
          }
        ]
      },
      {
        id: "a1-128-e7",
        type: "error-hunt",
        promptPt: "Corrija o erro:",
        wrongSentence: "My schedule is busy and I wear glove in winter.",
        answerEn: "My schedule is busy and I wear gloves in winter.",
        translationPt: "Minha agenda está cheia e eu uso luvas no inverno.",
        explanationPt: "\"Gloves\" é plural (o par de luvas). \"My schedule is busy\" = minha agenda está cheia.",
        ipa: "/maɪ ˈskɛdʒuːl ɪz ˈbɪzi ænd aɪ wɛr ɡlʌvz ɪn ˈwɪntər/",
        vocab: [
          {
            term: "schedule",
            pt: "agenda; horário",
            example: "My schedule is busy and I wear gloves in winter."
          },
          {
            term: "gloves",
            pt: "luvas",
            example: "My schedule is busy and I wear gloves in winter."
          }
        ]
      },
      {
        id: "a1-128-e8",
        type: "free-writing",
        promptPt: "Escreva um resumo do que você aprendeu: estudos, amigos e um esporte.",
        minWords: 15,
        keywords: ["message", "study", "soccer"],
        answerEn: "I send a message to my friend. We study English and play soccer together today.",
        translationPt: "Eu envio uma mensagem para meu amigo. Nós estudamos inglês e jogamos futebol juntos hoje.",
        explanationPt: "Enviar mensagem para alguém usa \"send a message to\".",
        ipa: "/aɪ sɛnd ə ˈmɛsɪdʒ tə maɪ frɛnd wi ˈstʌdi ˈɪŋɡlɪʃ ænd pleɪ ˈsɑːkər təˈɡɛðər təˈdeɪ/",
        vocab: [
          {
            term: "message",
            pt: "mensagem; recado",
            example: "I send a message to my friend. We study English and play soccer together today."
          }
        ]
      }
    ]
  }
];
