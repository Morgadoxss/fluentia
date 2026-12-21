/**
 * View: Revisão Inteligente (estilo Busuu + Anki)
 * 3 sub-abas: Flashcards 3D com repetição espaçada, Erros Capturados e Banco de Vocabulário.
 */

import { getLevelMeta } from '../data/curriculum.js?v=20261221k';
import { getState, reviewCard, resolveMistake } from '../services/storage.js?v=20261221k';
import { escapeHtml, isSameAnswer, speakText, prefetchSpeech } from '../services/speech.js?v=20261221k';

let activeSubtab = 'flashcards';
let cardIndex = 0;
let flipped = false;
let practicingMistakeId = null;
let fcKeyHandler = null;

function detachFcKeyHandler() {
  if (fcKeyHandler) {
    document.removeEventListener('keydown', fcKeyHandler);
    fcKeyHandler = null;
  }
}

export function renderReviewView(root, { showToast }) {
  const state = getState();
  const lang = state.activeLanguage || 'en';
  const langLabel = lang === 'es' ? 'Espanhol' : 'Inglês';
  const langFlag = lang === 'es' ? '🇪🇸' : '🇺🇸';
  const deck = (state.reviewDeck || []).filter((c) => (c.lang || 'en') === lang);
  const langMistakes = (state.mistakesLog || []).filter((m) => (m.lang || 'en') === lang);
  const openMistakes = langMistakes.filter((m) => !m.resolved);
  const resolvedMistakes = langMistakes.filter((m) => m.resolved);

  const safeIdx = deck.length ? cardIndex % deck.length : 0;
  const currentCard = deck[safeIdx];

  root.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Revisão Inteligente (${langFlag} ${langLabel})</h1>
        <p>Fixe vocabulário com repetição espaçada e elimine para sempre os erros capturados nas suas lições e na Conversação com IA.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <span class="tag tag-green">📚 ${deck.length} palavras no deck</span>
        <span class="tag ${openMistakes.length ? 'tag-red' : 'tag-green'}">🛠️ ${openMistakes.length} erro(s) para revisar</span>
      </div>
    </div>

    <div class="subtabs">
      <button class="subtab-btn ${activeSubtab === 'flashcards' ? 'active' : ''}" data-subtab="flashcards" type="button">🃏 Flashcards (${deck.length})</button>
      <button class="subtab-btn ${activeSubtab === 'mistakes' ? 'active' : ''}" data-subtab="mistakes" type="button">🛠️ Erros Capturados (${openMistakes.length})</button>
      <button class="subtab-btn ${activeSubtab === 'vocab' ? 'active' : ''}" data-subtab="vocab" type="button">📖 Banco de Vocabulário</button>
    </div>

    <div id="review-subtab-content"></div>
  `;

  root.querySelectorAll('[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSubtab = btn.dataset.subtab;
      flipped = false;
      renderReviewView(root, { showToast });
    });
  });

  const container = root.querySelector('#review-subtab-content');

  if (activeSubtab === 'flashcards') {
    if (!currentCard) {
      detachFcKeyHandler();
      container.innerHTML = `<div class="card"><p class="muted">Seu deck está vazio. Salve palavras dentro das lições para revisar aqui!</p></div>`;
      return;
    }
    prefetchSpeech(currentCard.example || currentCard.term, { accent: state.accent });
    const lvl = getLevelMeta(currentCard.level, lang);
    container.innerHTML = `
      <div style="text-align:center;margin-bottom:10px;" class="muted">
        Carta ${safeIdx + 1} de ${deck.length} · Caixa Leitner <strong>${currentCard.box}/5</strong> · ${lvl.icon} ${lvl.name}
      </div>

      <div class="flashcard-stage">
        <div class="flashcard ${flipped ? 'flipped' : ''}" id="fc-card" role="button" tabindex="0" aria-label="Virar flashcard">
          ${
            !flipped
              ? `
                <span class="tag tag-blue">${langFlag} ${langLabel} — clique para revelar a tradução</span>
                <div class="flashcard-term">${escapeHtml(currentCard.term)}</div>
                ${currentCard.example ? `<p class="muted" style="max-width:420px;">"${escapeHtml(currentCard.example)}"</p>` : ''}
                <button class="btn btn-secondary btn-sm" id="fc-speak" type="button">🔊 Ouvir pronúncia</button>
              `
              : `
                <span class="tag tag-green">🇧🇷 Tradução &amp; Fixação</span>
                <div class="flashcard-term" style="font-size:1.5rem;">${escapeHtml(currentCard.pt)}</div>
                <div style="font-weight:700;">${lang.toUpperCase()}: ${escapeHtml(currentCard.term)}</div>
                ${currentCard.example ? `<p class="muted" style="max-width:420px;">Exemplo: "${escapeHtml(currentCard.example)}"</p>` : ''}
              `
          }
        </div>
      </div>

      <div class="flashcard-actions">
        ${
          !flipped
            ? `<button class="btn btn-primary" id="fc-flip-btn" type="button">👀 Mostrar tradução</button>`
            : `
              <button class="btn btn-oddi" data-rate="again" type="button">😓 Difícil (+3 XP)</button>
              <button class="btn btn-blue" data-rate="good" type="button">👍 Bom (+6 XP)</button>
              <button class="btn btn-primary" data-rate="easy" type="button">🚀 Fácil (+6 XP)</button>
            `
        }
      </div>
    `;

    const toggleFlip = () => {
      flipped = !flipped;
      renderReviewView(root, { showToast });
    };
    container.querySelector('#fc-speak')?.addEventListener('click', (e) => {
      e.stopPropagation();
      speakText(currentCard.example || currentCard.term, { accent: getState().accent, rate: 0.95 });
    });
    container.querySelector('#fc-card')?.addEventListener('click', toggleFlip);
    container.querySelector('#fc-flip-btn')?.addEventListener('click', toggleFlip);
    container.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        reviewCard(currentCard.id, btn.dataset.rate);
        cardIndex = (safeIdx + 1) % Math.max(1, getState().reviewDeck.length);
        flipped = false;
        showToast(`Revisão registrada!`, 'ok');
        renderReviewView(root, { showToast });
      });
    });

    detachFcKeyHandler();
    fcKeyHandler = (e) => {
      if (!document.getElementById('fc-card')) {
        detachFcKeyHandler();
        return;
      }
      const tag = (e.target?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggleFlip();
      } else if (flipped && ['1', '2', '3'].includes(e.key)) {
        const rateMap = { '1': 'again', '2': 'good', '3': 'easy' };
        reviewCard(currentCard.id, rateMap[e.key]);
        cardIndex = (safeIdx + 1) % Math.max(1, getState().reviewDeck.length);
        flipped = false;
        showToast('Revisão registrada!', 'ok');
        renderReviewView(root, { showToast });
      }
    };
    document.addEventListener('keydown', fcKeyHandler);
    return;
  }
  detachFcKeyHandler();

  if (activeSubtab === 'mistakes') {
    if (langMistakes.length === 0) {
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:40px 24px;">
          <div style="font-size:2.6rem;">✨</div>
          <h3 style="margin-top:8px;">Caderno de erros zerado!</h3>
          <p class="muted" style="margin-top:6px;">Quando você errar algum exercício na Trilha ou alguma frase na Conversação com IA, o erro vem parar automaticamente aqui para você dominar.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${[...openMistakes, ...resolvedMistakes]
          .map((m) => {
            const isPracticing = practicingMistakeId === m.id;
            return `
              <article class="mistake-item ${m.resolved ? 'resolved' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="tag ${m.resolved ? 'tag-green' : 'tag-red'}">${m.resolved ? '✅ Dominado' : `❌ Revisar (${m.count || 1}x)`}</span>
                  <span class="muted" style="font-size:0.76rem;">Origem: ${escapeHtml(m.source)}</span>
                </div>
                <div>
                  <span class="corr-wrong">${escapeHtml(m.wrong)}</span>
                  <span style="margin:0 6px;">→</span>
                  <span class="corr-fix">${escapeHtml(m.fix)}</span>
                </div>
                <p class="muted" style="font-size:0.86rem;">${escapeHtml(m.explanationPt)}</p>
                ${m.translationPt ? `<p style="font-size:0.84rem;color:var(--accent-blue);"><strong>🇧🇷 Tradução:</strong> ${escapeHtml(m.translationPt)}</p>` : ''}
                ${
                  !m.resolved
                    ? isPracticing
                      ? `<form class="mistake-practice-form" data-mid="${m.id}" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
                          <input class="text-input" style="flex:1;min-width:200px;" type="text" placeholder="Digite a forma corrigida: ${escapeHtml(m.fix)}" />
                          <button class="btn btn-primary btn-sm" type="submit">Validar (+10 XP)</button>
                        </form>`
                      : `<div style="display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;">
                          <button class="btn btn-secondary btn-sm" data-say-fix="${escapeHtml(m.fix)}" type="button">🔊 Ouvir correta</button>
                          <button class="btn btn-primary btn-sm" data-practice="${m.id}" type="button">✍️ Praticar correção</button>
                          <button class="btn btn-secondary btn-sm" data-mark-ok="${m.id}" type="button">Marcar como dominado (+10 XP)</button>
                        </div>`
                    : ''
                }
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-say-fix]').forEach((btn) => {
      btn.addEventListener('click', () => speakText(btn.dataset.sayFix, { accent: getState().accent }));
    });
    container.querySelectorAll('[data-practice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        practicingMistakeId = btn.dataset.practice;
        renderReviewView(root, { showToast });
      });
    });
    container.querySelectorAll('[data-mark-ok]').forEach((btn) => {
      btn.addEventListener('click', () => {
        resolveMistake(btn.dataset.markOk);
        showToast('+10 XP · Erro superado!', 'ok');
        renderReviewView(root, { showToast });
      });
    });
    container.querySelectorAll('.mistake-practice-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const mid = form.dataset.mid;
        const m = langMistakes.find((x) => x.id === mid);
        const val = form.querySelector('input')?.value || '';
        if (m && isSameAnswer(val, m.fix)) {
          resolveMistake(mid);
          practicingMistakeId = null;
          showToast('Na mosca! +10 XP e erro marcado como dominado!', 'ok');
          renderReviewView(root, { showToast });
        } else {
          showToast(`Quase! Esperado: "${m?.fix}"`, 'warn');
        }
      });
    });
    return;
  }

  // Sub-aba Vocabulário
  container.innerHTML = `
    <div class="vocab-grid">
      ${deck
        .map((v) => {
          const lvl = getLevelMeta(v.level, lang);
          return `
            <article class="card" style="padding:16px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="tag">${lvl.icon} ${lvl.name}</span>
                <span class="tag ${v.mastered ? 'tag-green' : 'tag-blue'}">Box ${v.box}/5</span>
              </div>
              <strong style="font-size:1.05rem;">${escapeHtml(v.term)}</strong>
              <span style="color:var(--primary-dark);font-weight:600;font-size:0.9rem;">🇧🇷 ${escapeHtml(v.pt)}</span>
              ${v.example ? `<span class="muted" style="font-size:0.8rem;">"${escapeHtml(v.example)}"</span>` : ''}
              <button class="btn btn-secondary btn-sm" style="margin-top:auto;" data-say-vocab="${escapeHtml(v.example || v.term)}" type="button">🔊 Ouvir</button>
            </article>
          `;
        })
        .join('')}
    </div>
  `;

  container.querySelectorAll('[data-say-vocab]').forEach((btn) => {
    btn.addEventListener('click', () => speakText(btn.dataset.sayVocab, { accent: getState().accent }));
  });
}
