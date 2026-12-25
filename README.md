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

## Site e convite por link

O domínio é `receitinhaapp.com`, na Hostinger, e a pasta `site/` é o que está no ar: a página inicial, os convites (`/c/CODIGO`) e as páginas que as lojas pedem (`privacidade/`, `termos/`, `suporte/` e `apagar-conta/`). O endereço e o e-mail de contato entram no app por `EXPO_PUBLIC_SITE` e `EXPO_PUBLIC_EMAIL`, no `eas.json`.

O servidor precisa entregar `apple-app-site-association` como `application/json`, sem redirecionar, e mandar qualquer `/c/CODIGO` para `c/index.html`. O `.htaccess` faz isso.

Para o Android, falta completar `site/.well-known/assetlinks.json` com a impressão SHA-256 da chave de assinatura que aparece na Play Console.

## Notificações e fala

As notificações saem pelo serviço do Expo. No iPhone, a permissão da Apple é criada uma vez, rodando `npx eas-cli@latest build -p ios --profile testflight --auto-submit` num computador e respondendo sim para Push Notifications. No Android ainda falta a chave do Firebase (FCM V1).

Em Falar a receita, o próprio celular transforma a voz em texto (`src/ui/fala.ts`), e a função `ler-receita` monta a receita. O áudio não é guardado.
