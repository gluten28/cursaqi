import { createClient } from "@supabase/supabase-js";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";

type RequestBody = {
  userId?: string;
  title?: string;
  body?: string;
  url?: string;
};

type ApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: RequestBody;
};

type ApiResponse = {
  status(code: number): ApiResponse;
  json(value: unknown): void;
};

function getBearerToken(request: ApiRequest) {
  const authorization = request.headers.authorization;
  if (typeof authorization !== "string") return null;
  return authorization.replace(/^Bearer\s+/i, "").trim() || null;
}

export default async function handler(request: ApiRequest, response: ApiResponse) {
  if (request.method === "OPTIONS") {
    response.status(204).json(null);
    return;
  }

  if (request.method !== "POST") {
    response.status(405).json({ error: "Método não permitido." });
    return;
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    !serviceRoleKey ||
    !projectId ||
    !clientEmail ||
    !privateKey
  ) {
    response.status(503).json({ error: "Serviço de notificações não configurado." });
    return;
  }

  const accessToken = getBearerToken(request);
  if (!accessToken) {
    response.status(401).json({ error: "Autenticação obrigatória." });
    return;
  }

  const authClient = createClient(supabaseUrl, supabaseAnonKey);
  const { data: authData, error: authError } = await authClient.auth.getUser(accessToken);
  if (authError || !authData.user) {
    response.status(401).json({ error: "Sessão inválida." });
    return;
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const { data: profile, error: profileError } = await adminClient
    .from("users")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    response.status(403).json({ error: "Acesso restrito a administradores." });
    return;
  }

  const { userId, title, body, url } = request.body ?? {};
  if (!userId || !title || !body) {
    response.status(400).json({ error: "userId, title e body são obrigatórios." });
    return;
  }

  const { data: tokenRows, error: tokenError } = await adminClient
    .from("push_tokens")
    .select("token")
    .eq("user_id", userId);

  if (tokenError) {
    response.status(500).json({ error: "Não foi possível obter tokens de push." });
    return;
  }

  const tokens = (tokenRows ?? []).map((row) => row.token);
  if (tokens.length === 0) {
    response.status(404).json({ error: "Utilizador sem notificações push." });
    return;
  }

  const firebaseApp =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });

  const result = await getMessaging(firebaseApp).sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: { url: url || "/" },
  });

  const invalidTokens = result.responses
    .map((item, index) =>
      item.success ||
      item.error?.code !== "messaging/registration-token-not-registered"
        ? null
        : tokens[index]
    )
    .filter((token): token is string => Boolean(token));

  if (invalidTokens.length > 0) {
    await adminClient.from("push_tokens").delete().in("token", invalidTokens);
  }

  response.status(200).json({
    successCount: result.successCount,
    failureCount: result.failureCount,
  });
}
