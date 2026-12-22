/**
 * View: Revisão Inteligente (estilo Busuu + Anki)
 * 3 sub-abas: Flashcards 3D com repetição espaçada, Erros Capturados (com Diagnóstico & Treino Cirúrgico)
 * e Dicionário Interativo (busca em todo o currículo + salvar no Anki).
 */

import {
  getLevels,
  getLevelMeta,
  getAllVocabItems,
  classifyMistakeCategory,
  buildWeaknessDrillLesson,
} from '../data/curriculum.js?v=20261221ae';
import { getState, getOpenMistakes, reviewCard, resolveMistake, addVocabToDeck } from '../services/storage.js?v=20261221ae';
import { escapeHtml, isSameAnswer, speakText, prefetchSpeech } from '../services/speech.js?v=20261221ae';
import { iconSvg, langBadge } from '../utils/icons.js?v=20261221ae';

let activeSubtab = 'flashcards';
let cardIndex = 0;
let flipped = false;
let practicingMistakeId = null;
let fcKeyHandler = null;
let dictQuery = '';
let dictLevel = 'all';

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
  const langTag = langBadge(lang);
  const deck = (state.reviewDeck || []).filter((c) => (c.lang || 'en') === lang);
  const langMistakes = (state.mistakesLog || []).filter((m) => (m.lang || 'en') === lang);
  const openMistakes = getOpenMistakes(lang, state);
  const resolvedMistakes = langMistakes.filter((m) => m.resolved);

  const safeIdx = deck.length ? cardIndex % deck.length : 0;
  const currentCard = deck[safeIdx];

  root.innerHTML = `
    <section class="view-hero-banner" style="--hero-color:#10b981;">
      <div class="hero-main">
        <div class="hero-eyebrow">
          <span class="hero-level-pill" style="--lvl-color:#10b981;">${iconSvg('brain', 14)} Revisão &amp; Memória</span>
          <span class="trail-stat-chip">${deck.length} no deck</span>
          <span class="trail-stat-chip" style="color:${openMistakes.length ? '#fb7185' : '#34d399'};">${openMistakes.length} erro(s) abertos</span>
        </div>
        <h1 class="hero-title" style="font-size:1.55rem;">Revisão &amp; Dicionário · ${langTag} ${langLabel}</h1>
        <p class="muted" style="font-size:0.88rem;max-width:620px;">Fixe vocabulário com repetição espaçada, ataque seus erros reais e pesquise em todo o curso.</p>
      </div>
    </section>

    <div class="subtabs">
      <button class="subtab-btn ${activeSubtab === 'flashcards' ? 'active' : ''}" data-subtab="flashcards" type="button">Flashcards (${deck.length})</button>
      <button class="subtab-btn ${activeSubtab === 'mistakes' ? 'active' : ''}" data-subtab="mistakes" type="button">Erros &amp; Diagnóstico (${openMistakes.length})</button>
      <button class="subtab-btn ${activeSubtab === 'vocab' ? 'active' : ''}" data-subtab="vocab" type="button">Dicionário</button>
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
      container.innerHTML = `<div class="card"><p class="muted">Seu deck está vazio. Salve palavras dentro das lições ou pelo Dicionário Interativo!</p></div>`;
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
                <span class="tag tag-blue">${langTag} ${langLabel} — clique para revelar a tradução</span>
                <div class="flashcard-term">${escapeHtml(currentCard.term)}</div>
                ${currentCard.example ? `<p class="muted" style="max-width:420px;">"${escapeHtml(currentCard.example)}"</p>` : ''}
                <button class="btn btn-secondary btn-sm" id="fc-speak" type="button">${iconSvg('volume', 14)} Ouvir pronúncia</button>
              `
              : `
                <span class="tag tag-green">${langBadge('PT')} Tradução</span>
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
            ? `<button class="btn btn-primary" id="fc-flip-btn" type="button">Mostrar tradução</button>`
            : `
              <button class="btn btn-oddi" data-rate="again" type="button">Difícil (0 XP)</button>
              <button class="btn btn-blue" data-rate="good" type="button">Bom</button>
              <button class="btn btn-primary" data-rate="easy" type="button">Fácil</button>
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
        const gained = reviewCard(currentCard.id, btn.dataset.rate);
        cardIndex = (safeIdx + 1) % Math.max(1, deck.length);
        flipped = false;
        showToast(gained > 0 ? `+${gained} XP · Revisão registrada!` : 'Revisão registrada!', 'ok');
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
        const gained = reviewCard(currentCard.id, rateMap[e.key]);
        cardIndex = (safeIdx + 1) % Math.max(1, deck.length);
        flipped = false;
        showToast(gained > 0 ? `+${gained} XP · Revisão registrada!` : 'Revisão registrada!', 'ok');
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
          <p class="muted" style="margin-top:6px;">Quando você errar algum exercício na Trilha ou alguma frase na Conversação com IA, o erro vem parar automaticamente aqui para o Diagnóstico e Treino Cirúrgico.</p>
        </div>
      `;
      return;
    }

    const catCounts = new Map();
    for (const m of openMistakes) {
      const cat = classifyMistakeCategory(m);
      catCounts.set(cat, (catCounts.get(cat) || 0) + (m.count || 1));
    }
    const sortedCats = Array.from(catCounts.entries()).sort((a, b) => b[1] - a[1]);
    const maxCat = sortedCats[0]?.[1] || 1;

    container.innerHTML = `
      ${
        openMistakes.length
          ? `<section class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
                <div>
                  <h3>🎯 Diagnóstico dos Seus Erros Frequentes</h3>
                  <p class="muted" style="font-size:0.84rem;">Categorias que mais precisam de reforço agora:</p>
                </div>
                <button class="btn btn-primary btn-sm" id="btn-weakness-drill" type="button">🎯 Treino Cirúrgico (+60 XP)</button>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${sortedCats
                  .map(
                    ([cat, cnt]) => `
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;">
                        <span>${escapeHtml(cat)}</span><span>${cnt} ocorrência(s)</span>
                      </div>
                      <div class="skill-bar-track"><div class="skill-bar-fill" style="width:${Math.round((cnt / maxCat) * 100)}%;background:var(--accent-oddi);"></div></div>
                    </div>`
                  )
                  .join('')}
              </div>
            </section>`
          : ''
      }

      <div style="display:flex;flex-direction:column;gap:12px;">
        ${[...openMistakes, ...resolvedMistakes]
          .map((m) => {
            const isPracticing = practicingMistakeId === m.id;
            const cat = classifyMistakeCategory(m);
            return `
              <article class="mistake-item ${m.resolved ? 'resolved' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="tag ${m.resolved ? 'tag-green' : 'tag-red'}">${m.resolved ? '✅ Dominado' : `❌ Revisar (${m.count || 1}x)`}</span>
                    <span class="tag tag-blue">${escapeHtml(cat)}</span>
                  </div>
                  <span class="muted" style="font-size:0.76rem;">Origem: ${escapeHtml(m.source)}</span>
                </div>
                <div>
                  <span class="corr-wrong">${escapeHtml(m.wrong)}</span>
                  <span style="margin:0 6px;">→</span>
                  <span class="corr-fix">${escapeHtml(m.fix)}</span>
                </div>
                <p class="muted" style="font-size:0.86rem;">${escapeHtml(m.explanationPt)}</p>
                ${m.translationPt ? `<p style="font-size:0.84rem;color:var(--accent-blue);"><strong>${langBadge('PT')} Tradução:</strong> ${escapeHtml(m.translationPt)}</p>` : ''}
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

    container.querySelector('#btn-weakness-drill')?.addEventListener('click', () => {
      const drill = buildWeaknessDrillLesson(getState().mistakesLog, lang);
      if (drill) {
        document.dispatchEvent(new CustomEvent('fluentia:open-practice', { detail: { lesson: drill } }));
      }
    });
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
        const gained = resolveMistake(btn.dataset.markOk);
        showToast(gained > 0 ? `+${gained} XP · Erro superado!` : 'Erro já resolvido.', 'ok');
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

  // Sub-aba Dicionário Interativo (busca em todo o currículo + deck do usuário)
  const allVocab = getAllVocabItems(lang);
  const deckTerms = new Set(deck.map((c) => String(c.term || '').toLowerCase()));
  const levels = getLevels(lang);
  const q = dictQuery.trim().toLowerCase();
  const matches = allVocab.filter((v) => {
    if (dictLevel !== 'all' && v.level !== dictLevel) return false;
    if (!q) return true;
    return (
      v.term.toLowerCase().includes(q) ||
      v.pt.toLowerCase().includes(q) ||
      (v.example || '').toLowerCase().includes(q)
    );
  });
  const shown = matches.slice(0, 60);

  container.innerHTML = `
    <section class="card" style="margin-bottom:16px;display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <input id="dict-search" class="text-input" style="flex:1;min-width:220px;" type="search" placeholder="🔎 Buscar palavra ou tradução em ${allVocab.length} termos (${langLabel})..." value="${escapeHtml(dictQuery)}" />
        <span class="tag tag-blue">${matches.length} resultado(s)</span>
      </div>
      <div class="filter-pills" style="margin:0;">
        <button class="filter-pill ${dictLevel === 'all' ? 'active' : ''}" data-dict-lvl="all" type="button">Todos os níveis</button>
        ${levels.map((l) => `<button class="filter-pill ${dictLevel === l.id ? 'active' : ''}" data-dict-lvl="${l.id}" type="button">${l.icon} ${l.name}</button>`).join('')}
      </div>
    </section>

    <div class="vocab-grid" id="dict-results">
      ${shown
        .map((v) => {
          const lvl = getLevelMeta(v.level, lang);
          const inDeck = deckTerms.has(v.term.toLowerCase());
          return `
            <article class="card" style="padding:16px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span class="tag">${lvl.icon} ${lvl.name}</span>
                ${inDeck ? '<span class="tag tag-green">No deck</span>' : ''}
              </div>
              <strong style="font-size:1.05rem;">${escapeHtml(v.term)}</strong>
              <span style="color:var(--primary-dark);font-weight:600;font-size:0.9rem;">${langBadge('PT')} ${escapeHtml(v.pt)}</span>
              ${v.example ? `<span class="muted" style="font-size:0.8rem;">"${escapeHtml(v.example)}"</span>` : ''}
              <div style="display:flex;gap:6px;margin-top:auto;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" data-say-vocab="${escapeHtml(v.example || v.term)}" type="button">🔊 Ouvir</button>
                <button class="btn ${inDeck ? 'btn-secondary' : 'btn-primary'} btn-sm" data-add-deck="${escapeHtml(v.id)}" type="button" ${inDeck ? 'disabled' : ''}>
                  ${inDeck ? '✅ Salva' : '+ Revisão'}
                </button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
    ${matches.length > 60 ? `<p class="muted" style="text-align:center;margin-top:12px;font-size:0.82rem;">Mostrando 60 de ${matches.length} termos. Digite na busca acima para filtrar!</p>` : ''}
  `;

  container.querySelector('#dict-search')?.addEventListener('input', (e) => {
    dictQuery = e.target.value;
    const cursorPos = e.target.selectionStart;
    renderReviewView(root, { showToast });
    const nextInput = root.querySelector('#dict-search');
    if (nextInput) {
      nextInput.focus();
      try { nextInput.setSelectionRange(cursorPos, cursorPos); } catch { /* ignore */ }
    }
  });

  container.querySelectorAll('[data-dict-lvl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dictLevel = btn.dataset.dictLvl;
      renderReviewView(root, { showToast });
    });
  });

  container.querySelectorAll('[data-say-vocab]').forEach((btn) => {
    btn.addEventListener('click', () => speakText(btn.dataset.sayVocab, { accent: getState().accent }));
  });

  container.querySelectorAll('[data-add-deck]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = allVocab.find((x) => x.id === btn.dataset.addDeck);
      if (!item) return;
      addVocabToDeck(item);
      showToast(`"${item.term}" salvo na Revisão!`, 'ok');
      renderReviewView(root, { showToast });
    });
  });
}
