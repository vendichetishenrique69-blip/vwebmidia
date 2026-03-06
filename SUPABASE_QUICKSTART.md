# Quick Start - Supabase Integration

## ⚡ Configuração em 5 Minutos

### 1️⃣ Criar Projeto Supabase

```bash
# Vá para supabase.com → New Project
# Copie suas credenciais após criação
```

### 2️⃣ Configurar .env

```bash
# Backend
cp backend/.env.example backend/.env
# Edite backend/.env com suas chaves Supabase

# Frontend
cp .env.example .env
# Edite .env com suas chaves Supabase
```

### 3️⃣ Aplicar Migrações

No painel Supabase:
- Vá para **SQL Editor**
- Copie conteúdo de `supabase/migrations/001_initial_schema.sql`
- Copie conteúdo de `supabase/migrations/002_seed_data.sql`
- Copie conteúdo de `supabase/migrations/003_storage_policies.sql`

### 4️⃣ Instalar Dependências

```bash
bun install
cd backend && bun install && cd ..
```

### 5️⃣ Começar Desenvolvimento

```bash
# Terminal 1: Frontend
bun dev

# Terminal 2: Backend (se mantiver Express)
cd backend && bun run dev
```

## 🔑 Onde Encontrar as Credenciais

1. Acesse [app.supabase.com](https://app.supabase.com)
2. Selecione seu projeto
3. Vá para **Settings** → **API**
4. Copie:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY` (frontend)
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY` (backend)

## 📦 Estrutura de Arquivos Criados

```
supabase/
├── config.json                 # Configuração
├── functions/
│   ├── orders/                 # Criar pedidos
│   ├── create-payment/         # Pagamentos Mercado Pago
│   └── calculate-delivery/     # Cálculo de entrega
└── migrations/
    ├── 001_initial_schema.sql  # Tabelas
    ├── 002_seed_data.sql       # Dados iniciais
    └── 003_storage_policies.sql# Acesso a arquivos

src/
├── lib/
│   ├── supabase.ts            # Cliente Supabase
│   └── supabaseApiClient.ts   # Wrapper de APIs
├── contexts/
│   └── SupabaseAuthContext.tsx # Provedor de auth
└── components/
    ├── LoginForm.tsx          # Login
    ├── SignUpForm.tsx         # Cadastro
    └── CheckoutSupabase.tsx   # Checkout

backend/
├── src/lib/
│   └── supabase.ts            # Cliente admin
└── src/scripts/
    └── migrateToSupabase.ts   # Script de migração
```

## 🎯 Componentes Principais

### Autenticação
```tsx
import { useAuth } from '@/contexts/SupabaseAuthContext';

const { user, signInWithEmail, signOut } = useAuth();
```

### Chamadas de API
```tsx
import { supabaseApiClient } from '@/lib/supabaseApiClient';

const products = await supabaseApiClient.getProducts();
```

### Upload de Arquivos
```tsx
const url = await supabaseApiClient.uploadProductImage(file, productId);
```

## ✅ Checklist de Setup

- [ ] Projeto Supabase criado
- [ ] Variáveis de ambiente configuradas
- [ ] Migrações SQL aplicadas
- [ ] Dados seed inseridos
- [ ] Frontend iniciado sem erros
- [ ] Login/Cadastro funcionando
- [ ] Produtos carregando
- [ ] Checkout funcional
- [ ] Edge Functions deployadas

## 🐛 Problemas Comuns

| Erro | Solução |
|------|---------|
| `SUPABASE_URL is empty` | Verificar `.env` e reiniciar servidor |
| `Unauthorized` | Token JWT ausente ou expirado |
| `CORS error` | Adicionar URL em Supabase Settings → API |
| `Bucket not found` | Criar buckets em Storage → New bucket |

## 📚 Recursos

- [Documentação Completa](./SUPABASE_SETUP.md)
- [Supabase Docs](https://supabase.com/docs)
- [JavaScript Client](https://supabase.com/docs/reference/javascript)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

## 🚀 Próximas Etapas

1. Testar autenticação
2. Criar alguns pedidos
3. Deploy de Edge Functions
4. Integração com Mercado Pago
5. Deploy em produção

---

**Dúvidas?** Consulte a [Documentação Completa](./SUPABASE_SETUP.md)
