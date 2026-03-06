# ⚡ Deploy no Railway - 60 SEGUNDOS

## Passo 1: Abra Railway Dashboard
👉 https://railway.app/dashboard

## Passo 2: Conectar GitHub (30 segundos)
1. Clique **"New"** (top-right)
2. Selecione **"GitHub repository"**
3. **Authorize** o GitHub Railway App (aparece popup)
4. Escolha: `hana-nori-delivery` 
5. Clique **"Create & Deploy"**

## Passo 3: Configurar Root Directory (10 segundos)
Quando perguntar onde está o código:
- **Root Directory**: `backend` ← Importantíssimo!

## Passo 4: Aguardar build (5 minutos)
Railway vai:
- ✅ Fazer o checkout do código
- ✅ Compilar TypeScript
- ✅ Subir o Node.js

## Passo 5: Adicionar Variáveis de Ambiente (15 segundos)
1. Seu projeto → **"Variables"**
2. Crie estas 5 variáveis:

```
NODE_ENV=production
PORT=3000
SUPABASE_URL=https://swgyebiyktipadhastph.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ
```

3. Click "Save"
4. Railway faz redeploy automático

## Passo 6: Copiar URL (5 segundos)
Seu projeto → **"Deployments"** → Clique deployment ativo
Copie a URL como: `https://seu-backend-xxx.railway.app`

---

## 🎯 Resultado Final:
✅ Backend funcionando em producton  
✅ POST `/api/orders/` criando pedidos  
✅ Admin pode receber WhatsApp  
✅ Frontend conectado automaticamente  

**Tempo total: ~6 minutos**

---

**Quando terminar, me passa a URL!!!**
