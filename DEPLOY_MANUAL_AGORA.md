# 🚀 DEPLOY MANUAL - SUPABASE

Seus .env files já estão configurados! Agora vamos fazer o deploy do projeto.

## ✅ Status Atual

```
✅ Frontend .env: Configurado
✅ Backend .env: Configurado
✅ Supabase Project: swgyebiyktipadhastph
✅ URL: https://swgyebiyktipadhastph.supabase.co
```

## 🎯 Próximas Etapas (5 minutos!)

### PASSO 1: Aplicar Migrações SQL

Abra: https://app.supabase.com/project/swgyebiyktipadhastph/sql

Clique em "New Query" e execute OS 3 SCRIPTS NA ORDEM:

#### 1A. Primeira Migration - Schema Inicial

Copie TODO O CONTEÚDO de:
```
supabase/migrations/001_initial_schema.sql
```

Cole no SQL Editor e clique "Execute"

Resultado esperado:
```
✅ 7 tabelas criadas
✅ Índices criados
✅ RLS policies ativadas
```

#### 1B. Segunda Migration - Dados Iniciais

Copie TODO O CONTEÚDO de:
```
supabase/migrations/002_seed_data.sql
```

Cole no SQL Editor e clique "Execute"

Resultado esperado:
```
✅ 5 categorias inseridas
✅ 12 produtos inseridos
✅ 3 cupons criados
```

#### 1C. Terceira Migration - Storage Policies

Copie TODO O CONTEÚDO de:
```
supabase/migrations/003_storage_policies.sql
```

Cole no SQL Editor e clique "Execute"

Resultado esperado:
```
✅ Políticas de segurança criadas
✅ Storage buckets liberados
```

---

### PASSO 2: Criar Storage Buckets

Vá para: https://app.supabase.com/project/swgyebiyktipadhastph/storage

Clique em "New bucket" 3 vezes:

1. Nome: **products** → Public ✓
2. Nome: **avatars** → Public ✓
3. Nome: **uploads** → Public ✗ (deixe privado)

---

### PASSO 3: Testar Aplicação

```bash
cd seu-projeto
bun dev
```

Abra: http://localhost:5173

Você deve ver:
- ✅ Menu Hana Nori carregando
- ✅ Categorias apareçendo
- ✅ Produtos listados
- ✅ Botão "Entrar" funcionando

---

### PASSO 4: Testar Login

Clique em "Entrar" → "Criar Conta"

Preencha:
```
Nome: Teste
Email: teste@example.com
Senha: Teste123!
```

Resultado esperado:
```
✅ "Conta criada com sucesso!"
✅ Email de confirmação enviado
```

---

## 📊 Checklist Final

- [ ] 3 Migrations SQL executadas
- [ ] 3 Storage buckets criados
- [ ] Aplicação rodando (`bun dev`)
- [ ] Login testado
- [ ] Produtos carregando no menu

---

## 🎉 TUDO PRONTO!

Se chegou até aqui, seu projeto está **100% funcional** no Supabase!

###✨ Próximos Passos:

1. **Configurar OAuth** (Google/GitHub)
   - Dashboard → Authentication → Providers

2. **Deploy em Produção**
   - Railway, Vercel, ou qualquer hosting

3. **Testar Checkout Completo**
   - Adicionar produtos
   - Calcular entrega
   - Fazer "pagamento"

---

Qualquer dúvida, consulte:
- [PASSO_A_PASSO.md](../PASSO_A_PASSO.md)
- [SUPABASE_SETUP.md](../SUPABASE_SETUP.md)
