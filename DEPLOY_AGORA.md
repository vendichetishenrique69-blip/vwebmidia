# 🎯 GUIA RÁPIDO - Deploy Automático

## 📊 Você escolheu usar arquivo .env + Automação Completa!

Ótima escolha! Tudo foi preparado para ser o mais rápido possível.

## ⚡ Comece Aqui (3 Minutos)

### 1️⃣ Crie um Projeto Supabase

```
1. Acesse https://app.supabase.com
2. Clique em "New Project"
3. Preencha os dados:
   - Name: hana-nori
   - Password: [escolha uma senha]
   - Region: South America - São Paulo
4. Aguarde criar (2 minutos)
5. Copie as 3 credenciais:
   ✓ Project URL (SUPABASE_URL)
   ✓ Anon Key (SUPABASE_ANON_KEY)
   ✓ Service Role Key (SUPABASE_SERVICE_ROLE_KEY)
   ✓ Project ID (do URL)
```

### 2️⃣ Configure os Arquivos .env

```bash
# Frontend
cp .env.example .env
# Edite .env com:
#   VITE_SUPABASE_URL
#   VITE_SUPABASE_ANON_KEY

# Backend
cp backend/.env.example backend/.env
# Edite backend/.env com:
#   SUPABASE_URL
#   SUPABASE_ANON_KEY
#   SUPABASE_SERVICE_ROLE_KEY
#   SUPABASE_PROJECT_ID
```

### 3️⃣ Execute o Deploy

Escolha conforme seu Sistema Operacional:

#### 🪟 Windows (PowerShell)
```powershell
.\deploy-supabase.ps1
```
Depois escolha opção `4` para fazer tudo

#### 🐧 Linux / 🍎 macOS (Terminal)
```bash
chmod +x deploy-supabase.sh
./deploy-supabase.sh
# Escolha opção 4
```

#### 📝 Manualmente (Qualquer SO)
```bash
cd backend
bun run supabase:all
```

## ✨ O Que Vai Acontecer

```
1. ✅ Aplicar migrações SQL (criar tabelas)
2. ✅ Inserir dados iniciais (categorias, produtos)
3. ✅ Criar buckets de storage (products, avatars, uploads)
4. ✅ Configurar políticas de acesso
5. ✅ Deploy de Edge Functions
6. ✅ Exibir relatório final
```

## ✔️ Depois do Deploy

Se tudo correr bem, você verá:

```
═════════════════════════════════════════════════════════
✅ IMPLEMENTAÇÃO COMPLETA: 3/3 migrações
═════════════════════════════════════════════════════════
```

Agora:

1. **Verificar no Dashboard Supabase**
   - SQL Editor: 7 tabelas criadas
   - Storage: 3 buckets criados
   - Functions: 4 functions deployadas

2. **Testar a Aplicação**
   ```bash
   bun dev
   ```
   Abra http://localhost:5173 e teste o login!

3. **Configurar OAuth (Google/GitHub)**
   - Supabase Dashboard → Authentication → Providers
   - Ative Google e/ou GitHub
   - Configure suas credenciais OAuth

## 📁 Scripts Disponíveis

| Script | Função |
|--------|--------|
| `deploy-supabase.ps1` | Menu interativo para Windows |
| `deploy-supabase.sh` | Menu interativo para Linux/Mac |
| `bun run supabase:check` | Verificar/validar .env |
| `bun run supabase:deploy` | Migrações SQL + Storage |
| `bun run supabase:functions` | Deploy de Edge Functions |
| `bun run supabase:all` | Tudo junto |

## 🔑 Variáveis Obrigatórias

### `.env` (Frontend)
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiI...
```

### `backend/.env` (Backend)
```env
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiI...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiI...
SUPABASE_PROJECT_ID=seu-projeto-id
GOOGLE_MAPS_API_KEY=AIza...
MERCADOPAGO_ACCESS_TOKEN=APP_USR-...
```

## 🐛 Erros Comuns

| Erro | Solução |
|------|---------|
| `Arquivo .env não encontrado` | `cp .env.example .env` |
| `SUPABASE_URL is empty` | Verificar valores copiados em .env |
| `Bun not found` | `npm install -g bun` |
| `Supabase CLI not found` | `npm install -g supabase` (opcional) |

## 📱 Outras Opções

Se não quiser usar o menu interativo:

```bash
cd backend

# Só verificar
bun run supabase:check

# Só migrações
bun run supabase:deploy

# Só functions
bun run supabase:functions

# Tudo
bun run supabase:all
```

## 🎓 Documentação

Depois de fazer o deploy:

- [SUPABASE_AUTO_DEPLOY.md](./SUPABASE_AUTO_DEPLOY.md) - Este guia expandido
- [SUPABASE_QUICKSTART.md](./SUPABASE_QUICKSTART.md) - Quick start básico
- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) - Guia técnico completo

## ✅ Checklist Final

- [ ] Projeto Supabase criado
- [ ] Credenciais copiadas
- [ ] Arquivos .env configurados
- [ ] Deploy automatizado executado
- [ ] Dashboard Supabase verificado
- [ ] `bun dev` funcionando
- [ ] Login testado
- [ ] OAuth configurado
- [ ] Aplicação pronta para usar!

---

**Tudo pronto!** Execute o script agora:

```bash
# Windows
.\deploy-supabase.ps1

# macOS/Linux
./deploy-supabase.sh

# Ou manualmente
cd backend && bun run supabase:all
```

🚀 Aproveite!
