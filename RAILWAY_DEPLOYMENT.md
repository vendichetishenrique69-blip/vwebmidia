# 🚀 Railway Deployment - Instruções Finais

## Passo 1: Acessar Railway Dashboard
📍 Abra: https://railway.app/dashboard

## Passo 2: Conectar seu repositório GitHub
1. Clique em **"New"** (canto superior)
2. Selecione **"GitHub repository"**
3. Escolha seu repositório: `hana-nori-delivery`
4. **IMPORTANTE**: Configure as opções:
   - Root Directory: `backend`
   - Branch: `main`
5. Clique **"Create & Deploy"**

## Passo 3: Aguardar deploy inicial
⏳ Aguarde 3-5 minutos enquanto Railway faz o build

## Passo 4: Configurar Variáveis de Ambiente
Quando o deploy terminar:

1. Clique em seu projeto > **"Variables"**
2. Adicione EXATAMENTE estas variáveis:

```
NODE_ENV = production
PORT = 3000
SUPABASE_URL = https://swgyebiyktipadhastph.supabase.co
SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po
SUPABASE_SERVICE_ROLE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ
GOOGLE_MAPS_API_KEY = AIzaSyD5sD_rvUlKOIhZq5OMVWBbPLSP3jQG9wE
JWT_SECRET = seu_jwt_secret_aqui_mude_em_producao
```

3. Clique **"Save"**

## Passo 5: Redeploy com as variáveis
Railway vai fazer redeploy automaticamente. Aguarde 2-3 min.

## Passo 6: Obter a URL do backend
1. No painel do seu projeto, busque a seção **"Domains"** ou **"Deployments"**
2. Você verá uma URL como: `https://seu-backend-xxx.railway.app`
3. **Copie esta URL** - você vai precisar dela

## Passo 7: Testar o endpoint
Depois, eu vou fazer um teste para confirmar que está funcionando:
```bash
POST https://seu-backend-xxx.railway.app/api/orders/
```

---

## 📝 Checklist:
✅ GitHub conectado ao Railway  
✅ Deploy iniciado  
✅ Variáveis de ambiente configuradas  
✅ Redeploy completado  
✅ URL obtida  
► **Avise quando terminar tudo e terei a URL!**
