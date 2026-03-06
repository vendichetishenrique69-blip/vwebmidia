# 🚀 Guia Deploy Vercel

## 1️⃣ Pré-requisitos

- ✅ Código commitado no GitHub
- ✅ `backend/vercel.json` configurado ✓
- ✅ `backend/api/index.ts` exportando Express app ✓
- ✅ Variáveis de ambiente prontas

---

## 2️⃣ Conectar ao Vercel

### Opção A: Via Dashboard (Recomendado)

1. Acesse: https://vercel.com/dashboard
2. Clique em **"Add New"** → **"Project"**
3. Selecione seu repositório GitHub
4. Vai aparecer:

```
┌─────────────────────────────────────────┐
│ Import Project                          │
├─────────────────────────────────────────┤
│ GitHub: hana-nori-delivery         [X]  │
│                                         │
│ Framework Preset: Node.js               │
│ Build Command: npm run build            │
│ Output Directory: dist                  │
│ Root: backend/                     [ᕼ]  │
│                                         │
│                         [Deploy]        │
└─────────────────────────────────────────┘
```

**→ Selecione "Root: `backend/`"** 🔴 IMPORTANTE

5. Clique **"Deploy"**

### Opção B: Via CLI

```bash
# Instalar CLI Vercel
npm install -g vercel

# Fazer deploy
cd backend
vercel

# Depois em produção
vercel --prod
```

---

## 3️⃣ Configurar Variáveis de Ambiente

**No Dashboard Vercel:**

1. Vá para seu projeto
2. Click em **"Settings"** → **"Environment Variables"**
3. Adicione cada variável:

| Variable | Value | Chave |
|----------|-------|-------|
| `NODE_ENV` | `production` | 🔵 |
| `SUPABASE_URL` | `https://swgyebiyktipadhastph.supabase.co` | 🔵 |
| `SUPABASE_SERVICE_ROLE_KEY` | `seu_service_role_key` | 🔒 |
| `SUPABASE_ANON_KEY` | `seu_anon_key` | 🔒 |
| `GOOGLE_MAPS_API_KEY` | `seu_google_maps_key` | 🔒 |
| `MERCADOPAGO_ACCESS_TOKEN` | `seu_token_mp` | 🔒 |
| `MERCADOPAGO_PUBLIC_KEY` | `seu_public_key_mp` | 🔒 |
| `JWT_SECRET` | `uma_chave_secreta_aleatoria` | 🔒 |

**Cada uma deve ter:**
- ✅ Production
- ✅ Preview
- ✅ Development

---

## 4️⃣ Configurar package.json (Backend)

Verifique se `backend/package.json` tem:

```json
{
  "scripts": {
    "build": "tsc",
    "dev": "tsx watch src/server.ts",
    "start": "node dist/server.js"
  }
}
```

✅ Se tem esses scripts, está pronto!

---

## 5️⃣ Estrutura de Pastas (Vercel)

```
hana-nori-delivery/
├── backend/                    ← ROOT para Vercel
│   ├── vercel.json            ✅ Configurado
│   ├── api/
│   │   └── index.ts           ✅ Exporta Express app
│   ├── src/
│   │   ├── server.ts          ✅ Express config
│   │   └── routes/
│   │       ├── products.ts
│   │       ├── orders.ts
│   │       └── ...
│   ├── package.json           ✅ Com scripts
│   ├── tsconfig.json          ✅ TypeScript config
│   └── .env                   ✅ Env vars (não faz upload)
├── src/                        ← Frontend (React)
└── ...
```

---

## 6️⃣ Build & Deploy

### Primeira vez (Git Push)

```bash
cd hana-nori-delivery
git add .
git commit -m "Configure Vercel routes"
git push
```

**Vercel vai:**
1. ✅ Clonar repositório
2. ✅ Instalar dependências (`cd backend && npm install`)
3. ✅ Build (`npm run build`)
4. ✅ Deploy para produção

### Vez seguinte

Apenas faça git push que Vercel faz deploy automaticamente!

```bash
git push
```

---

## 7️⃣ Verificar Deploy

### Logs em Tempo Real

```
https://vercel.com/[seu-usuario]/hana-nori-delivery/deployments
```

### Testar API

```bash
# Health check
curl https://seu-projeto.vercel.app/health

# Listar produtos
curl https://seu-projeto.vercel.app/api/products

# Detalhes
curl https://seu-projeto.vercel.app/api/categories
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-06T10:30:00Z"
}
```

---

## 8️⃣ URL Produção

Após deploy bem-sucedido:

```
🌍 https://seu-projeto.vercel.app
```

Configure no Frontend (`.env`):

```env
VITE_API_BASE_URL=https://seu-projeto.vercel.app
```

---

## ✅ Checklist de Deploy

- [ ] Repositório GitHub conectado ao Vercel
- [ ] Root directory = `backend/`
- [ ] `vercel.json` está configurado
- [ ] `backend/api/index.ts` exporta Express
- [ ] `package.json` tem `build`, `dev`, `start`
- [ ] Variáveis de ambiente configuradas (8 delas)
- [ ] TypeScript compila sem erros
- [ ] Health check responde ✅
- [ ] Frontend aponta para API correta
- [ ] Git push feito

---

## 🆘 Troubleshooting

### Erro: "Cannot find module"
```
❌ Error: Cannot find module '@supabase/supabase-js'
```

**Solução:**
1. Vá em **Settings** → **Environment Variables**
2. Certifique-se de que todas estão com checkmark ✅
3. Faça redeploy: Click em último deployment e **Redeploy**

### Erro: "Root directory not found"
```
❌ Error: The specified root directory "backend" does not exist
```

**Solução:**
1. Dashboard Vercel → **Settings** → **General**
2. Mude "Root Directory" para `backend`
3. Redeploy

### Erro: "Build failed"
```
❌ Error: Build step failed
```

**Debugar:**
1. Clique no deployment falhado
2. Vá para **Logs**
3. Veja qual comando falhou
4. Rode localmente:
   ```bash
   cd backend
   npm install
   npm run build
   ```

### Erro: "EACCES: permission denied"
```
❌ Error: EACCES: permission denied
```

**Solução:**
- Limpar cache Vercel: **Settings** → **Git** → **Clear Build Cache**
- Depois Redeploy

---

## 📞 Comandos Úteis

```bash
# Ver informações do projeto
vercel projects ls

# Ver deployments
vercel deployments --project hana-nori-delivery

# Ver logs ao vivo
vercel logs --follow

# Abrir dashboard
vercel open

# Configurar domínio customizado
vercel domains add seudominio.com.br
```

---

## 🎯 Próximos Passos

1. **Deploy**: Push para GitHub
2. **Instalar**: Dependências no Vercel
3. **Build**: TypeScript compila
4. **Deploy**: Ativa na produção
5. **Teste**: Acesse a URL
6. **Integre**: Frontend atualiza base URL

---

## 🔗 Links Importantes

- **Dashboard**: https://vercel.com/dashboard
- **Docs**: https://vercel.com/docs
- **Suporte**: https://vercel.com/support
- **API Reference**: https://vercel.com/docs/rest-api

---

**Criado**: 6 de Março, 2026
**Status**: 🟢 Pronto para deploy
**Versão**: Vercel v2.0
