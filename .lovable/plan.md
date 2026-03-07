

# Mapeamento Completo e Correção de Erros

## Mapeamento da Aplicação

### Frontend (React + Vite + Tailwind)
- **Páginas**: Index, Menu (cardápio), Cart (carrinho), Checkout, Confirmation, Tracking, Admin, AdminLogin, NotFound
- **Rotas**: `/`, `/cardapio`, `/carrinho`, `/checkout`, `/confirmacao`, `/rastreamento/:orderId`, `/admin`
- **Contextos**: AuthContext, CartContext, SupabaseAuthContext
- **API Client** (`src/lib/apiClient.ts`): Faz chamadas ao backend Railway com fallback para dados locais
- **Supabase Client** (`src/lib/supabase.ts`): Cliente frontend com anon key (sem `supabaseAdmin`)

### Backend (Express + TypeScript, deploy Railway)
- **Rotas API**: auth, admin, products, categories, coupons, promotions, orders, payment, delivery
- **Database**: JSON files locais (dev) + Supabase (produção)
- **Deploy**: Railway via nixpacks/Dockerfile, também Vercel como alternativa
- **URL base**: `https://hana-nori-backend.railway.app/api`

## Erros Identificados

### 1. Erro de Build (CRÍTICO)
`src/test/supabase.test.ts` importa `supabaseAdmin` de `@/lib/supabase`, mas esse módulo só exporta `supabase` (cliente anon). O `supabaseAdmin` existe apenas em `backend/src/lib/supabase.ts`.

### 2. Bug no `backend/src/server.ts`
Linha 107 usa `PORT_NUM` antes de ser declarada (linha 119). `PORT_NUM` é usada no endpoint `/debug` mas só é definida mais abaixo.

### 3. Chaves expostas em arquivos versionados
Múltiplos arquivos contêm service role keys e API keys hardcoded: `railway.json`, `backend/railway-env.ts`, `backend/.env.railway`, `backend/.env.production`, `backend/src/lib/supabase.ts`. Isso é um risco de segurança significativo.

## Plano de Correção

### Passo 1: Corrigir erro de build do test file
Atualizar `src/test/supabase.test.ts` para usar `supabase` (o export que realmente existe) em vez de `supabaseAdmin`, ou remover/skip os testes que precisam de admin access (já que o frontend não deve ter service role key).

### Passo 2: Corrigir bug de `PORT_NUM` no server.ts
Mover a declaração de `PORT_NUM` para antes do endpoint `/debug` que a utiliza.

### Passo 3: Limpar chaves hardcoded do backend
Remover a service role key hardcoded de `backend/src/lib/supabase.ts` (fallback vazio em vez de key exposta).

## Detalhes Técnicos

**Arquivo `src/test/supabase.test.ts`**: Será reescrito para usar o cliente `supabase` regular. Os testes que requerem admin (insert/delete) serão marcados como skip pois não devem rodar no frontend.

**Arquivo `backend/src/server.ts`**: A variável `PORT_NUM` na linha 119 será movida para logo após a definição de `PORT` na linha 52, antes do endpoint `/debug` na linha 105.

**Arquivo `backend/src/lib/supabase.ts`**: O fallback hardcoded da service role key será substituído por string vazia.

