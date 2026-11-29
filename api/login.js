// Vercel Serverless Function — POST /api/login
// Valida credenciais server-side e grava cookie de sessão httpOnly.
// Configure via variáveis de ambiente:
//   AUTH_SECRET      segredo forte para assinar o cookie
//   AUTH_EMAIL_HASH  SHA-256 (hex) do e-mail autorizado (minúsculo)
//   AUTH_PASS_HASH   SHA-256 (hex) da senha autorizada

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, pass } = req.body || {};
  if (!email || !pass) {
    return res.status(400).json({ error: "E-mail e senha obrigatórios." });
  }

  const secret = process.env.AUTH_SECRET;
  const HASH_EMAIL = process.env.AUTH_EMAIL_HASH;
  const HASH_PASS = process.env.AUTH_PASS_HASH;
  if (!secret || !HASH_EMAIL || !HASH_PASS) {
    return res.status(500).json({ error: "Configuração do servidor incompleta." });
  }

  const emailHash = await sha256(email.trim().toLowerCase());
  const passHash = await sha256(pass);

  if (emailHash !== HASH_EMAIL || passHash !== HASH_PASS) {
    return res.status(401).json({ error: "E-mail ou senha incorretos." });
  }

  const ts = String(Date.now());
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = Array.from(new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ts))
  )).map(b => b.toString(16).padStart(2, "0")).join("");

  const token = `${ts}.${sig}`;

  res.setHeader("Set-Cookie", `lf_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400`);
  return res.status(200).json({ ok: true });
}

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}
