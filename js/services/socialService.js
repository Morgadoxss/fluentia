/**
 * Camada Social do FluentIA (Ligas Semanais, Ranking Localizado, Duplas de Amigos e Fórum).
 * Integra com Supabase (RLS estrito, apenas usuários autenticados, zero PII/e-mails expostos)
 * e cai suavemente para modo local / peers da semana quando offline ou visitante.
 */

import { getSupabase, getBackendMode } from './supabaseClient.js?v=20261223e';

export const LEAGUES = [
  { id: 'bronze', order: 1, icon: '🥉', name: 'Bronze', minPromoXp: 150, rewardXp: 120, color: '#cd7f32' },
  { id: 'prata', order: 2, icon: '🥈', name: 'Prata', minPromoXp: 250, rewardXp: 180, color: '#94a3b8' },
  { id: 'ouro', order: 3, icon: '🥇', name: 'Ouro', minPromoXp: 350, rewardXp: 240, color: '#f59e0b' },
  { id: 'safira', order: 4, icon: '💠', name: 'Safira', minPromoXp: 480, rewardXp: 300, color: '#3b82f6' },
  { id: 'rubi', order: 5, icon: '♦️', name: 'Rubi', minPromoXp: 620, rewardXp: 360, color: '#ef4444' },
  { id: 'esmeralda', order: 6, icon: '💚', name: 'Esmeralda', minPromoXp: 780, rewardXp: 420, color: '#10b981' },
  { id: 'diamante', order: 7, icon: '💎', name: 'Diamante', minPromoXp: 950, rewardXp: 500, color: '#8b5cf6' },
];

export const REGIONS = [
  'Brasil',
  'São Paulo',
  'Rio de Janeiro',
  'Minas Gerais',
  'Sul',
  'Nordeste',
  'Centro-Oeste',
  'Norte',
  'Exterior',
];

const PEER_NAMES = [
  'Ana Clara', 'Lucas M.', 'Beatriz S.', 'Gabriel R.', 'Camila T.',
  'Mateus P.', 'Juliana F.', 'Pedro H.', 'Larissa C.', 'Rafael O.',
  'Mariana L.', 'Bruno G.', 'Fernanda A.', 'Thiago N.', 'Vitória D.',
];

export function getLeagueMeta(id) {
  return LEAGUES.find((l) => l.id === id) || LEAGUES[0];
}

export function getNextLeagueId(id) {
  const cur = getLeagueMeta(id);
  const next = LEAGUES.find((l) => l.order === cur.order + 1);
  return next ? next.id : cur.id;
}

export function getCurrentWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getWeekPeriodLabel(date = new Date()) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = monday.getDay() || 7;
  monday.setDate(monday.getDate() - day + 1);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const year = sunday.getFullYear();
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { tz = ''; }
  return `${fmt(monday)} a ${fmt(sunday)}/${year}${tz ? ` · horário local (${tz})` : ' · horário local'}`;
}

export function getWeekCountdownLabel() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun
  const daysLeft = day === 0 ? 0 : 7 - day;
  const endOfSunday = new Date(now);
  endOfSunday.setDate(now.getDate() + daysLeft);
  endOfSunday.setHours(23, 59, 59, 999);
  const diffMs = Math.max(0, endOfSunday - now);
  const totalHours = Math.floor(diffMs / 3600000);
  const d = Math.floor(totalHours / 24);
  const h = totalHours % 24;
  return d > 0 ? `${d}d ${h}h restantes` : `${Math.max(1, h)}h restantes`;
}

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateLeaguePeers(weekKey, leagueId, regionLabel, count) {
  const meta = getLeagueMeta(leagueId);
  const rng = makeRng(hashSeed(`${weekKey}:${leagueId}:${regionLabel}`));
  const names = [...PEER_NAMES].sort(() => rng() - 0.5).slice(0, count);
  const baseXp = Math.max(80, Math.round(meta.minPromoXp * 0.45));
  return names.map((name, i) => {
    const spread = Math.round(rng() * meta.minPromoXp * 1.15);
    const region = regionLabel === 'Geral' ? REGIONS[Math.floor(rng() * REGIONS.length)] : regionLabel;
    return {
      user_id: `peer-${leagueId}-${i}`,
      display_name: name,
      region,
      league: leagueId,
      weekly_xp: baseXp + spread,
      streak: 1 + Math.floor(rng() * 24),
      isPeer: true,
      isMe: false,
    };
  });
}

async function canUseSupabaseAuth() {
  try {
    if (!navigator.onLine) return { ok: false, user: null, sb: null };
    const mode = await getBackendMode();
    if (mode !== 'supabase') return { ok: false, user: null, sb: null };
    const sb = await getSupabase();
    if (!sb) return { ok: false, user: null, sb: null };
    const { data } = await sb.auth.getSession();
    const user = data?.session?.user || null;
    if (!user) return { ok: false, user: null, sb: null };
    return { ok: true, user, sb };
  } catch {
    return { ok: false, user: null, sb: null };
  }
}

export async function syncLeaderboardEntry(state) {
  const { ok, user, sb } = await canUseSupabaseAuth();
  if (!ok) return false;
  try {
    const weekKey = getCurrentWeekKey();
    const safeName = String(state.userName || 'Estudante').trim().slice(0, 60) || 'Estudante';
    const { error } = await sb.from('fluentia_leaderboard').upsert({
      user_id: user.id,
      display_name: safeName,
      region: REGIONS.includes(state.region) ? state.region : 'Brasil',
      league: getLeagueMeta(state.league).id,
      week_key: weekKey,
      weekly_xp: Math.max(0, Math.round(state.weeklyXp || 0)),
      total_xp: Math.max(0, Math.round(state.xp || 0)),
      streak: Math.max(1, Math.round(state.streak || 1)),
      updated_at: new Date().toISOString(),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchLeagueLeaderboard({ league = 'bronze', scope = 'league', region = 'Brasil', state }) {
  const weekKey = getCurrentWeekKey();
  const { ok, user, sb } = await canUseSupabaseAuth();
  let rows = [];

  if (ok) {
    try {
      let query = sb
        .from('fluentia_leaderboard')
        .select('user_id, display_name, region, league, weekly_xp, total_xp, streak')
        .eq('week_key', weekKey)
        .order('weekly_xp', { ascending: false })
        .limit(30);

      if (scope === 'region') query = query.eq('region', region);
      else if (scope === 'league') query = query.eq('league', league);

      const { data, error } = await query;
      if (!error && Array.isArray(data)) rows = data;
    } catch {
      rows = [];
    }
  }

  const myId = user?.id || 'local-me';
  const normalized = rows.map((r) => ({ ...r, isMe: r.user_id === myId, isPeer: false }));
  if (!normalized.some((r) => r.isMe)) {
    normalized.push({
      user_id: myId,
      display_name: String(state?.userName || 'Você').slice(0, 60),
      region: state?.region || 'Brasil',
      league: state?.league || league,
      weekly_xp: Math.max(0, Math.round(state?.weeklyXp || 0)),
      streak: Math.max(1, Math.round(state?.streak || 1)),
      isMe: true,
      isPeer: false,
    });
  }

  // Sem usuários fictícios: exibe apenas contas reais + o próprio usuário.
  normalized.sort((a, b) => (b.weekly_xp || 0) - (a.weekly_xp || 0));
  const total = normalized.length;
  return {
    weekKey,
    isCloudLive: ok,
    hasRealPeers: normalized.some((r) => !r.isMe),
    entries: normalized.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      zone: total >= 6 ? (idx < 3 ? 'promo' : idx >= total - 2 ? 'drop' : 'safe') : 'safe',
    })),
  };
}

// =========================================================
// Duplas de Amigos (Buddy System)
// =========================================================
export async function syncBuddyProfile(state) {
  const { ok, user, sb } = await canUseSupabaseAuth();
  if (!ok || !state?.buddyCode) return false;
  try {
    const { error } = await sb.from('fluentia_buddies').upsert({
      invite_code: state.buddyCode,
      user_id: user.id,
      display_name: String(state.userName || 'Estudante').slice(0, 60),
      partner_code: state.buddyPartner?.code || null,
      weekly_xp: Math.max(0, Math.round(state.weeklyXp || 0)),
      streak: Math.max(1, Math.round(state.streak || 1)),
      week_key: getCurrentWeekKey(),
      updated_at: new Date().toISOString(),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function lookupBuddyByCode(rawCode, currentState) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!/^FLU-[A-Z0-9]{4,10}$/.test(code)) {
    throw new Error('Código inválido. Use o formato FLU-XXXX (ex.: FLU-7K2M).');
  }
  if (code === String(currentState?.buddyCode || '').toUpperCase()) {
    throw new Error('Esse já é o seu próprio código! Envie para um amigo.');
  }

  const { ok, sb } = await canUseSupabaseAuth();
  if (ok) {
    try {
      const { data, error } = await sb
        .from('fluentia_buddies')
        .select('invite_code, display_name, weekly_xp, streak, week_key')
        .eq('invite_code', code)
        .maybeSingle();
      if (!error && data) {
        return {
          code: data.invite_code,
          name: data.display_name,
          weeklyXp: data.week_key === getCurrentWeekKey() ? data.weekly_xp : 0,
          streak: data.streak || 1,
          joinedAt: Date.now(),
          cloudSynced: true,
        };
      }
    } catch {
      // cai para dupla local motivacional
    }
  }

  throw new Error('Código não encontrado. Peça para seu amigo criar uma conta e abrir a aba Social primeiro.');
}

// =========================================================
// Fórum da Comunidade
// =========================================================
export function getSeedForumPosts(lang = 'en') {
  if (lang === 'es') {
    return [
      {
        id: 'seed-es-1',
        author_name: 'Exemplo FluentIA',
        lang: 'es',
        category: 'gramatica',
        title: 'Quando usar "muy" vs "mucho" sem travar?',
        body: 'Dúvida comum de quem está começando: qual truque usar para lembrar rápido?',
        likes_count: 0,
        created_at: '2026-12-19T14:20:00Z',
        isSeed: true,
        isExample: true,
        replies: [
          {
            id: 'seed-es-1-r1',
            author_name: 'Dante (exemplo)',
            body: 'Dica rápida: MUY antes de adjetivo/advérbio ("muy bueno", "muy rápido"). MUCHO com verbo ou substantivo ("trabajo mucho", "mucho café").',
          },
        ],
      },
      {
        id: 'seed-es-2',
        author_name: 'Exemplo FluentIA',
        lang: 'es',
        category: 'pronuncia',
        title: 'Como vibrar o RR forte em "perro" e "carro"?',
        body: 'Dúvida comum: quando falo "perro", sai parecendo "pero" ou som de R do português.',
        likes_count: 0,
        created_at: '2026-12-18T18:05:00Z',
        isSeed: true,
        isExample: true,
        replies: [
          {
            id: 'seed-es-2-r1',
            author_name: 'Guia FluentIA',
            body: 'No Laboratório de Pronúncia, treinar "trrr" devagar com a ponta da língua atrás dos dentes ajuda a soltar a vibração.',
          },
        ],
      },
    ];
  }
  return [
    {
      id: 'seed-en-1',
      author_name: 'Exemplo FluentIA',
      lang: 'en',
      category: 'gramatica',
      title: 'Qual a diferença real entre "make" e "do"?',
      body: 'Dúvida comum em reuniões: "make a decision" vs "do a task". Como lembrar?',
      likes_count: 0,
      created_at: '2026-12-20T11:30:00Z',
      isSeed: true,
      isExample: true,
      replies: [
        {
          id: 'seed-en-1-r1',
          author_name: 'Dante (exemplo)',
          body: 'Regra de ouro: MAKE cria ou decide algo novo ("make a plan, make coffee, make a mistake"). DO executa ação/tarefa ("do homework, do business, do your best").',
        },
      ],
    },
    {
      id: 'seed-en-2',
      author_name: 'Exemplo FluentIA',
      lang: 'en',
      category: 'pronuncia',
      title: 'Como parar de falar "i-stop" e "e-speak"?',
      body: 'Dúvida comum: colocar uma vogal antes do S inicial ao falar em voz alta.',
      likes_count: 0,
      created_at: '2026-12-19T09:15:00Z',
      isSeed: true,
      isExample: true,
      replies: [
        {
          id: 'seed-en-2-r1',
          author_name: 'Guia FluentIA',
          body: 'Comece segurando o som de "s": "sssss-top", "sssss-peak" até sair sem a vogal extra.',
        },
      ],
    },
  ];
}

export async function fetchForumPosts(lang = 'en', category = 'all', localPosts = []) {
  const { ok, sb } = await canUseSupabaseAuth();
  let cloudPosts = [];
  if (ok) {
    try {
      let query = sb
        .from('fluentia_forum_posts')
        .select('id, user_id, author_name, lang, category, title, body, likes_count, created_at')
        .eq('lang', lang)
        .order('created_at', { ascending: false })
        .limit(40);
      if (category !== 'all') query = query.eq('category', category);
      const { data, error } = await query;
      if (!error && Array.isArray(data)) cloudPosts = data;
    } catch {
      cloudPosts = [];
    }
  }

  const locals = (Array.isArray(localPosts) ? localPosts : [])
    .filter((p) => p.lang === lang && (category === 'all' || p.category === category));
  const seeds = getSeedForumPosts(lang)
    .filter((p) => category === 'all' || p.category === category);

  return {
    isCloudLive: ok,
    posts: [...cloudPosts, ...locals, ...seeds],
  };
}

export async function createForumPost({ lang, category, title, body, authorName }) {
  const cleanTitle = String(title || '').trim().slice(0, 160);
  const cleanBody = String(body || '').trim().slice(0, 1500);
  const cleanAuthor = String(authorName || 'Estudante').trim().slice(0, 60) || 'Estudante';
  if (cleanTitle.length < 3 || cleanBody.length < 5) {
    throw new Error('Preencha um título (mín. 3 letras) e sua dúvida (mín. 5 letras).');
  }

  const { ok, user, sb } = await canUseSupabaseAuth();
  if (ok) {
    const { data, error } = await sb
      .from('fluentia_forum_posts')
      .insert({
        user_id: user.id,
        author_name: cleanAuthor,
        lang: lang === 'es' ? 'es' : 'en',
        category,
        title: cleanTitle,
        body: cleanBody,
      })
      .select()
      .single();
    if (!error && data) return { post: data, savedInCloud: true };
  }

  return {
    post: {
      id: `local-${Date.now()}`,
      author_name: cleanAuthor,
      lang: lang === 'es' ? 'es' : 'en',
      category,
      title: cleanTitle,
      body: cleanBody,
      likes_count: 1,
      created_at: new Date().toISOString(),
      isLocal: true,
      replies: [],
    },
    savedInCloud: false,
  };
}

export async function fetchForumReplies(postId) {
  if (String(postId).startsWith('seed-') || String(postId).startsWith('local-')) return [];
  const { ok, sb } = await canUseSupabaseAuth();
  if (!ok) return [];
  try {
    const { data, error } = await sb
      .from('fluentia_forum_replies')
      .select('id, post_id, user_id, author_name, body, created_at')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
      .limit(50);
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export async function createForumReply(postId, body, authorName) {
  const cleanBody = String(body || '').trim().slice(0, 1000);
  const cleanAuthor = String(authorName || 'Estudante').trim().slice(0, 60) || 'Estudante';
  if (cleanBody.length < 2) throw new Error('Escreva uma resposta antes de enviar.');

  if (!String(postId).startsWith('seed-') && !String(postId).startsWith('local-')) {
    const { ok, user, sb } = await canUseSupabaseAuth();
    if (ok) {
      const { data, error } = await sb
        .from('fluentia_forum_replies')
        .insert({
          post_id: postId,
          user_id: user.id,
          author_name: cleanAuthor,
          body: cleanBody,
        })
        .select()
        .single();
      if (!error && data) return { reply: data, savedInCloud: true };
    }
  }

  return {
    reply: {
      id: `local-r-${Date.now()}`,
      post_id: postId,
      author_name: cleanAuthor,
      body: cleanBody,
      created_at: new Date().toISOString(),
    },
    savedInCloud: false,
  };
}
