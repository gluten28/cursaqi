# Configuração do CUrsaQi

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
- `VITE_FIREBASE_VAPID_KEY`
- `VITE_SENTRY_DSN` (opcional)

No Vercel, configure também:

- `SUPABASE_SERVICE_ROLE_KEY`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

## Google OAuth

1. No painel do Supabase, abra Authentication > Providers > Google.
2. Ative o Google e adicione o Client ID e Client Secret do Google Cloud.
3. Configure o redirect URI do Supabase no Google Cloud.
4. Adicione `https://SEU-DOMINIO/auth/callback` à lista de Redirect URLs permitidas no Supabase.

## Firebase Cloud Messaging

O Firebase é usado apenas para Cloud Messaging. O Firebase Authentication não é
utilizado; login e cadastro continuam a ser tratados pelo Supabase Auth.

1. Crie um projeto Firebase e registre uma aplicação Web.
2. Copie a configuração Web para as variáveis `VITE_FIREBASE_*`.
3. Em Cloud Messaging, gere um par de chaves VAPID e preencha `VITE_FIREBASE_VAPID_KEY`.
4. Gere uma conta de serviço Firebase e configure as variáveis administrativas do Vercel.
5. Execute `schema_push_tokens.sql` no editor SQL do Supabase.

O endpoint `POST /api/send-push` envia notificações para os tokens de um utilizador. É restrito a administradores autenticados.
