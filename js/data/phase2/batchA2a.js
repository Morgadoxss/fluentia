// FluentIA Fase 2 — Inglês A2, lote A: viagem (cap. a2-6) e trabalho/vida prática (cap. a2-7).
export const BATCH_A2_A = [
  {
    "id": "a2-201",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 201,
    "icon": "✈️",
    "title": "Planejando uma viagem: datas, reservas e orçamento",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Planejar uma viagem em inglês: escolher datas, reservar voo e hospedagem e controlar o custo total.",
    "grammarGuide": {
      "title": "Going to para planos decididos",
      "rule": "Use 'going to' + verbo para planos já decididos. Para datas, use 'on' + dia/mês: on July 10.",
      "examples": [
        {
          "en": "We are going to travel in July.",
          "pt": "Vamos viajar em julho."
        },
        {
          "en": "I am going to book the hotel today.",
          "pt": "Vou reservar o hotel hoje."
        }
      ],
      "brTrap": "Brasileiro costuma dizer 'I go travel'. O certo é 'I am going to travel' — não esqueça o verbo 'be'."
    },
    "exercises": [
      {
        "id": "a2-201-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo e responda às perguntas:",
        "answerEn": "We are going to book a round trip today.",
        "ipa": "/wiː ɑːr ˈɡoʊɪŋ tuː bʊk ə raʊnd trɪp təˈdeɪ/",
        "translationPt": "Vamos reservar uma viagem de ida e volta hoje.",
        "explanationPt": "Resumo do diálogo: plano decidido usa 'going to'.",
        "vocab": [
          {
            "term": "departure date",
            "pt": "data de partida",
            "example": "Our departure date is July 10."
          },
          {
            "term": "return date",
            "pt": "data de retorno",
            "example": "The return date is July 20."
          },
          {
            "term": "round trip",
            "pt": "viagem de ida e volta",
            "example": "A round trip is cheaper than two tickets."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Our departure date is July 10.",
            "translationPt": "Nossa data de partida é 10 de julho."
          },
          {
            "speaker": "Tom",
            "text": "And the return date is July 20.",
            "translationPt": "E a data de retorno é 20 de julho."
          },
          {
            "speaker": "Ana",
            "text": "A round trip is cheaper this week.",
            "translationPt": "Uma viagem de ida e volta está mais barata esta semana."
          },
          {
            "speaker": "Tom",
            "text": "Great, let's book in advance today.",
            "translationPt": "Ótimo, vamos reservar com antecedência hoje."
          }
        ],
        "questions": [
          {
            "questionPt": "Quando eles voltam?",
            "options": [
              "10 de julho",
              "20 de julho",
              "Hoje"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Por que reservar hoje?",
            "options": [
              "A ida e volta está mais barata",
              "O hotel é grátis",
              "É alta temporada"
            ],
            "correctIndex": 0
          }
        ]
      },
      {
        "id": "a2-201-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase pede o custo total da viagem?",
        "answerEn": "What is the total cost of the trip?",
        "ipa": "/wʌt ɪz ðə ˈtoʊtəl kɔːst ʌv ðə trɪp/",
        "translationPt": "Qual é o custo total da viagem?",
        "explanationPt": "'Total cost' é o custo total. 'How many cost' não existe.",
        "vocab": [
          {
            "term": "one-way ticket",
            "pt": "passagem só de ida",
            "example": "I bought a one-way ticket to Lisbon."
          },
          {
            "term": "travel insurance",
            "pt": "seguro-viagem",
            "example": "Travel insurance protects you abroad."
          }
        ],
        "options": [
          "How many cost is the trip?",
          "What is the total cost of the trip?",
          "How much people travel?",
          "What time is the trip cost?"
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-201-e3",
        "type": "fill-blank",
        "promptPt": "Complete com a preposição certa para datas:",
        "answerEn": "We are going to travel on July 10.",
        "ipa": "/wiː ɑːr ˈɡoʊɪŋ tuː ˈtrævəl ɑːn dʒʊˈlaɪ tɛn/",
        "translationPt": "Vamos viajar em 10 de julho.",
        "explanationPt": "Com dia específico usa-se 'on': on July 10. Com mês sozinho, 'in July'.",
        "vocab": [
          {
            "term": "itinerary",
            "pt": "roteiro de viagem",
            "example": "Our itinerary has three cities."
          },
          {
            "term": "accommodation",
            "pt": "hospedagem",
            "example": "The accommodation is near the beach."
          }
        ],
        "template": "We are going to travel ___ July 10.",
        "options": [
          "in",
          "on",
          "at",
          "to"
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-201-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Eu junto dinheiro todo mês para a viagem.'",
        "answerEn": "I save up money every month for the trip.",
        "ipa": "/aɪ seɪv ʌp ˈmʌni ˈɛvri mʌnθ fɔːr ðə trɪp/",
        "translationPt": "Eu junto dinheiro todo mês para a viagem.",
        "explanationPt": "'Save up' é juntar dinheiro com um objetivo.",
        "vocab": [
          {
            "term": "nightly rate",
            "pt": "diária (preço por noite)",
            "example": "The nightly rate is eighty dollars."
          },
          {
            "term": "total cost",
            "pt": "custo total",
            "example": "The total cost is five hundred dollars."
          }
        ],
        "words": [
          "the",
          "trip.",
          "for",
          "every",
          "up",
          "I",
          "money",
          "month",
          "save",
          "spent",
          "yesterday"
        ]
      },
      {
        "id": "a2-201-e5",
        "type": "listening",
        "promptPt": "Ouça e escolha o que você entendeu, depois repita:",
        "answerEn": "The nightly rate includes breakfast.",
        "ipa": "/ðə ˈnaɪtli reɪt ɪnˈkluːdz ˈbrɛkfəst/",
        "translationPt": "A diária inclui café da manhã.",
        "explanationPt": "'Nightly rate' é o preço por noite; 'includes' = inclui.",
        "vocab": [
          {
            "term": "save up",
            "pt": "juntar dinheiro / economizar para algo",
            "example": "I save up money every month."
          },
          {
            "term": "book in advance",
            "pt": "reservar com antecedência",
            "example": "Book in advance and pay less."
          }
        ],
        "audioText": "The nightly rate includes breakfast."
      },
      {
        "id": "a2-201-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "We need travel insurance for Europe.",
        "ipa": "/wiː niːd ˈtrævəl ɪnˈʃʊrəns fɔːr ˈjʊrəp/",
        "translationPt": "Precisamos de seguro-viagem para a Europa.",
        "explanationPt": "'Need' + substantivo: precisamos de algo.",
        "vocab": [
          {
            "term": "free cancellation",
            "pt": "cancelamento grátis",
            "example": "This hotel offers free cancellation."
          },
          {
            "term": "high season",
            "pt": "alta temporada",
            "example": "Prices rise in high season."
          }
        ],
        "audioText": "We need travel insurance for Europe."
      },
      {
        "id": "a2-201-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "I am going to travel in low season.",
        "ipa": "/aɪ æm ˈɡoʊɪŋ tuː ˈtrævəl ɪn loʊ ˈsiːzən/",
        "translationPt": "Vou viajar na baixa temporada.",
        "explanationPt": "Plano futuro pede 'am going to travel', não 'go to travel'.",
        "vocab": [
          {
            "term": "low season",
            "pt": "baixa temporada",
            "example": "We travel in low season to save money."
          }
        ],
        "wrongSentence": "I go to travel in low season."
      },
      {
        "id": "a2-201-e8",
        "type": "free-writing",
        "promptPt": "Escreva sobre uma viagem que você quer fazer: datas, cidade e como vai economizar. Use as palavras-chave.",
        "answerEn": "I am going to travel to Portugal in September because tickets are cheaper in low season. I save up money every month and I want free cancellation at the hotel, so I can change my travel dates if necessary.",
        "ipa": "/aɪ æm ˈɡoʊɪŋ tuː ˈtrævəl tuː ˈpɔːrtʃəɡəl ɪn sɛpˈtɛmbər bɪˈkɔːz ˈtɪkɪts ɑːr ˈtʃiːpər ɪn loʊ ˈsiːzən aɪ seɪv ʌp ˈmʌni ˈɛvri mʌnθ ænd aɪ wɑːnt friː ˌkænsəˈleɪʃən æt ðə hoʊˈtɛl soʊ aɪ kæn tʃeɪndʒ maɪ ˈtrævəl deɪts ɪf ˈnɛsəˌsɛri/",
        "translationPt": "Vou viajar para Portugal em setembro porque as passagens são mais baratas na baixa temporada. Junto dinheiro todo mês e quero cancelamento grátis no hotel, para poder mudar as datas da viagem se for necessário.",
        "explanationPt": "Exemplo usa 'going to' para plano e conecta ideias com 'because' e 'so'.",
        "vocab": [
          {
            "term": "travel dates",
            "pt": "datas da viagem",
            "example": "Choose your travel dates first."
          }
        ],
        "minWords": 30,
        "keywords": [
          "low season",
          "save up",
          "free cancellation"
        ]
      }
    ]
  },
  {
    "id": "a2-202",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 202,
    "icon": "🛫",
    "title": "No aeroporto: check-in, bagagem e atrasos",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Fazer check-in, despachar bagagem, achar o portão e lidar com atrasos de voo em inglês.",
    "grammarGuide": {
      "title": "Should para conselhos",
      "rule": "Use 'should' + verbo para recomendar: You should arrive early. Não leva 'to' depois.",
      "examples": [
        {
          "en": "You should arrive two hours early.",
          "pt": "Você deve chegar duas horas antes."
        },
        {
          "en": "We should check the gate number.",
          "pt": "Devemos conferir o número do portão."
        }
      ],
      "brTrap": "Não diga 'should to arrive'. Depois de should/must/can, o verbo vem puro, sem 'to'."
    },
    "exercises": [
      {
        "id": "a2-202-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo no aeroporto e responda:",
        "answerEn": "Our departure gate is near the duty-free shop.",
        "ipa": "/aʊər dɪˈpɑːrtʃər ɡeɪt ɪz nɪr ðə ˈduːti friː ʃɑːp/",
        "translationPt": "Nosso portão de embarque fica perto da loja duty-free.",
        "explanationPt": "Frase principal do diálogo, com 'near' = perto de.",
        "vocab": [
          {
            "term": "boarding pass",
            "pt": "cartão de embarque",
            "example": "My boarding pass is on my phone."
          },
          {
            "term": "departure gate",
            "pt": "portão de embarque",
            "example": "The departure gate is number twelve."
          },
          {
            "term": "security check",
            "pt": "controle de segurança",
            "example": "The security check was very fast."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Where is our departure gate?",
            "translationPt": "Onde fica nosso portão de embarque?"
          },
          {
            "speaker": "Tom",
            "text": "Gate twelve, near the duty-free shop.",
            "translationPt": "Portão doze, perto da loja duty-free."
          },
          {
            "speaker": "Ana",
            "text": "My boarding pass shows group three.",
            "translationPt": "Meu cartão de embarque mostra grupo três."
          },
          {
            "speaker": "Tom",
            "text": "Boarding time is at six thirty.",
            "translationPt": "O horário de embarque é às seis e meia."
          }
        ],
        "questions": [
          {
            "questionPt": "Onde fica o portão?",
            "options": [
              "Perto da loja duty-free",
              "No controle de passaportes",
              "Na esteira de bagagens"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "Qual é o grupo de embarque da Ana?",
            "options": [
              "Doze",
              "Três",
              "Seis e meia"
            ],
            "correctIndex": 1
          }
        ]
      },
      {
        "id": "a2-202-e2",
        "type": "multiple-choice",
        "promptPt": "Seu voo atrasou. Qual frase pergunta o novo horário?",
        "answerEn": "What time does the flight leave now?",
        "ipa": "/wʌt taɪm dʌz ðə flaɪt liːv naʊ/",
        "translationPt": "A que horas o voo sai agora?",
        "explanationPt": "Pergunta de horário usa 'What time does... leave?'",
        "vocab": [
          {
            "term": "carry-on bag",
            "pt": "bagagem de mão",
            "example": "Your carry-on bag goes under the seat."
          },
          {
            "term": "checked bag",
            "pt": "bagagem despachada",
            "example": "My checked bag weighs twenty kilos."
          }
        ],
        "options": [
          "What time does the flight leave now?",
          "How many flight leaves now?",
          "Where time the flight go?",
          "When hour is flight?"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-202-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o modal de conselho:",
        "answerEn": "You should arrive two hours before the flight.",
        "ipa": "/juː ʃʊd əˈraɪv tuː aʊərz bɪˈfɔːr ðə flaɪt/",
        "translationPt": "Você deve chegar duas horas antes do voo.",
        "explanationPt": "'Should' + verbo puro, sem 'to'.",
        "vocab": [
          {
            "term": "baggage claim",
            "pt": "esteira de bagagens",
            "example": "Wait for your bag at baggage claim."
          },
          {
            "term": "boarding time",
            "pt": "horário de embarque",
            "example": "Boarding time is at six thirty."
          }
        ],
        "template": "You ___ arrive two hours before the flight.",
        "options": [
          "should to",
          "musts",
          "should",
          "are should"
        ],
        "correctIndex": 2
      },
      {
        "id": "a2-202-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Minha bagagem despachada pesa vinte quilos.'",
        "answerEn": "My checked bag weighs twenty kilos.",
        "ipa": "/maɪ tʃɛkt bæɡ weɪz ˈtwɛnti ˈkiːloʊz/",
        "translationPt": "Minha bagagem despachada pesa vinte quilos.",
        "explanationPt": "'Weighs' = pesa, para objetos.",
        "vocab": [
          {
            "term": "overweight bag",
            "pt": "mala acima do peso",
            "example": "An overweight bag costs extra money."
          },
          {
            "term": "boarding group",
            "pt": "grupo de embarque",
            "example": "Our boarding group is number three."
          }
        ],
        "words": [
          "checked",
          "bag",
          "My",
          "twenty",
          "kilos.",
          "weighs",
          "heavy",
          "yesterday"
        ]
      },
      {
        "id": "a2-202-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase do aeroporto:",
        "answerEn": "Please show your passport and boarding pass.",
        "ipa": "/pliːz ʃoʊ jʊr ˈpæspɔːrt ænd ˈbɔːrdɪŋ pæs/",
        "translationPt": "Por favor, mostre seu passaporte e cartão de embarque.",
        "explanationPt": "Pedido educado começa com 'Please show...'.",
        "vocab": [
          {
            "term": "final call",
            "pt": "última chamada",
            "example": "This is the final call for flight nine."
          },
          {
            "term": "gate change",
            "pt": "mudança de portão",
            "example": "There was a gate change at noon."
          }
        ],
        "audioText": "Please show your passport and boarding pass."
      },
      {
        "id": "a2-202-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "The flight is two hours late.",
        "ipa": "/ðə flaɪt ɪz tuː aʊərz leɪt/",
        "translationPt": "O voo está duas horas atrasado.",
        "explanationPt": "'Late' aqui é atrasado; 'two hours late' = duas horas de atraso.",
        "vocab": [
          {
            "term": "passport control",
            "pt": "controle de passaportes",
            "example": "Passport control took twenty minutes."
          },
          {
            "term": "duty-free shop",
            "pt": "loja duty-free (sem impostos)",
            "example": "The duty-free shop is after security."
          }
        ],
        "audioText": "The flight is two hours late."
      },
      {
        "id": "a2-202-e7",
        "type": "speaking",
        "promptPt": "Fale em voz alta pedindo ajuda para achar a esteira de bagagens:",
        "answerEn": "Excuse me, where is baggage claim?",
        "ipa": "/ɪkˈskjuːz miː wɛr ɪz ˈbæɡɪdʒ kleɪm/",
        "translationPt": "Com licença, onde fica a esteira de bagagens?",
        "explanationPt": "'Excuse me' abre a pergunta com educação; 'where is' pergunta o lugar.",
        "vocab": [
          {
            "term": "seat number",
            "pt": "número do assento",
            "example": "My seat number is fourteen A."
          }
        ],
        "targetPhrase": "Excuse me, where is baggage claim?"
      },
      {
        "id": "a2-202-e8",
        "type": "open-speaking",
        "promptPt": "O que você faz quando seu voo atrasa?",
        "answerEn": "When my flight is delayed, I check the departure gate and ask the flight attendant about the new boarding time. Then I buy coffee, charge my phone and wait near the gate so I do not miss the final call.",
        "ipa": "/wɛn maɪ flaɪt ɪz dɪˈleɪd aɪ tʃɛk ðə dɪˈpɑːrtʃər ɡeɪt ænd æsk ðə flaɪt əˈtɛndənt əˈbaʊt ðə nuː ˈbɔːrdɪŋ taɪm ðɛn aɪ baɪ ˈkɔːfi tʃɑːrdʒ maɪ foʊn ænd weɪt nɪr ðə ɡeɪt soʊ aɪ duː nɑːt mɪs ðə ˈfaɪnəl kɔːl/",
        "translationPt": "Quando meu voo atrasa, confiro o portão de embarque e pergunto ao comissário sobre o novo horário de embarque. Depois compro café, carrego o celular e espero perto do portão para não perder a última chamada.",
        "explanationPt": "Resposta completa: ação + motivo com 'so'.",
        "vocab": [
          {
            "term": "flight attendant",
            "pt": "comissário(a) de bordo",
            "example": "The flight attendant helped us."
          }
        ],
        "questionEn": "What do you do when your flight is delayed?",
        "questionPt": "O que você faz quando seu voo atrasa?",
        "minWords": 25,
        "keywords": [
          "departure gate",
          "boarding time",
          "final call"
        ]
      }
    ]
  },
  {
    "id": "a2-203",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 203,
    "icon": "🏨",
    "title": "Hotel: check-in, pedidos e problemas no quarto",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Fazer check-in no hotel, pedir itens e relatar problemas no quarto com educação.",
    "grammarGuide": {
      "title": "Could I have...? para pedidos educados",
      "rule": "Use 'Could I have...?' para pedir algo com educação e 'There is a problem with...' para relatar defeitos.",
      "examples": [
        {
          "en": "Could I have extra towels, please?",
          "pt": "Poderia me trazer toalhas extras, por favor?"
        },
        {
          "en": "There is a problem with the shower.",
          "pt": "Há um problema com o chuveiro."
        }
      ],
      "brTrap": "Evite traduzir 'quero' como 'I want' no hotel; soa rude. Prefira 'Could I have...?'"
    },
    "exercises": [
      {
        "id": "a2-203-e1",
        "type": "reading",
        "promptPt": "Leia o aviso do hotel e responda:",
        "answerEn": "Room service works until eleven at night.",
        "ipa": "/ruːm ˈsɜːrvɪs wɜːrks ʌnˈtɪl ɪˈlɛvən æt naɪt/",
        "translationPt": "O serviço de quarto funciona até as onze da noite.",
        "explanationPt": "Frase principal do aviso do hotel.",
        "vocab": [
          {
            "term": "double room",
            "pt": "quarto de casal / duplo",
            "example": "We booked a double room with a view."
          },
          {
            "term": "single room",
            "pt": "quarto individual",
            "example": "A single room is cheaper for one person."
          },
          {
            "term": "key card",
            "pt": "cartão-chave",
            "example": "My key card does not open the door."
          }
        ],
        "passage": "Welcome to the Beach Hotel. Check-in starts at two in the afternoon, and breakfast is served from seven to ten. The swimming pool is on the roof, and room service works until eleven at night. If you need extra towels, please call the reception desk.",
        "questions": [
          {
            "questionPt": "A que horas começa o check-in?",
            "options": [
              "Às sete",
              "Às duas da tarde",
              "Às onze da noite"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Onde fica a piscina?",
            "options": [
              "No térreo",
              "Perto da recepção",
              "No terraço"
            ],
            "correctIndex": 2
          }
        ]
      },
      {
        "id": "a2-203-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase relata um problema com educação?",
        "answerEn": "Excuse me, the air conditioning is not working.",
        "ipa": "/ɪkˈskjuːz miː ðə ɛr kənˈdɪʃənɪŋ ɪz nɑːt ˈwɜːrkɪŋ/",
        "translationPt": "Com licença, o ar-condicionado não está funcionando.",
        "explanationPt": "'Is not working' = não está funcionando, forma educada e clara.",
        "vocab": [
          {
            "term": "late check-out",
            "pt": "check-out tardio",
            "example": "Can we have a late check-out tomorrow?"
          },
          {
            "term": "housekeeping",
            "pt": "serviço de limpeza do quarto",
            "example": "Housekeeping cleans the room every morning."
          }
        ],
        "options": [
          "The air conditioning is with problem.",
          "Excuse me, the air conditioning is not working.",
          "I want another air now.",
          "Air conditioning no work me."
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-203-e3",
        "type": "fill-blank",
        "promptPt": "Complete o pedido educado:",
        "answerEn": "Could I have a wake-up call at six?",
        "ipa": "/kʊd aɪ hæv ə weɪk ʌp kɔːl æt sɪks/",
        "translationPt": "Poderia me ligar para acordar às seis?",
        "explanationPt": "'Could I have...?' é o pedido educado padrão.",
        "vocab": [
          {
            "term": "extra towels",
            "pt": "toalhas extras",
            "example": "Could I have extra towels, please?"
          },
          {
            "term": "air conditioning",
            "pt": "ar-condicionado",
            "example": "The air conditioning is not working."
          }
        ],
        "template": "___ I have a wake-up call at six?",
        "options": [
          "Are",
          "Am",
          "Have to",
          "Could"
        ],
        "correctIndex": 3
      },
      {
        "id": "a2-203-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Meu cartão-chave não abre a porta.'",
        "answerEn": "My key card does not open the door.",
        "ipa": "/maɪ kiː kɑːrd dʌz nɑːt ˈoʊpən ðə dɔːr/",
        "translationPt": "Meu cartão-chave não abre a porta.",
        "explanationPt": "Negativa com 'does not' + verbo puro.",
        "vocab": [
          {
            "term": "noisy room",
            "pt": "quarto barulhento",
            "example": "We have a noisy room near the elevator."
          },
          {
            "term": "room service",
            "pt": "serviço de quarto",
            "example": "Room service brings food to your room."
          }
        ],
        "words": [
          "card",
          "open",
          "the",
          "door.",
          "not",
          "does",
          "My",
          "key",
          "opens",
          "yesterday"
        ]
      },
      {
        "id": "a2-203-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase da recepção:",
        "answerEn": "Your double room is on the third floor.",
        "ipa": "/jʊr ˈdʌbəl ruːm ɪz ɑːn ðə θɜːrd flɔːr/",
        "translationPt": "Seu quarto de casal fica no terceiro andar.",
        "explanationPt": "'On the third floor' = no terceiro andar.",
        "vocab": [
          {
            "term": "wake-up call",
            "pt": "ligação para acordar",
            "example": "I need a wake-up call at six."
          },
          {
            "term": "reception desk",
            "pt": "balcão da recepção",
            "example": "Ask for help at the reception desk."
          }
        ],
        "audioText": "Your double room is on the third floor."
      },
      {
        "id": "a2-203-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Housekeeping cleans the room every morning.",
        "ipa": "/ˈhaʊskiːpɪŋ kliːnz ðə ruːm ˈɛvri ˈmɔːrnɪŋ/",
        "translationPt": "A limpeza arruma o quarto toda manhã.",
        "explanationPt": "'Every morning' = toda manhã.",
        "vocab": [
          {
            "term": "swimming pool",
            "pt": "piscina",
            "example": "The swimming pool opens at eight."
          },
          {
            "term": "breakfast buffet",
            "pt": "bufê de café da manhã",
            "example": "The breakfast buffet has fruit and bread."
          }
        ],
        "audioText": "Housekeeping cleans the room every morning."
      },
      {
        "id": "a2-203-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "Could we change rooms, please?",
        "ipa": "/kʊd wiː tʃeɪndʒ ruːmz pliːz/",
        "translationPt": "Poderíamos trocar de quarto, por favor?",
        "explanationPt": "'I want that you...' é tradução literal. Use 'Could we...?' para pedir.",
        "vocab": [
          {
            "term": "leaking tap",
            "pt": "torneira vazando",
            "example": "There is a leaking tap in the bathroom."
          }
        ],
        "wrongSentence": "I want that you change my room."
      },
      {
        "id": "a2-203-e8",
        "type": "free-writing",
        "promptPt": "Escreva um e-mail curto ao hotel pedindo algo e relatando um problema. Use as palavras-chave.",
        "answerEn": "Hello, I am in room twelve. There is a leaking tap in the bathroom and the room is very noisy at night. Could we change rooms, please? I would also like extra towels and a wake-up call at six thirty. Thank you very much.",
        "ipa": "/həˈloʊ aɪ æm ɪn ruːm twɛlv ðɛr ɪz ə ˈliːkɪŋ tæp ɪn ðə ˈbæθruːm ænd ðə ruːm ɪz ˈvɛri ˈnɔɪzi æt naɪt kʊd wiː tʃeɪndʒ ruːmz pliːz aɪ wʊd ˈɔːlsoʊ laɪk ˈɛkstrə ˈtaʊəlz ænd ə weɪk ʌp kɔːl æt sɪks ˈθɜːrti θæŋk juː ˈvɛri mʌtʃ/",
        "translationPt": "Olá, estou no quarto doze. Há uma torneira vazando no banheiro e o quarto é muito barulhento à noite. Poderíamos trocar de quarto, por favor? Também gostaria de toalhas extras e uma ligação para acordar às seis e meia. Muito obrigado.",
        "explanationPt": "E-mail educado: problema + pedido com 'Could we...?' + agradecimento.",
        "vocab": [
          {
            "term": "change rooms",
            "pt": "trocar de quarto",
            "example": "Can we change rooms tonight?"
          }
        ],
        "minWords": 30,
        "keywords": [
          "leaking tap",
          "change rooms",
          "extra towels"
        ]
      }
    ]
  },
  {
    "id": "a2-204",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 204,
    "icon": "🚗",
    "title": "Alugando carro e dirigindo (regras e postos)",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Alugar um carro, entender regras básicas de trânsito e abastecer em inglês.",
    "grammarGuide": {
      "title": "Must / have to para regras",
      "rule": "Use 'must' e 'have to' para obrigação: You must stop. He has to show his license.",
      "examples": [
        {
          "en": "You must wear a seat belt.",
          "pt": "Você deve usar cinto de segurança."
        },
        {
          "en": "She has to return the car tomorrow.",
          "pt": "Ela tem que devolver o carro amanhã."
        }
      ],
      "brTrap": "Com he/she, 'have to' vira 'has to'. E 'must' nunca leva 'to': must stop, não must to stop."
    },
    "exercises": [
      {
        "id": "a2-204-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo na locadora e responda:",
        "answerEn": "I would like a rental car for three days.",
        "ipa": "/aɪ wʊd laɪk ə ˈrɛntəl kɑːr fɔːr θriː deɪz/",
        "translationPt": "Eu gostaria de um carro alugado por três dias.",
        "explanationPt": "'I would like' é a forma educada de pedir.",
        "vocab": [
          {
            "term": "rental car",
            "pt": "carro alugado",
            "example": "Our rental car is small and cheap."
          },
          {
            "term": "driver's license",
            "pt": "carteira de motorista (CNH)",
            "example": "Show your driver's license, please."
          },
          {
            "term": "gas station",
            "pt": "posto de gasolina",
            "example": "There is a gas station on the highway."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "I would like a rental car for three days.",
            "translationPt": "Eu gostaria de um carro alugado por três dias."
          },
          {
            "speaker": "Tom",
            "text": "Can I see your driver's license?",
            "translationPt": "Posso ver sua carteira de motorista?"
          },
          {
            "speaker": "Ana",
            "text": "Here it is. I want full coverage, please.",
            "translationPt": "Aqui está. Quero cobertura total, por favor."
          },
          {
            "speaker": "Tom",
            "text": "The fuel tank is full. Drive safely!",
            "translationPt": "O tanque está cheio. Dirija com cuidado!"
          }
        ],
        "questions": [
          {
            "questionPt": "Por quantos dias ela quer o carro?",
            "options": [
              "Um dia",
              "Três dias",
              "Uma semana"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Como está o tanque?",
            "options": [
              "Vazio",
              "Quase vazio",
              "Cheio"
            ],
            "correctIndex": 2
          }
        ]
      },
      {
        "id": "a2-204-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase é uma regra de trânsito correta?",
        "answerEn": "You must stop at a red traffic light.",
        "ipa": "/juː mʌst stɑːp æt ə rɛd ˈtræfɪk laɪt/",
        "translationPt": "Você deve parar no semáforo vermelho.",
        "explanationPt": "'Must' + verbo puro expressa regra.",
        "vocab": [
          {
            "term": "speed limit",
            "pt": "limite de velocidade",
            "example": "The speed limit is sixty here."
          },
          {
            "term": "traffic light",
            "pt": "semáforo",
            "example": "Stop at the red traffic light."
          }
        ],
        "options": [
          "You must to stop at red.",
          "You must stop at a red traffic light.",
          "You musts stop here.",
          "You have stop at red."
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-204-e3",
        "type": "fill-blank",
        "promptPt": "Complete com a obrigação para 'she':",
        "answerEn": "She has to show her driver's license.",
        "ipa": "/ʃiː hæz tuː ʃoʊ hɜːr ˈdraɪvərz ˈlaɪsəns/",
        "translationPt": "Ela tem que mostrar a carteira de motorista.",
        "explanationPt": "Com she/he usa-se 'has to'.",
        "vocab": [
          {
            "term": "parking lot",
            "pt": "estacionamento",
            "example": "The parking lot is behind the hotel."
          },
          {
            "term": "seat belt",
            "pt": "cinto de segurança",
            "example": "Always wear your seat belt."
          }
        ],
        "template": "She ___ show her driver's license.",
        "options": [
          "has to",
          "have to",
          "must to",
          "haves to"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-204-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'O limite de velocidade é sessenta aqui.'",
        "answerEn": "The speed limit is sixty here.",
        "ipa": "/ðə spiːd ˈlɪmɪt ɪz ˈsɪksti hɪr/",
        "translationPt": "O limite de velocidade é sessenta aqui.",
        "explanationPt": "Frase curta de regra, muito comum em placas.",
        "vocab": [
          {
            "term": "road sign",
            "pt": "placa de trânsito",
            "example": "Read every road sign carefully."
          },
          {
            "term": "toll road",
            "pt": "estrada com pedágio",
            "example": "This toll road is faster but expensive."
          }
        ],
        "words": [
          "limit",
          "here.",
          "sixty",
          "speed",
          "The",
          "is",
          "fast",
          "drive"
        ]
      },
      {
        "id": "a2-204-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase do posto:",
        "answerEn": "Please fill the fuel tank, thanks.",
        "ipa": "/pliːz fɪl ðə ˈfjuːəl tæŋk θæŋks/",
        "translationPt": "Por favor, encha o tanque, obrigado.",
        "explanationPt": "'Fill the tank' = encher o tanque.",
        "vocab": [
          {
            "term": "flat tire",
            "pt": "pneu furado",
            "example": "We have a flat tire on the highway."
          },
          {
            "term": "highway",
            "pt": "rodovia / estrada principal",
            "example": "The highway to the beach is busy."
          }
        ],
        "audioText": "Please fill the fuel tank, thanks."
      },
      {
        "id": "a2-204-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "We have a flat tire today.",
        "ipa": "/wiː hæv ə flæt taɪər təˈdeɪ/",
        "translationPt": "Estamos com um pneu furado hoje.",
        "explanationPt": "'Flat tire' = pneu furado.",
        "vocab": [
          {
            "term": "roundabout",
            "pt": "rotatória",
            "example": "Turn right at the roundabout."
          },
          {
            "term": "full coverage",
            "pt": "cobertura total (seguro)",
            "example": "Full coverage protects the rental car."
          }
        ],
        "audioText": "We have a flat tire today."
      },
      {
        "id": "a2-204-e7",
        "type": "speaking",
        "promptPt": "Fale em voz alta perguntando onde fica um posto de gasolina:",
        "answerEn": "Excuse me, where is the nearest gas station?",
        "ipa": "/ɪkˈskjuːz miː wɛr ɪz ðə ˈnɪrɪst ɡæs ˈsteɪʃən/",
        "translationPt": "Com licença, onde fica o posto de gasolina mais próximo?",
        "explanationPt": "'Nearest' = mais próximo.",
        "vocab": [
          {
            "term": "fuel tank",
            "pt": "tanque de combustível",
            "example": "The fuel tank is almost empty."
          }
        ],
        "targetPhrase": "Excuse me, where is the nearest gas station?"
      },
      {
        "id": "a2-204-e8",
        "type": "open-speaking",
        "promptPt": "Que regras os motoristas devem seguir na sua cidade?",
        "answerEn": "In my city, drivers must wear a seat belt and respect the speed limit. They have to stop at every red traffic light and they cannot use a phone while driving. Parking in the wrong place can get you a parking ticket.",
        "ipa": "/ɪn maɪ ˈsɪti ˈdraɪvərz mʌst wɛr ə siːt bɛlt ænd rɪˈspɛkt ðə spiːd ˈlɪmɪt ðeɪ hæv tuː stɑːp æt ˈɛvri rɛd ˈtræfɪk laɪt ænd ðeɪ ˈkænɑːt juːz ə foʊn waɪl ˈdraɪvɪŋ ˈpɑːrkɪŋ ɪn ðə rɔːŋ pleɪs kæn ɡɛt juː ə ˈpɑːrkɪŋ ˈtɪkɪt/",
        "translationPt": "Na minha cidade, os motoristas devem usar cinto de segurança e respeitar o limite de velocidade. Têm que parar em todo semáforo vermelho e não podem usar o celular dirigindo. Estacionar no lugar errado pode gerar uma multa de estacionamento.",
        "explanationPt": "Regras com 'must' e 'have to', conectadas com 'and'.",
        "vocab": [
          {
            "term": "parking ticket",
            "pt": "multa de estacionamento",
            "example": "He got a parking ticket downtown."
          }
        ],
        "questionEn": "What rules must drivers follow in your city?",
        "questionPt": "Que regras os motoristas devem seguir na sua cidade?",
        "minWords": 25,
        "keywords": [
          "seat belt",
          "speed limit",
          "parking ticket"
        ]
      }
    ]
  },
  {
    "id": "a2-205",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 205,
    "icon": "🧭",
    "title": "Pedindo direções e se localizando sem GPS",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Pedir e entender direções a pé, usando pontos de referência, sem depender do GPS.",
    "grammarGuide": {
      "title": "Imperativos para direções",
      "rule": "Direções usam imperativo: Go straight. Turn left. Cross the street. Sem sujeito antes do verbo.",
      "examples": [
        {
          "en": "Go straight for two blocks.",
          "pt": "Siga reto por dois quarteirões."
        },
        {
          "en": "Turn left at the bank.",
          "pt": "Vire à esquerda no banco."
        }
      ],
      "brTrap": "Não diga 'You go straight' dando direção; o imperativo puro soa natural: 'Go straight.'"
    },
    "exercises": [
      {
        "id": "a2-205-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo pedindo direções e responda:",
        "answerEn": "Go straight ahead for two blocks.",
        "ipa": "/ɡoʊ streɪt əˈhɛd fɔːr tuː blɑːks/",
        "translationPt": "Siga reto por dois quarteirões.",
        "explanationPt": "Imperativo de direção, sem sujeito.",
        "vocab": [
          {
            "term": "straight ahead",
            "pt": "reto em frente",
            "example": "The station is straight ahead."
          },
          {
            "term": "cross the street",
            "pt": "atravessar a rua",
            "example": "Cross the street at the traffic light."
          },
          {
            "term": "landmark",
            "pt": "ponto de referência",
            "example": "The church is a famous landmark."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Excuse me, how do I get to the station?",
            "translationPt": "Com licença, como chego à estação?"
          },
          {
            "speaker": "Tom",
            "text": "Go straight ahead for two blocks.",
            "translationPt": "Siga reto por dois quarteirões."
          },
          {
            "speaker": "Ana",
            "text": "Then turn left or right?",
            "translationPt": "Depois viro à esquerda ou à direita?"
          },
          {
            "speaker": "Tom",
            "text": "Turn left at the big church.",
            "translationPt": "Vire à esquerda na igreja grande."
          }
        ],
        "questions": [
          {
            "questionPt": "Quantos quarteirões ela anda reto?",
            "options": [
              "Um",
              "Dois",
              "Três"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Onde ela vira à esquerda?",
            "options": [
              "Na estação",
              "Na ponte",
              "Na igreja grande"
            ],
            "correctIndex": 2
          }
        ]
      },
      {
        "id": "a2-205-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase pergunta se há uma farmácia por perto?",
        "answerEn": "Is there a pharmacy nearby?",
        "ipa": "/ɪz ðɛr ə ˈfɑːrməsi ˌnɪrˈbaɪ/",
        "translationPt": "Há uma farmácia por perto?",
        "explanationPt": "'Is there...?' pergunta existência; 'nearby' = por perto.",
        "vocab": [
          {
            "term": "city block",
            "pt": "quarteirão",
            "example": "Walk two city blocks and turn right."
          },
          {
            "term": "intersection",
            "pt": "cruzamento",
            "example": "Turn left at the next intersection."
          }
        ],
        "options": [
          "Has a pharmacy near of here?",
          "Is there a pharmacy nearby?",
          "Where pharmacy is in here?",
          "Have pharmacy nearby of me?"
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-205-e3",
        "type": "fill-blank",
        "promptPt": "Complete a direção com a preposição certa:",
        "answerEn": "The café is between two shops.",
        "ipa": "/ðə kæˈfeɪ ɪz bɪˈtwiːn tuː ʃɑːps/",
        "translationPt": "O café fica entre duas lojas.",
        "explanationPt": "'Between' liga dois pontos: between A and B / between two shops.",
        "vocab": [
          {
            "term": "pedestrian crossing",
            "pt": "faixa de pedestres",
            "example": "Use the pedestrian crossing, please."
          },
          {
            "term": "opposite",
            "pt": "em frente a / do outro lado",
            "example": "The bank is opposite the park."
          }
        ],
        "template": "The café is ___ two shops.",
        "options": [
          "among of",
          "between",
          "in middle",
          "between of"
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-205-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Encontre-me na frente do museu.'",
        "answerEn": "Meet me in front of the museum.",
        "ipa": "/miːt miː ɪn frʌnt ʌv ðə mjuˈziːəm/",
        "translationPt": "Encontre-me na frente do museu.",
        "explanationPt": "'In front of' = na frente de.",
        "vocab": [
          {
            "term": "between",
            "pt": "entre",
            "example": "The café is between two shops."
          },
          {
            "term": "in front of",
            "pt": "na frente de",
            "example": "Meet me in front of the museum."
          }
        ],
        "words": [
          "in",
          "of",
          "me",
          "the",
          "Meet",
          "museum.",
          "front",
          "behind",
          "yesterday"
        ]
      },
      {
        "id": "a2-205-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a direção:",
        "answerEn": "Cross the bridge to the old town.",
        "ipa": "/krɔːs ðə brɪdʒ tuː ðə oʊld taʊn/",
        "translationPt": "Atravesse a ponte até a cidade antiga.",
        "explanationPt": "'Cross' = atravessar.",
        "vocab": [
          {
            "term": "nearby",
            "pt": "por perto",
            "example": "Is there a pharmacy nearby?"
          },
          {
            "term": "get lost",
            "pt": "se perder",
            "example": "I get lost without a map."
          }
        ],
        "audioText": "Cross the bridge to the old town."
      },
      {
        "id": "a2-205-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Follow the signs to the station.",
        "ipa": "/ˈfɑːloʊ ðə saɪnz tuː ðə ˈsteɪʃən/",
        "translationPt": "Siga as placas até a estação.",
        "explanationPt": "Imperativo: 'Follow the signs'.",
        "vocab": [
          {
            "term": "to the north",
            "pt": "para o norte",
            "example": "The beach is to the north."
          },
          {
            "term": "follow the signs",
            "pt": "seguir as placas",
            "example": "Follow the signs to the station."
          }
        ],
        "audioText": "Follow the signs to the station."
      },
      {
        "id": "a2-205-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "The bank is in front of the park.",
        "ipa": "/ðə bæŋk ɪz ɪn frʌnt ʌv ðə pɑːrk/",
        "translationPt": "O banco fica em frente ao parque.",
        "explanationPt": "'In front of' precisa do 'of': in front of the park.",
        "vocab": [
          {
            "term": "walk past",
            "pt": "passar caminhando por",
            "example": "Walk past the bank and turn left."
          }
        ],
        "wrongSentence": "The bank is in front the park."
      },
      {
        "id": "a2-205-e8",
        "type": "free-writing",
        "promptPt": "Explique a um turista como chegar da sua casa a um lugar conhecido, sem GPS. Use as palavras-chave.",
        "answerEn": "From my house, go straight ahead for three blocks and cross the street at the pedestrian crossing. Walk past the bank, then turn right at the intersection. The market is opposite the park, between a pharmacy and a small café. You cannot get lost.",
        "ipa": "/frʌm maɪ haʊs ɡoʊ streɪt əˈhɛd fɔːr θriː blɑːks ænd krɔːs ðə striːt æt ðə pəˈdɛstriən ˈkrɔːsɪŋ wɔːk pæst ðə bæŋk ðɛn tɜːrn raɪt æt ðə ˌɪntərˈsɛkʃən ðə ˈmɑːrkɪt ɪz ˈɑːpəzɪt ðə pɑːrk bɪˈtwiːn ə ˈfɑːrməsi ænd ə smɔːl kæˈfeɪ juː ˈkænɑːt ɡɛt lɔːst/",
        "translationPt": "Da minha casa, siga reto por três quarteirões e atravesse a rua na faixa de pedestres. Passe pelo banco e vire à direita no cruzamento. O mercado fica em frente ao parque, entre uma farmácia e um café pequeno. Você não tem como se perder.",
        "explanationPt": "Direções em sequência com imperativos e pontos de referência.",
        "vocab": [
          {
            "term": "bridge",
            "pt": "ponte",
            "example": "Cross the bridge to the old town."
          }
        ],
        "minWords": 30,
        "keywords": [
          "straight ahead",
          "pedestrian crossing",
          "opposite"
        ]
      }
    ]
  },
  {
    "id": "a2-206",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 206,
    "icon": "🎟️",
    "title": "Passeios e pontos turísticos: ingressos e horários",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Comprar ingressos, perguntar horários e escolher passeios em uma cidade nova.",
    "grammarGuide": {
      "title": "Comparativos para escolher passeios",
      "rule": "Compare com -er than ou more... than: cheaper than, more interesting than.",
      "examples": [
        {
          "en": "The museum is cheaper than the tour.",
          "pt": "O museu é mais barato que o passeio."
        },
        {
          "en": "This tour is more interesting than that one.",
          "pt": "Este passeio é mais interessante que aquele."
        }
      ],
      "brTrap": "Não use 'more cheaper'. Ou -er, ou more — nunca os dois juntos."
    },
    "exercises": [
      {
        "id": "a2-206-e1",
        "type": "reading",
        "promptPt": "Leia o texto do museu e responda:",
        "answerEn": "The entrance fee is twelve dollars.",
        "ipa": "/ðə ˈɛntrəns fiː ɪz twɛlv ˈdɑːlərz/",
        "translationPt": "A taxa de entrada é doze dólares.",
        "explanationPt": "Frase principal do texto sobre preços.",
        "vocab": [
          {
            "term": "sightseeing tour",
            "pt": "passeio turístico pela cidade",
            "example": "We took a sightseeing tour by bus."
          },
          {
            "term": "guided tour",
            "pt": "visita guiada",
            "example": "The guided tour starts at ten."
          },
          {
            "term": "entrance fee",
            "pt": "taxa de entrada",
            "example": "The entrance fee is fifteen dollars."
          }
        ],
        "passage": "The City Museum is open from nine to six, Tuesday to Sunday. The entrance fee is twelve dollars, but students pay half price. Guided tours start at ten and three, and the audio guide is available in Portuguese. On the first Sunday of the month, entry is free for everyone.",
        "questions": [
          {
            "questionPt": "Quanto pagam os estudantes?",
            "options": [
              "Doze dólares",
              "Metade do preço",
              "Nada"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Quando a entrada é grátis para todos?",
            "options": [
              "Todo domingo",
              "No primeiro domingo do mês",
              "Às três da tarde"
            ],
            "correctIndex": 1
          }
        ]
      },
      {
        "id": "a2-206-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase compara preços corretamente?",
        "answerEn": "The bus tour is cheaper than the boat tour.",
        "ipa": "/ðə bʌs tʊr ɪz ˈtʃiːpər ðæn ðə boʊt tʊr/",
        "translationPt": "O passeio de ônibus é mais barato que o de barco.",
        "explanationPt": "Comparativo curto: cheap → cheaper than.",
        "vocab": [
          {
            "term": "opening hours",
            "pt": "horário de funcionamento",
            "example": "Check the opening hours before you go."
          },
          {
            "term": "ticket office",
            "pt": "bilheteria",
            "example": "Buy tickets at the ticket office."
          }
        ],
        "options": [
          "The bus tour is cheaper than the boat tour.",
          "The bus tour is cheaper that the boat.",
          "The bus tour is cheap than boat.",
          "The bus tour is most cheaper."
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-206-e3",
        "type": "fill-blank",
        "promptPt": "Complete o comparativo:",
        "answerEn": "This exhibit is more interesting than the old one.",
        "ipa": "/ðɪs ɪɡˈzɪbɪt ɪz mɔːr ˈɪntrəstɪŋ ðæn ðə oʊld wʌn/",
        "translationPt": "Esta exposição é mais interessante que a antiga.",
        "explanationPt": "Adjetivos longos usam 'more... than'.",
        "vocab": [
          {
            "term": "skip the line",
            "pt": "evitar / pular a fila",
            "example": "Book online and skip the line."
          },
          {
            "term": "museum exhibit",
            "pt": "peça / item em exposição no museu",
            "example": "The new museum exhibit is beautiful."
          }
        ],
        "template": "This exhibit is ___ interesting than the old one.",
        "options": [
          "most",
          "more much",
          "more",
          "very more"
        ],
        "correctIndex": 2
      },
      {
        "id": "a2-206-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Reserve online e evite a fila.'",
        "answerEn": "Book online and skip the line.",
        "ipa": "/bʊk ˌɑːnˈlaɪn ænd skɪp ðə laɪn/",
        "translationPt": "Reserve online e evite a fila.",
        "explanationPt": "Dois imperativos ligados por 'and'.",
        "vocab": [
          {
            "term": "souvenir shop",
            "pt": "loja de lembranças",
            "example": "The souvenir shop sells postcards."
          },
          {
            "term": "photo spot",
            "pt": "lugar bom para foto",
            "example": "This bridge is a great photo spot."
          }
        ],
        "words": [
          "online",
          "the",
          "skip",
          "and",
          "line.",
          "Book",
          "wait",
          "yesterday"
        ]
      },
      {
        "id": "a2-206-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase da bilheteria:",
        "answerEn": "Two tickets for the guided tour, please.",
        "ipa": "/tuː ˈtɪkɪts fɔːr ðə ˈɡaɪdɪd tʊr pliːz/",
        "translationPt": "Dois ingressos para a visita guiada, por favor.",
        "explanationPt": "Pedido direto e educado com 'please' no fim.",
        "vocab": [
          {
            "term": "day trip",
            "pt": "passeio de um dia (bate-volta)",
            "example": "We made a day trip to the beach."
          },
          {
            "term": "tourist attraction",
            "pt": "ponto turístico",
            "example": "The castle is a famous tourist attraction."
          }
        ],
        "audioText": "Two tickets for the guided tour, please."
      },
      {
        "id": "a2-206-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "The tour is fully booked today.",
        "ipa": "/ðə tʊr ɪz ˈfʊli bʊkt təˈdeɪ/",
        "translationPt": "O passeio está lotado hoje.",
        "explanationPt": "'Fully booked' = sem vagas.",
        "vocab": [
          {
            "term": "audio guide",
            "pt": "audioguia",
            "example": "The audio guide is in Portuguese."
          },
          {
            "term": "fully booked",
            "pt": "lotado / sem vagas",
            "example": "The tour is fully booked today."
          }
        ],
        "audioText": "The tour is fully booked today."
      },
      {
        "id": "a2-206-e7",
        "type": "speaking",
        "promptPt": "Fale em voz alta perguntando o horário de funcionamento:",
        "answerEn": "What are the opening hours on Sunday?",
        "ipa": "/wʌt ɑːr ðə ˈoʊpənɪŋ aʊərz ɑːn ˈsʌndeɪ/",
        "translationPt": "Qual é o horário de funcionamento no domingo?",
        "explanationPt": "'Opening hours' é plural: what are...",
        "vocab": [
          {
            "term": "discount ticket",
            "pt": "ingresso com desconto",
            "example": "Students get a discount ticket."
          }
        ],
        "targetPhrase": "What are the opening hours on Sunday?"
      },
      {
        "id": "a2-206-e8",
        "type": "open-speaking",
        "promptPt": "Qual é seu ponto turístico favorito no Brasil?",
        "answerEn": "My favorite tourist attraction is the beach in my city because it is beautiful and free. I like taking a day trip there with my family, walking near the water and visiting a souvenir shop. It is more relaxing than a busy museum on a hot day.",
        "ipa": "/maɪ ˈfeɪvərɪt ˈtʊrɪst əˈtrækʃən ɪz ðə biːtʃ ɪn maɪ ˈsɪti bɪˈkɔːz ɪt ɪz ˈbjuːtɪfəl ænd friː aɪ laɪk ˈteɪkɪŋ ə deɪ trɪp ðɛr wɪð maɪ ˈfæməli ˈwɔːkɪŋ nɪr ðə ˈwɔːtər ænd ˈvɪzɪtɪŋ ə ˌsuːvəˈnɪr ʃɑːp ɪt ɪz mɔːr rɪˈlæksɪŋ ðæn ə ˈbɪzi mjuˈziːəm ɑːn ə hɑːt deɪ/",
        "translationPt": "Meu ponto turístico favorito é a praia da minha cidade porque é bonita e gratuita. Gosto de fazer um bate-volta até lá com minha família, caminhar perto da água e visitar uma loja de lembranças. É mais relaxante que um museu cheio em um dia quente.",
        "explanationPt": "Opinião + motivo com 'because' + comparativo.",
        "vocab": [
          {
            "term": "free entry",
            "pt": "entrada gratuita",
            "example": "Children have free entry on Sundays."
          }
        ],
        "questionEn": "What is your favorite tourist attraction in Brazil?",
        "questionPt": "Qual é seu ponto turístico favorito no Brasil?",
        "minWords": 25,
        "keywords": [
          "tourist attraction",
          "day trip",
          "souvenir shop"
        ]
      }
    ]
  },
  {
    "id": "a2-207",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 207,
    "icon": "🆘",
    "title": "Emergências em viagem: perda, roubo e ajuda",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Pedir ajuda em emergências de viagem: perda de documentos, roubo e problemas de saúde.",
    "grammarGuide": {
      "title": "Passado simples para contar o que houve",
      "rule": "Conte o problema no passado: I lost my passport. Someone stole my wallet.",
      "examples": [
        {
          "en": "I lost my wallet on the bus.",
          "pt": "Perdi minha carteira no ônibus."
        },
        {
          "en": "Someone stole my phone yesterday.",
          "pt": "Alguém roubou meu celular ontem."
        }
      ],
      "brTrap": "'Lost' é o passado de lose; 'stole' é o passado de steal. Não diga 'I lose yesterday'."
    },
    "exercises": [
      {
        "id": "a2-207-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo de emergência e responda:",
        "answerEn": "Someone stole my wallet.",
        "ipa": "/ˈsʌmwʌn stoʊl maɪ ˈwɑːlɪt/",
        "translationPt": "Alguém roubou minha carteira.",
        "explanationPt": "Passado simples: steal → stole.",
        "vocab": [
          {
            "term": "stolen wallet",
            "pt": "carteira roubada",
            "example": "I reported my stolen wallet to the police."
          },
          {
            "term": "police report",
            "pt": "boletim de ocorrência",
            "example": "You need a police report for insurance."
          },
          {
            "term": "lost passport",
            "pt": "passaporte perdido",
            "example": "A lost passport is a big problem abroad."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Help! Someone stole my wallet.",
            "translationPt": "Socorro! Alguém roubou minha carteira."
          },
          {
            "speaker": "Tom",
            "text": "Are you okay? Call the police.",
            "translationPt": "Você está bem? Ligue para a polícia."
          },
          {
            "speaker": "Ana",
            "text": "I need to block my card now.",
            "translationPt": "Preciso bloquear meu cartão agora."
          },
          {
            "speaker": "Tom",
            "text": "Then we make a police report together.",
            "translationPt": "Depois fazemos o boletim de ocorrência juntos."
          }
        ],
        "questions": [
          {
            "questionPt": "O que roubaram da Ana?",
            "options": [
              "O passaporte",
              "A carteira",
              "O celular"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "O que ela precisa fazer agora?",
            "options": [
              "Bloquear o cartão",
              "Chamar uma ambulância",
              "Ir ao hotel"
            ],
            "correctIndex": 0
          }
        ]
      },
      {
        "id": "a2-207-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase pede uma ambulância?",
        "answerEn": "Call an ambulance, please!",
        "ipa": "/kɔːl ən ˈæmbjələns pliːz/",
        "translationPt": "Chame uma ambulância, por favor!",
        "explanationPt": "Imperativo direto para emergência.",
        "vocab": [
          {
            "term": "embassy",
            "pt": "embaixada",
            "example": "The Brazilian embassy is in the capital."
          },
          {
            "term": "emergency number",
            "pt": "número de emergência",
            "example": "Call the emergency number now."
          }
        ],
        "options": [
          "Call an ambulance, please!",
          "I am ambulance now.",
          "Ambulance me calling please.",
          "Where ambulance go yesterday?"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-207-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o passado de 'lose':",
        "answerEn": "I lost my passport at the airport.",
        "ipa": "/aɪ lɔːst maɪ ˈpæspɔːrt æt ðə ˈɛrpɔːrt/",
        "translationPt": "Perdi meu passaporte no aeroporto.",
        "explanationPt": "Passado irregular: lose → lost.",
        "vocab": [
          {
            "term": "first aid",
            "pt": "primeiros socorros",
            "example": "The hotel staff knows first aid."
          },
          {
            "term": "ambulance",
            "pt": "ambulância",
            "example": "Call an ambulance, please!"
          }
        ],
        "template": "I ___ my passport at the airport.",
        "options": [
          "lose",
          "losed",
          "losing",
          "lost"
        ],
        "correctIndex": 3
      },
      {
        "id": "a2-207-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Onde fica o hospital mais próximo?'",
        "answerEn": "Where is the nearest hospital?",
        "ipa": "/wɛr ɪz ðə ˈnɪrɪst ˈhɑːspɪtəl/",
        "translationPt": "Onde fica o hospital mais próximo?",
        "explanationPt": "'Nearest' = mais próximo.",
        "vocab": [
          {
            "term": "call for help",
            "pt": "pedir socorro / chamar ajuda",
            "example": "Call for help if you feel unsafe."
          },
          {
            "term": "safe place",
            "pt": "lugar seguro",
            "example": "Wait in a safe place with people."
          }
        ],
        "words": [
          "nearest",
          "Where",
          "the",
          "is",
          "hospital?",
          "far",
          "yesterday"
        ]
      },
      {
        "id": "a2-207-e5",
        "type": "listening",
        "promptPt": "Ouça e repita o pedido de ajuda:",
        "answerEn": "Please help me, I lost my bag.",
        "ipa": "/pliːz hɛlp miː aɪ lɔːst maɪ bæɡ/",
        "translationPt": "Por favor, me ajude, perdi minha bolsa.",
        "explanationPt": "Pedido claro: ajuda + problema no passado.",
        "vocab": [
          {
            "term": "pickpocket",
            "pt": "batedor de carteira",
            "example": "A pickpocket took my phone on the train."
          },
          {
            "term": "block my card",
            "pt": "bloquear meu cartão",
            "example": "I need to block my card now."
          }
        ],
        "audioText": "Please help me, I lost my bag."
      },
      {
        "id": "a2-207-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Call the emergency number now.",
        "ipa": "/kɔːl ðə ɪˈmɜːrdʒənsi ˈnʌmbər naʊ/",
        "translationPt": "Ligue para o número de emergência agora.",
        "explanationPt": "Imperativo urgente e curto.",
        "vocab": [
          {
            "term": "replacement passport",
            "pt": "passaporte de reposição",
            "example": "The embassy can give a replacement passport."
          },
          {
            "term": "nearest hospital",
            "pt": "hospital mais próximo",
            "example": "Where is the nearest hospital?"
          }
        ],
        "audioText": "Call the emergency number now."
      },
      {
        "id": "a2-207-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "I lost my wallet yesterday.",
        "ipa": "/aɪ lɔːst maɪ ˈwɑːlɪt ˈjɛstərdeɪ/",
        "translationPt": "Perdi minha carteira ontem.",
        "explanationPt": "'Yesterday' exige passado: lost, não lose.",
        "vocab": [
          {
            "term": "consulate",
            "pt": "consulado",
            "example": "The consulate helps Brazilian travelers."
          }
        ],
        "wrongSentence": "I lose my wallet yesterday."
      },
      {
        "id": "a2-207-e8",
        "type": "free-writing",
        "promptPt": "Escreva o que você faria se perdesse o passaporte em outro país. Use as palavras-chave.",
        "answerEn": "If I lost my passport abroad, I would stay in a safe place and call for help. First, I would make a police report at the nearest police station. Then I would go to the Brazilian consulate and ask for a replacement passport to travel home.",
        "ipa": "/ɪf aɪ lɔːst maɪ ˈpæspɔːrt əˈbrɔːd aɪ wʊd steɪ ɪn ə seɪf pleɪs ænd kɔːl fɔːr hɛlp fɜːrst aɪ wʊd meɪk ə pəˈliːs rɪˈpɔːrt æt ðə ˈnɪrɪst pəˈliːs ˈsteɪʃən ðɛn aɪ wʊd ɡoʊ tuː ðə brəˈzɪliən ˈkɑːnsələt ænd æsk fɔːr ə rɪˈpleɪsmənt ˈpæspɔːrt tuː ˈtrævəl hoʊm/",
        "translationPt": "Se eu perdesse meu passaporte no exterior, ficaria em um lugar seguro e pediria ajuda. Primeiro, faria um boletim de ocorrência na delegacia mais próxima. Depois iria ao consulado brasileiro e pediria um passaporte de reposição para voltar para casa.",
        "explanationPt": "Sequência de ações com 'first' e 'then'.",
        "vocab": [
          {
            "term": "report a theft",
            "pt": "registrar um roubo",
            "example": "Report a theft at the police station."
          }
        ],
        "minWords": 30,
        "keywords": [
          "police report",
          "consulate",
          "replacement passport"
        ]
      }
    ]
  },
  {
    "id": "a2-208",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-6",
    "order": 208,
    "icon": "🏁",
    "title": "Checkpoint do capítulo: viagem completa",
    "xp": 60,
    "durationMin": 10,
    "objectivePt": "Revisar todo o capítulo de viagem: planejar, voar, hospedar-se, dirigir, passear e pedir ajuda.",
    "grammarGuide": {
      "title": "Revisão: going to, should, must e passado",
      "rule": "Planos: going to. Conselhos: should. Regras: must. Problemas que já aconteceram: passado simples.",
      "examples": [
        {
          "en": "We are going to travel in July.",
          "pt": "Vamos viajar em julho."
        },
        {
          "en": "I lost my wallet yesterday.",
          "pt": "Perdi minha carteira ontem."
        }
      ],
      "brTrap": "Misture os tempos com cuidado: plano futuro não é passado, e 'yesterday' sempre pede passado."
    },
    "exercises": [
      {
        "id": "a2-208-e1",
        "type": "dialogue",
        "promptPt": "Checkpoint: ouça o diálogo e responda:",
        "answerEn": "Our round trip starts on July 10.",
        "ipa": "/aʊər raʊnd trɪp stɑːrts ɑːn dʒʊˈlaɪ tɛn/",
        "translationPt": "Nossa viagem de ida e volta começa em 10 de julho.",
        "explanationPt": "Revisão do capítulo: datas e reservas.",
        "vocab": [
          {
            "term": "round trip",
            "pt": "viagem de ida e volta",
            "example": "A round trip is cheaper than two tickets."
          },
          {
            "term": "boarding pass",
            "pt": "cartão de embarque",
            "example": "My boarding pass is on my phone."
          },
          {
            "term": "extra towels",
            "pt": "toalhas extras",
            "example": "Could I have extra towels, please?"
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Our round trip starts on July 10.",
            "translationPt": "Nossa viagem de ida e volta começa em 10 de julho."
          },
          {
            "speaker": "Tom",
            "text": "I have the boarding pass on my phone.",
            "translationPt": "Estou com o cartão de embarque no celular."
          },
          {
            "speaker": "Ana",
            "text": "The hotel has free cancellation, right?",
            "translationPt": "O hotel tem cancelamento grátis, certo?"
          },
          {
            "speaker": "Tom",
            "text": "Yes, and travel insurance is ready too.",
            "translationPt": "Sim, e o seguro-viagem também está pronto."
          }
        ],
        "questions": [
          {
            "questionPt": "Quando a viagem começa?",
            "options": [
              "10 de julho",
              "20 de julho",
              "Hoje à noite"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "O que está pronto além do hotel?",
            "options": [
              "O carro alugado",
              "O seguro-viagem",
              "A visita guiada"
            ],
            "correctIndex": 1
          }
        ]
      },
      {
        "id": "a2-208-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase está correta?",
        "answerEn": "You should arrive early at the airport.",
        "ipa": "/juː ʃʊd əˈraɪv ˈɜːrli æt ðə ˈɛrpɔːrt/",
        "translationPt": "Você deve chegar cedo ao aeroporto.",
        "explanationPt": "'Should' + verbo puro.",
        "vocab": [
          {
            "term": "seat belt",
            "pt": "cinto de segurança",
            "example": "Always wear your seat belt."
          },
          {
            "term": "straight ahead",
            "pt": "reto em frente",
            "example": "The station is straight ahead."
          }
        ],
        "options": [
          "You should to arrive early.",
          "You should arrive early at the airport.",
          "You shoulds arrive early.",
          "You are should arrive early."
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-208-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o passado correto:",
        "answerEn": "Someone stole my wallet on the train.",
        "ipa": "/ˈsʌmwʌn stoʊl maɪ ˈwɑːlɪt ɑːn ðə treɪn/",
        "translationPt": "Alguém roubou minha carteira no trem.",
        "explanationPt": "Passado de steal é stole.",
        "vocab": [
          {
            "term": "entrance fee",
            "pt": "taxa de entrada",
            "example": "The entrance fee is fifteen dollars."
          },
          {
            "term": "police report",
            "pt": "boletim de ocorrência",
            "example": "You need a police report for insurance."
          }
        ],
        "template": "Someone ___ my wallet on the train.",
        "options": [
          "stole",
          "steal",
          "steals",
          "stealing"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-208-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Siga reto por dois quarteirões.'",
        "answerEn": "Go straight ahead for two blocks.",
        "ipa": "/ɡoʊ streɪt əˈhɛd fɔːr tuː blɑːks/",
        "translationPt": "Siga reto por dois quarteirões.",
        "explanationPt": "Imperativo de direção revisado.",
        "vocab": [
          {
            "term": "free cancellation",
            "pt": "cancelamento grátis",
            "example": "This hotel offers free cancellation."
          },
          {
            "term": "departure gate",
            "pt": "portão de embarque",
            "example": "The departure gate is number twelve."
          }
        ],
        "words": [
          "blocks.",
          "for",
          "Go",
          "straight",
          "two",
          "ahead",
          "left",
          "yesterday"
        ]
      },
      {
        "id": "a2-208-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a regra de trânsito:",
        "answerEn": "You must wear a seat belt.",
        "ipa": "/juː mʌst wɛr ə siːt bɛlt/",
        "translationPt": "Você deve usar cinto de segurança.",
        "explanationPt": "'Must' expressa regra.",
        "vocab": [
          {
            "term": "key card",
            "pt": "cartão-chave",
            "example": "My key card does not open the door."
          },
          {
            "term": "speed limit",
            "pt": "limite de velocidade",
            "example": "The speed limit is sixty here."
          }
        ],
        "audioText": "You must wear a seat belt."
      },
      {
        "id": "a2-208-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Could I have extra towels, please?",
        "ipa": "/kʊd aɪ hæv ˈɛkstrə ˈtaʊəlz pliːz/",
        "translationPt": "Poderia me trazer toalhas extras, por favor?",
        "explanationPt": "Pedido educado no hotel.",
        "vocab": [
          {
            "term": "opposite",
            "pt": "em frente a / do outro lado",
            "example": "The bank is opposite the park."
          },
          {
            "term": "guided tour",
            "pt": "visita guiada",
            "example": "The guided tour starts at ten."
          }
        ],
        "audioText": "Could I have extra towels, please?"
      },
      {
        "id": "a2-208-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro:",
        "answerEn": "I am going to book the hotel today.",
        "ipa": "/aɪ æm ˈɡoʊɪŋ tuː bʊk ðə hoʊˈtɛl təˈdeɪ/",
        "translationPt": "Vou reservar o hotel hoje.",
        "explanationPt": "Plano decidido: 'am going to book'.",
        "vocab": [
          {
            "term": "block my card",
            "pt": "bloquear meu cartão",
            "example": "I need to block my card now."
          }
        ],
        "wrongSentence": "I go to book the hotel today."
      },
      {
        "id": "a2-208-e8",
        "type": "open-speaking",
        "promptPt": "Conte-me sobre uma viagem que você quer fazer.",
        "answerEn": "I want to take a round trip to the beach next year. I am going to book in advance, choose a hotel with free cancellation and buy travel insurance. At the airport, I should arrive early with my boarding pass ready on my phone.",
        "ipa": "/aɪ wɑːnt tuː teɪk ə raʊnd trɪp tuː ðə biːtʃ nɛkst jɪr aɪ æm ˈɡoʊɪŋ tuː bʊk ɪn ədˈvæns tʃuːz ə hoʊˈtɛl wɪð friː ˌkænsəˈleɪʃən ænd baɪ ˈtrævəl ɪnˈʃʊrəns æt ðə ˈɛrpɔːrt aɪ ʃʊd əˈraɪv ˈɜːrli wɪð maɪ ˈbɔːrdɪŋ pæs ˈrɛdi ɑːn maɪ foʊn/",
        "translationPt": "Quero fazer uma viagem de ida e volta para a praia no ano que vem. Vou reservar com antecedência, escolher um hotel com cancelamento grátis e comprar seguro-viagem. No aeroporto, devo chegar cedo com o cartão de embarque pronto no celular.",
        "explanationPt": "Checkpoint: plano completo usando o vocabulário do capítulo.",
        "vocab": [
          {
            "term": "travel insurance",
            "pt": "seguro-viagem",
            "example": "Travel insurance protects you abroad."
          }
        ],
        "questionEn": "Tell me about a trip you want to take.",
        "questionPt": "Conte-me sobre uma viagem que você quer fazer.",
        "minWords": 25,
        "keywords": [
          "round trip",
          "free cancellation",
          "boarding pass"
        ]
      }
    ],
    "isCheckpoint": true
  },
  {
    "id": "a2-209",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 209,
    "icon": "💼",
    "title": "Procurando emprego: vagas, currículo e candidatura",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Ler vagas, montar candidatura e falar da sua experiência para conseguir um emprego.",
    "grammarGuide": {
      "title": "Present perfect simples: I have worked...",
      "rule": "Use 'have/has + particípio' para experiência: I have worked with computers for two years.",
      "examples": [
        {
          "en": "I have worked in an office before.",
          "pt": "Já trabalhei em um escritório antes."
        },
        {
          "en": "She has studied English for a year.",
          "pt": "Ela estuda inglês há um ano."
        }
      ],
      "brTrap": "Não traduza 'tenho trabalhado' palavra por palavra em todo contexto; para experiência de vida, 'I have worked' é o padrão."
    },
    "exercises": [
      {
        "id": "a2-209-e1",
        "type": "reading",
        "promptPt": "Leia o anúncio de emprego e responda:",
        "answerEn": "There is a job opening for an office assistant.",
        "ipa": "/ðɛr ɪz ə dʒɑːb ˈoʊpənɪŋ fɔːr ən ˈɔːfɪs əˈsɪstənt/",
        "translationPt": "Há uma vaga aberta para assistente de escritório.",
        "explanationPt": "Frase principal do anúncio de vaga.",
        "vocab": [
          {
            "term": "job opening",
            "pt": "vaga de emprego aberta",
            "example": "There is a job opening at the bank."
          },
          {
            "term": "apply for a job",
            "pt": "candidatar-se a um emprego",
            "example": "I want to apply for a job online."
          },
          {
            "term": "cover letter",
            "pt": "carta de apresentação",
            "example": "Write a short cover letter."
          }
        ],
        "passage": "Tech Solutions has a job opening for an office assistant. This is a full-time job in São Paulo, and the required skills are Excel, email and good communication. Work experience is welcome but not necessary. To apply, send your resume and a short cover letter by Friday.",
        "questions": [
          {
            "questionPt": "Que tipo de emprego é a vaga?",
            "options": [
              "Meio período",
              "Tempo integral",
              "Temporário"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "O que o candidato deve enviar?",
            "options": [
              "Currículo e carta de apresentação",
              "Foto e endereço",
              "Apenas o formulário"
            ],
            "correctIndex": 0
          }
        ]
      },
      {
        "id": "a2-209-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase fala da sua experiência corretamente?",
        "answerEn": "I have worked with Excel for two years.",
        "ipa": "/aɪ hæv wɜːrkt wɪð ɪkˈsɛl fɔːr tuː jɪrz/",
        "translationPt": "Trabalho com Excel há dois anos.",
        "explanationPt": "'Have worked... for two years' mostra experiência até hoje.",
        "vocab": [
          {
            "term": "work experience",
            "pt": "experiência de trabalho",
            "example": "Work experience helps your application."
          },
          {
            "term": "full-time job",
            "pt": "emprego em tempo integral",
            "example": "She wants a full-time job."
          }
        ],
        "options": [
          "I have work with Excel since two years.",
          "I have worked with Excel for two years.",
          "I am work Excel two years ago.",
          "I worked Excel for two years tomorrow."
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-209-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o auxiliar do present perfect:",
        "answerEn": "She has studied English for a year.",
        "ipa": "/ʃiː hæz ˈstʌdid ˈɪŋɡlɪʃ fɔːr ə jɪr/",
        "translationPt": "Ela estuda inglês há um ano.",
        "explanationPt": "Com she/he usa-se 'has' + particípio.",
        "vocab": [
          {
            "term": "part-time job",
            "pt": "emprego de meio período",
            "example": "A part-time job fits my studies."
          },
          {
            "term": "job description",
            "pt": "descrição da vaga",
            "example": "Read the job description carefully."
          }
        ],
        "template": "She ___ studied English for a year.",
        "options": [
          "have",
          "has",
          "is",
          "does"
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-209-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Vou enviar meu currículo hoje.'",
        "answerEn": "I will send my resume today.",
        "ipa": "/aɪ wɪl sɛnd maɪ ˈrɛzəmeɪ təˈdeɪ/",
        "translationPt": "Vou enviar meu currículo hoje.",
        "explanationPt": "'Will' para decisão/promessa.",
        "vocab": [
          {
            "term": "required skills",
            "pt": "habilidades exigidas",
            "example": "The required skills include Excel."
          },
          {
            "term": "send my resume",
            "pt": "enviar meu currículo",
            "example": "I will send my resume today."
          }
        ],
        "words": [
          "today.",
          "my",
          "send",
          "will",
          "I",
          "resume",
          "sent",
          "yesterday"
        ]
      },
      {
        "id": "a2-209-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase da candidatura:",
        "answerEn": "I want to apply for a job online.",
        "ipa": "/aɪ wɑːnt tuː əˈplaɪ fɔːr ə dʒɑːb ˌɑːnˈlaɪn/",
        "translationPt": "Quero me candidatar a um emprego online.",
        "explanationPt": "'Apply for' é o verbo fixo para candidatar-se.",
        "vocab": [
          {
            "term": "application form",
            "pt": "formulário de candidatura",
            "example": "Fill in the application form online."
          },
          {
            "term": "qualifications",
            "pt": "qualificações",
            "example": "Your qualifications match the job."
          }
        ],
        "audioText": "I want to apply for a job online."
      },
      {
        "id": "a2-209-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Read the job description carefully.",
        "ipa": "/riːd ðə dʒɑːb dɪˈskrɪpʃən ˈkɛrfəli/",
        "translationPt": "Leia a descrição da vaga com atenção.",
        "explanationPt": "Imperativo com advérbio no fim.",
        "vocab": [
          {
            "term": "salary range",
            "pt": "faixa salarial",
            "example": "The salary range is in the ad."
          },
          {
            "term": "benefits package",
            "pt": "pacote de benefícios",
            "example": "The benefits package includes health care."
          }
        ],
        "audioText": "Read the job description carefully."
      },
      {
        "id": "a2-209-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "I have two years of experience with Excel.",
        "ipa": "/aɪ hæv tuː jɪrz ʌv ɪkˈspɪriəns wɪð ɪkˈsɛl/",
        "translationPt": "Tenho dois anos de experiência com Excel.",
        "explanationPt": "Duração usa 'for' (for two years); 'since' pede um ponto no tempo (since 2024).",
        "vocab": [
          {
            "term": "entry-level job",
            "pt": "emprego de nível inicial",
            "example": "An entry-level job is good for students."
          }
        ],
        "wrongSentence": "I have experience with Excel since two years."
      },
      {
        "id": "a2-209-e8",
        "type": "free-writing",
        "promptPt": "Escreva um parágrafo curto se candidatando a uma vaga: experiência, habilidades e objetivo. Use as palavras-chave.",
        "answerEn": "I am applying for the entry-level job because I have work experience in an office and good computer skills. I have worked with Excel and email for two years. I am organized, I learn fast and I want to grow with your team. I will send my resume today.",
        "ipa": "/aɪ æm əˈplaɪɪŋ fɔːr ðə ˈɛntri ˈlɛvəl dʒɑːb bɪˈkɔːz aɪ hæv wɜːrk ɪkˈspɪriəns ɪn ən ˈɔːfɪs ænd ɡʊd kəmˈpjuːtər skɪlz aɪ hæv wɜːrkt wɪð ɪkˈsɛl ænd ˈiːmeɪl fɔːr tuː jɪrz aɪ æm ˈɔːrɡənaɪzd aɪ lɜːrn fæst ænd aɪ wɑːnt tuː ɡroʊ wɪð jʊr tiːm aɪ wɪl sɛnd maɪ ˈrɛzəmeɪ təˈdeɪ/",
        "translationPt": "Estou me candidatando à vaga de nível inicial porque tenho experiência de trabalho em escritório e boas habilidades com computador. Trabalho com Excel e e-mail há dois anos. Sou organizado, aprendo rápido e quero crescer com a sua equipe. Vou enviar meu currículo hoje.",
        "explanationPt": "Candidatura clara: motivo, experiência e qualidades.",
        "vocab": [
          {
            "term": "remote job",
            "pt": "emprego remoto",
            "example": "A remote job saves travel time."
          }
        ],
        "minWords": 30,
        "keywords": [
          "entry-level job",
          "work experience",
          "send my resume"
        ]
      }
    ]
  },
  {
    "id": "a2-210",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 210,
    "icon": "🤝",
    "title": "Entrevista de emprego simples (perguntas comuns)",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Responder às perguntas mais comuns de entrevista com frases simples e seguras.",
    "grammarGuide": {
      "title": "Because para justificar respostas",
      "rule": "Responda e justifique com 'because': I like this job because I enjoy helping people.",
      "examples": [
        {
          "en": "I am a team player because I listen well.",
          "pt": "Sou bom em equipe porque escuto bem."
        },
        {
          "en": "I want this job because I like technology.",
          "pt": "Quero este emprego porque gosto de tecnologia."
        }
      ],
      "brTrap": "Resposta de uma palavra só soa fraca na entrevista. Acrescente 'because...' com um motivo simples."
    },
    "exercises": [
      {
        "id": "a2-210-e1",
        "type": "dialogue",
        "promptPt": "Ouça a entrevista e responda:",
        "answerEn": "I am organized and a team player.",
        "ipa": "/aɪ æm ˈɔːrɡənaɪzd ænd ə tiːm ˈpleɪər/",
        "translationPt": "Sou organizado e trabalho bem em equipe.",
        "explanationPt": "Resposta clássica de entrevista.",
        "vocab": [
          {
            "term": "tell me about yourself",
            "pt": "fale sobre você",
            "example": "Tell me about yourself, please."
          },
          {
            "term": "strong points",
            "pt": "pontos fortes",
            "example": "My strong points are focus and patience."
          },
          {
            "term": "weak points",
            "pt": "pontos fracos",
            "example": "Talk about weak points with honesty."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Tell me about yourself, please.",
            "translationPt": "Fale sobre você, por favor."
          },
          {
            "speaker": "Tom",
            "text": "I worked in an office for two years.",
            "translationPt": "Trabalhei em um escritório por dois anos."
          },
          {
            "speaker": "Ana",
            "text": "What are your strong points?",
            "translationPt": "Quais são seus pontos fortes?"
          },
          {
            "speaker": "Tom",
            "text": "I am organized and a team player.",
            "translationPt": "Sou organizado e trabalho bem em equipe."
          }
        ],
        "questions": [
          {
            "questionPt": "Onde o Tom trabalhou?",
            "options": [
              "Em um banco",
              "Em um escritório",
              "Em uma loja"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Qual é um ponto forte dele?",
            "options": [
              "Organização",
              "Pontualidade",
              "Inglês fluente"
            ],
            "correctIndex": 0
          }
        ]
      },
      {
        "id": "a2-210-e2",
        "type": "multiple-choice",
        "promptPt": "Qual é a melhor resposta para 'Why this company?'",
        "answerEn": "I want to work here because I like technology.",
        "ipa": "/aɪ wɑːnt tuː wɜːrk hɪr bɪˈkɔːz aɪ laɪk tɛkˈnɑːlədʒi/",
        "translationPt": "Quero trabalhar aqui porque gosto de tecnologia.",
        "explanationPt": "Resposta + motivo com 'because'.",
        "vocab": [
          {
            "term": "previous job",
            "pt": "emprego anterior",
            "example": "In my previous job, I helped customers."
          },
          {
            "term": "team player",
            "pt": "pessoa que trabalha bem em equipe",
            "example": "I am a team player at work."
          }
        ],
        "options": [
          "Because yes.",
          "I want to work here because I like technology.",
          "Company is company.",
          "I need money only."
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-210-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o conector de motivo:",
        "answerEn": "I like this job because I enjoy helping people.",
        "ipa": "/aɪ laɪk ðɪs dʒɑːb bɪˈkɔːz aɪ ɪnˈdʒɔɪ ˈhɛlpɪŋ ˈpiːpəl/",
        "translationPt": "Gosto deste emprego porque gosto de ajudar pessoas.",
        "explanationPt": "'Because' introduz o motivo.",
        "vocab": [
          {
            "term": "problem solver",
            "pt": "pessoa que resolve problemas",
            "example": "She is a fast problem solver."
          },
          {
            "term": "start date",
            "pt": "data de início",
            "example": "My start date can be next Monday."
          }
        ],
        "template": "I like this job ___ I enjoy helping people.",
        "options": [
          "but",
          "so yesterday",
          "because",
          "although of"
        ],
        "correctIndex": 2
      },
      {
        "id": "a2-210-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Chegue cedo para a sua entrevista.'",
        "answerEn": "Arrive early for your interview.",
        "ipa": "/əˈraɪv ˈɜːrli fɔːr jʊr ˈɪntərvjuː/",
        "translationPt": "Chegue cedo para a sua entrevista.",
        "explanationPt": "Conselho em imperativo.",
        "vocab": [
          {
            "term": "work schedule",
            "pt": "horário / escala de trabalho",
            "example": "The work schedule is Monday to Friday."
          },
          {
            "term": "why this company",
            "pt": "por que esta empresa",
            "example": "Why this company? Tell me your reason."
          }
        ],
        "words": [
          "interview.",
          "early",
          "for",
          "Arrive",
          "your",
          "late",
          "yesterday"
        ]
      },
      {
        "id": "a2-210-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a pergunta clássica:",
        "answerEn": "What are your strong points?",
        "ipa": "/wʌt ɑːr jʊr strɔːŋ pɔɪnts/",
        "translationPt": "Quais são seus pontos fortes?",
        "explanationPt": "Pergunta comum de entrevista.",
        "vocab": [
          {
            "term": "ask questions",
            "pt": "fazer perguntas",
            "example": "Ask questions at the end of the interview."
          },
          {
            "term": "eye contact",
            "pt": "contato visual",
            "example": "Eye contact shows confidence."
          }
        ],
        "audioText": "What are your strong points?"
      },
      {
        "id": "a2-210-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Eye contact shows confidence in interviews.",
        "ipa": "/aɪ ˈkɑːntækt ʃoʊz ˈkɑːnfɪdəns ɪn ˈɪntərvjuːz/",
        "translationPt": "Contato visual mostra confiança em entrevistas.",
        "explanationPt": "Frase curta e direta.",
        "vocab": [
          {
            "term": "arrive early",
            "pt": "chegar cedo",
            "example": "Arrive early for your interview."
          },
          {
            "term": "dress code",
            "pt": "código de vestimenta",
            "example": "The dress code here is formal."
          }
        ],
        "audioText": "Eye contact shows confidence in interviews."
      },
      {
        "id": "a2-210-e7",
        "type": "speaking",
        "promptPt": "Fale em voz alta sua apresentação de entrevista em uma frase:",
        "answerEn": "I am organized, responsible and a team player.",
        "ipa": "/aɪ æm ˈɔːrɡənaɪzd rɪˈspɑːnsəbəl ænd ə tiːm ˈpleɪər/",
        "translationPt": "Sou organizado, responsável e trabalho bem em equipe.",
        "explanationPt": "Três qualidades ligadas por vírgulas e 'and'.",
        "vocab": [
          {
            "term": "follow-up email",
            "pt": "e-mail de acompanhamento",
            "example": "Send a follow-up email after the interview."
          }
        ],
        "targetPhrase": "I am organized, responsible and a team player."
      },
      {
        "id": "a2-210-e8",
        "type": "open-speaking",
        "promptPt": "Fale sobre você.",
        "answerEn": "I am a student from Brazil and I have worked in an office for two years. In my previous job, I helped customers and organized documents every day. My strong points are focus and patience, I am a team player, and I want to learn more about technology in this company.",
        "ipa": "/aɪ æm ə ˈstuːdənt frʌm brəˈzɪl ænd aɪ hæv wɜːrkt ɪn ən ˈɔːfɪs fɔːr tuː jɪrz ɪn maɪ ˈpriːviəs dʒɑːb aɪ hɛlpt ˈkʌstəmərz ænd ˈɔːrɡənaɪzd ˈdɑːkjəmənts ˈɛvri deɪ maɪ strɔːŋ pɔɪnts ɑːr ˈfoʊkəs ænd ˈpeɪʃəns aɪ æm ə tiːm ˈpleɪər ænd aɪ wɑːnt tuː lɜːrn mɔːr əˈbaʊt tɛkˈnɑːlədʒi ɪn ðɪs ˈkʌmpəni/",
        "translationPt": "Sou um estudante do Brasil e trabalhei em um escritório por dois anos. No meu emprego anterior, eu ajudava clientes e organizava documentos todos os dias. Meus pontos fortes são foco e paciência, trabalho bem em equipe e quero aprender mais sobre tecnologia nesta empresa.",
        "explanationPt": "Apresentação completa: quem sou, experiência e objetivo.",
        "vocab": [
          {
            "term": "salary expectations",
            "pt": "expectativas salariais",
            "example": "Share your salary expectations with care."
          }
        ],
        "questionEn": "Tell me about yourself.",
        "questionPt": "Fale sobre você.",
        "minWords": 25,
        "keywords": [
          "previous job",
          "strong points",
          "team player"
        ]
      }
    ]
  },
  {
    "id": "a2-211",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 211,
    "icon": "🗓️",
    "title": "No trabalho: reuniões curtas e recados",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Participar de reuniões curtas, deixar recados e confirmar tarefas e horários.",
    "grammarGuide": {
      "title": "Present continuous para planos de trabalho",
      "rule": "Use 'am/is/are + -ing' para planos próximos: We are meeting at ten tomorrow.",
      "examples": [
        {
          "en": "We are meeting at ten tomorrow.",
          "pt": "Vamos nos reunir às dez amanhã."
        },
        {
          "en": "She is calling the client this afternoon.",
          "pt": "Ela vai ligar para o cliente hoje à tarde."
        }
      ],
      "brTrap": "Plano já marcado não é 'will' solto; o present continuous mostra agenda combinada."
    },
    "exercises": [
      {
        "id": "a2-211-e1",
        "type": "dialogue",
        "promptPt": "Ouça a reunião curta e responda:",
        "answerEn": "Our team meeting starts at nine.",
        "ipa": "/aʊər tiːm ˈmiːtɪŋ stɑːrts æt naɪn/",
        "translationPt": "Nossa reunião de equipe começa às nove.",
        "explanationPt": "Horário fixo usa presente simples: starts.",
        "vocab": [
          {
            "term": "meeting agenda",
            "pt": "pauta da reunião",
            "example": "Read the meeting agenda before ten."
          },
          {
            "term": "take notes",
            "pt": "fazer anotações",
            "example": "Please take notes during the meeting."
          },
          {
            "term": "weekly meeting",
            "pt": "reunião semanal",
            "example": "Our weekly meeting is on Monday."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Our team meeting starts at nine.",
            "translationPt": "Nossa reunião de equipe começa às nove."
          },
          {
            "speaker": "Tom",
            "text": "I will take notes for everyone.",
            "translationPt": "Vou fazer anotações para todos."
          },
          {
            "speaker": "Ana",
            "text": "Please give a project update first.",
            "translationPt": "Por favor, dê uma atualização do projeto primeiro."
          },
          {
            "speaker": "Tom",
            "text": "Sure, and the due date is Friday.",
            "translationPt": "Claro, e o prazo de entrega é sexta."
          }
        ],
        "questions": [
          {
            "questionPt": "A que horas começa a reunião?",
            "options": [
              "Às nove",
              "Às dez",
              "Na sexta"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "Qual é o prazo de entrega?",
            "options": [
              "Segunda",
              "Hoje",
              "Sexta"
            ],
            "correctIndex": 2
          }
        ]
      },
      {
        "id": "a2-211-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase deixa um recado educadamente?",
        "answerEn": "Can I leave a message for Ana?",
        "ipa": "/kæn aɪ liːv ə ˈmɛsɪdʒ fɔːr ˈɑːnə/",
        "translationPt": "Posso deixar um recado para a Ana?",
        "explanationPt": "'Can I leave a message for...?' é a fórmula padrão.",
        "vocab": [
          {
            "term": "project update",
            "pt": "atualização do projeto",
            "example": "Give a short project update, please."
          },
          {
            "term": "leave a message",
            "pt": "deixar um recado",
            "example": "Can I leave a message for Ana?"
          }
        ],
        "options": [
          "Can I leave a message for Ana?",
          "I leave message Ana now yesterday.",
          "Message for Ana is me.",
          "Ana message leave I can?"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-211-e3",
        "type": "fill-blank",
        "promptPt": "Complete o plano com present continuous:",
        "answerEn": "We are meeting at ten tomorrow.",
        "ipa": "/wiː ɑːr ˈmiːtɪŋ æt tɛn təˈmɑːroʊ/",
        "translationPt": "Vamos nos reunir às dez amanhã.",
        "explanationPt": "Com 'we' usa-se 'are + -ing'.",
        "vocab": [
          {
            "term": "pass on a message",
            "pt": "passar um recado adiante",
            "example": "Please pass on a message to Tom."
          },
          {
            "term": "urgent task",
            "pt": "tarefa urgente",
            "example": "This urgent task is for today."
          }
        ],
        "template": "We ___ meeting at ten tomorrow.",
        "options": [
          "is",
          "am meeting to",
          "will meeting",
          "are"
        ],
        "correctIndex": 3
      },
      {
        "id": "a2-211-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Por favor, confirme o horário por e-mail.'",
        "answerEn": "Please confirm the time by email.",
        "ipa": "/pliːz kənˈfɜːrm ðə taɪm baɪ ˈiːmeɪl/",
        "translationPt": "Por favor, confirme o horário por e-mail.",
        "explanationPt": "'By email' = por e-mail.",
        "vocab": [
          {
            "term": "team meeting",
            "pt": "reunião de equipe",
            "example": "The team meeting starts at nine."
          },
          {
            "term": "meeting room",
            "pt": "sala de reunião",
            "example": "The meeting room is on the second floor."
          }
        ],
        "words": [
          "email.",
          "time",
          "Please",
          "confirm",
          "the",
          "by",
          "yesterday",
          "call"
        ]
      },
      {
        "id": "a2-211-e5",
        "type": "listening",
        "promptPt": "Ouça e repita o recado:",
        "answerEn": "Please pass on a message to Tom.",
        "ipa": "/pliːz pæs ɑːn ə ˈmɛsɪdʒ tuː tɑːm/",
        "translationPt": "Por favor, passe um recado para o Tom.",
        "explanationPt": "'Pass on' = transmitir adiante.",
        "vocab": [
          {
            "term": "video call",
            "pt": "videochamada",
            "example": "We have a video call at three."
          },
          {
            "term": "due date",
            "pt": "prazo de entrega",
            "example": "The due date is Friday."
          }
        ],
        "audioText": "Please pass on a message to Tom."
      },
      {
        "id": "a2-211-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "Let's take a short break now.",
        "ipa": "/lɛts teɪk ə ʃɔːrt breɪk naʊ/",
        "translationPt": "Vamos fazer uma pausa curta agora.",
        "explanationPt": "'Let's' convida o grupo.",
        "vocab": [
          {
            "term": "ask for help",
            "pt": "pedir ajuda",
            "example": "Ask for help if the task is hard."
          },
          {
            "term": "confirm the time",
            "pt": "confirmar o horário",
            "example": "Please confirm the time by email."
          }
        ],
        "audioText": "Let's take a short break now."
      },
      {
        "id": "a2-211-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "I agree with the meeting agenda.",
        "ipa": "/aɪ əˈɡriː wɪð ðə ˈmiːtɪŋ əˈdʒɛndə/",
        "translationPt": "Concordo com a pauta da reunião.",
        "explanationPt": "'Agree' é verbo; não leva 'am' antes.",
        "vocab": [
          {
            "term": "short break",
            "pt": "pausa curta",
            "example": "Let's take a short break now."
          }
        ],
        "wrongSentence": "I am agree with the agenda."
      },
      {
        "id": "a2-211-e8",
        "type": "free-writing",
        "promptPt": "Escreva um recado curto para um colega sobre uma reunião e uma tarefa. Use as palavras-chave.",
        "answerEn": "Hi Tom, our weekly meeting is tomorrow at ten in the meeting room. Please read the meeting agenda and bring your project update. If you cannot come, leave a message for me today so we can confirm the time together. Thanks!",
        "ipa": "/haɪ tɑːm aʊər ˈwiːkli ˈmiːtɪŋ ɪz təˈmɑːroʊ æt tɛn ɪn ðə ˈmiːtɪŋ ruːm pliːz riːd ðə ˈmiːtɪŋ əˈdʒɛndə ænd brɪŋ jʊr ˈprɑːdʒɛkt ʌpˈdeɪt ɪf juː ˈkænɑːt kʌm liːv ə ˈmɛsɪdʒ fɔːr miː təˈdeɪ soʊ wiː kæn kənˈfɜːrm ðə taɪm təˈɡɛðər θæŋks/",
        "translationPt": "Oi Tom, nossa reunião semanal é amanhã às dez na sala de reunião. Por favor, leia a pauta da reunião e traga sua atualização do projeto. Se não puder vir, deixe um recado para mim hoje para confirmarmos o horário juntos. Obrigado!",
        "explanationPt": "Recado completo: quando, onde, o que trazer e alternativa.",
        "vocab": [
          {
            "term": "daily tasks",
            "pt": "tarefas do dia a dia",
            "example": "Write your daily tasks every morning."
          }
        ],
        "minWords": 30,
        "keywords": [
          "weekly meeting",
          "meeting agenda",
          "leave a message"
        ]
      }
    ]
  },
  {
    "id": "a2-212",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 212,
    "icon": "🏦",
    "title": "Banco e dinheiro: conta, transferência e taxas",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Abrir conta, transferir dinheiro e entender taxas e saldo em inglês.",
    "grammarGuide": {
      "title": "How much para valores e taxas",
      "rule": "Pergunte valores com 'How much is...?' e 'How much do you charge for...?'",
      "examples": [
        {
          "en": "How much is the monthly fee?",
          "pt": "Quanto é a taxa mensal?"
        },
        {
          "en": "How much do you charge for a transfer?",
          "pt": "Quanto vocês cobram por uma transferência?"
        }
      ],
      "brTrap": "Não diga 'How many is the fee'. Dinheiro é incontável: sempre 'how much'."
    },
    "exercises": [
      {
        "id": "a2-212-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo no banco e responda:",
        "answerEn": "I want to open an account today.",
        "ipa": "/aɪ wɑːnt tuː ˈoʊpən ən əˈkaʊnt təˈdeɪ/",
        "translationPt": "Quero abrir uma conta hoje.",
        "explanationPt": "Frase principal do diálogo no banco.",
        "vocab": [
          {
            "term": "bank account",
            "pt": "conta bancária",
            "example": "I opened a bank account last week."
          },
          {
            "term": "savings account",
            "pt": "conta poupança",
            "example": "A savings account pays interest."
          },
          {
            "term": "transfer money",
            "pt": "transferir dinheiro",
            "example": "I need to transfer money to my sister."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "I want to open an account today.",
            "translationPt": "Quero abrir uma conta hoje."
          },
          {
            "speaker": "Tom",
            "text": "A savings account or a checking account?",
            "translationPt": "Uma poupança ou uma conta-corrente?"
          },
          {
            "speaker": "Ana",
            "text": "Savings, please. What is the monthly fee?",
            "translationPt": "Poupança, por favor. Qual é a taxa mensal?"
          },
          {
            "speaker": "Tom",
            "text": "There is no monthly fee this year.",
            "translationPt": "Não há taxa mensal este ano."
          }
        ],
        "questions": [
          {
            "questionPt": "Que conta a Ana quer?",
            "options": [
              "Poupança",
              "Conta-corrente",
              "Conta da empresa"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "Quanto é a taxa mensal este ano?",
            "options": [
              "Cinco dólares",
              "Dez por cento",
              "Não há taxa"
            ],
            "correctIndex": 2
          }
        ]
      },
      {
        "id": "a2-212-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase pergunta a taxa de câmbio?",
        "answerEn": "What is the exchange rate today?",
        "ipa": "/wʌt ɪz ðə ɪksˈtʃeɪndʒ reɪt təˈdeɪ/",
        "translationPt": "Qual é a taxa de câmbio hoje?",
        "explanationPt": "'Exchange rate' é a cotação da moeda.",
        "vocab": [
          {
            "term": "bank fee",
            "pt": "taxa bancária",
            "example": "The bank fee is five dollars."
          },
          {
            "term": "monthly fee",
            "pt": "taxa mensal / mensalidade",
            "example": "The monthly fee is too high."
          }
        ],
        "options": [
          "What is the exchange rate today?",
          "How many exchange is today?",
          "Exchange rate go where?",
          "What money change is?"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-212-e3",
        "type": "fill-blank",
        "promptPt": "Complete a pergunta sobre preço:",
        "answerEn": "How much is the monthly fee?",
        "ipa": "/haʊ mʌtʃ ɪz ðə ˈmʌnθli fiː/",
        "translationPt": "Quanto é a taxa mensal?",
        "explanationPt": "Dinheiro usa 'how much'.",
        "vocab": [
          {
            "term": "exchange rate",
            "pt": "taxa de câmbio",
            "example": "The exchange rate changed today."
          },
          {
            "term": "withdraw cash",
            "pt": "sacar dinheiro",
            "example": "Withdraw cash at the ATM."
          }
        ],
        "template": "How ___ is the monthly fee?",
        "options": [
          "much",
          "many",
          "long",
          "price"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-212-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Preciso transferir dinheiro para minha irmã.'",
        "answerEn": "I need to transfer money to my sister.",
        "ipa": "/aɪ niːd tuː trænsˈfɜːr ˈmʌni tuː maɪ ˈsɪstər/",
        "translationPt": "Preciso transferir dinheiro para minha irmã.",
        "explanationPt": "'Transfer money to' + pessoa.",
        "vocab": [
          {
            "term": "deposit money",
            "pt": "depositar dinheiro",
            "example": "Deposit money before Friday, please."
          },
          {
            "term": "account balance",
            "pt": "saldo da conta",
            "example": "Check your account balance online."
          }
        ],
        "words": [
          "to",
          "transfer",
          "need",
          "to",
          "sister.",
          "I",
          "money",
          "my",
          "sent",
          "yesterday"
        ]
      },
      {
        "id": "a2-212-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase do banco:",
        "answerEn": "Check your account balance online.",
        "ipa": "/tʃɛk jʊr əˈkaʊnt ˈbæləns ˌɑːnˈlaɪn/",
        "translationPt": "Confira o saldo da sua conta online.",
        "explanationPt": "Imperativo útil no aplicativo do banco.",
        "vocab": [
          {
            "term": "debit card",
            "pt": "cartão de débito",
            "example": "Pay with your debit card here."
          },
          {
            "term": "credit card",
            "pt": "cartão de crédito",
            "example": "My credit card bill is high."
          }
        ],
        "audioText": "Check your account balance online."
      },
      {
        "id": "a2-212-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "The bank fee is five dollars.",
        "ipa": "/ðə bæŋk fiː ɪz faɪv ˈdɑːlərz/",
        "translationPt": "A taxa bancária é cinco dólares.",
        "explanationPt": "Valor com 'is' + número + dollars.",
        "vocab": [
          {
            "term": "interest rate",
            "pt": "taxa de juros",
            "example": "The interest rate is ten percent."
          },
          {
            "term": "open an account",
            "pt": "abrir uma conta",
            "example": "I want to open an account today."
          }
        ],
        "audioText": "The bank fee is five dollars."
      },
      {
        "id": "a2-212-e7",
        "type": "speaking",
        "promptPt": "Fale em voz alta pedindo para sacar dinheiro:",
        "answerEn": "I would like to withdraw cash, please.",
        "ipa": "/aɪ wʊd laɪk tuː wɪðˈdrɔː kæʃ pliːz/",
        "translationPt": "Eu gostaria de sacar dinheiro, por favor.",
        "explanationPt": "'I would like to' + verbo é pedido educado.",
        "vocab": [
          {
            "term": "close an account",
            "pt": "encerrar uma conta",
            "example": "Close an account at the bank office."
          }
        ],
        "targetPhrase": "I would like to withdraw cash, please."
      },
      {
        "id": "a2-212-e8",
        "type": "open-speaking",
        "promptPt": "Como você economiza dinheiro todo mês?",
        "answerEn": "Every month, I transfer money to my savings account on the day I get paid. I check my account balance every week and I avoid using my credit card for small things. This habit helps me save for travel and emergencies without stress.",
        "ipa": "/ˈɛvri mʌnθ aɪ trænsˈfɜːr ˈmʌni tuː maɪ ˈseɪvɪŋz əˈkaʊnt ɑːn ðə deɪ aɪ ɡɛt peɪd aɪ tʃɛk maɪ əˈkaʊnt ˈbæləns ˈɛvri wiːk ænd aɪ əˈvɔɪd ˈjuːzɪŋ maɪ ˈkrɛdɪt kɑːrd fɔːr smɔːl θɪŋz ðɪs ˈhæbɪt hɛlps miː seɪv fɔːr ˈtrævəl ænd ɪˈmɜːrdʒənsiz wɪˈðaʊt strɛs/",
        "translationPt": "Todo mês, transfiro dinheiro para minha conta poupança no dia em que recebo. Confiro o saldo da conta toda semana e evito usar o cartão de crédito para coisas pequenas. Esse hábito me ajuda a economizar para viagens e emergências sem estresse.",
        "explanationPt": "Hábito financeiro explicado com frequência e motivo.",
        "vocab": [
          {
            "term": "bank statement",
            "pt": "extrato bancário",
            "example": "Download your bank statement monthly."
          }
        ],
        "questionEn": "How do you save money every month?",
        "questionPt": "Como você economiza dinheiro todo mês?",
        "minWords": 25,
        "keywords": [
          "savings account",
          "account balance",
          "credit card"
        ]
      }
    ]
  },
  {
    "id": "a2-213",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 213,
    "icon": "📦",
    "title": "Compras online: entrega, troca e devolução",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Acompanhar entrega, trocar tamanho e devolver produto comprado online.",
    "grammarGuide": {
      "title": "Passado simples para problemas com o pedido",
      "rule": "Relate o problema no passado: The package arrived yesterday. It came in the wrong size.",
      "examples": [
        {
          "en": "My order arrived two days late.",
          "pt": "Meu pedido chegou dois dias atrasado."
        },
        {
          "en": "The shoes came in the wrong size.",
          "pt": "Os sapatos vieram no tamanho errado."
        }
      ],
      "brTrap": "'Arrive' não leva objeto: diga 'arrived yesterday', nunca 'arrived me'."
    },
    "exercises": [
      {
        "id": "a2-213-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo sobre a compra e responda:",
        "answerEn": "The shoes are the wrong size.",
        "ipa": "/ðə ʃuːz ɑːr ðə rɔːŋ saɪz/",
        "translationPt": "Os sapatos estão no tamanho errado.",
        "explanationPt": "Problema relatado de forma simples e clara.",
        "vocab": [
          {
            "term": "online order",
            "pt": "pedido online",
            "example": "My online order arrives tomorrow."
          },
          {
            "term": "delivery date",
            "pt": "data de entrega",
            "example": "The delivery date is Friday."
          },
          {
            "term": "return an item",
            "pt": "devolver um produto",
            "example": "I want to return an item today."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "My online order arrived yesterday.",
            "translationPt": "Meu pedido online chegou ontem."
          },
          {
            "speaker": "Tom",
            "text": "Was everything okay with it?",
            "translationPt": "Estava tudo certo com ele?"
          },
          {
            "speaker": "Ana",
            "text": "No, the shoes are the wrong size.",
            "translationPt": "Não, os sapatos estão no tamanho errado."
          },
          {
            "speaker": "Tom",
            "text": "You can exchange an item for free.",
            "translationPt": "Você pode trocar um produto de graça."
          }
        ],
        "questions": [
          {
            "questionPt": "Quando o pedido chegou?",
            "options": [
              "Hoje",
              "Ontem",
              "Na sexta"
            ],
            "correctIndex": 1
          },
          {
            "questionPt": "Qual é o problema?",
            "options": [
              "Produto danificado",
              "Tamanho errado",
              "Atraso"
            ],
            "correctIndex": 1
          }
        ]
      },
      {
        "id": "a2-213-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase pede o dinheiro de volta?",
        "answerEn": "I want my money back, please.",
        "ipa": "/aɪ wɑːnt maɪ ˈmʌni bæk pliːz/",
        "translationPt": "Quero meu dinheiro de volta, por favor.",
        "explanationPt": "'Money back' é a expressão fixa para reembolso.",
        "vocab": [
          {
            "term": "exchange an item",
            "pt": "trocar um produto",
            "example": "Can I exchange an item for a bigger size?"
          },
          {
            "term": "wrong size",
            "pt": "tamanho errado",
            "example": "These shoes are the wrong size."
          }
        ],
        "options": [
          "I want my money back, please.",
          "Return me the moneys yesterday.",
          "Money go back to me now please go.",
          "I am money back."
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-213-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o passado de 'arrive':",
        "answerEn": "The package arrived two days late.",
        "ipa": "/ðə ˈpækɪdʒ əˈraɪvd tuː deɪz leɪt/",
        "translationPt": "O pacote chegou dois dias atrasado.",
        "explanationPt": "Passado regular: arrive → arrived.",
        "vocab": [
          {
            "term": "damaged item",
            "pt": "produto danificado",
            "example": "I received a damaged item yesterday."
          },
          {
            "term": "order confirmation",
            "pt": "confirmação do pedido",
            "example": "Check your order confirmation email."
          }
        ],
        "template": "The package ___ two days late.",
        "options": [
          "arrive",
          "arrived",
          "arrives yesterday",
          "arriving"
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-213-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Esta camisa está fora de estoque agora.'",
        "answerEn": "This shirt is out of stock now.",
        "ipa": "/ðɪs ʃɜːrt ɪz aʊt ʌv stɑːk naʊ/",
        "translationPt": "Esta camisa está fora de estoque agora.",
        "explanationPt": "'Out of stock' = esgotado.",
        "vocab": [
          {
            "term": "delivery address",
            "pt": "endereço de entrega",
            "example": "Write your delivery address carefully."
          },
          {
            "term": "out of stock",
            "pt": "fora de estoque / esgotado",
            "example": "This shirt is out of stock now."
          }
        ],
        "words": [
          "of",
          "stock",
          "This",
          "is",
          "now.",
          "out",
          "shirt",
          "bought",
          "yesterday"
        ]
      },
      {
        "id": "a2-213-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase da entrega:",
        "answerEn": "The delivery date is Friday.",
        "ipa": "/ðə dɪˈlɪvəri deɪt ɪz ˈfraɪdeɪ/",
        "translationPt": "A data de entrega é sexta-feira.",
        "explanationPt": "Data de entrega com 'is'.",
        "vocab": [
          {
            "term": "payment method",
            "pt": "forma de pagamento",
            "example": "Choose a payment method to finish."
          },
          {
            "term": "customer service",
            "pt": "atendimento ao cliente",
            "example": "Customer service answered my email."
          }
        ],
        "audioText": "The delivery date is Friday."
      },
      {
        "id": "a2-213-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "I received a damaged item.",
        "ipa": "/aɪ rɪˈsiːvd ə ˈdæmɪdʒd ˈaɪtəm/",
        "translationPt": "Recebi um produto danificado.",
        "explanationPt": "Passado de receive: received.",
        "vocab": [
          {
            "term": "money back",
            "pt": "dinheiro de volta / reembolso",
            "example": "I want my money back, please."
          },
          {
            "term": "discount code",
            "pt": "código de desconto",
            "example": "Use this discount code at checkout."
          }
        ],
        "audioText": "I received a damaged item."
      },
      {
        "id": "a2-213-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "The package arrived yesterday.",
        "ipa": "/ðə ˈpækɪdʒ əˈraɪvd ˈjɛstərdeɪ/",
        "translationPt": "O pacote chegou ontem.",
        "explanationPt": "'Arrive' não tem objeto; quem recebe é você, mas a frase não leva 'me'.",
        "vocab": [
          {
            "term": "home delivery",
            "pt": "entrega em casa",
            "example": "Home delivery costs ten dollars."
          }
        ],
        "wrongSentence": "The package arrived me yesterday."
      },
      {
        "id": "a2-213-e8",
        "type": "free-writing",
        "promptPt": "Escreva uma mensagem ao atendimento pedindo troca ou devolução. Use as palavras-chave.",
        "answerEn": "Hello, my online order arrived yesterday, but the shoes are the wrong size. I would like to exchange them for a bigger size, please. If that size is out of stock, I want my money back. My order number is in the confirmation email. Thank you.",
        "ipa": "/həˈloʊ maɪ ˌɑːnˈlaɪn ˈɔːrdər əˈraɪvd ˈjɛstərdeɪ bʌt ðə ʃuːz ɑːr ðə rɔːŋ saɪz aɪ wʊd laɪk tuː ɪksˈtʃeɪndʒ ðɛm fɔːr ə ˈbɪɡər saɪz pliːz ɪf ðæt saɪz ɪz aʊt ʌv stɑːk aɪ wɑːnt maɪ ˈmʌni bæk maɪ ˈɔːrdər ˈnʌmbər ɪz ɪn ðə ˌkɑːnfərˈmeɪʃən ˈiːmeɪl θæŋk juː/",
        "translationPt": "Olá, meu pedido online chegou ontem, mas os sapatos estão no tamanho errado. Gostaria de trocar o produto por um tamanho maior, por favor. Se esse tamanho estiver fora de estoque, quero meu dinheiro de volta. Meu número do pedido está no e-mail de confirmação. Obrigado.",
        "explanationPt": "Mensagem completa: problema, pedido e alternativa.",
        "vocab": [
          {
            "term": "delivery driver",
            "pt": "entregador",
            "example": "The delivery driver called me twice."
          }
        ],
        "minWords": 30,
        "keywords": [
          "online order",
          "wrong size",
          "money back"
        ]
      }
    ]
  },
  {
    "id": "a2-214",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 214,
    "icon": "🔧",
    "title": "Serviços em casa: encanador, eletricista e consertos",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Chamar encanador e eletricista, descrever o defeito e combinar preço e visita.",
    "grammarGuide": {
      "title": "There is / there are para descrever o problema",
      "rule": "Descreva defeitos com 'There is a leak' (singular) e 'There are two problems' (plural).",
      "examples": [
        {
          "en": "There is a leak in the kitchen.",
          "pt": "Há um vazamento na cozinha."
        },
        {
          "en": "There are two broken lights.",
          "pt": "Há duas luzes quebradas."
        }
      ],
      "brTrap": "Não diga 'Have a leak in kitchen' traduzindo 'tem'. Para existência, use 'there is/are'."
    },
    "exercises": [
      {
        "id": "a2-214-e1",
        "type": "dialogue",
        "promptPt": "Ouça o diálogo com o encanador e responda:",
        "answerEn": "There is a leaking pipe in my kitchen.",
        "ipa": "/ðɛr ɪz ə ˈliːkɪŋ paɪp ɪn maɪ ˈkɪtʃən/",
        "translationPt": "Há um cano vazando na minha cozinha.",
        "explanationPt": "'There is' descreve o defeito.",
        "vocab": [
          {
            "term": "plumber",
            "pt": "encanador",
            "example": "Call a plumber for the leak."
          },
          {
            "term": "electrician",
            "pt": "eletricista",
            "example": "The electrician fixed the lights."
          },
          {
            "term": "leaking pipe",
            "pt": "cano vazando",
            "example": "There is a leaking pipe under the sink."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "There is a leaking pipe in my kitchen.",
            "translationPt": "Há um cano vazando na minha cozinha."
          },
          {
            "speaker": "Tom",
            "text": "I am a plumber. I can come today.",
            "translationPt": "Sou encanador. Posso ir hoje."
          },
          {
            "speaker": "Ana",
            "text": "What is the service fee?",
            "translationPt": "Qual é a taxa de serviço?"
          },
          {
            "speaker": "Tom",
            "text": "Fifty dollars, plus spare parts.",
            "translationPt": "Cinquenta dólares, mais as peças de reposição."
          }
        ],
        "questions": [
          {
            "questionPt": "Qual é o problema?",
            "options": [
              "Cano vazando",
              "Apagão",
              "Chuveiro quebrado"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "Quanto é a taxa de serviço?",
            "options": [
              "Cinquenta dólares",
              "Grátis",
              "Dez dólares"
            ],
            "correctIndex": 0
          }
        ]
      },
      {
        "id": "a2-214-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase descreve um apagão corretamente?",
        "answerEn": "The power outage lasted two hours.",
        "ipa": "/ðə ˈpaʊər ˈaʊtɪdʒ ˈlæstɪd tuː aʊərz/",
        "translationPt": "A queda de energia durou duas horas.",
        "explanationPt": "'Lasted' = durou, no passado.",
        "vocab": [
          {
            "term": "clogged drain",
            "pt": "ralo entupido",
            "example": "A clogged drain smells bad."
          },
          {
            "term": "power outage",
            "pt": "queda de energia / apagão",
            "example": "The power outage lasted two hours."
          }
        ],
        "options": [
          "The power outage lasted two hours.",
          "Power fell two hours in house.",
          "Energy go out lasted two hour.",
          "Have no light two hours yesterday go."
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-214-e3",
        "type": "fill-blank",
        "promptPt": "Complete com a forma de existência no plural:",
        "answerEn": "There are two problems in the bathroom.",
        "ipa": "/ðɛr ɑːr tuː ˈprɑːbləmz ɪn ðə ˈbæθruːm/",
        "translationPt": "Há dois problemas no banheiro.",
        "explanationPt": "Plural usa 'there are'.",
        "vocab": [
          {
            "term": "repair cost",
            "pt": "custo do conserto",
            "example": "Ask about the repair cost first."
          },
          {
            "term": "fix the shower",
            "pt": "consertar o chuveiro",
            "example": "Can you fix the shower today?"
          }
        ],
        "template": "___ two problems in the bathroom.",
        "options": [
          "There is",
          "Have",
          "There are",
          "Is"
        ],
        "correctIndex": 2
      },
      {
        "id": "a2-214-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Você pode consertar o chuveiro hoje?'",
        "answerEn": "Can you fix the shower today?",
        "ipa": "/kæn juː fɪks ðə ˈʃaʊər təˈdeɪ/",
        "translationPt": "Você pode consertar o chuveiro hoje?",
        "explanationPt": "Pedido com 'Can you...?'",
        "vocab": [
          {
            "term": "water heater",
            "pt": "aquecedor de água",
            "example": "The water heater is not working."
          },
          {
            "term": "light switch",
            "pt": "interruptor de luz",
            "example": "This light switch is broken."
          }
        ],
        "words": [
          "Can",
          "today?",
          "you",
          "the",
          "fix",
          "shower",
          "fixed",
          "yesterday"
        ]
      },
      {
        "id": "a2-214-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a instrução de segurança:",
        "answerEn": "Turn off the water before the repair.",
        "ipa": "/tɜːrn ɔːf ðə ˈwɔːtər bɪˈfɔːr ðə rɪˈpɛr/",
        "translationPt": "Feche a água antes do conserto.",
        "explanationPt": "Imperativo + 'before'.",
        "vocab": [
          {
            "term": "circuit breaker",
            "pt": "disjuntor",
            "example": "Check the circuit breaker first."
          },
          {
            "term": "schedule a visit",
            "pt": "agendar uma visita",
            "example": "Schedule a visit for tomorrow morning."
          }
        ],
        "audioText": "Turn off the water before the repair."
      },
      {
        "id": "a2-214-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "The electrician fixed the lights.",
        "ipa": "/ðə ɪˌlɛkˈtrɪʃən fɪkst ðə laɪts/",
        "translationPt": "O eletricista consertou as luzes.",
        "explanationPt": "Passado regular: fixed.",
        "vocab": [
          {
            "term": "spare parts",
            "pt": "peças de reposição",
            "example": "Spare parts cost extra money."
          },
          {
            "term": "service fee",
            "pt": "taxa de serviço / visita",
            "example": "The service fee is fifty dollars."
          }
        ],
        "audioText": "The electrician fixed the lights."
      },
      {
        "id": "a2-214-e7",
        "type": "speaking",
        "promptPt": "Fale em voz alta agendando uma visita do eletricista:",
        "answerEn": "Can we schedule a visit for tomorrow morning?",
        "ipa": "/kæn wiː ˈskɛdʒuːl ə ˈvɪzɪt fɔːr təˈmɑːroʊ ˈmɔːrnɪŋ/",
        "translationPt": "Podemos agendar uma visita para amanhã de manhã?",
        "explanationPt": "'Schedule a visit for' + dia/horário.",
        "vocab": [
          {
            "term": "home repair",
            "pt": "conserto em casa",
            "example": "Home repair can be expensive."
          }
        ],
        "targetPhrase": "Can we schedule a visit for tomorrow morning?"
      },
      {
        "id": "a2-214-e8",
        "type": "open-speaking",
        "promptPt": "Qual problema em casa é o pior para você?",
        "answerEn": "A power outage is the worst problem for me because I work on my computer all day. A leaking pipe is also bad, but I can call a plumber and turn off the water. Without electricity, I cannot work, cook or charge my phone.",
        "ipa": "/ə ˈpaʊər ˈaʊtɪdʒ ɪz ðə wɜːrst ˈprɑːbləm fɔːr miː bɪˈkɔːz aɪ wɜːrk ɑːn maɪ kəmˈpjuːtər ɔːl deɪ ə ˈliːkɪŋ paɪp ɪz ˈɔːlsoʊ bæd bʌt aɪ kæn kɔːl ə ˈplʌmər ænd tɜːrn ɔːf ðə ˈwɔːtər wɪˈðaʊt ɪˌlɛkˈtrɪsəti aɪ ˈkænɑːt wɜːrk kʊk ɔːr tʃɑːrdʒ maɪ foʊn/",
        "translationPt": "Uma queda de energia é o pior problema para mim porque trabalho no computador o dia todo. Um cano vazando também é ruim, mas posso chamar um encanador e fechar a água. Sem eletricidade, não consigo trabalhar, cozinhar nem carregar o celular.",
        "explanationPt": "Opinião comparada com 'because' e contraste.",
        "vocab": [
          {
            "term": "turn off the water",
            "pt": "fechar / desligar a água",
            "example": "Turn off the water before the repair."
          }
        ],
        "questionEn": "What home problem is the worst for you?",
        "questionPt": "Qual problema em casa é o pior para você?",
        "minWords": 25,
        "keywords": [
          "power outage",
          "leaking pipe",
          "plumber"
        ]
      }
    ]
  },
  {
    "id": "a2-215",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 215,
    "icon": "🩺",
    "title": "Saúde: consulta, sintomas e remédios",
    "xp": 50,
    "durationMin": 8,
    "objectivePt": "Marcar consulta, descrever sintomas e entender como tomar remédios.",
    "grammarGuide": {
      "title": "Have para sintomas",
      "rule": "Sintomas usam 'have': I have a headache. I have a cough. Não use 'am with'.",
      "examples": [
        {
          "en": "I have a headache and a cough.",
          "pt": "Estou com dor de cabeça e tosse."
        },
        {
          "en": "She has back pain today.",
          "pt": "Ela está com dor nas costas hoje."
        }
      ],
      "brTrap": "Brasileiro diz 'I am with headache'. O certo é 'I have a headache'."
    },
    "exercises": [
      {
        "id": "a2-215-e1",
        "type": "dialogue",
        "promptPt": "Ouça a consulta médica e responda:",
        "answerEn": "I have a headache and a cough.",
        "ipa": "/aɪ hæv ə ˈhɛdeɪk ænd ə kɔːf/",
        "translationPt": "Estou com dor de cabeça e tosse.",
        "explanationPt": "Sintomas com 'have'.",
        "vocab": [
          {
            "term": "medical appointment",
            "pt": "consulta médica",
            "example": "I have a medical appointment tomorrow."
          },
          {
            "term": "headache",
            "pt": "dor de cabeça",
            "example": "I have had a headache since this morning."
          },
          {
            "term": "back pain",
            "pt": "dor nas costas",
            "example": "Back pain makes work hard."
          }
        ],
        "lines": [
          {
            "speaker": "Ana",
            "text": "Doctor, I have a headache and a cough.",
            "translationPt": "Doutor, estou com dor de cabeça e tosse."
          },
          {
            "speaker": "Tom",
            "text": "Since when do you feel sick?",
            "translationPt": "Desde quando você se sente doente?"
          },
          {
            "speaker": "Ana",
            "text": "Since yesterday. I also feel dizzy.",
            "translationPt": "Desde ontem. Também sinto tontura."
          },
          {
            "speaker": "Tom",
            "text": "Take this painkiller twice a day.",
            "translationPt": "Tome este remédio para dor duas vezes ao dia."
          }
        ],
        "questions": [
          {
            "questionPt": "Quais são os sintomas da Ana?",
            "options": [
              "Dor de cabeça, tosse e tontura",
              "Dor nas costas",
              "Febre e dor de estômago"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "Quantas vezes ao dia ela toma o remédio?",
            "options": [
              "Uma vez",
              "Duas vezes",
              "Três vezes"
            ],
            "correctIndex": 1
          }
        ]
      },
      {
        "id": "a2-215-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase descreve sintomas corretamente?",
        "answerEn": "I have back pain and a runny nose.",
        "ipa": "/aɪ hæv bæk peɪn ænd ə ˈrʌni noʊz/",
        "translationPt": "Estou com dor nas costas e nariz escorrendo.",
        "explanationPt": "Sintomas com 'have'.",
        "vocab": [
          {
            "term": "cough",
            "pt": "tosse",
            "example": "This cough is getting worse."
          },
          {
            "term": "runny nose",
            "pt": "nariz escorrendo",
            "example": "A runny nose is common with a cold."
          }
        ],
        "options": [
          "I am with back pain.",
          "I have back pain and a runny nose.",
          "I am back pain today.",
          "Have me back pain."
        ],
        "correctIndex": 1
      },
      {
        "id": "a2-215-e3",
        "type": "fill-blank",
        "promptPt": "Complete com o verbo de sintoma:",
        "answerEn": "She has a cough today.",
        "ipa": "/ʃiː hæz ə kɔːf təˈdeɪ/",
        "translationPt": "Ela está com tosse hoje.",
        "explanationPt": "Com she usa-se 'has'.",
        "vocab": [
          {
            "term": "blood test",
            "pt": "exame de sangue",
            "example": "The blood test is on Friday."
          },
          {
            "term": "painkiller",
            "pt": "remédio para dor / analgésico",
            "example": "Take a painkiller after food."
          }
        ],
        "template": "She ___ a cough today.",
        "options": [
          "have",
          "is with",
          "haves",
          "has"
        ],
        "correctIndex": 3
      },
      {
        "id": "a2-215-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Conte ao médico seus sintomas.'",
        "answerEn": "Tell the doctor your symptoms.",
        "ipa": "/tɛl ðə ˈdɑːktər jʊr ˈsɪmptəmz/",
        "translationPt": "Conte ao médico seus sintomas.",
        "explanationPt": "Imperativo direto e útil na consulta.",
        "vocab": [
          {
            "term": "dosage",
            "pt": "dosagem",
            "example": "Follow the dosage on the box."
          },
          {
            "term": "side effects",
            "pt": "efeitos colaterais",
            "example": "This medicine has side effects."
          }
        ],
        "words": [
          "your",
          "the",
          "symptoms.",
          "doctor",
          "Tell",
          "told",
          "yesterday"
        ]
      },
      {
        "id": "a2-215-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a instrução do remédio:",
        "answerEn": "Take a painkiller after food.",
        "ipa": "/teɪk ə ˈpeɪnkɪlər ˈæftər fuːd/",
        "translationPt": "Tome um remédio para dor depois de comer.",
        "explanationPt": "'After food' = depois de comer.",
        "vocab": [
          {
            "term": "health insurance",
            "pt": "plano de saúde",
            "example": "My health insurance covers the clinic."
          },
          {
            "term": "clinic",
            "pt": "clínica",
            "example": "The clinic opens at seven."
          }
        ],
        "audioText": "Take a painkiller after food."
      },
      {
        "id": "a2-215-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "The clinic opens at seven.",
        "ipa": "/ðə ˈklɪnɪk ˈoʊpənz æt ˈsɛvən/",
        "translationPt": "A clínica abre às sete.",
        "explanationPt": "Horário de funcionamento no presente.",
        "vocab": [
          {
            "term": "symptoms",
            "pt": "sintomas",
            "example": "Tell the doctor your symptoms."
          },
          {
            "term": "feel dizzy",
            "pt": "sentir tontura",
            "example": "I feel dizzy when I stand up."
          }
        ],
        "audioText": "The clinic opens at seven."
      },
      {
        "id": "a2-215-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro típico de brasileiro:",
        "answerEn": "I have stomach pain today.",
        "ipa": "/aɪ hæv ˈstʌmək peɪn təˈdeɪ/",
        "translationPt": "Estou com dor de estômago hoje.",
        "explanationPt": "Sintoma usa 'have', não 'am with'.",
        "vocab": [
          {
            "term": "stomach pain",
            "pt": "dor de estômago",
            "example": "Stomach pain after lunch is common."
          }
        ],
        "wrongSentence": "I am with stomach pain today."
      },
      {
        "id": "a2-215-e8",
        "type": "free-writing",
        "promptPt": "Escreva uma mensagem marcando uma consulta e descrevendo sintomas. Use as palavras-chave.",
        "answerEn": "Hello, I would like a medical appointment this week, please. I have a headache, a cough and I feel dizzy in the morning. My health insurance covers your clinic, and I can come on Thursday or Friday. Please tell me the best time. Thank you.",
        "ipa": "/həˈloʊ aɪ wʊd laɪk ə ˈmɛdɪkəl əˈpɔɪntmənt ðɪs wiːk pliːz aɪ hæv ə ˈhɛdeɪk ə kɔːf ænd aɪ fiːl ˈdɪzi ɪn ðə ˈmɔːrnɪŋ maɪ hɛlθ ɪnˈʃʊrəns ˈkʌvərz jʊr ˈklɪnɪk ænd aɪ kæn kʌm ɑːn ˈθɜːrzdeɪ ɔːr ˈfraɪdeɪ pliːz tɛl miː ðə bɛst taɪm θæŋk juː/",
        "translationPt": "Olá, gostaria de uma consulta médica esta semana, por favor. Estou com dor de cabeça, tosse e sinto tontura de manhã. Meu plano de saúde cobre a clínica de vocês, e posso ir na quinta ou na sexta. Por favor, me digam o melhor horário. Obrigado.",
        "explanationPt": "Mensagem completa: pedido, sintomas e disponibilidade.",
        "vocab": [
          {
            "term": "waiting room",
            "pt": "sala de espera",
            "example": "Wait in the waiting room, please."
          }
        ],
        "minWords": 30,
        "keywords": [
          "medical appointment",
          "headache",
          "health insurance"
        ]
      }
    ]
  },
  {
    "id": "a2-216",
    "level": "iniciante",
    "bandId": "A2",
    "chapterId": "iniciante-cap-a2-7",
    "order": 216,
    "icon": "🏁",
    "title": "Checkpoint do capítulo: trabalho e vida prática",
    "xp": 60,
    "durationMin": 10,
    "objectivePt": "Revisar o capítulo: emprego, entrevista, reuniões, banco, compras, consertos e saúde.",
    "grammarGuide": {
      "title": "Revisão: experiência, planos e sintomas",
      "rule": "Experiência: I have worked... Plano marcado: We are meeting... Sintoma: I have a headache.",
      "examples": [
        {
          "en": "I have worked in an office before.",
          "pt": "Já trabalhei em um escritório antes."
        },
        {
          "en": "We are meeting at ten tomorrow.",
          "pt": "Vamos nos reunir às dez amanhã."
        }
      ],
      "brTrap": "Não misture as estruturas: 'I am with headache' e 'I have work' estão errados."
    },
    "exercises": [
      {
        "id": "a2-216-e1",
        "type": "reading",
        "promptPt": "Checkpoint: leia o texto e responda:",
        "answerEn": "Ana sent her resume with a short cover letter.",
        "ipa": "/ˈɑːnə sɛnt hɜːr ˈrɛzəmeɪ wɪð ə ʃɔːrt ˈkʌvər ˈlɛtər/",
        "translationPt": "Ana enviou o currículo com uma carta de apresentação curta.",
        "explanationPt": "Frase principal do texto, no passado.",
        "vocab": [
          {
            "term": "job opening",
            "pt": "vaga de emprego aberta",
            "example": "There is a job opening at the bank."
          },
          {
            "term": "team player",
            "pt": "pessoa que trabalha bem em equipe",
            "example": "I am a team player at work."
          },
          {
            "term": "weekly meeting",
            "pt": "reunião semanal",
            "example": "Our weekly meeting is on Monday."
          }
        ],
        "passage": "Ana found a job opening online and sent her resume with a short cover letter. At the interview, she talked about her work experience and her strong points. Now she has a weekly meeting every Monday, a savings account for emergencies and a medical appointment on Friday to check her health.",
        "questions": [
          {
            "questionPt": "O que a Ana enviou para a vaga?",
            "options": [
              "Currículo e carta de apresentação",
              "Apenas uma foto",
              "Um formulário em papel"
            ],
            "correctIndex": 0
          },
          {
            "questionPt": "Quando é a reunião semanal dela?",
            "options": [
              "Sexta",
              "Segunda",
              "Todo dia"
            ],
            "correctIndex": 1
          }
        ]
      },
      {
        "id": "a2-216-e2",
        "type": "multiple-choice",
        "promptPt": "Qual frase está correta?",
        "answerEn": "I have worked with Excel for two years.",
        "ipa": "/aɪ hæv wɜːrkt wɪð ɪkˈsɛl fɔːr tuː jɪrz/",
        "translationPt": "Trabalho com Excel há dois anos.",
        "explanationPt": "Experiência com present perfect.",
        "vocab": [
          {
            "term": "savings account",
            "pt": "conta poupança",
            "example": "A savings account pays interest."
          },
          {
            "term": "wrong size",
            "pt": "tamanho errado",
            "example": "These shoes are the wrong size."
          }
        ],
        "options": [
          "I have work with Excel.",
          "I am with Excel experience.",
          "I have worked with Excel for two years.",
          "I worked Excel tomorrow."
        ],
        "correctIndex": 2
      },
      {
        "id": "a2-216-e3",
        "type": "fill-blank",
        "promptPt": "Complete o sintoma corretamente:",
        "answerEn": "I have a headache today.",
        "ipa": "/aɪ hæv ə ˈhɛdeɪk təˈdeɪ/",
        "translationPt": "Estou com dor de cabeça hoje.",
        "explanationPt": "Sintoma com 'have'.",
        "vocab": [
          {
            "term": "plumber",
            "pt": "encanador",
            "example": "Call a plumber for the leak."
          },
          {
            "term": "headache",
            "pt": "dor de cabeça",
            "example": "I have had a headache since this morning."
          }
        ],
        "template": "I ___ a headache today.",
        "options": [
          "have",
          "am with",
          "has",
          "am have"
        ],
        "correctIndex": 0
      },
      {
        "id": "a2-216-e4",
        "type": "word-bank",
        "promptPt": "Monte a frase: 'Posso deixar um recado para a Ana?'",
        "answerEn": "Can I leave a message for Ana?",
        "ipa": "/kæn aɪ liːv ə ˈmɛsɪdʒ fɔːr ˈɑːnə/",
        "translationPt": "Posso deixar um recado para a Ana?",
        "explanationPt": "Fórmula de recado revisada.",
        "vocab": [
          {
            "term": "work experience",
            "pt": "experiência de trabalho",
            "example": "Work experience helps your application."
          },
          {
            "term": "strong points",
            "pt": "pontos fortes",
            "example": "My strong points are focus and patience."
          }
        ],
        "words": [
          "leave",
          "Can",
          "message",
          "a",
          "for",
          "I",
          "Ana?",
          "yesterday",
          "called"
        ]
      },
      {
        "id": "a2-216-e5",
        "type": "listening",
        "promptPt": "Ouça e repita a frase do banco:",
        "answerEn": "Check your account balance online.",
        "ipa": "/tʃɛk jʊr əˈkaʊnt ˈbæləns ˌɑːnˈlaɪn/",
        "translationPt": "Confira o saldo da sua conta online.",
        "explanationPt": "Revisão de banco e dinheiro.",
        "vocab": [
          {
            "term": "leave a message",
            "pt": "deixar um recado",
            "example": "Can I leave a message for Ana?"
          },
          {
            "term": "account balance",
            "pt": "saldo da conta",
            "example": "Check your account balance online."
          }
        ],
        "audioText": "Check your account balance online."
      },
      {
        "id": "a2-216-e6",
        "type": "dictation",
        "promptPt": "Ouça e escreva a frase em inglês:",
        "answerEn": "The shoes are the wrong size.",
        "ipa": "/ðə ʃuːz ɑːr ðə rɔːŋ saɪz/",
        "translationPt": "Os sapatos estão no tamanho errado.",
        "explanationPt": "Revisão de compras online.",
        "vocab": [
          {
            "term": "money back",
            "pt": "dinheiro de volta / reembolso",
            "example": "I want my money back, please."
          },
          {
            "term": "power outage",
            "pt": "queda de energia / apagão",
            "example": "The power outage lasted two hours."
          }
        ],
        "audioText": "The shoes are the wrong size."
      },
      {
        "id": "a2-216-e7",
        "type": "error-hunt",
        "promptPt": "Corrija o erro:",
        "answerEn": "I agree with the meeting agenda.",
        "ipa": "/aɪ əˈɡriː wɪð ðə ˈmiːtɪŋ əˈdʒɛndə/",
        "translationPt": "Concordo com a pauta da reunião.",
        "explanationPt": "'Agree' é verbo, sem 'am'.",
        "vocab": [
          {
            "term": "medical appointment",
            "pt": "consulta médica",
            "example": "I have a medical appointment tomorrow."
          }
        ],
        "wrongSentence": "I am agree with the agenda."
      },
      {
        "id": "a2-216-e8",
        "type": "open-speaking",
        "promptPt": "Conte-me sobre seu trabalho ou estudos e seus planos.",
        "answerEn": "I have work experience in an office and I am studying technology now. My strong points are focus and organization, and I am a team player. Next year, I want a better job, a savings account with more money and time to take care of my health.",
        "ipa": "/aɪ hæv wɜːrk ɪkˈspɪriəns ɪn ən ˈɔːfɪs ænd aɪ æm ˈstʌdiɪŋ tɛkˈnɑːlədʒi naʊ maɪ strɔːŋ pɔɪnts ɑːr ˈfoʊkəs ænd ˌɔːrɡənəˈzeɪʃən ænd aɪ æm ə tiːm ˈpleɪər nɛkst jɪr aɪ wɑːnt ə ˈbɛtər dʒɑːb ə ˈseɪvɪŋz əˈkaʊnt wɪð mɔːr ˈmʌni ænd taɪm tuː teɪk kɛr ʌv maɪ hɛlθ/",
        "translationPt": "Tenho experiência de trabalho em escritório e estou estudando tecnologia agora. Meus pontos fortes são foco e organização, e trabalho bem em equipe. No ano que vem, quero um emprego melhor, uma conta poupança com mais dinheiro e tempo para cuidar da minha saúde.",
        "explanationPt": "Checkpoint: experiência, qualidades e planos juntos.",
        "vocab": [
          {
            "term": "cover letter",
            "pt": "carta de apresentação",
            "example": "Write a short cover letter."
          }
        ],
        "questionEn": "Tell me about your work or studies and your plans.",
        "questionPt": "Conte-me sobre seu trabalho ou estudos e seus planos.",
        "minWords": 25,
        "keywords": [
          "work experience",
          "strong points",
          "savings account"
        ]
      }
    ],
    "isCheckpoint": true
  }
];
