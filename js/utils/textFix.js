/** Correção segura de textos salvos com codificação quebrada. */

const MOJIBAKE_MARKERS = /Ã.|â€|â€“|â€”|Â[¡-¿]/;

export function fixMojibakeText(value) {
  let text = String(value ?? '');
  for (let attempt = 0; attempt < 3 && MOJIBAKE_MARKERS.test(text); attempt += 1) {
    try {
      const cp1252 = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f };
      const bytes = Uint8Array.from(text, (ch) => {
        const code = cp1252[ch] ?? ch.codePointAt(0);
        if (code > 255) throw new Error('not latin1');
        return code;
      });
      const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      if (!decoded || decoded === text) break;
      text = decoded;
    } catch {
      break;
    }
  }
  return text
    .replaceAll('â€”', '—')
    .replaceAll('â€“', '–')
    .replaceAll('â€™', '’')
    .replaceAll('â€œ', '“')
    .replaceAll('â€', '”');
}

export function fixMojibakeDeep(value) {
  if (typeof value === 'string') return fixMojibakeText(value);
  if (Array.isArray(value)) return value.map(fixMojibakeDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixMojibakeDeep(v)]));
  }
  return value;
}

export function sanitizeChatHistory(history) {
  const clean = fixMojibakeDeep(history && typeof history === 'object' ? history : {});
  for (const messages of Object.values(clean)) {
    if (!Array.isArray(messages)) continue;
    for (const message of messages) {
      const corr = message?.correction;
      if (!corr || typeof corr !== 'object') continue;
      const original = String(corr.original || message.text || '');
      const issues = Array.isArray(corr.issues) ? corr.issues : [];
      const failedText = /análise detalhada falhou|não consegui corrigir|indisponível/i.test(
        `${corr.tutorComment || ''} ${message.text || ''}`
      );
      if (/\bgoed\b/i.test(original) && !issues.length) {
        corr.hasErrors = true;
        corr.issues = [{
          wrong: 'goed',
          fix: 'went',
          explanationPt: 'O verbo “go” é irregular: o passado é “went”, sem “-ed”.',
          category: 'grammar',
        }];
        corr.corrected = original.replace(/\bgoed\b/i, 'went');
        corr.score = null;
        corr.legacyCorrected = true;
        corr.tutorComment = 'Correção antiga revisada: “goed” não existe; o passado de “go” é “went”.';
      } else if ((!corr.hasErrors || !issues.length) && (failedText || corr.engine !== 'gemini')) {
        corr.hasErrors = false;
        corr.issues = [];
        corr.score = null;
        corr.legacyUnverified = true;
        corr.tutorComment = failedText
          ? 'A análise detalhada falhou na época. Reenvie a frase para receber uma correção nova.'
          : 'Análise antiga sem confirmação da IA. Reenvie a frase para receber uma correção nova.';
      }
    }
  }
  return clean;
}

