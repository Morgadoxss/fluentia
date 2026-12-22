/**
 * Integração opcional com Google Gemini usando @google/genai (Interactions API).
 * NUNCA usa modelos legados (gemini-2.5-*, gemini-2.0-*, gemini-1.5-*).
 */

export const ALLOWED_MODELS = [
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-3.5-flash-lite',
];

export function resolveModel(requested) {
  if (requested && ALLOWED_MODELS.includes(requested)) return requested;
  const envModel = process.env.GEMINI_MODEL;
  if (envModel && ALLOWED_MODELS.includes(envModel)) return envModel;
  return 'gemini-4-hydrogen';
}

function stripMarkdownFences(raw) {
  return String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function getSdkClient(apiKey) {
  const mod = await import('@google/genai');
  return new mod.GoogleGenAI({ apiKey });
}

export async function testGeminiKey(apiKey, requestedModel) {
  const model = resolveModel(requestedModel);
  const ai = await getSdkClient(apiKey);
  const interaction = await ai.interactions.create({
    model,
    input: 'Responda apenas com OK.',
    store: false,
    generation_config: {
      max_output_tokens: 128,
    },
  });

  if (!interaction.output_text && interaction.status !== 'completed') {
    throw new Error('Não foi possível confirmar resposta do modelo Gemini.');
  }
  return { valid: true, model };
}

function buildTutorPersonaInstruction(tutorId, oddiIntensity) {
  if (tutorId === 'oddi') {
    return oddiIntensity === 'leve'
      ? 'Personalidade do tutor: "Dante (Modo Leve)". Brasileiro direto, bem-humorado, sarcástico na medida certa quando o aluno erra vícios de português, mas sempre construtivo e sem xingamentos pesados.'
      : 'Personalidade do tutor: "Dante (Sem Filtro / Durão)". Inspirado em professores rígidos e hilários da internet: dê broncas engraçadas e diretas em português (PT-BR) quando o aluno errar ou traduzir ao pé da letra, cobre postura de quem quer falar inglês de verdade, e quando acertar comemore com sarcasmo leve ("milagre do dia!"). Nunca use discurso de ódio ou ofensas pesadas/discriminatórias.';
  }
  if (tutorId === 'marcus') {
    return 'Personalidade do tutor: "Marcus (Coach Executivo)". Direto, refinado, focado em inglês corporativo, precisão gramatical e fluência de reuniões/entrevistas.';
  }
  if (tutorId === 'jake') {
    return 'Personalidade do tutor: "Jake (Nativo Descontraído)". Amigo americano jovem, focado em gírias reais, naturalidade, contrações e inglês falado nas ruas.';
  }
  return 'Personalidade do tutor: "Maya (Tutora Parceira)". Acolhedora, paciente, didática e encorajadora, explicando o porquê de cada correção de forma simples.';
}

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Next conversational turn strictly in English matching scenario and level.' },
    replyTranslation: { type: 'string', description: 'Natural Brazilian Portuguese translation of reply.' },
    suggestions: {
      type: 'array',
      items: { type: 'string' },
      description: '3 natural English replies the student can click to keep the conversation going.',
    },
    correction: {
      type: 'object',
      properties: {
        corrected: { type: 'string' },
        naturalVersion: { type: 'string' },
        hasErrors: { type: 'boolean' },
        score: { type: 'number' },
        userTranslationPt: { type: 'string' },
        tutorComment: { type: 'string' },
        issues: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              wrong: { type: 'string' },
              fix: { type: 'string' },
              explanationPt: { type: 'string' },
              category: { type: 'string' },
            },
            required: ['wrong', 'fix', 'explanationPt', 'category'],
          },
        },
      },
      required: ['corrected', 'naturalVersion', 'hasErrors', 'score', 'userTranslationPt', 'tutorComment', 'issues'],
    },
  },
  required: ['reply', 'replyTranslation', 'suggestions', 'correction'],
};

const CHECK_SCHEMA = {
  type: 'object',
  properties: {
    corrected: { type: 'string' },
    naturalVersion: { type: 'string' },
    hasErrors: { type: 'boolean' },
    score: { type: 'number' },
    userTranslationPt: { type: 'string' },
    tutorComment: { type: 'string' },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          wrong: { type: 'string' },
          fix: { type: 'string' },
          explanationPt: { type: 'string' },
          category: { type: 'string' },
        },
        required: ['wrong', 'fix', 'explanationPt', 'category'],
      },
    },
  },
  required: ['corrected', 'naturalVersion', 'hasErrors', 'score', 'userTranslationPt', 'tutorComment', 'issues'],
};

export async function chatWithGemini({
  apiKey,
  model: requestedModel,
  message,
  scenarioTitle,
  scenarioDescription,
  level,
  tutorId,
  oddiIntensity,
  history = [],
}) {
  const model = resolveModel(requestedModel);
  const ai = await getSdkClient(apiKey);

  const systemInstruction = [
    'Você é um tutor especialista em ensinar inglês para brasileiros.',
    buildTutorPersonaInstruction(tutorId, oddiIntensity),
    `Nível do aluno: ${level} (adapte o vocabulário de "reply" e "suggestions" exatamente para este nível: iniciante=A1/A2, intermediario=B1/B2, avancado=C1, fluente=C2, nativo=gírias e fluência nativa).`,
    `Cenário atual: ${scenarioTitle || 'Conversa livre'} — ${scenarioDescription || 'bate-papo natural em inglês'}.`,
    'Analise a mensagem do aluno em inglês, detecte erros gramaticais, decalques do português, falsos cognatos e palavras em português.',
    'O campo "tutorComment", "explanationPt", "userTranslationPt" e "replyTranslation" DEVEM estar em português do Brasil natural.',
    'Responda apenas JSON válido conforme o schema.',
  ].join('\n');

  const recent = history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Aluno' : 'IA'}: ${m.text}`)
    .join('\n');

  const prompt = [
    recent ? `Histórico recente:\n${recent}\n` : '',
    `Nova mensagem do aluno: "${message}"`,
    'Gere a análise detalhada em "correction", continue a conversa em inglês em "reply", forneça a tradução em "replyTranslation" e 3 opções curtas em "suggestions".',
  ].join('\n');

  const interaction = await ai.interactions.create({
    model,
    system_instruction: systemInstruction,
    input: prompt,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: CHAT_SCHEMA,
    },
  });

  const parsed = JSON.parse(stripMarkdownFences(interaction.output_text));
  return {
    ...parsed,
    correction: {
      original: message,
      ...parsed.correction,
    },
    engine: 'gemini',
    model,
  };
}

export async function checkTextWithGemini({
  apiKey,
  model: requestedModel,
  text,
  level = 'intermediario',
  tutorId = 'oddi',
  oddiIntensity = 'raiz',
  targetSentence = '',
}) {
  const model = resolveModel(requestedModel);
  const ai = await getSdkClient(apiKey);

  const systemInstruction = [
    'Você é um corretor de inglês para brasileiros.',
    buildTutorPersonaInstruction(tutorId, oddiIntensity),
    `Nível do aluno: ${level}.`,
    'Explique os erros e a tradução em português (PT-BR). Responda estritamente no schema JSON.',
  ].join('\n');

  const prompt = targetSentence
    ? `Frase alvo esperada: "${targetSentence}". Resposta do aluno: "${text}". Avalie, corrija e traduza.`
    : `Avalie e corrija esta frase do aluno: "${text}".`;

  const interaction = await ai.interactions.create({
    model,
    system_instruction: systemInstruction,
    input: prompt,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: CHECK_SCHEMA,
    },
  });

  const parsed = JSON.parse(stripMarkdownFences(interaction.output_text));
  return {
    original: text,
    ...parsed,
    engine: 'gemini',
    model,
  };
}
