# Receitinha

O livro de receitas da família: guardar, cozinhar e passar adiante. Feito em React Native com Expo e Supabase.

## Rodar

```sh
npm install
npx expo start --web
```

Sem nenhuma chave, o app abre com uma família de exemplo e guarda tudo só no aparelho. Para usar contas de verdade, copie `.env.example` para `.env.local` e preencha.

O login com Google e com Apple não funciona no Expo Go: é preciso um build próprio (`eas build --profile development`).

## Onde fica o quê

- `src/app`: as telas (Expo Router)
- `src/ui`: cores, desenhos e peças de tela
- `src/dados`: contas de cozinha, família de exemplo (`demo.ts`), Supabase (`nuvem.ts`) e login
- `supabase/migrations`: tabelas e regras de acesso
- `supabase/functions`: leitura de receita com IA (`ler-receita`), notificação de pedido e de resposta (`avisar`) e exclusão de conta (`apagar-conta`)
- `testes`: contas de cozinha e regras de acesso do banco

## Segredos

A chave da IA fica nos segredos das funções do Supabase, com o nome `ANTHROPIC_API_KEY`. Nada secreto entra no código nem em variáveis `EXPO_PUBLIC_`.

## Conferir

```sh
npm run tipos && npm run lint && npm run testes
```

As regras do banco rodam num Postgres local, com o endereço dele em `PG`: `sh testes/preparar.sh NOME_DO_BANCO`, depois `node testes/regras.mjs`, `node testes/dinamicas.mjs`, `node testes/publicas.mjs`, `node testes/filtro.mjs` e `node testes/avisos.mjs`.

## Convite por link

Os convites viram link quando o app sabe qual é o domínio. Enquanto `EXPO_PUBLIC_SITE` estiver vazio, o convite vai só com o código.

1. Coloque a pasta `site/` no domínio, com HTTPS e sem redirecionar.
2. Ponha `EXPO_PUBLIC_SITE=https://o-dominio` nos perfis do `eas.json` e gere uma versão nova.
3. Para o Android, complete `site/.well-known/assetlinks.json` com a impressão SHA-256 da chave de assinatura que aparece na Play Console.

A pasta também tem as páginas que as lojas pedem: `privacidade/`, `termos/`, `suporte/` e `apagar-conta/`. Antes de publicar, troque `CONTATO@DOMINIO` nelas pelo e-mail de contato e preencha `EXPO_PUBLIC_EMAIL`. Enquanto `EXPO_PUBLIC_SITE` estiver vazio, os links não aparecem no app.

O servidor precisa entregar `apple-app-site-association` como `application/json` e mandar qualquer `/c/CODIGO` para `c/index.html` (os arquivos `_redirects` e `_headers` já fazem isso na Netlify e no Cloudflare Pages).

## Notificações e fala

As notificações saem pelo serviço do Expo. No iPhone, a permissão da Apple é criada uma vez, rodando `npx eas-cli@latest build -p ios --profile testflight --auto-submit` num computador e respondendo sim para Push Notifications. No Android ainda falta a chave do Firebase (FCM V1).

Em Falar a receita, o próprio celular transforma a voz em texto (`src/ui/fala.ts`), e a função `ler-receita` monta a receita. O áudio não é guardado.
