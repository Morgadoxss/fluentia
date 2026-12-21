# FluentIA — Inglês com IA, Trilha Gamificada e Modo Oddi

Plataforma web completa de aprendizado de inglês em **português (PT-BR)**, com **sistema de login e senha**, contas isoladas por usuário e pronta para deploy no **Render**:

- **Login & cadastro seguro**: contas individuais com senha criptografada (`scrypt` + salt aleatório), sessão por cookie `HttpOnly` assinado (`HMAC-SHA256`), rate limit e progresso isolado por usuário.
- **Trilha gamificada estilo Duolingo**: 5 níveis completos, **32 lições** e **170 exercícios** (60 só no Iniciante, com prova final por módulo!), planos diários de **5, 10, 15, 20 ou 30 minutos**, XP, ofensiva diária e meta configurável.
- **Curso estruturado estilo Busuu**: guia de gramática antes de cada lição, revisão inteligente de erros capturados e certificado de nível pronto para impressão/PDF.
- **Conversação com IA + Modo Oddi**: 8 cenários reais por voz e texto com 4 personalidades de tutor — incluindo o **Oddi (Sem Filtro)**, que dá bronca bem-humorada nos erros e cobra pressão real, além de **Maya**, **Marcus** e **Jake**.
- **Laboratório de Pronúncia estilo ELSA Speak**: 18 treinos focados nas maiores dificuldades de brasileiros (`TH`, `R americano`, `-ED`, vogais, letras mudas e *connected speech*), transcrição IPA, áudio US/UK (normal e devagar) e mapa de calor palavra por palavra.
- **Revisão Inteligente estilo Anki**: flashcards com repetição espaçada, banco de vocabulário salvo e caderno automático de erros com mini-treino de correção.
- **Tradução após cada exercício**: para forçar o raciocínio em inglês primeiro e fixar o significado completo logo depois da resposta.

## Os 5 Níveis

1. **Iniciante (A1–A2)**
2. **Intermediário (B1–B2)**
3. **Avançado (C1)**
4. **Fluente (C2)**
5. **Nativo (Nativo+)**

## Como executar localmente

```powershell
cd "c:\Users\ffsou\Downloads\Projeto 1\fluentia"
npm install
npm start
```

Depois abra no navegador: **http://127.0.0.1:5190**

> Para melhor experiência com **microfone (SpeechRecognition)**, use Google Chrome ou Microsoft Edge. Em navegadores sem suporte a microfone, todos os exercícios e a conversação continuam funcionando com digitação.

## Deploy no Render

O repositório já inclui `render.yaml` configurado para **Web Service (Node.js)**:

- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Variáveis de ambiente**:
  - `NODE_ENV=production`
  - `SESSION_SECRET` (gerada automaticamente pelo Render)
  - `GEMINI_MODEL=gemini-4-hydrogen`
  - `GEMINI_API_KEY` *(opcional — ou configurada individualmente no site em "IA Local")*

> **Nota do plano gratuito do Render:** serviços `free` hibernam após inatividade e podem resetar arquivos locais (`data/db.json`) em novos deploys. O progresso também fica espelhado no `localStorage` do navegador de cada usuário.

## Modo Local Inteligente + Upgrade Opcional Google Gemini

O **FluentIA** já funciona **100% sem chave de API** graças ao motor local (`server/localAiEngine.mjs`), que detecta mais de 50 erros clássicos de brasileiros e conduz conversas multi-turno nos 8 cenários.

Se quiser deixar a conversação e a correção ainda mais livres com o **Google Gemini** (`gemini-4-hydrogen`, `gemini-4-neon` ou `gemini-3.5-flash-lite`), clique em **"IA Local"** no topo do site e cole sua `GEMINI_API_KEY`, ou configure `GEMINI_API_KEY` nas variáveis de ambiente do Render.
