# 🔐 Como Obter Chaves Supabase Válidas

## Passo 1: Acesse o Supabase Dashboard
URL: https://supabase.com/dashboard/project/swgyebiyktipadhastph/settings/api

## Passo 2: Localize as Chaves API
No painel esquerdo, clique em **"Settings"** → **"API"**

Você vai ver:
```
┌─────────────────────────────────────────────────────────────┐
│ API Settings                                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Project URL:                                                │
│ https://swgyebiyktipadhastph.supabase.co                   │
│                                                             │
│ Anon (public) key: [^]                                     │
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...                   │
│                                                             │
│ Service Role Secret: [^]                                   │
│ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Passo 3: Copie as Chaves

### Para Backend (Vercel):
1. Copie a **Service Role Secret** (a chave maior)
2. Guarde em um lugar seguro

### Cole aqui no chat:
Quando estiver pronto, copie e cole a chave **Service Role Secret** aqui:
```
SUPABASE_SERVICE_ROLE_KEY=<COLE_AQUI>
```

## Passo 4: Atualize no Vercel
https://vercel.com/dashboard/hana-nori-backend/settings/environment-variables

Procure por `SUPABASE_SERVICE_ROLE_KEY` e substitua:
- Clique em "..." e "Edit"
- Cole a nova chave
- Clique "Save"

Vercel vai fazer redeploy automático em ~1 minuto.

## 🚨 Importante
- Nunca compartilhe a **Service Role Secret** publicamente
- Use variáveis de ambiente no GitHub
- Nunca coloque em código-fonte
