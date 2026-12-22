/**
 * View: Progresso, Metas Personalizadas, Loja de XP, Central Modo Offline,
 * Certificados, 14 Conquistas e Teste de Nivelamento Real (12 questões com áudio).
 */

import {
  STUDY_PLANS,
  getLevels,
  getLevelMeta,
  getPlacementQuestions,
} from '../data/curriculum.js?v=20261222c';
import {
  getState,
  updateSettings,
  setCustomGoals,
  buyShopItem,
  getLevelProgress,
  getGlobalStats,
  getComputedSkills,
  getSkillDetails,
  getBadges,
  setPlacementResult,
  exportProgressJson,
  resetAllProgress,
} from '../services/storage.js?v=20261222c';
import { escapeHtml, speakText } from '../services/speech.js?v=20261222c';
import { REGIONS, getWeekPeriodLabel } from '../services/socialService.js?v=20261222c';
import {
  isOnline,
  getOfflineCacheStats,
  downloadLevelAudioPack,
  clearOfflineAudioCache,
} from '../services/offlineManager.js?v=20261222c';
import { iconSvg, langBadge } from '../utils/icons.js?v=20261222c';

let offlineDownloading = false;
let offlineProgress = null;

export function renderProgressView(root, { showToast, navigate }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const langName = lang === 'es' ? 'Espanhol' : 'Inglês';
  const levels = getLevels(lang);
  const stats = getGlobalStats(lang);
  const skills = getComputedSkills(lang, state);
  const skillDetails = getSkillDetails(lang, state);
  const badges = getBadges(lang);
  const dailyPct = Math.min(100, Math.round((state.dailyXp / Math.max(1, state.dailyGoal)) * 100));
  const r = 56;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - dailyPct / 100);
  const boostLeftMin = Math.max(0, Math.ceil(((state.xpBoostUntil || 0) - Date.now()) / 60000));

  root.innerHTML = `
    <section class="view-hero-banner" style="--hero-color:#8b5cf6;">
      <div class="hero-main">
        <div class="hero-eyebrow">
          <span class="hero-level-pill" style="--lvl-color:#8b5cf6;">${iconSvg('chart', 14)} Painel de Evolução</span>
          <span class="trail-stat-chip">${state.streak} dia(s)</span>
          <span class="trail-stat-chip">${stats.completedCount}/${stats.totalLessons} lições</span>
        </div>
        <h1 class="hero-title" style="font-size:1.55rem;">Progresso, Metas &amp; Offline</h1>
        <p class="muted" style="font-size:0.88rem;max-width:600px;">Ajuste suas metas diárias, use XP na loja e salve áudios do curso para estudar offline.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:2px;">
          <button class="btn btn-blue btn-sm" id="prog-placement-btn" type="button">${iconSvg('compass', 15)} Teste de nivelamento (12 questões)</button>
          <button class="btn btn-secondary btn-sm" id="prog-export-btn" type="button">${iconSvg('download', 15)} Exportar JSON</button>
        </div>
      </div>
    </section>

    <div class="progress-top-grid">
      <div class="card goal-ring-card">
        <span class="tag tag-green">Meta diária</span>
        <svg width="144" height="144" viewBox="0 0 144 144" aria-label="Meta diária ${dailyPct}%">
          <circle cx="72" cy="72" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="14" />
          <circle
            cx="72" cy="72" r="${r}" fill="none"
            stroke="var(--primary)" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
            transform="rotate(-90 72 72)"
          />
          <text x="72" y="68" text-anchor="middle" fill="var(--text)" font-size="26" font-weight="800" font-family="Plus Jakarta Sans">${dailyPct}%</text>
          <text x="72" y="88" text-anchor="middle" fill="var(--text-muted)" font-size="12" font-weight="600">${state.dailyXp}/${state.dailyGoal} XP</text>
        </svg>
        <label class="muted" style="font-size:0.8rem;">
          Plano base:
          <select id="daily-goal-select" class="level-select" style="margin-left:4px;padding:3px 8px;">
            ${STUDY_PLANS
              .map(
                (p) =>
                  `<option value="${p.minutes}" ${Number(state.dailyMinutes || 15) === p.minutes ? 'selected' : ''}>${p.label}/dia (${p.dailyXp} XP)</option>`
              )
              .join('')}
          </select>
        </label>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><span>XP Total</span><strong style="color:var(--primary);">${state.xp}</strong></div>
        <div class="kpi-card"><span>XP da semana</span><strong>${state.weeklyXp || 0}</strong><small class="muted">${getWeekPeriodLabel()}</small></div>
        <div class="kpi-card"><span>Ofensiva (Streak)</span><strong>🔥 ${state.streak} dia(s)</strong></div>
        <div class="kpi-card"><span>Escudos de Ofensiva</span><strong>🛡️ ${state.streakFreezes || 0}/3</strong></div>
        <div class="kpi-card"><span>Lições Concluídas</span><strong>${stats.completedCount}/${stats.totalLessons}</strong></div>
        <div class="kpi-card"><span>Média Pronúncia</span><strong>${stats.avgPronunciation ? `${stats.avgPronunciation}%` : '—'}</strong></div>
        <div class="kpi-card"><span>Palavras no Deck</span><strong>${stats.totalVocab}</strong></div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;margin-bottom:22px;">
      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <h3>🎯 Metas Diárias Personalizadas</h3>
        <label class="field-label" for="custom-xp-range">Meta diária customizada: <strong id="custom-xp-label">${state.dailyGoal} XP</strong></label>
        <input id="custom-xp-range" type="range" min="20" max="300" step="10" value="${state.dailyGoal}" />
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label class="field-label" for="custom-focus">Foco principal</label>
            <select id="custom-focus" class="level-select" style="width:100%;">
              <option value="trabalho" ${(state.studyFocus || 'trabalho') === 'trabalho' ? 'selected' : ''}>💼 Trabalho</option>
              <option value="viagem" ${state.studyFocus === 'viagem' ? 'selected' : ''}>✈️ Viagem</option>
              <option value="entrevista" ${state.studyFocus === 'entrevista' ? 'selected' : ''}>🎤 Entrevista</option>
              <option value="fluencia" ${state.studyFocus === 'fluencia' ? 'selected' : ''}>👑 Fluência Geral</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="custom-days">Dias por semana</label>
            <select id="custom-days" class="level-select" style="width:100%;">
              ${[3, 4, 5, 6, 7].map((d) => `<option value="${d}" ${Number(state.studyDaysPerWeek || 5) === d ? 'selected' : ''}>${d}x na semana</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="field-label" for="custom-region">Região (para ranking localizado)</label>
          <select id="custom-region" class="level-select" style="width:100%;">
            ${REGIONS.map((reg) => `<option value="${escapeHtml(reg)}" ${(state.region || 'Brasil') === reg ? 'selected' : ''}>📍 ${escapeHtml(reg)}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-save-goals" type="button" style="align-self:flex-start;">Salvar metas</button>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <h3>🛍️ Loja de XP &amp; Poderes</h3>
        <div class="shop-item">
          <div>
            <strong>🛡️ Congelar Ofensiva (${state.streakFreezes || 0}/3)</strong>
            <p class="muted" style="font-size:0.8rem;">Se você perder 1 dia, o escudo salva sua ofensiva automaticamente.</p>
          </div>
          <button class="btn btn-secondary btn-sm" data-buy="streak-freeze" type="button">120 XP</button>
        </div>
        <div class="shop-item">
          <div>
            <strong>⚡ Boost 2x XP (15 min)</strong>
            <p class="muted" style="font-size:0.8rem;">${boostLeftMin > 0 ? `Ativo agora! Restam ~${boostLeftMin} min.` : 'Dobra todo o XP de lições, pílulas e chat por 15 minutos.'}</p>
          </div>
          <button class="btn btn-primary btn-sm" data-buy="xp-boost" type="button">100 XP</button>
        </div>
        <div class="muted" style="font-size:0.8rem;">Saldo disponível: <strong>${state.xp} XP</strong></div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <h3>📶 Central Modo Offline</h3>
          <span class="tag ${isOnline() ? 'tag-green' : 'tag-warn'}">${isOnline() ? 'Online' : 'Offline'}</span>
        </div>
        <p class="muted" style="font-size:0.83rem;" id="offline-stats-text">Verificando cache local...</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <select id="offline-level-select" class="level-select" style="flex:1;min-width:140px;">
            ${levels.map((l) => `<option value="${l.id}" ${l.id === state.activeLevel ? 'selected' : ''}>${l.icon} ${l.name} (${l.cefr})</option>`).join('')}
          </select>
          <button class="btn btn-primary btn-sm" id="btn-download-offline" type="button" ${offlineDownloading ? 'disabled' : ''}>
            ${offlineDownloading ? 'Baixando...' : '⬇️ Baixar nível'}
          </button>
        </div>
        ${
          offlineProgress
            ? `<div>
                <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${offlineProgress.percent}%;"></div></div>
                <span class="muted" style="font-size:0.78rem;">${offlineProgress.done}/${offlineProgress.total} áudios (${offlineProgress.percent}%)</span>
              </div>`
            : ''
        }
        <button class="btn-ghost-sm" id="btn-clear-offline" type="button" style="align-self:flex-start;">Limpar áudios baixados</button>
      </section>
    </div>

    <h2 style="font-size:1.2rem;margin-bottom:12px;">Escada dos 5 Níveis · ${langName} <span class="muted" style="font-size:0.82rem;font-weight:500;">(prévia de certificado)</span></h2>
    <div class="ladder-grid">
      ${levels.map((lvl) => {
        const p = getLevelProgress(lvl.id, lang);
        return `
          <div class="card" style="padding:16px;display:flex;flex-direction:column;gap:8px;border-top:4px solid ${lvl.color};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:0.9rem;">${escapeHtml(lvl.name)}</strong>
              <span class="tag">${lvl.cefr}</span>
            </div>
            <div class="level-mini-bar"><div class="level-mini-fill" style="width:${p.percent}%;background:${lvl.color};"></div></div>
            <span class="muted" style="font-size:0.78rem;">${p.done}/${p.total} lições (${p.percent}%)</span>
            <button class="btn btn-secondary btn-sm" style="margin-top:auto;" data-cert-level="${lvl.id}" type="button">
              Ver prévia
            </button>
          </div>
        `;
      }).join('')}
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;margin-bottom:22px;">
      <section class="card">
        <h3 style="margin-bottom:14px;">Habilidades em ${langName}</h3>
        ${[
          ['Gramática', skillDetails.grammar],
          ['Vocabulário', skillDetails.vocabulary],
          ['Escuta (Listening)', skillDetails.listening],
          ['Fala (Speaking)', skillDetails.speaking],
          ['Pronúncia', skillDetails.pronunciation],
        ]
          .map(
            ([label, detail]) => `
            <div class="skill-bar-row" title="${escapeHtml(detail.basis)}">
              <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
                <span>${label}</span><span>${detail.hasData ? `${detail.value}%` : 'Sem dados ainda'}</span>
              </div>
              <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${detail.hasData ? detail.value : 0}%"></div></div>
              <small class="muted skill-basis">${escapeHtml(detail.basis)}</small>
            </div>`
          )
          .join('')}
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <h3>Seu Perfil</h3>
        <label class="field-label" for="student-name-input">Nome exibido no ranking e na prévia</label>
        <input id="student-name-input" class="text-input" type="text" value="${escapeHtml(state.userName || 'Estudante')}" />
        ${
          state.placementResult
            ? `<div class="info-banner">Último nivelamento: <strong>${getLevelMeta(state.placementResult.recommendedLevel, lang).name}</strong> (${state.placementResult.correct}/${state.placementResult.total} acertos).</div>`
            : `<p class="muted" style="font-size:0.85rem;">Faça o teste de nivelamento de 12 questões com áudio para saber exatamente por onde começar.</p>`
        }
        <div style="display:flex;gap:8px;margin-top:auto;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="prog-go-trail" type="button">Ir para Trilha</button>
          <button class="btn btn-secondary btn-sm" id="prog-reset-btn" type="button" style="color:var(--accent-oddi);">🗑️ Resetar progresso</button>
        </div>
      </section>
    </div>

    <h2 style="font-size:1.2rem;margin-bottom:12px;">Conquistas (${badges.filter((b) => b.unlocked).length}/${badges.length})</h2>
    <div class="badges-grid">
      ${badges
        .map((b) => {
          const pct = Math.min(100, Math.round(((b.current || 0) / Math.max(1, b.target || 1)) * 100));
          return `
            <div class="badge-card ${b.unlocked ? '' : 'locked'}">
              <div class="badge-emoji">${b.icon}</div>
              <strong style="font-size:0.92rem;">${escapeHtml(b.title)}</strong>
              <span class="muted" style="font-size:0.78rem;">${escapeHtml(b.desc)}</span>
              <div class="level-mini-bar" style="width:100%;margin-top:4px;"><div class="level-mini-fill" style="width:${pct}%;"></div></div>
              <span class="tag ${b.unlocked ? 'tag-green' : ''}">${b.unlocked ? 'Desbloqueada' : `${b.current}/${b.target}`}</span>
            </div>`;
        })
        .join('')}
    </div>
  `;

  // Offline stats
  getOfflineCacheStats().then((st) => {
    const el = root.querySelector('#offline-stats-text');
    if (!el) return;
    if (!st.supported) {
      el.textContent = 'Cache offline não disponível neste navegador.';
      return;
    }
    el.textContent = `${st.audioFiles} áudios salvos (~${st.estimatedMb} MB) + ${st.appFiles} arquivos do app prontos para uso sem internet.`;
  });

  root.querySelector('#custom-xp-range')?.addEventListener('input', (e) => {
    const lbl = root.querySelector('#custom-xp-label');
    if (lbl) lbl.textContent = `${e.target.value} XP`;
  });

  root.querySelector('#btn-save-goals')?.addEventListener('click', () => {
    const dailyGoal = Number(root.querySelector('#custom-xp-range')?.value) || 80;
    const studyFocus = root.querySelector('#custom-focus')?.value || 'trabalho';
    const studyDaysPerWeek = Number(root.querySelector('#custom-days')?.value) || 5;
    const region = root.querySelector('#custom-region')?.value || 'Brasil';
    setCustomGoals({ dailyGoal, studyFocus, studyDaysPerWeek, region });
    showToast(`Metas salvas! (${dailyGoal} XP/dia · ${studyDaysPerWeek}x/sem · ${region})`, 'ok');
    renderProgressView(root, { showToast, navigate });
  });

  root.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = buyShopItem(btn.dataset.buy);
      if (res.ok) {
        showToast(res.message, 'ok');
        renderProgressView(root, { showToast, navigate });
      } else {
        showToast(res.error, 'warn');
      }
    });
  });

  root.querySelector('#btn-download-offline')?.addEventListener('click', async () => {
    const lvlId = root.querySelector('#offline-level-select')?.value || state.activeLevel;
    offlineDownloading = true;
    offlineProgress = { done: 0, total: 1, percent: 0 };
    renderProgressView(root, { showToast, navigate });
    try {
      const res = await downloadLevelAudioPack(
        lvlId,
        lang,
        getState().studioVoice || 'female',
        (prog) => {
          offlineProgress = prog;
          const statsTxt = root.querySelector('#offline-stats-text');
          if (statsTxt) statsTxt.textContent = `Baixando pacote offline: ${prog.done}/${prog.total} áudios (${prog.percent}%)...`;
        }
      );
      showToast(`✅ ${res.total} áudios prontos para uso offline! (${res.cachedNow} novos baixados)`, 'ok');
    } catch (err) {
      showToast(err.message || 'Falha ao baixar pacote offline.', 'warn');
    } finally {
      offlineDownloading = false;
      renderProgressView(root, { showToast, navigate });
    }
  });

  root.querySelector('#btn-clear-offline')?.addEventListener('click', async () => {
    await clearOfflineAudioCache();
    offlineProgress = null;
    showToast('Cache de áudios offline limpo.');
    renderProgressView(root, { showToast, navigate });
  });

  root.querySelector('#daily-goal-select')?.addEventListener('change', (e) => {
    const mins = Number(e.target.value) || 15;
    const plan = STUDY_PLANS.find((p) => p.minutes === mins) || STUDY_PLANS[2];
    setCustomGoals({ dailyMinutes: plan.minutes, dailyGoal: plan.dailyXp });
    showToast(`Plano diário atualizado para ${plan.label} (${plan.dailyXp} XP)!`, 'ok');
    renderProgressView(root, { showToast, navigate });
  });

  root.querySelector('#student-name-input')?.addEventListener('change', (e) => {
    updateSettings({ userName: e.target.value.trim() || 'Estudante' });
    showToast('Nome atualizado para o certificado e ranking!', 'ok');
  });

  root.querySelectorAll('[data-cert-level]').forEach((btn) => {
    btn.addEventListener('click', () => openCertificateModal(btn.dataset.certLevel));
  });

  root.querySelector('#prog-placement-btn')?.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('fluentia:open-placement'));
  });

  root.querySelector('#prog-go-trail')?.addEventListener('click', () => navigate('trail'));

  root.querySelector('#prog-export-btn')?.addEventListener('click', () => {
    const blob = new Blob([exportProgressJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fluentia-progresso.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Progresso exportado!', 'ok');
  });

  root.querySelector('#prog-reset-btn')?.addEventListener('click', () => {
    if (confirm('Tem certeza que deseja zerar todo o seu progresso salvo?')) {
      resetAllProgress();
      showToast('Progresso zerado.');
      renderProgressView(root, { showToast, navigate });
    }
  });
}

// =========================================================
// Modal: Certificado estilo Busuu
// =========================================================
export function openCertificateModal(levelId) {
  const modal = document.getElementById('cert-modal');
  const body = document.getElementById('cert-modal-body');
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const lvl = getLevelMeta(levelId, lang);
  const prog = getLevelProgress(levelId, lang);
  const dateStr = new Date().toLocaleDateString('pt-BR');

  body.innerHTML = `
    <div style="padding:24px;display:flex;flex-direction:column;gap:16px;">
      <div class="certificate-frame">
        <span style="font-size:0.78rem;font-weight:800;letter-spacing:0.12em;color:#059669;text-transform:uppercase;">Prévia de certificado · uso pessoal</span>
        <h2 style="font-size:1.7rem;color:#0f172a;">${escapeHtml(lvl.certificateTitle)}</h2>
        <p style="color:#475569;font-size:0.95rem;">Prévia gerada para</p>
        <div style="font-family:var(--font-display);font-size:1.85rem;font-weight:800;border-bottom:2px solid #10b981;padding:0 24px 4px;">
          ${escapeHtml(state.userName || 'Estudante')}
        </div>
        <p style="color:#475569;font-size:0.9rem;max-width:460px;">
          ${
            prog.percent === 100
              ? `concluiu 100% das lições do nível ${escapeHtml(lvl.name)} (${escapeHtml(lvl.cefr)}) com ${state.xp} XP acumulados. (Prévia visual — sem validade oficial verificada.)`
              : `está em progresso no nível ${escapeHtml(lvl.name)} (${prog.percent}% concluído — prévia visual para uso pessoal).`
          }
        </p>
        <span style="font-size:0.82rem;color:#64748b;margin-top:8px;">Gerado em ${dateStr} · FluentIA</span>
      </div>
      <div class="modal-actions no-print">
        <button class="btn btn-secondary" id="cert-close" type="button">Fechar</button>
        <button class="btn btn-primary" id="cert-print" type="button">🖨️ Imprimir / Salvar PDF</button>
      </div>
    </div>
  `;
  modal.hidden = false;
  body.querySelector('#cert-close')?.addEventListener('click', () => (modal.hidden = true));
  body.querySelector('#cert-print')?.addEventListener('click', () => window.print());
}

// =========================================================
// Modal: Teste de Nivelamento Real (12 questões com áudio)
// =========================================================
export function openPlacementModal({ showToast, onDone }) {
  const modal = document.getElementById('placement-modal');
  const body = document.getElementById('placement-modal-body');
  const lang = getState().activeLanguage || 'en';
  const questions = getPlacementQuestions(lang);
  const byLevel = {};
  let step = 0;
  let correct = 0;
  let selected = null;
  let revealed = false;

  const renderStep = () => {
    if (step >= questions.length) {
      const pct = correct / Math.max(1, questions.length);
      const rec =
        pct < 0.3
          ? 'iniciante'
          : pct < 0.55
            ? 'intermediario'
            : pct < 0.78
              ? 'avancado'
              : pct < 0.92
                ? 'fluente'
                : 'nativo';
      const meta = getLevelMeta(rec, lang);
      setPlacementResult({ correct, total: questions.length, recommendedLevel: rec, byLevel, at: Date.now() });

      const levels = getLevels(lang);
      body.innerHTML = `
        <div class="player-wrap" style="text-align:center;align-items:center;padding:28px;gap:14px;">
          <div style="font-size:3rem;">${meta.icon}</div>
          <h2>Seu nível recomendado: ${escapeHtml(meta.name)} (${meta.cefr})</h2>
          <p class="muted">Você acertou <strong>${correct} de ${questions.length}</strong> questões (${Math.round(pct * 100)}%).</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;width:100%;max-width:520px;">
            ${levels
              .map((l) => {
                const st = byLevel[l.id] || { ok: 0, total: 0 };
                return `<div class="card" style="padding:10px;text-align:center;">
                  <div style="font-size:1.1rem;">${l.icon}</div>
                  <strong style="font-size:0.78rem;">${l.name}</strong>
                  <div class="muted" style="font-size:0.75rem;">${st.ok}/${st.total}</div>
                </div>`;
              })
              .join('')}
          </div>
          <p style="max-width:440px;">${escapeHtml(meta.tagline)}</p>
          <button class="btn btn-primary" id="pm-done" type="button">Ir para ${escapeHtml(meta.name)} →</button>
        </div>
      `;
      body.querySelector('#pm-done')?.addEventListener('click', () => {
        modal.hidden = true;
        showToast(`Nível ajustado para ${meta.name}!`, 'ok');
        onDone?.();
      });
      return;
    }

    const q = questions[step];
    body.innerHTML = `
      <div class="player-wrap">
        <div class="player-top">
          <button class="icon-btn" id="pm-close" type="button" aria-label="Fechar">✕</button>
          <div class="player-progress"><div class="player-progress-fill" style="width:${Math.round((step / questions.length) * 100)}%"></div></div>
          <span class="muted">${step + 1}/${questions.length}</span>
        </div>
        <div class="exercise-prompt">${escapeHtml(q.promptPt)}</div>
        ${
          q.isListening
            ? `<div class="audio-controls-row" style="margin-bottom:10px;">
                <button class="btn btn-blue btn-sm" id="pm-listen-normal" type="button">🔊 Ouvir áudio (0ms)</button>
                <button class="btn btn-secondary btn-sm" id="pm-listen-slow" type="button">🐢 Devagar (0.75x)</button>
              </div>`
            : ''
        }
        <div class="option-grid">
          ${q.options
            .map((opt, idx) => {
              let cls = 'option-btn';
              if (revealed) {
                if (idx === q.correctIndex) cls += ' correct';
                else if (idx === selected) cls += ' wrong';
              } else if (idx === selected) cls += ' selected';
              return `<button class="${cls}" data-pm-opt="${idx}" type="button" ${revealed ? 'disabled' : ''}>
                <span class="opt-key">${idx + 1}</span><span>${escapeHtml(opt)}</span>
              </button>`;
            })
            .join('')}
        </div>
        ${
          revealed
            ? `<div class="translation-reveal">
                <span class="translation-reveal-label">${langBadge('PT')} Tradução revelada</span>
                <div class="translation-reveal-pt">${escapeHtml(q.translationPt)}</div>
                <div class="muted" style="font-size:0.86rem;">Correta: <strong>${escapeHtml(q.answerEn)}</strong></div>
              </div>`
            : ''
        }
        <div class="player-footer">
          <span></span>
          ${
            revealed
              ? `<button class="btn btn-primary" id="pm-next" type="button">Próxima →</button>`
              : `<button class="btn btn-primary" id="pm-check" type="button" ${selected === null ? 'disabled' : ''}>Verificar</button>`
          }
        </div>
      </div>
    `;

    body.querySelector('#pm-close')?.addEventListener('click', () => (modal.hidden = true));
    body.querySelector('#pm-listen-normal')?.addEventListener('click', () => {
      speakText(q.audioText, { accent: getState().accent, rate: 1.0 });
    });
    body.querySelector('#pm-listen-slow')?.addEventListener('click', () => {
      speakText(q.audioText, { accent: getState().accent, rate: 0.75 });
    });
    body.querySelectorAll('[data-pm-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = Number(btn.dataset.pmOpt);
        renderStep();
      });
    });
    body.querySelector('#pm-check')?.addEventListener('click', () => {
      const ok = selected === q.correctIndex;
      if (ok) correct += 1;
      byLevel[q.level] = byLevel[q.level] || { ok: 0, total: 0 };
      byLevel[q.level].total += 1;
      if (ok) byLevel[q.level].ok += 1;
      revealed = true;
      renderStep();
    });
    body.querySelector('#pm-next')?.addEventListener('click', () => {
      step += 1;
      selected = null;
      revealed = false;
      renderStep();
    });
  };

  modal.hidden = false;
  renderStep();
}
