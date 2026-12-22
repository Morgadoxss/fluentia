/**
 * Fase 2 do plano B2 — conteúdo novo A1+A2 de inglês (+60 lições).
 * Capítulos novos entram sem renumerar nem remover nada do que já existia;
 * cada lição declara a faixa CEFR em `bandId`.
 */
import { BATCH_A1_A } from './batchA1a.js?v=20261222e';
import { BATCH_A1_B } from './batchA1b.js?v=20261222e';
import { BATCH_A2_A } from './batchA2a.js?v=20261222e';
import { BATCH_A2_B } from './batchA2b.js?v=20261222e';

export const PHASE2_LESSONS = [...BATCH_A1_A, ...BATCH_A1_B, ...BATCH_A2_A, ...BATCH_A2_B];

const chapter = (id, order, icon, title, subtitle, lessonIds) => ({
  id,
  level: 'iniciante',
  order,
  icon,
  title,
  subtitle,
  lessonIds,
});

const ids = (from, to, prefix) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${prefix}-${from + i}`);

export const PHASE2_CHAPTERS = [
  chapter('iniciante-cap-a1-3', 2.1, '🏠', 'A1 · Pessoas, Casa & Rotina',
    'Cumprimentos, números, horas, pessoas, casa e tarefas do dia a dia.', ids(101, 107, 'a1')),
  chapter('iniciante-cap-a1-4', 2.2, '🛒', 'A1 · Comida, Compras & Cidade',
    'Mercado, restaurante, roupas, lugares da cidade, transporte e ingressos.', ids(108, 114, 'a1')),
  chapter('iniciante-cap-a1-5', 2.3, '🎓', 'A1 · Escola, Trabalho & Tempo Livre',
    'Estudos, profissões, esportes, gostos, animais e natureza.', ids(115, 121, 'a1')),
  chapter('iniciante-cap-a1-6', 2.4, '🌤️', 'A1 · Saúde, Clima & Vida Social',
    'Corpo, clima, sentimentos, ajuda, festas e recados.', ids(122, 128, 'a1')),
  chapter('iniciante-cap-a2-6', 5.1, '🧳', 'A2 · Viagem & Transporte na Prática',
    'Reservas, aeroporto, hotel, carro, direções, passeios e emergências.', ids(201, 208, 'a2')),
  chapter('iniciante-cap-a2-7', 5.2, '💼', 'A2 · Trabalho, Dinheiro & Serviços',
    'Emprego, entrevista, reuniões, banco, compras online, consertos e saúde.', ids(209, 216, 'a2')),
  chapter('iniciante-cap-a2-8', 5.3, '📖', 'A2 · Histórias, Experiências & Planos',
    'Viagens passadas, memórias, mudanças, metas, compromissos e imprevistos.', ids(217, 224, 'a2')),
  chapter('iniciante-cap-a2-9', 5.4, '💬', 'A2 · Opiniões, Mídia & Vida Social',
    'Opiniões, filmes, notícias, esportes, ambiente, tecnologia e gente nova.', ids(225, 232, 'a2')),
];
