# 🚀 Deploy Automático Supabase

Guia para automatizar todo o setup do Supabase no Hana Nori Delivery.

## 📋 Pré-requisitos

1. **Conta Supabase**: https://app.supabase.com
2. **Node.js/Bun**: Instalado no seu sistema
3. **Supabase CLI**: `npm install -g supabase`

## ⚡ Setup em 3 Passos

### Passo 1️⃣ - Criar Projeto Supabase

```
1. Vá para supabase.com
2. Clique em "New Project"
3. Preencha:
   - Project Name: hana-nori
   - Database Password: [escolha uma senha forte]
   - Region: South America (São Paulo)
4. Aguarde ~2 minutos
5. Copie as credenciais:
   - Project URL
   - API Key (anon public)
   - Service Role Key (secret)
```

### Passo 2️⃣ - Configurar Variáveis de Ambiente

#### Opção A: Copiar e colar

```bash
# Frontend
cp .env.example .env
# Edite .env com seus dados

# Backend  
cp backend/.env.example backend/.env
# Edite backend/.env com seus dados
```

#### Opção B: Script automático

```bash
cd backend
bun run supabase:check
```

O script vai verificar se tudo está OK e guiar você.

### Passo 3️⃣ - Deploy Completo

```bash
cd backend

# Opção 1: Fazer tudo de uma vez
bun run supabase:all

# Opção 2: Deploy por etapas
bun run supabase:deploy        # Migrações SQL + Storage
bun run supabase:functions     # Edge Functions
```

## 📝 O Que Cada Script Faz

| Script | Função |
|--------|--------|
| `supabase:check` | Verifica se tudo está configurado |
| `supabase:deploy` | Aplica migrações SQL e cria buckets |
| `supabase:functions` | Deploy das Edge Functions |
| `supabase:all` | Executa todos os passos |

## 🔑 Variáveis de Ambiente Necessárias

### Frontend (.env)
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

### Backend (backend/.env)
```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
SUPABASE_PROJECT_ID=seu-projeto-id
GOOGLE_MAPS_API_KEY=AIza...
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
```

## 📍 Onde Encontrar as Credenciais no Supabase

1. Acesse [app.supabase.com](https://app.supabase.com)
2. Selecione seu projeto
3. Vá para **Settings** → **API**
4. Copie:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY` (seguro copiar)
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY` (secreto!)

## ✅ Verificar depois do Deploy

```bash
# 1. Verificar migrações
# Acesse: https://app.supabase.com/project/[ID]/editor
# Deve ter 7 tabelas: users, categories, products, orders, etc

# 2. Verificar Storage
# Acesse: https://app.supabase.com/project/[ID]/storage
# Deve ter 3 buckets: products, avatars, uploads

# 3. Verificar Edge Functions
# Acesse: https://app.supabase.com/project/[ID]/functions
# Deve ter 4 functions: orders, create-payment, calculate-delivery, payment-webhook

# 4. Testar localmente
bun dev
# Login deve funcionar!
```

## 🐛 Troubleshooting

| Erro | Solução |
|------|---------|
| `SUPABASE_URL is empty` | Verificar `.env` e reiniciar terminal |
| `Credential not found` | Copy/paste as credenciais novamente |
| `Bucket already exists` | Ignorer, é normal na segunda execução |
| `Function deploy failed` | Tentar novamente ou fazer manualmente no dashboard |

## 🔗 URLs Úteis

- Dashboard: https://app.supabase.com
- SQL Editor: https://app.supabase.com/project/[ID]/sql
- Storage: https://app.supabase.com/project/[ID]/storage
- Functions: https://app.supabase.com/project/[ID]/functions
- PostgreSQL Docs: https://www.postgresql.org/docs/

## 📚 Documentação Completa

Depois do deploy, leia:
- [SUPABASE_QUICKSTART.md](../SUPABASE_QUICKSTART.md)
- [SUPABASE_SETUP.md](../SUPABASE_SETUP.md)
- [SUPABASE_VALIDATION.md](../SUPABASE_VALIDATION.md)

## 💡 Dicas

1. **Nunca commite .env real** - Use `.env.local` ou `.env.example`
2. **SERVICE_ROLE_KEY é secreto** - Nunca coloque no frontend
3. **Teste localmente primeiro** - Use `supabase start` antes de deploy
4. **Backup de dados** - Configure em Supabase Settings
5. **Monitore Usage** - Fique atento aos limites da tier free

## 🚀 Próximos Passos

1. ✅ Deploy completo executado
2. Configurar OAuth (Google, GitHub)
3. Testar autenticação
4. Migrar dados (se houver)
5. Configurar webhooks Mercado Pago
6. Deploy em produção

---

**Pronto!** Execute:
```bash
cd backend && bun run supabase:all
```

E aproveite! 🎉
