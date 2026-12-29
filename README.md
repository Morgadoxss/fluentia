# FluentIA — Inglês e Espanhol, do básico à fluência funcional

> **No ar, testável agora (GitHub Pages):** https://morgadoxss.github.io/fluentia/ · **Portfólio:** https://morgadoxss.github.io/portfolio/ · **Autor:** Guilherme Broggio Sousa ([@Morgadoxss](https://github.com/Morgadoxss))

![Tela real do FluentIA](docs/preview.jpg)

Plataforma web de aprendizado de **inglês e espanhol** para brasileiros, em português (PT-BR), com trilha estruturada por nível, áudio natural em todas as lições, tutor de IA direto e revisão espaçada dos erros reais.

## Estudo de caso

- **Problema:** apps genéricos de idioma não corrigem os vícios típicos de quem fala português, prometem fluência rápida e mantêm o aluno clicando em exercícios isolados sem praticar fala real.
- **O que eu fiz:** desenvolvi em JavaScript puro a trilha por nível em inglês (185 lições) e espanhol (100 lições), com gramática em PT-BR voltada às armadilhas de brasileiros, áudio natural em duas vozes, ditado, avaliação de pronúncia pelo microfone, tutor de IA (Modo Dante) e revisão espaçada sincronizada no Supabase.
- **Resultado:** 285 lições completas publicadas no GitHub Pages (30 capítulos de inglês e 20 de espanhol), testáveis agora em modo visitante ou conta própria com progresso salvo e correção por IA.

## O curso hoje

- **Inglês: 185 lições** em 30 capítulos — Iniciante (A1–A2) completo com 90 lições, mais Intermediário (B1–B2), Avançado (C1), Fluente (C2) e Nativo (Nativo+).
- **Espanhol: 100 lições** em 20 capítulos, nos mesmos 5 níveis.
- Cada lição tem objetivo comunicativo, gramática em PT-BR com as armadilhas clássicas de brasileiro, diálogo para ouvir antes de ler, leitura, ditado, escrita livre e fala espontânea, além dos exercícios clássicos.
- **Áudio do curso em duas vozes** (feminina e masculina, selecionável por perfil) em todas as frases das lições — sem voz robótica do aparelho.
- **Prova de saída por faixa de nível** (mínimo de 70%), com relatório do que faltou e links de reforço.
- **Revisão espaçada** (1/3/7/14/30 dias) dos erros e do vocabulário, ofensiva diária, XP e meta configurável.
- **Modo Dante**: tutor direto que corrige os vícios de brasileiro sem passar pano, com cenários de conversação por voz e texto.
- **Laboratório de pronúncia** com transcrição IPA e avaliação palavra por palavra pelo microfone.
- Contas individuais com progresso isolado por usuário, modo visitante e modo de teste descartável.
- Meta honesta: conversar, trabalhar e viajar no idioma (B2 funcional) com constância de meses — sem promessa de fluência em dias.

## Como executar localmente

```bash
npm install
npm start
```

Depois abra **http://127.0.0.1:5190**. Para microfone (SpeechRecognition), use Google Chrome ou Microsoft Edge; sem microfone, tudo continua funcionando com digitação.

## Testes

```bash
npm test
npm run audit:vocab
```

A suíte confere, entre outras coisas, a integridade byte a byte de todos os áudios empacotados contra os hashes de referência em `tests/fixtures/audio-hashes.json`.

## Estrutura

- `index.html`, `styles.css`, `js/` — o site (publicado no GitHub Pages a partir da branch `gh-pages`).
- `js/data/audioPacks/` — áudios das lições novas em pacotes por lição e voz; o aluno baixa só o pacote da lição aberta, na voz selecionada.
- `audio/` — áudios estáticos das lições originais.
- Áudios das fases novas: bucket público `fluentia-audio` do Supabase Storage (fora do Git); o player tenta MP3 estático → pacote embutido → Storage → Kokoro → voz do sistema. Detalhes e upload em `docs/audio-storage.md`.
- `server.mjs` + `server/` — servidor local opcional (API de IA, autenticação e progresso), também usado no deploy do Render (`render.yaml`).

## IA de conversação

O FluentIA funciona sem chave de API com o motor local de correção. Quem quiser pode conectar a própria chave do Google Gemini nas configurações para conversação e correção mais livres; a chave fica só no navegador do usuário.
