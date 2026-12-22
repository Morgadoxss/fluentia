# Áudios no Supabase Storage

Os áudios das fases novas do FluentIA moram fora do Git, no bucket público
**`fluentia-audio`** do mesmo projeto Supabase do app. O player procura cada
frase nesta ordem: MP3 estático do servidor → pacote embutido da lição →
Supabase Storage → Kokoro no aparelho → voz do sistema. Os pacotes atuais
continuam como estão; nada foi migrado.

Convenção de caminho dentro do bucket (igual à pasta `audio/`):

- `en/<hash>.mp3` — inglês, voz feminina
- `en-m/<hash>.mp3` — inglês, voz masculina
- `es/<hash>.mp3` — espanhol, voz masculina
- `es-f/<hash>.mp3` — espanhol, voz feminina

`<hash>` é o nome que o manifesto (`js/data/audioManifest.js`) aponta para a
frase. URL pública de leitura:
`https://igyzounaknumtjqaxhjj.supabase.co/storage/v1/object/public/fluentia-audio/en/<hash>.mp3`

## Criação do bucket (uma vez, no painel do Supabase)

1. Abrir o projeto no Supabase → **Storage** → **New bucket**.
2. Nome: `fluentia-audio`. Marcar **Public bucket**. Criar.
3. Bucket público já permite leitura anônima das URLs públicas; nenhuma
   policy extra é necessária para o player. Escrita continua restrita à
   service key (upload fora do app), então não criar policy de insert/update
   para `anon`/`authenticated`.

## Subir os áudios de uma fase nova

```bash
SUPABASE_SERVICE_KEY=<service_role> node scripts/audio-gen/upload-storage.mjs <pastaAudio>
```

`<pastaAudio>` contém `en/`, `en-m/`, `es/`, `es-f/` com os MP3 gerados. A
service key fica só na variável de ambiente de quem roda: nunca no
repositório, no site ou em chat. Depois do upload, basta o manifesto apontar
para os hashes — o player encontra os arquivos no Storage automaticamente e
o service worker guarda em cache para tocar offline.
