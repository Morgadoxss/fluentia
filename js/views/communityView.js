/**
 * Hub Social & Micro-learning do FluentIA:
 * 1) Ligas Semanais & Ranking Localizado (7 ligas, Top 5 promoção, baú semanal)
 * 2) Duplas de Amigos (código FLU-XXXX, meta conjunta 400 XP -> +100 XP, WhatsApp)
 * 3) Pílulas Diárias de Áudio (1 min com player sequencial, legenda e mini-quiz)
 * 4) Fórum de Dúvidas (Supabase + RLS com threads e Dica Rápida do Dante)
 */

import { getAudioPills, getDailyPill } from '../data/audioPills.js?v=20261223e';
import {
  LEAGUES,
  REGIONS,
  getLeagueMeta,
  getWeekCountdownLabel,
  getWeekPeriodLabel,
  syncLeaderboardEntry,
  fetchLeagueLeaderboard,
  syncBuddyProfile,
  lookupBuddyByCode,
  fetchForumPosts,
  createForumPost,
  fetchForumReplies,
  createForumReply,
} from '../services/socialService.js?v=20261223e';
import {
  getState,
  updateSettings,
  claimWeeklyLeagueReward,
  completeAudioPill,
  setBuddyPartner,
  claimBuddyWeeklyBonus,
  saveLocalForumPost,
  toggleForumLike,
} from '../services/storage.js?v=20261223e';
import { escapeHtml, speakText, stopSpeaking } from '../services/speech.js?v=20261223e';
import { playSfx } from '../services/sfx.js?v=20261224b';
import { iconSvg } from '../utils/icons.js?v=20261223e';

let activeSubtab = 'leagues';
let leagueScope = 'league'; // 'league' | 'region' | 'global'
let forumCategory = 'all';
let selectedPillId = '';
let pillLineIdx = -1;
let pillShowSubs = true;
let pillRate = 1.0;
let pillQuizAnswers = {};
let pillQuizChecked = false;
let pillPlayingSeq = false;
let expandedReplies = new Set();
let repliesCache = new Map();
let cachedBoard = null;
let cachedForum = null;

export function setCommunitySubtab(subtab) {
  if (['leagues', 'buddies', 'pills', 'forum'].includes(subtab)) {
    activeSubtab = subtab;
  }
}

export function renderCommunityView(root, { showToast }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const langLabel = lang === 'es' ? 'Espanhol' : 'Inglês';

  root.innerHTML = `
    <section class="view-hero-banner" style="--hero-color:#f59e0b;">
      <div class="hero-main">
        <div class="hero-eyebrow">
          <span class="hero-level-pill" style="--lvl-color:#f59e0b;">${iconSvg('trophy', 14)} Hub Social</span>
          <span class="trail-stat-chip">Liga ${getLeagueMeta(state.league).name}</span>
          <span class="trail-stat-chip">${getWeekCountdownLabel()}</span>
        </div>
        <h1 class="hero-title" style="font-size:1.55rem;">Comunidade, Ligas &amp; Pílulas</h1>
        <p class="muted" style="font-size:0.88rem;max-width:620px;">Ranking semanal com usuários reais, duplas de estudo, pílulas de áudio de 1 minuto e fórum (${langLabel}).</p>
      </div>
    </section>

    <div class="subtabs">
      <button class="subtab-btn ${activeSubtab === 'leagues' ? 'active' : ''}" data-soc-tab="leagues" type="button">Ligas &amp; Ranking</button>
      <button class="subtab-btn ${activeSubtab === 'buddies' ? 'active' : ''}" data-soc-tab="buddies" type="button">Duplas</button>
      <button class="subtab-btn ${activeSubtab === 'pills' ? 'active' : ''}" data-soc-tab="pills" type="button">Pílulas 1 min</button>
      <button class="subtab-btn ${activeSubtab === 'forum' ? 'active' : ''}" data-soc-tab="forum" type="button">Fórum</button>
    </div>

    <div id="social-content"></div>
  `;

  root.querySelectorAll('[data-soc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      pillPlayingSeq = false;
      activeSubtab = btn.dataset.socTab;
      renderCommunityView(root, { showToast });
    });
  });

  const container = root.querySelector('#social-content');
  if (activeSubtab === 'leagues') renderLeaguesTab(container, root, showToast);
  else if (activeSubtab === 'buddies') renderBuddiesTab(container, root, showToast);
  else if (activeSubtab === 'pills') renderPillsTab(container, root, showToast);
  else renderForumTab(container, root, showToast);
}

// =========================================================
// 1) Ligas Semanais & Ranking Localizado
// =========================================================
function renderLeaguesTab(container, root, showToast) {
  const state = getState();
  const meta = getLeagueMeta(state.league);
  const alreadyClaimed = state.claimedLeagueWeek === state.weekKey;
  const canClaim = !alreadyClaimed && (state.weeklyXp || 0) >= meta.minPromoXp;
  const pct = Math.min(100, Math.round(((state.weeklyXp || 0) / Math.max(1, meta.minPromoXp)) * 100));

  const renderRows = (board) => {
    const entries = board?.entries || [];
    const listEl = container.querySelector('#league-rows');
    const syncEl = container.querySelector('#league-sync-tag');
    if (syncEl) {
      syncEl.textContent = board?.isCloudLive ? 'Online' : 'Modo local / offline';
    }
    if (!listEl) return;
    const emptyNote = !board?.hasRealPeers
      ? `<div class="ranking-empty-note"><strong>Ainda é só você por aqui.</strong><span>Convide alguém para disputar a semana ou conclua lições para movimentar sua liga.</span></div>`
      : '';
    listEl.innerHTML = entries
      .map(
        (row) => `
        <div class="league-row ${row.isMe ? 'is-me' : ''} zone-${row.zone}">
          <div class="league-rank">#${row.rank}</div>
          <div class="league-user">
            <strong>${escapeHtml(row.display_name)}${row.isMe ? ' <span class="tag tag-green">Você</span>' : ''}</strong>
            <span class="muted" style="font-size:0.76rem;">${escapeHtml(row.region || 'Brasil')} · ${row.streak || 1}d</span>
          </div>
          <div class="league-zone-chip">
            ${row.zone === 'promo' ? '<span class="tag tag-green">Promoção</span>' : row.zone === 'drop' ? '<span class="tag tag-red">Atenção</span>' : '<span class="tag">Ativo</span>'}
          </div>
          <div class="league-xp">${row.weekly_xp || 0} XP<small>da semana</small></div>
        </div>`
      )
      .join('') + emptyNote;
  };

  container.innerHTML = `
    <section class="card" style="margin-bottom:16px;">
      <div class="league-tiers">
        ${LEAGUES.map(
          (l) => `
          <div class="league-tier-pill ${l.id === meta.id ? 'active' : ''}" style="--tier-color:${l.color}">
            <span>${l.icon}</span>
            <small>${l.name}</small>
          </div>`
        ).join('')}
      </div>
      <div class="league-hero-bar">
        <div>
          <h3>${meta.icon} Liga ${meta.name} — Meta de Promoção</h3>
          <p class="muted" style="font-size:0.86rem;">Você fez <strong>${state.weeklyXp || 0} / ${meta.minPromoXp} XP da semana</strong> (${getWeekPeriodLabel()}). Fique no Top 5 para subir de liga e ganhar <strong>+${meta.rewardXp} XP</strong>!</p>
          <div class="skill-bar-track" style="margin-top:8px;max-width:420px;">
            <div class="skill-bar-fill" style="width:${pct}%;background:${meta.color};"></div>
          </div>
        </div>
        <button class="btn ${canClaim ? 'btn-primary' : 'btn-secondary'}" id="btn-claim-league" type="button" ${canClaim ? '' : 'disabled'}>
          ${alreadyClaimed ? '✅ Baú resgatado!' : canClaim ? `🎁 Resgatar +${meta.rewardXp} XP` : `Faltam ${Math.max(0, meta.minPromoXp - (state.weeklyXp || 0))} XP`}
        </button>
      </div>
    </section>

    <section class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div class="filter-pills" style="margin:0;">
          <button class="filter-pill ${leagueScope === 'league' ? 'active' : ''}" data-scope="league" type="button">🏅 Minha Liga</button>
          <button class="filter-pill ${leagueScope === 'region' ? 'active' : ''}" data-scope="region" type="button">📍 Minha Região (${escapeHtml(state.region || 'Brasil')})</button>
          <button class="filter-pill ${leagueScope === 'global' ? 'active' : ''}" data-scope="global" type="button">🌎 Geral</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <select id="league-region-select" class="level-select" aria-label="Sua região">
            ${REGIONS.map((r) => `<option value="${escapeHtml(r)}" ${(state.region || 'Brasil') === r ? 'selected' : ''}>📍 ${escapeHtml(r)}</option>`).join('')}
          </select>
          <span class="muted" id="league-sync-tag" style="font-size:0.78rem;">Sincronizando...</span>
        </div>
      </div>
      <div id="league-rows" class="league-rows">
        <p class="muted">Carregando ranking semanal...</p>
      </div>
    </section>
  `;

  container.querySelector('#btn-claim-league')?.addEventListener('click', () => {
    const res = claimWeeklyLeagueReward();
    if (res.ok) {
      playSfx('complete', true);
      showToast(`🎉 +${res.reward} XP! Você subiu para Liga ${getLeagueMeta(res.nextLeague).name}!`, 'ok');
      syncLeaderboardEntry(getState()).catch(() => {});
      renderCommunityView(root, { showToast });
    } else {
      showToast(res.error, 'warn');
    }
  });

  container.querySelectorAll('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      leagueScope = btn.dataset.scope;
      renderLeaguesTab(container, root, showToast);
    });
  });

  container.querySelector('#league-region-select')?.addEventListener('change', (e) => {
    updateSettings({ region: e.target.value });
    syncLeaderboardEntry(getState()).catch(() => {});
    renderLeaguesTab(container, root, showToast);
  });

  // Render imediato do cache se existir + atualização ao vivo do Supabase
  if (cachedBoard) renderRows(cachedBoard);
  syncLeaderboardEntry(state)
    .catch(() => {})
    .then(() =>
      fetchLeagueLeaderboard({
        league: state.league || 'bronze',
        scope: leagueScope,
        region: state.region || 'Brasil',
        state: getState(),
      })
    )
    .then((board) => {
      cachedBoard = board;
      renderRows(board);
    })
    .catch(() => {});
}

// =========================================================
// 2) Duplas de Amigos (Buddy System)
// =========================================================
function renderBuddiesTab(container, root, showToast) {
  const state = getState();
  const buddy = state.buddyPartner;
  const combined = (state.weeklyXp || 0) + (buddy?.weeklyXp || 0);
  const pct = Math.min(100, Math.round((combined / 400) * 100));
  const alreadyClaimed = state.buddyRewardWeek === state.weekKey;
  const inviteUrl = `${window.location.origin}${window.location.pathname}?buddy=${encodeURIComponent(state.buddyCode || '')}`;
  const waText = encodeURIComponent(
    `Bora fazer dupla no FluentIA! 💪 Entre no meu link e use meu código ${state.buddyCode}: ${inviteUrl}`
  );
  const nudgeText = encodeURIComponent(
    `E aí ${buddy?.name || ''}! Já fez sua lição de hoje no FluentIA? Estamos em ${combined}/400 XP juntos na meta da semana! 🔥`
  );

  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <span class="tag tag-green" style="align-self:flex-start;">Seu código de dupla</span>
        <div class="buddy-code-box">${escapeHtml(state.buddyCode || 'FLU-XXXX')}</div>
        <p class="muted" style="font-size:0.86rem;">Compartilhe com um amigo para um cobrar o outro toda semana. Juntos vocês destravam <strong>+100 XP bônus</strong> ao somar 400 XP!</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="btn-copy-buddy" type="button">📋 Copiar link de convite</button>
          <a class="btn btn-secondary btn-sm" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer">📲 Convidar no WhatsApp</a>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        ${
          buddy
            ? `
              <span class="tag tag-blue" style="align-self:flex-start;">🤝 Dupla ativa</span>
              <div class="buddy-pair-card">
                <div>
                  <strong>${escapeHtml(state.userName || 'Você')}</strong>
                  <div class="muted" style="font-size:0.82rem;">⚡ ${state.weeklyXp || 0} XP · 🔥 ${state.streak || 1}d</div>
                </div>
                <span style="font-size:1.4rem;">⚡</span>
                <div style="text-align:right;">
                  <strong>${escapeHtml(buddy.name)}</strong>
                  <div class="muted" style="font-size:0.82rem;">⚡ ${buddy.weeklyXp || 0} XP · 🔥 ${buddy.streak || 1}d</div>
                </div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;margin-bottom:6px;">
                  <span>Meta semanal da dupla</span><span>${combined} / 400 XP (${pct}%)</span>
                </div>
                <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${pct}%;"></div></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" id="btn-claim-buddy" type="button" ${!alreadyClaimed && combined >= 400 ? '' : 'disabled'}>
                  ${alreadyClaimed ? '✅ Bônus resgatado' : combined >= 400 ? '🎁 Resgatar +100 XP' : `Faltam ${400 - combined} XP`}
                </button>
                <a class="btn btn-secondary btn-sm" href="https://wa.me/?text=${nudgeText}" target="_blank" rel="noopener noreferrer">📲 Cobrar no WhatsApp</a>
                <button class="btn-ghost-sm" id="btn-unlink-buddy" type="button">Trocar dupla</button>
              </div>
            `
            : `
              <span class="tag tag-blue" style="align-self:flex-start;">Conectar com amigo</span>
              <p class="muted" style="font-size:0.86rem;">Cole o código <strong>FLU-XXXX</strong> de um amigo para formar dupla instantaneamente:</p>
              <form id="buddy-link-form" style="display:flex;gap:8px;flex-wrap:wrap;">
                <input id="buddy-code-input" class="text-input" style="flex:1;min-width:160px;text-transform:uppercase;" type="text" placeholder="Ex.: FLU-7K2M" maxlength="12" required />
                <button class="btn btn-primary btn-sm" type="submit">Conectar</button>
              </form>
            `
        }
      </section>
    </div>
  `;

  syncBuddyProfile(state).catch(() => {});

  container.querySelector('#btn-copy-buddy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      showToast('Link de convite copiado!', 'ok');
    } catch {
      showToast(`Copie seu código: ${state.buddyCode}`, 'ok');
    }
  });

  container.querySelector('#buddy-link-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = container.querySelector('#buddy-code-input')?.value || '';
    try {
      const partner = await lookupBuddyByCode(raw, getState());
      setBuddyPartner(partner);
      syncBuddyProfile(getState()).catch(() => {});
      showToast(`Dupla conectada com ${partner.name}!`, 'ok');
      renderBuddiesTab(container, root, showToast);
    } catch (err) {
      showToast(err.message || 'Código inválido.', 'warn');
    }
  });

  container.querySelector('#btn-claim-buddy')?.addEventListener('click', () => {
    const res = claimBuddyWeeklyBonus();
    if (res.ok) {
      playSfx('complete', true);
      showToast(`🎉 +${res.reward} XP de bônus da dupla!`, 'ok');
      renderBuddiesTab(container, root, showToast);
    } else {
      showToast(res.error, 'warn');
    }
  });

  container.querySelector('#btn-unlink-buddy')?.addEventListener('click', () => {
    setBuddyPartner(null);
    showToast('Dupla removida. Você pode conectar um novo código.');
    renderBuddiesTab(container, root, showToast);
  });
}

// =========================================================
// 3) Pílulas Diárias de Áudio (1 minuto)
// =========================================================
function renderPillsTab(container, root, showToast) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const pills = getAudioPills(lang);
  const daily = getDailyPill(lang);
  const active = pills.find((p) => p.id === selectedPillId) || daily;
  selectedPillId = active.id;
  const doneMeta = state.completedPills?.[active.id];

  container.innerHTML = `
    <div class="pills-layout">
      <div class="pills-list">
        ${pills
          .map((p) => {
            const isDaily = p.id === daily.id;
            const isDone = Boolean(state.completedPills?.[p.id]);
            return `
              <button class="pill-item-card ${p.id === active.id ? 'active' : ''}" data-pick-pill="${p.id}" type="button">
                <span class="pill-item-icon">${p.icon}</span>
                <div style="text-align:left;min-width:0;flex:1;">
                  <strong>${escapeHtml(p.title)}</strong>
                  <div class="muted" style="font-size:0.75rem;">${escapeHtml(p.scenarioTag)} · 60s ${isDaily ? '· ⭐ Hoje' : ''}</div>
                </div>
                ${isDone ? '<span class="tag tag-green">✓</span>' : ''}
              </button>`;
          })
          .join('')}
      </div>

      <section class="card pill-player">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="tag tag-blue">🎧 Pílula 1 min · ${escapeHtml(active.scenarioTag)}</span>
              ${active.id === daily.id ? '<span class="tag tag-gold">⭐ Pílula do Dia</span>' : ''}
              ${doneMeta ? `<span class="tag tag-green">✅ Concluída (${doneMeta.score}%)</span>` : ''}
            </div>
            <h2>${active.icon} ${escapeHtml(active.title)}</h2>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <button class="btn ${pillPlayingSeq ? 'btn-oddi' : 'btn-primary'} btn-sm" id="pill-play-all" type="button">
              ${pillPlayingSeq ? '⏹ Parar áudio' : '▶️ Ouvir diálogo (1 min)'}
            </button>
            <select id="pill-rate-select" class="level-select" style="padding:5px 8px;" aria-label="Velocidade">
              <option value="0.8" ${pillRate === 0.8 ? 'selected' : ''}>0.8x</option>
              <option value="1" ${pillRate === 1 ? 'selected' : ''}>1.0x</option>
              <option value="1.15" ${pillRate === 1.15 ? 'selected' : ''}>1.15x</option>
            </select>
            <button class="btn btn-secondary btn-sm" id="pill-toggle-subs" type="button">
              ${pillShowSubs ? '🙈 Ocultar tradução' : '👁️ Mostrar tradução'}
            </button>
          </div>
        </div>

        <div class="info-banner" style="margin:12px 0;">
          <strong>💡 Dica rápida:</strong> ${escapeHtml(active.tipPt)}
        </div>

        <div class="pill-dialogue">
          ${active.lines
            .map(
              (line, i) => `
              <button class="pill-line ${pillLineIdx === i ? 'playing' : ''}" data-pill-line="${i}" type="button">
                <div class="pill-line-head">
                  <span class="tag">${escapeHtml(line.speaker)}</span>
                  <span class="muted" style="font-size:0.78rem;">🔊 Ouvir</span>
                </div>
                <div class="pill-line-en">${escapeHtml(line.en)}</div>
                ${pillShowSubs ? `<div class="pill-line-pt">${escapeHtml(line.pt)}</div>` : ''}
              </button>`
            )
            .join('')}
        </div>

        <div class="pill-quiz">
          <h3 style="margin-bottom:10px;">Mini-quiz rápido (+25 XP)</h3>
          ${active.quiz
            .map((q, qi) => {
              const picked = pillQuizAnswers[qi];
              return `
                <div class="pill-quiz-q">
                  <p><strong>${qi + 1}.</strong> ${escapeHtml(q.promptPt)}</p>
                  <div class="option-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));margin-top:8px;">
                    ${q.options
                      .map((opt, oi) => {
                        let cls = 'option-btn';
                        if (pillQuizChecked) {
                          if (oi === q.correctIndex) cls += ' correct';
                          else if (oi === picked) cls += ' wrong';
                        } else if (oi === picked) {
                          cls += ' selected';
                        }
                        return `<button class="${cls}" data-pq="${qi}:${oi}" type="button" ${pillQuizChecked ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
                      })
                      .join('')}
                  </div>
                  ${pillQuizChecked ? `<p class="muted" style="font-size:0.82rem;margin-top:6px;">${escapeHtml(q.explanationPt)}</p>` : ''}
                </div>`;
            })
            .join('')}
          <div style="margin-top:12px;">
            <button class="btn btn-primary" id="pill-check-quiz" type="button" ${Object.keys(pillQuizAnswers).length < active.quiz.length || pillQuizChecked ? 'disabled' : ''}>
              ${pillQuizChecked ? '✅ Quiz concluído!' : 'Concluir pílula (+25 XP)'}
            </button>
          </div>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-pick-pill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      pillPlayingSeq = false;
      selectedPillId = btn.dataset.pickPill;
      pillLineIdx = -1;
      pillQuizAnswers = {};
      pillQuizChecked = false;
      renderPillsTab(container, root, showToast);
    });
  });

  container.querySelector('#pill-rate-select')?.addEventListener('change', (e) => {
    pillRate = Number(e.target.value) || 1;
  });

  container.querySelector('#pill-toggle-subs')?.addEventListener('click', () => {
    pillShowSubs = !pillShowSubs;
    renderPillsTab(container, root, showToast);
  });

  container.querySelectorAll('[data-pill-line]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pillLine);
      pillLineIdx = idx;
      pillPlayingSeq = false;
      stopSpeaking();
      const line = active.lines[idx];
      if (line) speakText(line.en, { accent: getState().accent, rate: pillRate });
      renderPillsTab(container, root, showToast);
    });
  });

  container.querySelector('#pill-play-all')?.addEventListener('click', async () => {
    if (pillPlayingSeq) {
      pillPlayingSeq = false;
      pillLineIdx = -1;
      stopSpeaking();
      renderPillsTab(container, root, showToast);
      return;
    }
    pillPlayingSeq = true;
    for (let i = 0; i < active.lines.length; i += 1) {
      if (!pillPlayingSeq || !document.getElementById('pill-play-all')) break;
      pillLineIdx = i;
      renderPillsTab(container, root, showToast);
      await speakText(active.lines[i].en, { accent: getState().accent, rate: pillRate });
      if (!pillPlayingSeq) break;
      await new Promise((r) => setTimeout(r, 380));
    }
    pillPlayingSeq = false;
    pillLineIdx = -1;
    if (document.getElementById('pill-play-all')) renderPillsTab(container, root, showToast);
  });

  container.querySelectorAll('[data-pq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [qi, oi] = btn.dataset.pq.split(':').map(Number);
      pillQuizAnswers[qi] = oi;
      renderPillsTab(container, root, showToast);
    });
  });

  container.querySelector('#pill-check-quiz')?.addEventListener('click', () => {
    let okCount = 0;
    active.quiz.forEach((q, qi) => {
      if (pillQuizAnswers[qi] === q.correctIndex) okCount += 1;
    });
    const score = Math.round((okCount / active.quiz.length) * 100);
    pillQuizChecked = true;
    const earned = completeAudioPill(active.id, score);
    playSfx(score >= 50 ? 'complete' : 'correct', true);
    showToast(`🎧 Pílula concluída (${score}%)! +${earned} XP`, 'ok');
    renderPillsTab(container, root, showToast);
  });
}

// =========================================================
// 4) Fórum de Dúvidas da Comunidade
// =========================================================
function buildOddiQuickTip(title, lang) {
  const txt = String(title || '').toLowerCase();
  if (lang === 'es') {
    if (/muy|mucho/.test(txt)) return 'MUY vai antes de adjetivo/advérbio ("muy bueno"). MUCHO acompanha verbo ou substantivo ("mucho café").';
    if (/por|para/.test(txt)) return 'POR = causa, meio ou troca ("por correo"). PARA = destino, finalidade ou prazo ("para mañana").';
    if (/ser|estar/.test(txt)) return 'SER = característica/identidade. ESTAR = estado ou localização física.';
    return 'Boa dúvida! Tente falar a frase em voz alta na Conversação IA no modo Dante para ver a correção na hora.';
  }
  if (/make|do/.test(txt)) return 'MAKE = criar/decidir ("make a plan"). DO = executar tarefa ("do homework").';
  if (/in\b|on\b|at\b/.test(txt)) return 'Tempo: IN (meses/anos), ON (dias/datas), AT (horas exatas). Lugar: IN (dentro), ON (superfície), AT (ponto).';
  if (/since|for/.test(txt)) return 'SINCE = ponto inicial ("since 2022"). FOR = duração ("for 3 years").';
  return 'Boa pergunta! Que tal testar essa mesma frase na Conversação IA com o Dante para receber correção imediata?';
}

function renderForumTab(container, root, showToast) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const cats = [
    ['all', 'Todas'],
    ['gramatica', 'Gramática'],
    ['pronuncia', 'Pronúncia'],
    ['vocabulario', 'Vocabulário'],
    ['dicas', 'Dicas'],
  ];

  const paintPosts = (data) => {
    const listEl = container.querySelector('#forum-posts-list');
    const syncEl = container.querySelector('#forum-sync-tag');
    if (syncEl) syncEl.textContent = data?.isCloudLive ? 'Online' : 'Modo local / offline';
    if (!listEl) return;
    const posts = data?.posts || [];
    if (!posts.length) {
      listEl.innerHTML = `<div class="card"><p class="muted">Nenhuma dúvida nesta categoria ainda. Seja o primeiro a perguntar!</p></div>`;
      return;
    }
    listEl.innerHTML = posts
      .map((p) => {
        const liked = Boolean(getState().localForumLikes?.[p.id]);
        const likeCount = (p.likes_count || 0) + (liked ? 1 : 0);
        const isOpen = expandedReplies.has(p.id);
        const replies = repliesCache.get(p.id) || p.replies || [];
        return `
          <article class="card forum-post">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <span class="tag tag-blue">${escapeHtml(p.category)}</span>
                ${p.isExample ? '<span class="tag tag-gold">Exemplo</span>' : ''}
                <strong style="font-size:0.86rem;">${escapeHtml(p.author_name || 'Estudante')}</strong>
              </div>
              <span class="muted" style="font-size:0.75rem;">${p.isSeed ? 'Publicação de exemplo' : new Date(p.created_at).toLocaleDateString('pt-BR')}</span>
            </div>
            <h3 style="margin-top:8px;">${escapeHtml(p.title)}</h3>
            <p class="muted" style="margin-top:4px;font-size:0.9rem;">${escapeHtml(p.body)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <button class="btn btn-secondary btn-sm" data-forum-like="${p.id}" type="button">${liked ? '❤️' : '🤍'} ${likeCount}</button>
              <button class="btn btn-secondary btn-sm" data-forum-replies="${p.id}" type="button">💬 Respostas (${replies.length})</button>
              <button class="btn btn-secondary btn-sm" data-forum-oddi="${escapeHtml(p.title)}" type="button">🤖 Dica do Dante</button>
            </div>
            ${
              isOpen
                ? `<div class="forum-replies">
                    ${replies.map((r) => `<div class="forum-reply"><strong>${escapeHtml(r.author_name || 'Estudante')}:</strong> ${escapeHtml(r.body)}</div>`).join('') || '<p class="muted" style="font-size:0.82rem;">Seja o primeiro a responder!</p>'}
                    <form class="forum-reply-form" data-post-id="${p.id}" style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
                      <input class="text-input" style="flex:1;min-width:180px;" type="text" placeholder="Escreva sua resposta ou dica..." required />
                      <button class="btn btn-primary btn-sm" type="submit">Responder</button>
                    </form>
                  </div>`
                : ''
            }
          </article>`;
      })
      .join('');

    listEl.querySelectorAll('[data-forum-like]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleForumLike(btn.dataset.forumLike);
        paintPosts(cachedForum);
      });
    });

    listEl.querySelectorAll('[data-forum-oddi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showToast(`🔥 Dante: ${buildOddiQuickTip(btn.dataset.forumOddi, lang)}`, 'ok');
      });
    });

    listEl.querySelectorAll('[data-forum-replies]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.forumReplies;
        if (expandedReplies.has(pid)) {
          expandedReplies.delete(pid);
          paintPosts(cachedForum);
          return;
        }
        expandedReplies.add(pid);
        if (!repliesCache.has(pid)) {
          const r = await fetchForumReplies(pid);
          if (r.length) repliesCache.set(pid, r);
        }
        paintPosts(cachedForum);
      });
    });

    listEl.querySelectorAll('.forum-reply-form').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pid = form.dataset.postId;
        const input = form.querySelector('input');
        const txt = input?.value.trim() || '';
        if (!txt) return;
        try {
          const { reply } = await createForumReply(pid, txt, getState().userName);
          const cur = repliesCache.get(pid) || [];
          const seedPost = (cachedForum?.posts || []).find((x) => x.id === pid);
          const base = cur.length ? cur : (seedPost?.replies || []);
          repliesCache.set(pid, [...base, reply]);
          if (input) input.value = '';
          showToast('Resposta publicada!', 'ok');
          paintPosts(cachedForum);
        } catch (err) {
          showToast(err.message || 'Erro ao responder.', 'warn');
        }
      });
    });
  };

  container.innerHTML = `
    <section class="card" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <h3>✍️ Postar uma dúvida (${lang === 'es' ? 'Espanhol' : 'Inglês'})</h3>
        <span class="muted" id="forum-sync-tag" style="font-size:0.78rem;">Carregando...</span>
      </div>
      <form id="forum-new-form" style="display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input id="forum-title" class="text-input" style="flex:1;min-width:220px;" type="text" placeholder="Ex.: Quando usar 'would' em vez de 'could'?" maxlength="160" required />
          <select id="forum-cat" class="level-select" aria-label="Categoria">
            <option value="gramatica">Gramática</option>
            <option value="pronuncia">Pronúncia</option>
            <option value="vocabulario">Vocabulário</option>
            <option value="dicas">Dicas</option>
          </select>
        </div>
        <textarea id="forum-body" class="text-input" rows="2" placeholder="Descreva seu exemplo ou dúvida..." maxlength="1500" required></textarea>
        <div><button class="btn btn-primary btn-sm" type="submit">Publicar dúvida</button></div>
      </form>
    </section>

    <div class="filter-pills" style="margin-bottom:12px;">
      ${cats.map(([id, label]) => `<button class="filter-pill ${forumCategory === id ? 'active' : ''}" data-fcat="${id}" type="button">${label}</button>`).join('')}
    </div>

    <div id="forum-posts-list" style="display:flex;flex-direction:column;gap:12px;">
      <p class="muted">Carregando dúvidas...</p>
    </div>
  `;

  container.querySelectorAll('[data-fcat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      forumCategory = btn.dataset.fcat;
      renderForumTab(container, root, showToast);
    });
  });

  container.querySelector('#forum-new-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = container.querySelector('#forum-title')?.value || '';
    const category = container.querySelector('#forum-cat')?.value || 'gramatica';
    const body = container.querySelector('#forum-body')?.value || '';
    try {
      const { post, savedInCloud } = await createForumPost({
        lang,
        category,
        title,
        body,
        authorName: getState().userName,
      });
      if (!savedInCloud) saveLocalForumPost(post);
      showToast(savedInCloud ? 'Dúvida publicada para toda a comunidade!' : 'Dúvida salva localmente!', 'ok');
      renderForumTab(container, root, showToast);
    } catch (err) {
      showToast(err.message || 'Não foi possível publicar.', 'warn');
    }
  });

  fetchForumPosts(lang, forumCategory, state.localForumPosts)
    .then((data) => {
      cachedForum = data;
      paintPosts(data);
    })
    .catch(() => {});
}
