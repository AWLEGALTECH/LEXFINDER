# LEX FINDER

Ferramenta web que analisa extratos bancários em PDF e identifica cobranças
indevidas, cruzando os lançamentos com categorias de descontos irregulares e
gerando um resumo por rubrica, com exportação para Excel.

Suporta extratos de Bradesco, Itaú, Santander e Agibank (detecção automática do
banco). O processamento do PDF acontece inteiramente no navegador.

## Stack

- React 19 + Vite (SPA)
- PDF.js (leitura de PDF, client-side)
- Tesseract.js (OCR para PDFs baseados em imagem)
- XLSX (exportação para Excel)
- Recharts (gráficos)
- Vercel (deploy, Edge Middleware para autenticação)

## Desenvolvimento

```bash
npm install
npm run dev      # ambiente local
npm run build    # build de produção (gera dist/)
npm test         # testes unitários do parser
```

## Variáveis de ambiente

Copie `.env.example` para `.env` (local) e configure as mesmas variáveis no
painel do seu projeto na Vercel.

| Variável | Obrigatória | Para que serve |
|----------|-------------|----------------|
| `AUTH_SECRET` | Sim | Segredo que assina o cookie de sessão |
| `AUTH_EMAIL_HASH` | Sim | SHA-256 do e-mail de login autorizado |
| `AUTH_PASS_HASH` | Sim | SHA-256 da senha de login |
| `VITE_SUPABASE_URL` | Não | URL do Supabase (rubricas customizadas) |
| `VITE_SUPABASE_ANON_KEY` | Não | Chave anon do Supabase |

Os comandos para gerar cada hash estão comentados dentro do `.env.example`.

## Autenticação

O acesso é protegido por um Edge Middleware (`middleware.js`) que exige um cookie
de sessão válido. Quem não estiver logado vê a tela de login, que valida o
e-mail e a senha contra os hashes em `AUTH_EMAIL_HASH` / `AUTH_PASS_HASH`.

## Rubricas customizadas (opcional)

A tela "Adicionar Rubrica" permite criar novas categorias de detecção. Ela grava
num Supabase próprio. Para habilitar, crie a tabela abaixo e preencha as
variáveis `VITE_SUPABASE_*`:

```sql
create table public.lexfinder_rubricas_custom (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  sublabel text default '',
  fundamento text default '',
  keywords jsonb default '[]'::jsonb,
  nao_reembolsavel boolean default false,
  amostras jsonb default '[]'::jsonb,
  criado_por text default '',
  criado_em timestamptz default now(),
  atualizado_em timestamptz
);
alter table public.lexfinder_rubricas_custom enable row level security;
```

Ajuste as policies de RLS conforme a sua necessidade de acesso.

## Deploy

Projeto pronto para Vercel. Configure as variáveis de ambiente no painel e faça
o deploy do branch principal.
