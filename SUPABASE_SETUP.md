# Guia de Integração Supabase - Hana Nori Delivery

## 📋 Índice

1. [Overview](#overview)
2. [Configuração Inicial](#configuração-inicial)
3. [Banco de Dados](#banco-de-dados)
4. [Autenticação](#autenticação)
5. [Storage](#storage)
6. [Edge Functions](#edge-functions)
7. [Migração de Dados](#migração-de-dados)
8. [Troubleshooting](#troubleshooting)

## Overview

Esta documentação descreve como usar o Supabase (backend-as-a-service) para substituir o Express backend com foco em:

- ✅ **Autenticação**: Supabase Auth (JWT, OAuth)
- ✅ **Banco de Dados**: PostgreSQL gerenciado pelo Supabase
- ✅ **Storage**: Armazenamento de arquivos (imagens, PDFs)
- ✅ **Serverless**: Edge Functions para lógica serverless

## Configuração Inicial

### 1. Criar um Projeto Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em "New Project"
3. Escolha um nome, senha e região (escolha `South America - São Paulo` para menor latência)
4. Copie as credenciais:
   - Project URL
   - Anon Public Key
   - Service Role Key

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do backend:

```env
# Supabase
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...

# Frontend
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...

# Existing
GOOGLE_MAPS_API_KEY=sua-chave
MERCADOPAGO_ACCESS_TOKEN=seu-token
```

### 3. Instalar Dependências

```bash
# Backend
cd backend
bun install

# Frontend
cd ..
bun install
```

## Banco de Dados

### Estrutura de Tabelas

```
users              → Perfis de usuários
├── id (UUID)
├── email (TEXT)
├── phone (TEXT)
├── full_name (TEXT)
├── avatar_url (TEXT)
└── created_at (TIMESTAMP)

categories         → Categorias de produtos
├── id (UUID)
├── name (TEXT)
├── icon_url (TEXT)
└── order (INTEGER)

products           → Produtos do cardápio
├── id (UUID)
├── name (TEXT)
├── price (DECIMAL)
├── image_url (TEXT)
├── category_id (FK)
└── available (BOOLEAN)

orders             → Pedidos dos clientes
├── id (UUID)
├── user_id (FK)
├── status (order_status)
├── total (DECIMAL)
├── delivery_fee (DECIMAL)
└── created_at (TIMESTAMP)

order_items        → Itens dos pedidos
├── id (UUID)
├── order_id (FK)
├── product_id (FK)
├── quantity (INTEGER)
└── extras (JSONB)

coupons            → Cupons e descontos
├── id (UUID)
├── code (TEXT)
├── discount_percent (DECIMAL)
├── max_uses (INTEGER)
└── expires_at (TIMESTAMP)

admins             → Usuários administradores
├── id (UUID)
├── user_id (FK)
└── username (TEXT)
```

### Aplicar Migrações

No dashboard Supabase:

1. Vá para **SQL Editor**
2. Clique em **New Query**
3. Cole o conteúdo de `supabase/migrations/001_initial_schema.sql`
4. Execute
5. Repita para `002_seed_data.sql` e `003_storage_policies.sql`

## Autenticação

### No Frontend

```typescript
import { useAuth } from '@/contexts/SupabaseAuthContext';

function MyComponent() {
  const { user, isAuthenticated, signInWithEmail, signOut } = useAuth();

  return (
    <>
      {isAuthenticated ? (
        <div>
          Bem-vindo, {user?.email}!
          <button onClick={signOut}>Sair</button>
        </div>
      ) : (
        <button onClick={() => signInWithEmail(email, password)}>
          Entrar
        </button>
      )}
    </>
  );
}
```

### Configurar OAuth (Google, GitHub)

1. No Supabase Dashboard → **Authentication** → **Providers**
2. Ative **Google** ou **GitHub**
3. Configure credenciais OAuth
4. Configure URLs de redirect (ex: `http://localhost:5173/auth/callback`)

## Storage

### Buckets Criados

- **products**: Imagens públicas de produtos
- **avatars**: Imagens de perfil de usuários
- **uploads**: Uploads privados de usuários

### Upload de Arquivo

```typescript
import { supabaseApiClient } from '@/lib/supabaseApiClient';

// Upload de imagem de produto
const url = await supabaseApiClient.uploadProductImage(file, productId);

// Upload de avatar
const avatarUrl = await supabaseApiClient.uploadUserAvatar(file, userId);
```

### Configurar Acesso Público

1. Vá para **Storage** → Seu bucket
2. Clique em configurações
3. Marque **Public bucket**

## Edge Functions

### Funções Disponíveis

#### 1. `orders` - Criar pedido

```bash
POST /functions/v1/orders
Authorization: Bearer {user_token}

{
  "items": [
    { "productId": "uuid", "quantity": 2 }
  ],
  "deliveryAddress": "Rua X, 100",
  "distance": 2.5,
  "couponCode": "BEMVINDO"
}
```

#### 2. `create-payment` - Iniciar pagamento Mercado Pago

```bash
POST /functions/v1/create-payment
Authorization: Bearer {user_token}

{
  "orderId": "uuid",
  "amount": 150.50,
  "description": "Pedido #123",
  "payerEmail": "cliente@email.com"
}
```

#### 3. `calculate-delivery` - Calcular taxa de entrega

```bash
POST /functions/v1/calculate-delivery

{
  "restaurantAddress": "Rua das Flores, 100, São Paulo, SP",
  "customerAddress": "Av. Paulista, 1000, São Paulo, SP"
}
```

### Deploy de Edge Functions

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login

# Deploy
supabase functions deploy orders --project-id=seu-project-id
supabase functions deploy create-payment --project-id=seu-project-id
supabase functions deploy calculate-delivery --project-id=seu-project-id
```

## Migração de Dados

### Migrar do SQLite para Supabase

```bash
cd backend
npm run ts-node src/scripts/migrateToSupabase.ts
```

Este script:
1. Lê dados de `backend/data/*.json`
2. Insere em tabelas Supabase correspondentes
3. Exibe relatório de sucesso/erro

## Cliente API

### Usar em Componentes React

```typescript
import { supabaseApiClient } from '@/lib/supabaseApiClient';

// Listar produtos
const products = await supabaseApiClient.getProducts();

// Buscar por categoria
const categorySushi = await supabaseApiClient.getProductsByCategory(categoryId);

// Criar pedido
const order = await supabaseApiClient.createOrder(
  userId,
  items,
  total,
  address,
  notes
);

// Aplicar cupom
const coupon = await supabaseApiClient.applyCoupon('BEMVINDO');

// Upload de arquivo
const url = await supabaseApiClient.uploadProductImage(file, productId);
```

## RLS (Row Level Security)

### Políticas Aplicadas

- Usuários só veem seus próprios dados
- Produtos são públicos (legíveis por todos)
- Admins têm acesso especial
- Cupons ativos são visíveis

Para modificar RLS:

1. Vá para **SQL Editor** → **New Query**
2. Escreva `CREATE POLICY ...` ou modifique existentes
3. Teste com Supabase CLI:

```bash
supabase start  # Local development
```

## Environment Variables Cheat Sheet

### Backend (.env)

```
SUPABASE_URL=https://[PROJECT_ID].supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
SUPABASE_JWT_SECRET=seu-secret
GOOGLE_MAPS_API_KEY=AIza...
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
```

### Frontend (.env)

```
VITE_SUPABASE_URL=https://[PROJECT_ID].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
VITE_API_URL=http://localhost:3001/api
```

## Troubleshooting

### Erro: "Unauthorized" ao chamar API

**Solução**: Verificar se o token JWT está sendo enviado corretamente:

```typescript
const token = await supabase.auth.getSession();
// Use token.session.access_token
```

### Erro: "CORS" ao fazer requisições

**Solução**: Configurar CORS no Supabase:

1. Vá para **Settings** → **API**
2. Adicione URLs permitidas em CORS

### Erro: "Storage bucket not found"

**Solução**: Criar buckets manualmente no dashboard ou via SQL

### RLS Bloqueando Acesso

**Solução**: Verificar token JWT e políticas RLS:

```sql
SELECT * FROM pg_policies WHERE tablename = 'products';
```

## URLs Úteis

- **Dashboard Supabase**: https://app.supabase.com
- **Documentação**: https://supabase.com/docs
- **SQL Editor**: https://app.supabase.com/project/[ID]/editor
- **Authentication**: https://app.supabase.com/project/[ID]/auth/users

## Próximos Passos

1. ✅ Configurar projeto Supabase
2. ✅ Aplicar migrações SQL
3. ✅ Migrar dados existentes
4. ✅ Testar autenticação
5. ✅ Deploy de Edge Functions
6. ✅ Deploy em produção (Railway, Vercel, etc)

## Suporte

Para dúvidas:
- Documentação: https://supabase.com/docs
- Discord: https://discord.supabase.io
- GitHub Issues: https://github.com/supabase/supabase/issues
