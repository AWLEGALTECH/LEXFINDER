// Rubricas customizadas (self-service) via Supabase.
// Configure com variáveis de ambiente (Vite):
//   VITE_SUPABASE_URL       ex.: https://xxxxxxxx.supabase.co
//   VITE_SUPABASE_ANON_KEY  chave anon (pública) do projeto
// Tabela esperada: public.lexfinder_rubricas_custom (com RLS habilitado).
// Sem as variáveis, o app funciona normalmente apenas com as rubricas fixas.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON);
const REST = CONFIGURED ? `${SUPABASE_URL}/rest/v1/lexfinder_rubricas_custom` : "";
const NOT_CONFIGURED =
  "Banco de rubricas não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.";

const headers = (extra = {}) => ({
  apikey: SUPABASE_ANON,
  Authorization: `Bearer ${SUPABASE_ANON}`,
  "Content-Type": "application/json",
  ...extra,
});

export async function fetchCustomRubricas() {
  if (!CONFIGURED) return [];
  const res = await fetch(`${REST}?select=*&order=criado_em.asc`, { headers: headers() });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json();
}

export async function createCustomRubrica({ nome, sublabel, fundamento, keywords, nao_reembolsavel, amostras, criado_por }) {
  if (!CONFIGURED) throw new Error(NOT_CONFIGURED);
  const body = {
    nome: nome.trim(),
    sublabel: sublabel || "",
    fundamento: fundamento || "Verificar legalidade da cobrança e autorização contratual.",
    keywords: keywords || [],
    nao_reembolsavel: !!nao_reembolsavel,
    amostras: amostras || [],
    criado_por: criado_por || "",
  };
  const res = await fetch(REST, {
    method: "POST",
    headers: headers({ Prefer: "return=representation" }),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  const rows = await res.json();
  return rows[0];
}

export async function updateCustomRubrica(id, patch) {
  if (!CONFIGURED) throw new Error(NOT_CONFIGURED);
  const res = await fetch(`${REST}?id=eq.${id}`, {
    method: "PATCH",
    headers: headers({ Prefer: "return=representation" }),
    body: JSON.stringify({ ...patch, atualizado_em: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  const rows = await res.json();
  return rows[0];
}

export async function deleteCustomRubrica(id) {
  if (!CONFIGURED) throw new Error(NOT_CONFIGURED);
  const res = await fetch(`${REST}?id=eq.${id}`, { method: "DELETE", headers: headers() });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
}
