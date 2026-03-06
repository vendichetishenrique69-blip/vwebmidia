# 🚀 DEPLOY SUPABASE - PASSO A PASSO VISUAL

## Você está aqui → [Início]

```
START
  ↓
1. Criar Projeto Supabase
  ↓
2. Copiar Credenciais
  ↓
3. Configurar .env files
  ↓
4. Rodar Script Deploy
  ↓
5. Verificar Dashboard
  ↓
6. Testar Aplicação
  ↓
SUCESSO! ✅
```

---

## 📍 PASSO 1: Criar Projeto Supabase

### Local: https://app.supabase.com

```
┌─────────────────────────────────────────┐
│ SUPABASE DASHBOARD                      │
├─────────────────────────────────────────┤
│                                         │
│  [ + New Project ]                      │
│                                         │
│  OR                                     │
│                                         │
│  [ Create New Project ]                 │
│                                         │
└─────────────────────────────────────────┘
        ↓ Clique aqui
```

### Preencha o formulário:

```
Project Name:
├─ hana-nori-delivery
│
Database Password:
├─ [Senha forte aqui - copie também!]
│
Region:
├─ South America
│  └─ São Paulo (lat-1) ← ESCOLHA ESTA
│
Pricing Plan:
└─ Free (gratuito) ← Esta está ok
```

### Aguarde (~2 minutos)

```
Loading... ⏳  
  ▓▓▓▓▓░░░░ 50%
  ▓▓▓▓▓▓▓░░░ 75%
  ▓▓▓▓▓▓▓▓▓░ 90%
  ▓▓▓▓▓▓▓▓▓▓ 100% ✅

Projeto criado com sucesso!
```

---

## 🔑 PASSO 2: Copiar Credenciais

### Local: Supabase Dashboard → Settings → API

```
┌──────────────────────────────────────────────────┐
│ AUTHENTICATION                                   │
├──────────────────────────────────────────────────┤
│                                                  │
│ Project URL:                                     │
│ https://seu-projeto.supabase.co                 │
│ [Copiar] ← COPIE ISTO                          │
│                                                  │
│ Project API Keys:                                │
│                                                  │
│ • anon public                                    │
│   eyJhbGciOiJIUzI1NiIsInR...                    │
│   [Copiar] ← COPIE ISTO                         │
│                                                  │
│ • service_role (secret)                          │
│   eyJhbGciOiJIUzI1NiIsInR...                    │
│   [Copiar] ← COPIE ISTO                         │
│                                                  │
│ • project_id: seu-projeto-id ← DEIXE ANOTADO   │
│                                                  │
└──────────────────────────────────────────────────┘
```

### Você vai copiar 3 coisas:

| Nome | Variável | Onde Usar |
|------|----------|-----------|
| Project URL | `SUPABASE_URL` | Backend .env |
| anon public | `SUPABASE_ANON_KEY` | Frontend .env + Backend .env |
| service_role | `SUPABASE_SERVICE_ROLE_KEY` | Backend .env (SECRETO!) |
| Project ID | `SUPABASE_PROJECT_ID` | Backend .env |

---

## ⚙️ PASSO 3: Configurar Arquivos .env

### No seu computador (VS Code/Terminal)

#### Passo 3A: Frontend (.env)

```bash
# Abra o terminal na raiz do projeto e execute:

cp .env.example .env
```

Depois abra `.env` e preencha:

```env
# Seu .env deve ficar assim:
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiI...
```

#### Passo 3B: Backend (.env)

```bash
# No terminal, entre na pasta backend:

cd backend
cp .env.example .env
```

Depois abra `backend/.env` e preencha:

```env
# Seu backend/.env deve ficar assim:
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiI...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiI...
SUPABASE_PROJECT_ID=seu-projeto-id
GOOGLE_MAPS_API_KEY=AIza... (deixe como está)
MERCADOPAGO_ACCESS_TOKEN=APP_USR-... (deixe como está)
```

---

## 🚀 PASSO 4: Rodar Script Deploy

### Escolha seu Sistema Operacional:

#### 🪟 Windows (PowerShell)

```powershell
# Abra o PowerShell na raiz do projeto
.\deploy-supabase.ps1

# Será exibido um menu:
# ╔══════════════════╗
# ║ 1. Verificar    ║
# ║ 2. Migrações    ║
# ║ 3. Functions    ║
# ║ 4. Tudo (⭐)    ║
# ║ 0. Sair         ║
# ╚══════════════════╝

# Digite: 4
# Pressione: ENTER

# Aguarde... ⏳
```

#### 🐧 Linux / 🍎 macOS (Terminal)

```bash
# Terminal na raiz do projeto
chmod +x deploy-supabase.sh
./deploy-supabase.sh

# Será exibido um menu:
# ╔══════════════════╗
# ║ 1. Verificar    ║
# ║ 2. Migrações    ║
# ║ 3. Functions    ║
# ║ 4. Tudo (⭐)    ║
# ║ 0. Sair         ║
# ╚══════════════════╝

# Digite: 4
# Pressione: ENTER

# Aguarde... ⏳
```

#### 📝 Manualmente (Qualquer SO)

```bash
cd backend
bun run supabase:all
```

### Progresso esperado:

```
🔄 Executando: Schema inicial
✅ Schema inicial

🔄 Executando: Dados seed
✅ Dados seed

🔄 Executando: Políticas Storage
✅ Políticas Storage

🚀 Criando bucket: products
✅ Bucket 'products' criado

🚀 Criando bucket: avatars
✅ Bucket 'avatars' criado

🚀 Criando bucket: uploads
✅ Bucket 'uploads' criado

🧪 Testando conexão...
✅ Banco de dados conectado

🔐 Testando autenticação...
✅ Autenticação funcionando

📦 Testando buckets...
✅ 3 buckets encontrados

════════════════════════════
✅ IMPLEMENTAÇÃO COMPLETA
════════════════════════════
```

---

## ✅ PASSO 5: Verificar no Dashboard

### Abra https://app.supabase.com

#### 5A: Verificar Tabelas (SQL)

```
Dashboard → SQL Editor

Você deve ver:

Tables
├── users
├── categories
├── products
├── orders
├── order_items
├── coupons
└── admins

Total: 7 tabelas ✅
```

#### 5B: Verificar Storage

```
Dashboard → Storage

Você deve ver 3 buckets:

Buckets
├── products (público)
├── avatars (público)
└── uploads (privado)

Total: 3 buckets ✅
```

#### 5C: Verificar Edge Functions

```
Dashboard → Functions

Você deve ver 4 functions:

Functions
├── orders
├── create-payment
├── calculate-delivery
└── payment-webhook

Total: 4 functions ✅
```

---

## 🧪 PASSO 6: Testar Aplicação

### Terminal (Raiz do projeto)

```bash
bun dev
```

### Esperado:

```
 VITE v5.4.19  ready in 123 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

### Abra no navegador: http://localhost:5173

Você deve ver:
1. ✅ Menu Hana Nori
2. ✅ Categorias carregando
3. ✅ Produtos aparecendo
4. ✅ Botão de "Entrar" funcionando

### Teste o Login:

```
Clique em "Entrar" → "Criar Conta"

Preencha:
├─ Nome: João Silva
├─ Email: teste@example.com
└─ Senha: senhaForte123

Clique: "Criar Conta"

Esperado: ✅ Conta criada com sucesso!
```

---

## 🎉 SUCESSO!

Se chegou aqui, parabéns! Seu projeto está:

```
✅ Fully deployed on Supabase
✅ Frontend funcionando
✅ Backend ready
✅ Auth funcionando
✅ Database com dados
✅ Storage configured
✅ Edge Functions live
```

## 🔧 Próximas Etapas

1. **Configura OAuth** (Google/GitHub)
   - Dashboard → Authentication → Providers

2. **Teste checkout completo**
   - Adicionar produtos ao carrinho
   - Ir para checkout
   - Ver cálculo de entrega

3. **Configure webhooks Mercado Pago**
   - Copie URL da function: payment-webhook
   - Adicione em Mercado Pago:
     https://[seu-projeto].supabase.co/functions/v1/payment-webhook

4. **Deploy em produção**
   - Railway
   - Vercel
   - AWS

---

## 📞 Precisa de Ajuda?

```
Erro?

1. Verifique .env files (valores corretos?)
2. Dashboard Supabase (está tudo criado?)
3. Terminal (há mensagens de erro?)
4. Console browser (F12 → Console)
```

## 📚 Referências

- Documentação Completa: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- Quick Start: [SUPABASE_QUICKSTART.md](./SUPABASE_QUICKSTART.md)
- Validação: [SUPABASE_VALIDATION.md](./SUPABASE_VALIDATION.md)

---

**Você está pronto! 🚀**

Execute agora:

```bash
# Windows
.\deploy-supabase.ps1

# macOS/Linux
./deploy-supabase.sh

# Escolha opção 4
```

Bom deployment! 🎉
