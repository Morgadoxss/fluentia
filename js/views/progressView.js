/**
 * View: Progresso, Níveis, Certificados, Conquistas e Teste de Nivelamento.
 */

import {
  STUDY_PLANS,
  getLevels,
  getLevelMeta,
  getPlacementQuestions,
} from '../data/curriculum.js?v=20261221i';
import {
  getState,
  updateSettings,
  setDailyPlan,
  getLevelProgress,
  getGlobalStats,
  getBadges,
  setPlacementResult,
  exportProgressJson,
  resetAllProgress,
} from '../services/storage.js?v=20261221i';
import { escapeHtml } from '../services/speech.js?v=20261221i';

export function renderProgressView(root, { showToast, navigate }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const langName = lang === 'es' ? 'Espanhol' : 'Inglês';
  const levels = getLevels(lang);
  const stats = getGlobalStats(lang);
  const badges = getBadges(lang);
  const dailyPct = Math.min(100, Math.round((state.dailyXp / Math.max(1, state.dailyGoal)) * 100));
  const r = 56;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - dailyPct / 100);

  root.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Progresso &amp; Conquistas</h1>
        <p>Acompanhe sua evolução nos 5 níveis, habilidades, meta diária e emita seu certificado estilo Busuu.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-blue btn-sm" id="prog-placement-btn" type="button">🧭 Refazer Nivelamento</button>
        <button class="btn btn-secondary btn-sm" id="prog-export-btn" type="button">⬇️ Exportar JSON</button>
      </div>
    </div>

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
          Plano diário:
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
        <div class="kpi-card"><span>Ofensiva (Streak)</span><strong>🔥 ${state.streak} dia(s)</strong></div>
        <div class="kpi-card"><span>Lições Concluídas</span><strong>${stats.completedCount}/${stats.totalLessons}</strong></div>
        <div class="kpi-card"><span>Média Pronúncia</span><strong>${stats.avgPronunciation ? `${stats.avgPronunciation}%` : '—'}</strong></div>
        <div class="kpi-card"><span>Erros Dominados</span><strong>${stats.resolvedMistakes}</strong></div>
        <div class="kpi-card"><span>Palavras no Deck</span><strong>${stats.totalVocab}</strong></div>
      </div>
    </div>

    <h2 style="font-size:1.2rem;margin-bottom:12px;">Escada dos 5 Níveis &amp; Certificados (${langName})</h2>
    <div class="ladder-grid">
      ${levels.map((lvl) => {
        const p = getLevelProgress(lvl.id, lang);
        return `
          <div class="card" style="padding:16px;display:flex;flex-direction:column;gap:8px;border-top:4px solid ${lvl.color};">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:1.3rem;">${lvl.icon}</span>
              <span class="tag">${lvl.cefr}</span>
            </div>
            <strong>${escapeHtml(lvl.name)}</strong>
            <div class="level-mini-bar"><div class="level-mini-fill" style="width:${p.percent}%;background:${lvl.color};"></div></div>
            <span class="muted" style="font-size:0.78rem;">${p.done}/${p.total} lições (${p.percent}%)</span>
            <button class="btn btn-secondary btn-sm" style="margin-top:auto;" data-cert-level="${lvl.id}" type="button">
              ${p.percent === 100 ? '🏅 Emitir certificado' : '🎓 Ver prévia'}
            </button>
          </div>
        `;
      }).join('')}
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;margin-bottom:22px;">
      <section class="card">
        <h3 style="margin-bottom:14px;">Habilidades em ${langName}</h3>
        ${[
          ['Gramática', state.skills.grammar],
          ['Vocabulário', state.skills.vocabulary],
          ['Escuta (Listening)', state.skills.listening],
          ['Fala (Speaking)', state.skills.speaking],
          ['Pronúncia (ELSA)', state.skills.pronunciation],
        ]
          .map(
            ([label, val]) => `
            <div class="skill-bar-row">
              <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:600;">
                <span>${label}</span><span>${val}%</span>
              </div>
              <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${val}%"></div></div>
            </div>`
          )
          .join('')}
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <h3>Seu Perfil</h3>
        <label class="field-label" for="student-name-input">Nome exibido no certificado</label>
        <input id="student-name-input" class="text-input" type="text" value="${escapeHtml(state.userName || 'Estudante')}" />
        ${
          state.placementResult
            ? `<div class="info-banner">Último nivelamento: <strong>${getLevelMeta(state.placementResult.recommendedLevel, lang).name}</strong> (${state.placementResult.correct}/${state.placementResult.total} acertos).</div>`
            : `<p class="muted" style="font-size:0.85rem;">Ainda não fez o teste de nivelamento? Ele recomenda exatamente por onde começar em menos de 1 minuto.</p>`
        }
        <div style="display:flex;gap:8px;margin-top:auto;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="prog-go-trail" type="button">Ir para Trilha</button>
          <button class="btn btn-secondary btn-sm" id="prog-reset-btn" type="button" style="color:var(--accent-oddi);">🗑️ Resetar progresso</button>
        </div>
      </section>
    </div>

    <h2 style="font-size:1.2rem;margin-bottom:12px;">Conquistas</h2>
    <div class="badges-grid">
      ${badges
        .map(
          (b) => `
          <div class="badge-card ${b.unlocked ? '' : 'locked'}">
            <div class="badge-emoji">${b.icon}</div>
            <strong style="font-size:0.92rem;">${escapeHtml(b.title)}</strong>
            <span class="muted" style="font-size:0.78rem;">${escapeHtml(b.desc)}</span>
            <span class="tag ${b.unlocked ? 'tag-green' : ''}">${b.unlocked ? 'Desbloqueada' : 'Bloqueada'}</span>
          </div>`
        )
        .join('')}
    </div>
  `;

  root.querySelector('#daily-goal-select')?.addEventListener('change', (e) => {
    const mins = Number(e.target.value) || 15;
    const plan = STUDY_PLANS.find((p) => p.minutes === mins) || STUDY_PLANS[2];
    setDailyPlan(plan.minutes, plan.dailyXp);
    showToast(`Plano diário atualizado para ${plan.label} (${plan.dailyXp} XP)!`, 'ok');
    renderProgressView(root, { showToast, navigate });
  });

  root.querySelector('#student-name-input')?.addEventListener('change', (e) => {
    updateSettings({ userName: e.target.value.trim() || 'Estudante' });
    showToast('Nome atualizado para o certificado!', 'ok');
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
        <span style="font-size:0.8rem;font-weight:800;letter-spacing:0.12em;color:#059669;text-transform:uppercase;">Certificado FluentIA</span>
        <div style="font-size:2.6rem;">${lvl.icon}</div>
        <h2 style="font-size:1.7rem;color:#0f172a;">${escapeHtml(lvl.certificateTitle)}</h2>
        <p style="color:#475569;font-size:0.95rem;">Certificamos que</p>
        <div style="font-family:var(--font-display);font-size:1.85rem;font-weight:800;border-bottom:2px solid #10b981;padding:0 24px 4px;">
          ${escapeHtml(state.userName || 'Estudante')}
        </div>
        <p style="color:#475569;font-size:0.9rem;max-width:460px;">
          ${
            prog.percent === 100
              ? `concluiu com êxito 100% das lições do nível ${escapeHtml(lvl.name)} (${escapeHtml(lvl.cefr)}) com ${state.xp} XP acumulados.`
              : `está em progresso no nível ${escapeHtml(lvl.name)} (${prog.percent}% concluído — prévia do certificado). Complete todas as lições para selar 100%!`
          }
        </p>
        <span style="font-size:0.82rem;color:#64748b;margin-top:8px;">Emitido em ${dateStr} · FluentIA Language Platform</span>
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
// Modal: Teste de Nivelamento Rápido (5 questões)
// =========================================================
export function openPlacementModal({ showToast, onDone }) {
  const modal = document.getElementById('placement-modal');
  const body = document.getElementById('placement-modal-body');
  const lang = getState().activeLanguage || 'en';
  const questions = getPlacementQuestions(lang);
  let step = 0;
  let correct = 0;
  let selected = null;
  let revealed = false;

  const renderStep = () => {
    if (step >= questions.length) {
      const rec =
        correct <= 1
          ? 'iniciante'
          : correct === 2
            ? 'intermediario'
            : correct === 3
              ? 'avancado'
              : correct === 4
                ? 'fluente'
                : 'nativo';
      const meta = getLevelMeta(rec, lang);
      setPlacementResult({ correct, total: questions.length, recommendedLevel: rec, at: Date.now() });

      body.innerHTML = `
        <div class="player-wrap" style="text-align:center;align-items:center;padding:30px;">
          <div style="font-size:3rem;">${meta.icon}</div>
          <h2>Seu nível recomendado: ${escapeHtml(meta.name)} (${meta.cefr})</h2>
          <p class="muted">Você acertou <strong>${correct} de ${questions.length}</strong> questões.</p>
          <p style="max-width:420px;">${escapeHtml(meta.tagline)}</p>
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
                <span class="translation-reveal-label">🇧🇷 Tradução revelada</span>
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
    body.querySelectorAll('[data-pm-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = Number(btn.dataset.pmOpt);
        renderStep();
      });
    });
    body.querySelector('#pm-check')?.addEventListener('click', () => {
      if (selected === q.correctIndex) correct += 1;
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
