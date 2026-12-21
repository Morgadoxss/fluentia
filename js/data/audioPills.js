/**
 * Pílulas Diárias de Áudio (1 minuto · micro-learning para situações reais).
 * 7 pílulas de Inglês + 7 pílulas de Espanhol com diálogo curto, legenda sob demanda,
 * dica rápida e mini-quiz de 2 perguntas (+25 XP).
 */

export const AUDIO_PILLS = {
  en: [
    {
      id: 'pill-en-cafe',
      lang: 'en',
      level: 'iniciante',
      icon: '☕',
      title: 'Café & Pedido Rápido',
      durationSec: 60,
      scenarioTag: 'Dia a dia',
      tipPt: 'Em vez de "I want", nativos suavizam pedidos usando "Can I grab..." ou "Could I get...".',
      lines: [
        { speaker: 'Barista', en: 'Hey there! What can I get started for you today?', pt: 'E aí! O que posso preparar para você hoje?' },
        { speaker: 'Você', en: 'Hi! Can I grab an iced latte with oat milk, please?', pt: 'Oi! Posso pegar um latte gelado com leite de aveia, por favor?' },
        { speaker: 'Barista', en: 'Sure thing. Would you like that for here or to go?', pt: 'Claro. Vai ser para tomar aqui ou para viagem?' },
        { speaker: 'Você', en: 'To go, please. Also, can I tap my card?', pt: 'Para viagem, por favor. Também posso pagar por aproximação?' },
        { speaker: 'Barista', en: 'Yep, right on the reader! Have a great morning.', pt: 'Sim, direto no leitor! Tenha uma ótima manhã.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "to go" no diálogo?',
          options: ['Para viagem (levar)', 'Para tomar no local', 'Com mais gelo', 'Sem açúcar'],
          correctIndex: 0,
          explanationPt: 'Nos EUA, "for here or to go?" equivale a "para aqui ou para viagem?".',
        },
        {
          promptPt: 'Qual frase é mais natural para pedir por aproximação?',
          options: ['Can I touch my card?', 'Can I tap my card?', 'Can I push my card?', 'Can I close my card?'],
          correctIndex: 1,
          explanationPt: '"Tap" é o verbo usado para aproximar cartão ou celular na maquininha.',
        },
      ],
    },
    {
      id: 'pill-en-airport',
      lang: 'en',
      level: 'iniciante',
      icon: '✈️',
      title: 'Aeroporto & Conexão',
      durationSec: 60,
      scenarioTag: 'Viagem',
      tipPt: 'Não diga "I lost my flight" — em inglês você "misses" um voo: "I missed my flight".',
      lines: [
        { speaker: 'Atendente', en: 'Good afternoon. May I see your passport and boarding pass?', pt: 'Boa tarde. Posso ver seu passaporte e cartão de embarque?' },
        { speaker: 'Você', en: 'Here you go. Is my connecting flight still on time?', pt: 'Aqui está. Meu voo de conexão ainda está no horário?' },
        { speaker: 'Atendente', en: 'It is slightly delayed, leaving from gate B12.', pt: 'Está levemente atrasado, saindo do portão B12.' },
        { speaker: 'Você', en: 'Thanks! Do I need to pick up my checked bag there?', pt: 'Obrigado! Preciso retirar minha mala despachada lá?' },
        { speaker: 'Atendente', en: 'No, your luggage goes straight through to your final destination.', pt: 'Não, sua bagagem vai direto até o destino final.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "slightly delayed"?',
          options: ['Cancelado', 'Adiantado', 'Levemente atrasado', 'Embarque encerrado'],
          correctIndex: 2,
          explanationPt: '"Slightly" significa levemente e "delayed" quer dizer atrasado.',
        },
        {
          promptPt: 'Como falar "mala despachada"?',
          options: ['Carry-on bag', 'Checked bag', 'Lost bag', 'Gate bag'],
          correctIndex: 1,
          explanationPt: '"Checked bag" é a mala despachada; "carry-on" é a bagagem de mão.',
        },
      ],
    },
    {
      id: 'pill-en-standup',
      lang: 'en',
      level: 'intermediario',
      icon: '🧑‍💻',
      title: 'Daily Standup em Tech',
      durationSec: 60,
      scenarioTag: 'Trabalho',
      tipPt: 'Em dailies americanas, vá direto ao ponto: ontem, hoje e bloqueios ("no blockers").',
      lines: [
        { speaker: 'Lead', en: 'Morning everyone! Want to kick us off with your update?', pt: 'Bom dia, pessoal! Quer começar com sua atualização?' },
        { speaker: 'Você', en: 'Sure. Yesterday I wrapped up the login fix and opened the PR.', pt: 'Claro. Ontem finalizei a correção do login e abri o PR.' },
        { speaker: 'Você', en: 'Today I will focus on the checkout API integration.', pt: 'Hoje vou focar na integração da API de checkout.' },
        { speaker: 'Lead', en: 'Awesome. Any blockers holding you back?', pt: 'Excelente. Algum impedimento segurando você?' },
        { speaker: 'Você', en: 'Just waiting on staging credentials, then I am good to go.', pt: 'Só aguardando as credenciais de homologação, depois estou pronto.' },
      ],
      quiz: [
        {
          promptPt: 'O que quer dizer "wrapped up" no contexto da reunião?',
          options: ['Empacotei um presente', 'Finalizei / concluí', 'Adiei para amanhã', 'Rejeitei o código'],
          correctIndex: 1,
          explanationPt: '"Wrap up" é um phrasal verb muito comum para finalizar uma tarefa ou reunião.',
        },
        {
          promptPt: 'O que significa "Any blockers"?',
          options: ['Alguma dúvida sobre férias?', 'Algum impedimento travando a tarefa?', 'Algum bug resolvido?', 'Alguém quer café?'],
          correctIndex: 1,
          explanationPt: '"Blocker" é qualquer dependência ou problema que trava o progresso.',
        },
      ],
    },
    {
      id: 'pill-en-interview',
      lang: 'en',
      level: 'intermediario',
      icon: '💼',
      title: 'Entrevista em 60 Segundos',
      durationSec: 60,
      scenarioTag: 'Carreira',
      tipPt: 'Evite "I have experience with do..." — depois de preposição ("with", "in"), use -ING.',
      lines: [
        { speaker: 'Recrutadora', en: 'So, tell me a bit about your background.', pt: 'Então, me conte um pouco sobre sua trajetória.' },
        { speaker: 'Você', en: 'I have focused on building fast, reliable web apps for the past three years.', pt: 'Tenho focado em criar aplicações web rápidas e confiáveis nos últimos três anos.' },
        { speaker: 'Recrutadora', en: 'Nice! What kind of challenge excites you most?', pt: 'Legal! Que tipo de desafio mais te motiva?' },
        { speaker: 'Você', en: 'I love turning messy problems into clean, measurable results.', pt: 'Adoro transformar problemas confusos em resultados limpos e mensuráveis.' },
        { speaker: 'Recrutadora', en: 'That is exactly the mindset our team is looking for.', pt: 'Essa é exatamente a mentalidade que nosso time procura.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "background" numa entrevista?',
          options: ['Papel de parede', 'Trajetória / experiência', 'Salário desejado', 'Endereço residencial'],
          correctIndex: 1,
          explanationPt: 'Em entrevistas, "background" resume sua experiência profissional e formação.',
        },
        {
          promptPt: 'Qual construção está gramaticalmente correta?',
          options: ['focused on build', 'focused on building', 'focused in build', 'focused to building'],
          correctIndex: 1,
          explanationPt: 'O verbo "focus" pede "on" + gerúndio ("building").',
        },
      ],
    },
    {
      id: 'pill-en-hotel',
      lang: 'en',
      level: 'intermediario',
      icon: '🏨',
      title: 'Hotel & Check-in',
      durationSec: 60,
      scenarioTag: 'Viagem',
      tipPt: 'Para pedir algo quebrado sem soar grosso, abra com "I hate to bother you, but...".',
      lines: [
        { speaker: 'Você', en: 'Hi, I have a reservation under the name Sousa.', pt: 'Oi, tenho uma reserva no nome Sousa.' },
        { speaker: 'Recepção', en: 'Welcome! You are all set in room 408 on the fourth floor.', pt: 'Bem-vindo! Tudo certo para o quarto 408 no quarto andar.' },
        { speaker: 'Você', en: 'Thank you. What time does breakfast end?', pt: 'Obrigado. Que horas termina o café da manhã?' },
        { speaker: 'Recepção', en: 'It runs until ten AM, and Wi-Fi is included.', pt: 'Vai até às 10h e o Wi-Fi está incluído.' },
        { speaker: 'Você', en: 'Perfect! Is late checkout possible on Sunday?', pt: 'Perfeito! É possível fazer check-out tardio no domingo?' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "You are all set"?',
          options: ['Seu quarto foi cancelado', 'Está tudo pronto / resolvido', 'Falta pagar uma taxa', 'Volte mais tarde'],
          correctIndex: 1,
          explanationPt: '"All set" é uma das expressões mais usadas nos EUA para dizer "tudo certo".',
        },
        {
          promptPt: 'Qual expressão indica "reserva no meu nome"?',
          options: ['reservation in my call', 'reservation under my name', 'reservation above my name', 'reservation from name'],
          correctIndex: 1,
          explanationPt: 'Em inglês, reservas ficam "under" o nome da pessoa.',
        },
      ],
    },
    {
      id: 'pill-en-restaurant',
      lang: 'en',
      level: 'avancado',
      icon: '🍽️',
      title: 'Restaurante & Gorjeta',
      durationSec: 60,
      scenarioTag: 'Social',
      tipPt: 'Nos EUA, a conta é "check" (UK: "bill") e dividir a conta é "split the check".',
      lines: [
        { speaker: 'Garçom', en: 'How is everything tasting over here?', pt: 'Como está tudo por aqui?' },
        { speaker: 'Você', en: 'Honestly, the pasta is incredible. Could we get some extra water?', pt: 'Sinceramente, a massa está incrível. Poderia trazer mais água?' },
        { speaker: 'Garçom', en: 'Right away! Save room for dessert?', pt: 'Já trago! Guardaram espaço para a sobremesa?' },
        { speaker: 'Você', en: 'We are stuffed, thanks! Could we split the check two ways?', pt: 'Estamos cheios, obrigado! Podemos dividir a conta em dois?' },
        { speaker: 'Garçom', en: 'Of course, I will bring both receipts right back.', pt: 'Claro, já volto com os dois comprovantes.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "We are stuffed"?',
          options: ['Estamos atrasados', 'Estamos cheios / satisfeitos', 'Estamos bravos', 'Estamos confusos'],
          correctIndex: 1,
          explanationPt: '"Stuffed" é gíria natural para dizer que comeu muito.',
        },
        {
          promptPt: 'Como dizer "dividir a conta em dois"?',
          options: ['cut the money two', 'split the check two ways', 'divide the tip', 'break the table'],
          correctIndex: 1,
          explanationPt: '"Split the check two ways" é a frase exata usada por nativos.',
        },
      ],
    },
    {
      id: 'pill-en-slang',
      lang: 'en',
      level: 'nativo',
      icon: '🔥',
      title: 'Reações & Gírias de Rua',
      durationSec: 60,
      scenarioTag: 'Nativo+',
      tipPt: 'Em fala rápida, "fair enough" valida o argumento do outro sem precisar concordar 100%.',
      lines: [
        { speaker: 'Amigo', en: 'Long story short, my laptop died right before the demo.', pt: 'Resumindo, meu notebook morreu bem antes da demo.' },
        { speaker: 'Você', en: 'No way! How did you pull that off?', pt: 'Não acredito! Como você conseguiu dar conta?' },
        { speaker: 'Amigo', en: 'I borrowed a spare one and winged the whole presentation.', pt: 'Peguei um reserva emprestado e improvisei a apresentação inteira.' },
        { speaker: 'Você', en: 'Honestly, fair enough. That sounds super stressful.', pt: 'Sinceramente, justo. Isso parece bem estressante.' },
        { speaker: 'Amigo', en: 'Tell me about it! Drinks are on me tonight.', pt: 'Nem me fale! As bebidas são por minha conta hoje.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "winged it / winged the presentation"?',
          options: ['Cancelou tudo', 'Improvisou na hora sem roteiro', 'Decorou palavra por palavra', 'Gravou antes'],
          correctIndex: 1,
          explanationPt: '"Wing it" significa improvisar na hora e se virar bem.',
        },
        {
          promptPt: 'O que quer dizer "Drinks are on me"?',
          options: ['Derrubei bebida em mim', 'Eu pago as bebidas', 'Cada um paga a sua', 'Não tem bebida'],
          correctIndex: 1,
          explanationPt: '"It is on me" quer dizer "deixa comigo, eu pago".',
        },
      ],
    },
  ],
  es: [
    {
      id: 'pill-es-cafe',
      lang: 'es',
      level: 'iniciante',
      icon: '☕',
      title: 'Café & Tapas em Madri',
      durationSec: 60,
      scenarioTag: 'Dia a dia',
      tipPt: 'Lembre-se: "propina" em espanhol é gorjeta, nunca suborno! E "café con leche" é bem direto.',
      lines: [
        { speaker: 'Camarero', en: '¡Hola! ¿Qué te pongo hoy?', pt: 'Oi! O que eu te sirvo hoje?' },
        { speaker: 'Você', en: 'Buenos días, me pones un café con leche y una tostada, por favor.', pt: 'Bom dia, me vê um café com leite e uma torrada, por favor.' },
        { speaker: 'Camarero', en: '¿Lo quieres para tomar aquí o para llevar?', pt: 'Quer para tomar aqui ou para levar?' },
        { speaker: 'Você', en: 'Para tomar aquí. ¿Se puede pagar con tarjeta?', pt: 'Para tomar aqui. Dá para pagar com cartão?' },
        { speaker: 'Camarero', en: '¡Claro! En un minuto te lo acerco.', pt: 'Claro! Em um minuto te levo.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "¿Qué te pongo?" na Espanha?',
          options: ['Onde você mora?', 'O que eu te sirvo / trago?', 'Você está com pressa?', 'Qual seu nome?'],
          correctIndex: 1,
          explanationPt: 'É a forma mais comum na Espanha para anotar pedido em cafés e bares.',
        },
        {
          promptPt: 'Como dizer "para viagem" em espanhol?',
          options: ['para salir', 'para viaje', 'para llevar', 'para correr'],
          correctIndex: 2,
          explanationPt: '"Para llevar" é padrão tanto na Espanha quanto na América Latina.',
        },
      ],
    },
    {
      id: 'pill-es-airport',
      lang: 'es',
      level: 'iniciante',
      icon: '✈️',
      title: 'Aeroporto & Imigração',
      durationSec: 60,
      scenarioTag: 'Viagem',
      tipPt: 'Cuidado: "vuelo" tem som suave de B em espanhol e "equipaje" é masculino (el equipaje).',
      lines: [
        { speaker: 'Agente', en: 'Buenas tardes, ¿cuál es el motivo de su viaje?', pt: 'Boa tarde, qual é o motivo da sua viagem?' },
        { speaker: 'Você', en: 'Vengo de turismo por diez días.', pt: 'Venho a turismo por dez dias.' },
        { speaker: 'Agente', en: '¿Tiene billete de regreso y reserva de hotel?', pt: 'Tem passagem de volta e reserva de hotel?' },
        { speaker: 'Você', en: 'Sí, aquí tengo todo impreso en mi carpeta.', pt: 'Sim, aqui tenho tudo impresso na minha pasta.' },
        { speaker: 'Agente', en: 'Perfecto, bienvenido y disfrute su estancia.', pt: 'Perfeito, bem-vindo e aproveite sua estadia.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "carpeta" em espanhol?',
          options: ['Tapete (carpet)', 'Pasta de documentos', 'Mala grande', 'Carteira'],
          correctIndex: 1,
          explanationPt: 'Falso cognato duplo: "carpeta" é pasta de documentos, não carpete.',
        },
        {
          promptPt: 'O que significa "estancia"?',
          options: ['Estação de trem', 'Estadia', 'Distância', 'Horário'],
          correctIndex: 1,
          explanationPt: '"Estancia" indica o período hospedado em um lugar.',
        },
      ],
    },
    {
      id: 'pill-es-meeting',
      lang: 'es',
      level: 'intermediario',
      icon: '🧑‍💻',
      title: 'Reunião Remota em Espanhol',
      durationSec: 60,
      scenarioTag: 'Trabalho',
      tipPt: 'Em vez de "empezar a fazer", use "empezar a hacer" — e "compartir pantalla" para tela.',
      lines: [
        { speaker: 'Colega', en: '¿Me escuchan bien? Voy a compartir mi pantalla.', pt: 'Estão me ouvindo bem? Vou compartilhar minha tela.' },
        { speaker: 'Você', en: 'Sí, se ve perfecto. Ayer cerramos la primera etapa del proyecto.', pt: 'Sim, dá para ver perfeito. Ontem fechamos a primeira etapa do projeto.' },
        { speaker: 'Colega', en: '¡Qué buena noticia! ¿Tenemos algún bloqueo esta semana?', pt: 'Que boa notícia! Temos algum bloqueio esta semana?' },
        { speaker: 'Você', en: 'Solo estamos esperando la aprobación del cliente.', pt: 'Só estamos esperando a aprovação do cliente.' },
        { speaker: 'Colega', en: 'Vale, les mando el resumen por correo al terminar.', pt: 'Beleza, mando o resumo por e-mail ao terminar.' },
      ],
      quiz: [
        {
          promptPt: 'Como se diz "compartilhar tela" em espanhol?',
          options: ['dividir tela', 'compartir pantalla', 'abrir ventana', 'pasar correo'],
          correctIndex: 1,
          explanationPt: '"Pantalla" significa tela de computador/celular.',
        },
        {
          promptPt: 'O que significa "correo"?',
          options: ['Correia', 'E-mail / correio', 'Corredor', 'Cartão'],
          correctIndex: 1,
          explanationPt: 'No trabalho, "por correo" significa por e-mail.',
        },
      ],
    },
    {
      id: 'pill-es-interview',
      lang: 'es',
      level: 'intermediario',
      icon: '💼',
      title: 'Entrevista Rápida (60s)',
      durationSec: 60,
      scenarioTag: 'Carreira',
      tipPt: 'Evite dizer "éxito" com sentido errado: "éxito" = sucesso, "suceso" = acontecimento!',
      lines: [
        { speaker: 'Entrevistadora', en: 'Cuéntame brevemente sobre tu experiencia reciente.', pt: 'Me conte brevemente sobre sua experiência recente.' },
        { speaker: 'Você', en: 'Trabajo con datos y desarrollo web desde hace tres años.', pt: 'Trabalho com dados e desenvolvimento web há três anos.' },
        { speaker: 'Entrevistadora', en: '¿Qué logro te da más orgullo?', pt: 'Qual conquista te dá mais orgulho?' },
        { speaker: 'Você', en: 'Automatizamos un informe y ahorramos diez horas semanales.', pt: 'Automatizamos um relatório e economizamos dez horas semanais.' },
        { speaker: 'Entrevistadora', en: 'Eso aporta mucho valor a nuestro equipo.', pt: 'Isso agrega muito valor à nossa equipe.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "ahorramos diez horas"?',
          options: ['Perdemos dez horas', 'Economizamos dez horas', 'Atrasamos dez horas', 'Somamos dez horas'],
          correctIndex: 1,
          explanationPt: '"Ahorrar" significa economizar tempo ou dinheiro.',
        },
        {
          promptPt: 'Qual palavra significa "relatório"?',
          options: ['relato', 'informe', 'nota', 'libro'],
          correctIndex: 1,
          explanationPt: '"Informe" é o termo profissional padrão para relatório.',
        },
      ],
    },
    {
      id: 'pill-es-hotel',
      lang: 'es',
      level: 'intermediario',
      icon: '🏨',
      title: 'Hotel & Reclamação Educada',
      durationSec: 60,
      scenarioTag: 'Viagem',
      tipPt: 'Para dizer que algo não funciona, use "no funciona" ou "no anda" (bem comum na Argentina).',
      lines: [
        { speaker: 'Você', en: 'Disculpe, el aire acondicionado de mi habitación no funciona.', pt: 'Com licença, o ar-condicionado do meu quarto não funciona.' },
        { speaker: 'Recepção', en: 'Lo siento mucho. ¿Me indica su número de habitación?', pt: 'Sinto muito. Pode me dizer o número do seu quarto?' },
        { speaker: 'Você', en: 'Es la trescientos doce. ¿Pueden enviar a mantenimiento?', pt: 'É o 312. Podem enviar a manutenção?' },
        { speaker: 'Recepção', en: 'Ahora mismo suben, y si prefiere lo cambiamos de cuarto.', pt: 'Agora mesmo sobem, e se preferir trocamos você de quarto.' },
        { speaker: 'Você', en: 'Muchas gracias por la rápida solución.', pt: 'Muito obrigado pela solução rápida.' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "habitación"?',
          options: ['Hábito', 'Quarto de hotel / cômodo', 'Portaria', 'Garagem'],
          correctIndex: 1,
          explanationPt: 'Em hotéis, "habitación" ou "cuarto" significam quarto.',
        },
        {
          promptPt: 'O que quer dizer "Lo siento mucho"?',
          options: ['Sinto sua falta', 'Sinto muito / desculpe', 'Estou com calor', 'Estou sentado'],
          correctIndex: 1,
          explanationPt: 'É a forma educada padrão de pedir desculpas em espanhol.',
        },
      ],
    },
    {
      id: 'pill-es-directions',
      lang: 'es',
      level: 'avancado',
      icon: '🗺️',
      title: 'Pedindo Conta & Direções',
      durationSec: 60,
      scenarioTag: 'Social',
      tipPt: '"Largo" em espanhol significa COMPRIDO (não largo!). Para largo se diz "ancho".',
      lines: [
        { speaker: 'Você', en: 'Perdón, ¿me podría decir cómo llegar a la estación de metro?', pt: 'Desculpa, poderia me dizer como chegar à estação de metrô?' },
        { speaker: 'Local', en: 'Sigue todo recto dos cuadras y gira a la izquierda.', pt: 'Siga reto por duas quadras e vire à esquerda.' },
        { speaker: 'Você', en: '¿Queda muy lejos caminando desde aquí?', pt: 'Fica muito longe caminhando daqui?' },
        { speaker: 'Local', en: 'Qué va, en cinco minutos llegas sin problema.', pt: 'Imagina, em cinco minutos você chega sem problema.' },
        { speaker: 'Você', en: '¡Genial, mil gracias y buen día!', pt: 'Ótimo, muito obrigado e bom dia!' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "Sigue todo recto"?',
          options: ['Volte para trás', 'Siga em frente / reto', 'Atravesse a praça', 'Pegue o ônibus'],
          correctIndex: 1,
          explanationPt: '"Todo recto" (ES) ou "derecho" (LATAM) significam siga em frente.',
        },
        {
          promptPt: 'O que quer dizer "Qué va"?',
          options: ['Onde você vai?', 'Imagina / que nada!', 'Pode ir embora', 'Que horas são?'],
          correctIndex: 1,
          explanationPt: 'Expressão super natural na Espanha para discordar de leve ("que nada!").',
        },
      ],
    },
    {
      id: 'pill-es-slang',
      lang: 'es',
      level: 'nativo',
      icon: '🔥',
      title: 'Gírias Reais (ES & LATAM)',
      durationSec: 60,
      scenarioTag: 'Nativo+',
      tipPt: 'O mesmo sentido de "legal!" muda por país: "guay" (ES), "chido" (MX), "bárbaro" (AR), "chévere" (CO).',
      lines: [
        { speaker: 'Espanha', en: '¡Qué pasada de concierto, tío! Lo pasé genial.', pt: 'Que show incrível, cara! Eu me diverti demais.' },
        { speaker: 'México', en: '¡No manches, qué padre estuvo el plan de ayer!', pt: 'Não acredito, que massa foi o rolê de ontem!' },
        { speaker: 'Argentina', en: 'Che, estuvo bárbaro, ¡tenemos que repetirlo!', pt: 'Ei, foi sensacional, temos que repetir!' },
        { speaker: 'Você', en: 'Sin duda, me encantó conocer tantos modismos distintos.', pt: 'Sem dúvida, adorei conhecer tantas expressões diferentes.' },
        { speaker: 'Todos', en: '¡Pues claro, hablando se entiende la gente!', pt: 'Com certeza, conversando a gente se entende!' },
      ],
      quiz: [
        {
          promptPt: 'O que significa "¡No manches!" no México?',
          options: ['Não suje a camisa', 'Não acredito / que isso!', 'Vem comigo', 'Obrigado'],
          correctIndex: 1,
          explanationPt: 'Expressão coloquial leve de surpresa muito usada no México.',
        },
        {
          promptPt: 'Qual expressão significa "tradução livre: show incrível" na Espanha?',
          options: ['qué pena', 'qué pasada', 'qué largo', 'qué vaso'],
          correctIndex: 1,
          explanationPt: '"¡Qué pasada!" expressa admiração forte na Espanha.',
        },
      ],
    },
  ],
};

export function getAudioPills(lang = 'en') {
  return lang === 'es' ? AUDIO_PILLS.es : AUDIO_PILLS.en;
}

export function getDailyPill(lang = 'en') {
  const list = getAudioPills(lang);
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  return list[dayOfYear % list.length];
}
