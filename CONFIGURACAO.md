# Configuração do CUrsaQi

## Domínio e verificação Google

O domínio principal deve ser `https://www.cursaqi.org`.

No Google Cloud Console:

1. Abra APIs & Services > OAuth consent screen.
2. Em Homepage URL, use `https://www.cursaqi.org/`.
3. Em Privacy policy URL, use `https://www.cursaqi.org/politica-de-privacidade`.
4. Em Terms of service URL, use `https://www.cursaqi.org/termos-de-uso`.
5. Verifique a propriedade do domínio no Google Search Console ou Cloud Console.
6. Aguarde a atualização dos sistemas do Google, conforme indicado pela plataforma.

O código pode preparar os URLs e a página de privacidade, mas a propriedade do
domínio deve ser confirmada na conta Google que controla o projeto.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (opcional)
- `VITE_FIREBASE_VAPID_KEY`
- `VITE_SENTRY_DSN` (opcional)

No Vercel, configure também:

- `SUPABASE_SERVICE_ROLE_KEY`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

## Firebase Cloud Messaging

O Firebase é usado apenas para Cloud Messaging. O Firebase Authentication não é
utilizado; login e cadastro continuam a ser tratados pelo Supabase Auth.

1. Crie um projeto Firebase e registre uma aplicação Web.
2. Copie a configuração Web para as variáveis `VITE_FIREBASE_*`.
3. Em Cloud Messaging, gere um par de chaves VAPID e preencha `VITE_FIREBASE_VAPID_KEY`.
4. Gere uma conta de serviço Firebase e configure as variáveis administrativas do Vercel.
5. Execute `schema_push_tokens.sql` no editor SQL do Supabase.

O endpoint `POST /api/send-push` envia notificações para os tokens de um utilizador. É restrito a administradores autenticados.

## Como testar notificações push

1. Abra a aplicação publicada por HTTPS em uma janela normal do Chrome ou Edge.
   Não use modo anônimo/incognito, porque o Push API pode estar bloqueado.
2. Entre com uma conta da CUrsaQi.
3. Abra **Notificações** e clique em **Ativar notificações push**.
4. Aceite a autorização do navegador.
5. No Supabase, abra a tabela `push_tokens` e confirme que apareceu uma linha
   para o utilizador atual.
6. No Firebase Console, abra **Messaging > Campaigns**.
7. Crie uma campanha de notificação e use **Send test message**.
8. Cole o valor `token` da tabela `push_tokens` e envie.
9. Com a aplicação aberta, deverá aparecer um aviso interno da plataforma.
   Com a aplicação fechada ou em segundo plano, deverá aparecer uma notificação
   do sistema.

Para testar o endpoint administrativo `/api/send-push`, use uma sessão de
administrador autenticado e envie um `POST` com `userId`, `title`, `body` e
`url`. A resposta deve indicar `successCount` e `failureCount`.

O Firebase Admin não deve usar o ficheiro `serviceAccountKey.json` no
repositório. No Vercel, configure `FIREBASE_PROJECT_ID`,
`FIREBASE_CLIENT_EMAIL` e `FIREBASE_PRIVATE_KEY` com os dados da conta de serviço.

Os valores correspondem aos campos do JSON da conta de serviço:

- `project_id` -> `FIREBASE_PROJECT_ID`
- `client_email` -> `FIREBASE_CLIENT_EMAIL`
- `private_key` -> `FIREBASE_PRIVATE_KEY`

No valor `FIREBASE_PRIVATE_KEY`, mantenha a chave completa entre aspas e
substitua quebras de linha reais por `\n`.
