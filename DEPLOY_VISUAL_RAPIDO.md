# 🚀 Guia Visual - Deploy em 10 Minutos

## Pré-requisito ✅

Você já tem:
- ✅ Credenciais Supabase em `.env`
- ✅ Código da aplicação pronto
- ✅ Scripts SQL prontos para colar

---

## PASSO 1: Abrir SQL Editor

1. Vá para: https://app.supabase.com/project/swgyebiyktipadhastph/sql
2. Você deve ver algo assim:

```
┌─────────────────────────────────────────┐
│ SQL Editor                              │
├─────────────────────────────────────────┤
│ + New Query  | +New Query               │
├─────────────────────────────────────────┤
│ Untitled Query                      [>] │
│                                         │
│ SELECT 1                                │
│                                         │
│                         [Execute] [v]   │
└─────────────────────────────────────────┘
```

---

## PASSO 2: Executar Script 1 (Schema)

1. Clique em **"+ New Query"**
2. Abra o arquivo: `SQL_SCRIPTS_COPIAR_COLAR.md`
3. **COPIE** o conteúdo do **SCRIPT 1** (tudo entre os ``` )
4. **COLE** na aba do SQL Editor
5. Clique em **"[Execute]"** (botão verde/azul)

⏳ Espere aparecer: `Query succeeded - 0.15s`

---

## PASSO 3: Executar Script 2 (Dados)

1. Clique em **"+ New Query"** novamente
2. **COPIE** o conteúdo do **SCRIPT 2**
3. **COLE** na nova aba
4. Clique em **"[Execute]"**

⏳ Espere: `Query succeeded - 0.08s`

---

## PASSO 4: Executar Script 3 (Permissões)

1. Clique em **"+ New Query"** novamente
2. **COPIE** o conteúdo do **SCRIPT 3**
3. **COLE** na nova aba
4. Clique em **"[Execute]"**

⏳ Espere: `Query succeeded - 0.05s`

---

## PASSO 5: Verificar no Table Editor

1. Clique em **"Table Editor"** (sidebar esquerda)
2. Você deve ver:

```
📊 Tables
├─ categories        (5 registros)
├─ products         (12 registros)
├─ coupons          (3 registros)
├─ users
├─ orders
├─ order_items
├─ admins
└─ storage
```

✨ Se vê tudo isto, está **100% pronto!**

---

## PASSO 6: Testar Localmente (Opcional)

No terminal do seu projeto:

```bash
bun install
bun dev
```

Ou se usar npm:

```bash
npm install
npm run dev
```

Acesse: http://localhost:5173

---

## 🎉 Pronto!

Sua app está **100% funcional** com:
- ✅ Banco de dados Supabase
- ✅ Autenticação
- ✅ Menu de comida
- ✅ Sistema de pedidos
- ✅ Pagamento integrado
- ✅ Entrega calculada

---

## 🆘 Se der erro?

### "Table user already exists"
→ Significa que você rodou 2 vezes. Ignore e continue.

### "Constraint error"
→ Os dados podem estar duplicados. Isto é esperado.

### "Permission denied"
→ Verifique se você está logado como **dono** do projeto Supabase.

---

## Próximos Passos (Opcional)

### Configurar OAuth (Google/GitHub)

1. Vá para: **Authentication → Providers**
2. Clique em **"Google"**
3. Cole credentials do Google Cloud Console
4. Clique em **"Enable"**

Repita para GitHub.

### Deploy Edge Functions (Produção)

Se quiser usar as funções serverless:

```bash
cd backend
supabase functions deploy orders
supabase functions deploy create-payment
supabase functions deploy calculate-delivery
supabase functions deploy payment-webhook
```

---

## 📞 Contato & Suporte

Arquivos de referência:
- Schema: [backend/src/types/database.types.ts](../backend/src/types/database.types.ts)
- API Client: [src/lib/supabaseApiClient.ts](../src/lib/supabaseApiClient.ts)
- Auth Context: [src/contexts/SupabaseAuthContext.tsx](../src/contexts/SupabaseAuthContext.tsx)

---

**Criado em**: Dezembro 2024
**Versão**: Supabase v2.0
**Projeto**: Hana Nori Delivery
