# 🚀 Railway Automated Deployment

Este diretório contém scripts para automatizar completamente o deployment do backend no Railway.

## 📋 Opções de Deploy

### ✅ Opção 1: PowerShell (Windows) - RECOMENDADO
```powershell
.\deploy-railway.ps1
```

**O que faz automaticamente:**
1. Verifica/instala Railway CLI
2. Faz login no Railway
3. Conecta ao projeto
4. Faz upload do código
5. Aguarda deployment
6. Testa POST endpoint
7. Mostra URL final

**Tempo total:** ~7 minutos

---

### ✅ Opção 2: Node.js (Todos os SOs)
```bash
node deploy-railway.js
```

**Mesmo que a opção 1, mas em Node.js**

---

### ✅ Opção 3: Bash Script (Linux/Mac)
```bash
chmod +x deploy-railway.sh
./deploy-railway.sh
```

**Mesmo que a opção 1, mas em Bash**

---

### ✅ Opção 4: GitHub Actions (Automático no Push)

O arquivo `.github/workflows/railway-deploy.yml` faz deploy automaticamente quando você faz push para `main` com mudanças no `backend/`.

**Configuração necessária:**
1. Ir ao seu repositório GitHub
2. Settings → Secrets and variables → Actions
3. Criar segredo: `RAILWAY_TOKEN` com seu token do Railway

---

## 🔧 Configuração Prévia Obrigatória

Antes de rodar qualquer script:

### 1. Criar conta no Railway
👉 https://railway.app

### 2. Obter Token do Railway
1. Ir ao Dashboard → Settings
2. Tokens → Criar novo token
3. Copiar o token

### 3. PowerShell/Node.js - Rode os scripts
Os scripts vão pedir login automaticamente.

### 4. GitHub Actions - Configure o Secret
```bash
# No repositório GitHub:
Settings → Secrets and variables → Actions
Name: RAILWAY_TOKEN
Value: seu_token_aqui
```

---

## 📊 Fluxo de Automação

```
[Seu Code] 
    ↓
[Git Push]
    ↓
[GitHub Actions / Local Script]
    ↓
[Railway CLI]
    ↓
[Build TypeScript]
    ↓
[Deploy Backend]
    ↓
[Test POST Endpoint]
    ↓
[Show Success Message]
    ↓
✅ Backend Live!
```

---

## 🎯 Resultado Final

Depois do deploy automático, você terá:

✅ Backend em: `https://hana-nori-backend.railway.app`  
✅ POST `/api/orders/` funcionando  
✅ Supabase conectado  
✅ Admin panel recebendo pedidos  
✅ WhatsApp integrado  

---

## 🆘 Troubleshooting

### "Railway CLI não encontrado"
```bash
npm install -g @railway/cli
```

### "Login failed"
Certifique-se que:
- Tem conta Railway criada
- Navegador está permitindo popups
- Node.js versão ≥ 16

### "Deployment failed"
Verifique:
- `.env.production` tem variáveis Supabase corretas
- `npm run build` compila sem erros localmente
- `package.json` tem `"start": "node dist/server.js"`

### "POST endpoint não responde"
- Aguarde mais 2 minutos
- Railway às vezes demora para escalar
- Verifique em: https://railway.app/dashboard → Seu projeto → Logs

---

## 📞 Suporte

Se algo der errado:
1. Verifique os logs em: https://railway.app
2. Rode o teste local: `npm run build && npm start` 
3. Confira as variáveis de ambiente do Railway

---

**Automatização 100% = Deploy em 1 clique! 🚀**
