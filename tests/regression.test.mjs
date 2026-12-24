import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fixMojibakeText, sanitizeChatHistory } from '../js/utils/textFix.js';
import { analyzeEnglish } from '../js/services/localAiEngine.js';

test('histórico antigo: mojibake e selo errado são corrigidos sem apagar mensagens', () => {
  const history = sanitizeChatHistory({
    free: [
      {
        id: 'u1', role: 'user', text: 'I goed to school yesterday',
        correction: {
          original: 'I goed to school yesterday', hasErrors: false, score: 100, issues: [],
          tutorComment: 'AÃ­ sim! A anÃ¡lise falhou, mas vocÃª mandou bem no nÃ­vel.',
        },
      },
      { id: 'a1', role: 'ai', text: 'Ã“timo, atÃ© a prÃ³xima!' },
    ],
  });
  assert.equal(history.free.length, 2);
  assert.equal(history.free[0].correction.hasErrors, true);
  assert.equal(history.free[0].correction.issues[0].fix, 'went');
  assert.equal(history.free[0].correction.score, null);
  assert.doesNotMatch(JSON.stringify(history), /Ã|â€/);
  assert.equal(fixMojibakeText('vocÃª nÃ£o'), 'você não');
});

test('análise antiga sem confirmação nunca vira “sem erros”', () => {
  const history = sanitizeChatHistory({
    free: [{ role: 'user', text: 'I am fine', correction: { original: 'I am fine', hasErrors: false, score: 100, issues: [] } }],
  });
  assert.equal(history.free[0].correction.legacyUnverified, true);
  assert.equal(history.free[0].correction.score, null);
});

test('motor local detecta goed e não inventa nota', () => {
  const result = analyzeEnglish('I goed to school yesterday', { tutorId: 'oddi' });
  assert.equal(result.hasErrors, true);
  assert.match(result.corrected, /went/);
  assert.equal(result.score, null);
});

test('frase correta não recebe correção inventada do motor local', () => {
  const result = analyzeEnglish('I went to school yesterday.', { tutorId: 'oddi' });
  assert.equal(result.hasErrors, false);
  assert.deepEqual(result.issues, []);
  assert.equal(result.score, null);
});

test('fallback sem IA admite indisponibilidade e não promete nota', () => {
  const source = readFileSync(new URL('../js/services/supabaseClient.js', import.meta.url), 'utf8');
  assert.match(source, /Não consegui corrigir agora porque a IA está indisponível/);
  assert.match(source, /unavailable: true/);
});

test('interface não expõe jargão do backend no ranking/fórum', () => {
  const source = readFileSync(new URL('../js/views/communityView.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /Online \(Supabase\)/);
  assert.match(source, /Ainda é só você por aqui/);
});

test('Modo Dante substitui Oddi na interface e nos tutores', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const tutors = readFileSync(new URL('../js/data/tutors.js', import.meta.url), 'utf8');
  assert.match(html, /Modo Dante/);
  assert.doesNotMatch(html, /\bOddi\b/);
  assert.match(tutors, /name:\s*'Dante'/);
  assert.match(tutors, /Modo Dante/);
});

test('acesso usa apenas código por e-mail sem senha', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sb = readFileSync(new URL('../js/services/supabaseClient.js', import.meta.url), 'utf8');
  assert.match(html, /id="otp-form"/);
  assert.doesNotMatch(html, /id="(login-password|reg-password|otp-new-password)"/);
  assert.match(sb, /signInWithOtp/);
  assert.match(sb, /shouldCreateUser:\s*true/);
  assert.match(sb, /emailRedirectTo:\s*redirectUrl/);
  assert.doesNotMatch(sb, /export async function (authLogin|authRegister)\b/);
});

test('opção de instalar app (PWA) está ligada na interface, perfil e manifesto', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const profile = readFileSync(new URL('../js/views/profileView.js', import.meta.url), 'utf8');
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.match(html, /id="btn-install-app"/);
  assert.match(html, /id="btn-auth-install-app"/);
  assert.match(html, /id="install-modal"/);
  assert.match(app, /beforeinstallprompt/);
  assert.match(app, /appinstalled/);
  assert.match(app, /fluentia:install-app/);
  assert.match(profile, /data-install-app/);
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#18181b');
  assert.match(app, /meta\[name="theme-color"\]/);
  assert.ok(manifest.start_url);
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512'));
});



test('navegação inferior tem Perfil com Progresso e Social dentro', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const profile = readFileSync(new URL('../js/views/profileView.js', import.meta.url), 'utf8');
  const tabs = [...html.matchAll(/data-tab="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(tabs, ['trail', 'chat', 'pronunciation', 'review', 'profile']);
  assert.match(html, />Perfil</);
  assert.match(profile, /data-profile-section="progress"/);
  assert.match(profile, /data-profile-section="social"/);
  assert.match(profile, /renderProgressView/);
  assert.match(profile, /renderCommunityView/);
  // Atalhos antigos continuam abrindo a seção certa dentro do Perfil.
  assert.match(app, /tab === 'social' \|\| tab === 'progress'/);
  assert.match(app, /setProfileSection\(tab\)/);
});

test('link limpo: sem ?v= visível e atualização automática do service worker', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  // ?v= antigo é removido da barra de endereço sem recarregar.
  assert.match(html, /searchParams\.delete\('v'\)/);
  assert.match(html, /history\.replaceState/);
  // Checagem de atualização a cada abertura, sem cache HTTP do sw.js.
  assert.match(app, /updateViaCache: 'none'/);
  assert.match(app, /registration\.update\(\)/);
  // Recarregamento único e com trava anti-loop quando a versão nova assume.
  assert.match(app, /controllerchange/);
  assert.match(app, /fluentia_sw_reload_at/);
  // App: network-first; áudio: cache-first (offline mantido).
  assert.match(sw, /req\.mode === 'navigate'/);
  assert.match(sw, /cache: 'no-cache'/);
  assert.match(sw, /AUDIO_CACHE/);
});

test('tela de loading em tela cheia, sem caixinha nem texto cortado', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(html, /class="boot-inner"/);
  assert.match(html, /class="boot-wordmark">Fluent<span>IA<\/span>/);
  assert.match(html, /id="boot-status"/);
  assert.doesNotMatch(html, /boot-card|boot-spinner|Carregando FluentIA\.\.\./);
  // Aviso honesto se o carregamento demorar.
  assert.match(html, /Ainda carregando/);
  // Splash cobre a tela, respeita o tema e sai suave.
  assert.match(css, /\.boot-screen\{position:fixed;inset:0/);
  assert.match(css, /html\[data-theme='dark'\] \.boot-screen/);
  assert.match(css, /\.boot-screen\.is-leaving\{opacity:0/);
  assert.match(app, /function hideBootScreen\(\)/);
});

test('boot não trava em CDN externa, versão mista ou erro de inicialização', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const sb = readFileSync(new URL('../js/services/supabaseClient.js', import.meta.url), 'utf8');
  const social = readFileSync(new URL('../js/services/socialService.js', import.meta.url), 'utf8');
  assert.doesNotMatch(sb, /import\s*\{\s*createClient\s*\}\s*from\s*'https:\/\/esm\.sh/);
  assert.match(sb, /cdn\.jsdelivr\.net/);
  assert.match(sb, /__fluentiaSupabaseClient/);
  assert.match(social, /await getSupabase\(\)/);
  assert.match(html, /id="boot-retry-btn"/);
  assert.match(app, /console\.error\('\[FluentIA boot\]'/);
});

test('emblema de voz/IA substitui o F simples na splash, logo e ícone maskable', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.doesNotMatch(html, /<div class="boot-logo">F<\/div>/);
  assert.doesNotMatch(html, /<div class="brand-logo" aria-hidden="true">F<\/div>/);
  assert.match(html, /class="boot-emblem"/);
  assert.ok(existsSync(new URL('../icon-512-maskable.png', import.meta.url)));
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable' && i.src.includes('icon-512-maskable.png')));
});

test('sem zoom, topo enxuto estilo Busuu e seletor de nível em bottom sheet', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const trail = readFileSync(new URL('../js/views/trailView.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(html, /maximum-scale=1\.0/);
  assert.match(html, /user-scalable=no/);
  assert.match(html, /id="btn-lang-picker"/);
  assert.match(html, /id="lang-picker-popover"/);
  assert.match(html, /id="account-menu-popover"/);
  assert.match(app, /function lockAppZoom\(\)/);
  assert.match(app, /function renderCircularFlagSvg\(/);
  assert.match(app, /\.\/views\/trailView\.js\?v=20261224c/);
  assert.match(trail, /id="trail-level-trigger"/);
  assert.match(trail, /id="trail-level-sheet"/);
  assert.match(trail, /class="busuu-progress-track"/);
  assert.doesNotMatch(trail, /class="trail-level-chips"/);
  assert.match(css, /touch-action:pan-x pan-y/);
  assert.match(css, /\.busuu-level-trigger/);
});

test('boot offline: sw.js pré-cacheia 100% do grafo inicial e retry não apaga cache sem rede', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const sb = readFileSync(new URL('../js/services/supabaseClient.js', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');

  // Coleta todos os arquivos de inicialização (CSS + grafo estático de imports JS).
  const rootDir = new URL('../', import.meta.url);
  const visited = new Set();
  const discovered = new Set();
  const walk = (relUrl) => {
    if (visited.has(relUrl)) return;
    visited.add(relUrl);
    discovered.add(relUrl);
    const cleanRel = relUrl.replace(/^\.\//, '').split('?')[0];
    const baseUrl = new URL(cleanRel, rootDir);
    const src = readFileSync(baseUrl, 'utf8');
    const re = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.\.?\/[^'"]+)['"]/g;
    let m;
    while ((m = re.exec(src))) {
      const targetUrl = new URL(m[1], baseUrl);
      const rel = `./${targetUrl.pathname.slice(rootDir.pathname.length)}${targetUrl.search}`;
      walk(rel);
    }
  };
  const cssMatch = html.match(/href="(\.\/styles\.css\?v=[^"]+)"/);
  const entryMatch = html.match(/<script type="module" src="(\.\/js\/app\.js\?v=[^"]+)"/);
  assert.ok(cssMatch, 'styles.css versionado deve estar no index.html');
  assert.ok(entryMatch, 'js/app.js versionado deve estar no index.html');
  discovered.add(cssMatch[1]);
  walk(entryMatch[1]);

  const shellMatch = sw.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  assert.ok(shellMatch, 'APP_SHELL deve existir em sw.js');
  const shellItems = new Set([...shellMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
  const missing = [...discovered].filter((u) => !shellItems.has(u));
  assert.deepEqual(missing, [], `Arquivos iniciais ausentes do APP_SHELL: ${missing.join(', ')}`);

  assert.match(sw, /function fetchWithTimeout\(/);
  assert.match(sw, /url\.searchParams\.has\('v'\)/);
  assert.match(html, /manifest\.json\?ping=/);
  assert.match(html, /__fluentiaModuleError/);
  assert.match(sb, /navigator\.onLine === false/);
  assert.match(sb, /createClientFnPromise = null/);
  assert.match(app, /skipCloud = false/);
});

test('entrada limpa da lição, feedback enxuto e SFX audível com desbloqueio', () => {
  const trail = readFileSync(new URL('../js/views/trailView.js', import.meta.url), 'utf8');
  const sfx = readFileSync(new URL('../js/services/sfx.js', import.meta.url), 'utf8');
  assert.match(trail, /guideExpanded:\s*false/);
  assert.match(trail, /class="btn btn-primary lesson-start-cta"/);
  assert.match(trail, /class="feedback-more"/);
  assert.match(trail, /class="feedback-tr-row"/);
  assert.match(trail, /unlockSfx\(\);/);
  assert.match(trail, /520\)/);
  assert.match(sfx, /export function unlockSfx\(\)/);
  assert.match(sfx, /data:audio\/wav;base64,/);
  assert.match(sfx, /0\.88 \/ maxAbs/);
  assert.match(sfx, /audioSession\.type = 'playback'/);
  assert.match(sfx, /ctx\.state === 'suspended'/);
  assert.match(sfx, /\.resume\(\)\s*\.then\(/);
  assert.match(sfx, /gain:\s*0\.3[0-9]/);
});
