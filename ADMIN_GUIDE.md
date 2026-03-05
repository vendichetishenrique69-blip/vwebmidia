# 🔐 Sistema de Autenticação e Admin

## 🎯 Visão Geral

Sistema completo de autenticação com suporte a:
- ✅ Login com username e senha
- ✅ Autenticação 2FA (TOTP - Google Authenticator)
- ✅ JWT tokens
- ✅ Gerenciamento de produtos
- ✅ Gerenciamento de cupons
- ✅ Segurança de alteração de senha

---

## 🚀 Como Usar

### 1️⃣ Acessar Admin

Vá para: `http://localhost:8080/admin-login`

### 2️⃣ Credenciais Padrão

```
Usuário: admin
Senha: admin123
```

**IMPORTANTE**: Mude a senha padrão em produção!

### 3️⃣ Fazer Login

1. Digite o username: `admin`
2. Digite a senha: `admin123`
3. Clique em "Entrar"

Se 2FA está desativado, você entra direto.  
Se 2FA está ativado, você verá uma tela de verificação.

### 4️⃣ (Opcional) Verificar 2FA

1. Abra seu app autenticador (Google Authenticator, Authy, etc)
2. Digite o código de 6 dígitos
3. Clique em "Verificar"

---

## 📊 Painel Admin

Após fazer login, você terá acesso a:

### Aba: Produtos
- ✅ Listar todos produtos
- ✅ Criar novo produto
- ✅ Editar produto
- ✅ Deletar produto

**Campos:**
- Nome (obrigatório)
- Emoji (1-2 caracteres)
- Preço (decimal)
- Categoria (sushi, temaki, hot-roll, uramaki, bebidas)

### Aba: Cupons
- ✅ Listar todos cupons
- ✅ Criar novo cupom
- ✅ Editar cupom
- ✅ Deletar cupom

**Campos:**
- Código (ex: PROMO10)
- Desconto (percentual)
- Descrição

### Botão: Segurança
- Alterar senha
- Configurar 2FA
- Gerenciar autenticação

---

## 🔐 Segurança

### Autenticação 2FA (TOTP)

2FA usa Time-based One-Time Password (TOTP), o mesmo padrão de:
- Google Authenticator
- Microsoft Authenticator
- Authy
- 1Password

**Para ativar 2FA:**

1. Vá ao painel Admin
2. Clique em "Segurança"
3. Clique em "Autenticação 2FA"
4. Escaneie o QR code com seu app autenticador
5. Digite o código de 6 dígitos para confirmar

**Para desativar 2FA:**

1. Vá ao painel Admin
2. Clique em "Segurança"
3. Clique em "Desativar 2FA"
4. Digite sua senha para confirmar

---

## 🏗️ Estrutura Backend

### Serviços (`src/services/`)

**`auth.ts`** - Autenticação
- `login(username, password)` - Faz login
- `verifyOTP(tempToken, code)` - Verifica código 2FA
- `setupTwoFactor(adminId)` - Gera secret e QR code
- `enableTwoFactor(adminId, secret, code)` - Ativa 2FA
- `disableTwoFactor(adminId, password)` - Desativa 2FA
- `changePassword(adminId, currentPassword, newPassword)` - Muda senha
- `verifyToken(token)` - Verifica JWT token
- `getAdminInfo(adminId)` - Retorna info do admin

### Rotas (`src/routes/`)

**`auth.ts`** - Endpoints de autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-otp` - Verificar 2FA
- `POST /api/auth/setup-2fa` - Setup 2FA (protegido)
- `POST /api/auth/enable-2fa` - Ativar 2FA (protegido)
- `POST /api/auth/disable-2fa` - Desativar 2FA (protegido)
- `POST /api/auth/change-password` - Mudar senha (protegido)
- `GET /api/auth/verify` - Verificar token (protegido)
- `GET /api/auth/me` - Info do admin (protegido)
- `POST /api/auth/logout` - Logout

**`admin.ts`** - Endpoints protegidos de admin
- `GET /api/admin/products` - Listar produtos
- `POST /api/admin/products` - Criar produto
- `PUT /api/admin/products/:id` - Editar produto
- `DELETE /api/admin/products/:id` - Deletar produto
- `GET /api/admin/coupons` - Listar cupons
- `POST /api/admin/coupons` - Criar cupom
- `PUT /api/admin/coupons/:code` - Editar cupom
- `DELETE /api/admin/coupons/:code` - Deletar cupom

### Middleware (`src/middleware/`)

**`auth.ts`** - Verificação JWT
- `authMiddleware` - Exige token válido
- `optionalAuthMiddleware` - Token opcional

---

## 🎨 Estrutura Frontend

### Contextos (`src/contexts/`)

**`AuthContext.tsx`** - Gerencia estado de autenticação
- `admin` - Dados do admin logado
- `token` - JWT token
- `isAuthenticated` - Se está autenticado
- `requiresOTP` - Se precisa verificar 2FA
- `login()` - Faz login
- `verifyOTP()` - Verifica 2FA
- `logout()` - Faz logout
- `checkAuth()` - Verifica autenticação salva

### Páginas (`src/pages/`)

**`AdminLogin.tsx`** - Página de login
- Formulário de login
- Tela de verificação 2FA

**`Admin2.tsx`** - Painel de admin
- CRUD de produtos
- CRUD de cupons
- Gerenciamento de segurança

---

## 🔗 API Endpoints Referência

### Login
```bash
POST /api/auth/login
{
  "username": "admin",
  "password": "admin123"
}

# Resposta (sem 2FA):
{
  "success": true,
  "message": "Login bem-sucedido",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}

# Resposta (com 2FA):
{
  "success": true,
  "message": "Código 2FA necessário",
  "requiresOTP": true,
  "tempToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Verificar 2FA
```bash
POST /api/auth/verify-otp
{
  "tempToken": "eyJhbGciOiJIUzI1NiIs...",
  "code": "123456"
}

# Resposta:
{
  "success": true,
  "message": "2FA verificado com sucesso",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Criar Produto (Protegido)
```bash
POST /api/admin/products
Authorization: Bearer <token>
{
  "name": "Temaki Salmão",
  "price": 25.00,
  "categoryId": "temaki",
  "emoji": "🌮"
}
```

### Listar Produtos (Protegido)
```bash
GET /api/admin/products
Authorization: Bearer <token>

# Resposta:
[
  {
    "id": "product-123",
    "name": "Temaki Salmão",
    "price": 25.00,
    "categoryId": "temaki",
    "emoji": "🌮"
  }
]
```

---

## 🗃️ Armazenamento de Dados

Todos os dados são salvos em arquivos JSON:

```
backend/src/database/
├── admins.json          # Admin database
├── products.json        # Produtos
├── coupons.json         # Cupons
└── ... (outros)
```

---

## 🔒 Segurança - Boas Práticas

### ⚠️ Tarefas Importantes

- [ ] Mudar senha padrão em produção
- [ ] Adicionar HTTPS/SSL
- [ ] Usar database real (PostgreSQL, MongoDB)
- [ ] Implementar rate limiting de login
- [ ] Adicionar logs de auditoria
- [ ] Backup regular de dados
- [ ] Usar variáveis de ambiente para secrets

### 🛡️ Implementado

✅ Senhas hasheadas com bcrypt (10 rounds)  
✅ JWT tokens com expiração (24h)  
✅ TOTP 2FA com janela de 2 timesteps  
✅ Middleware de autenticação  
✅ Validação de entrada  

---

## 🧪 Teste Rápido

### 1. Login
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 2. Listar Produtos (com token)
```bash
curl -X GET http://localhost:3001/api/admin/products \
  -H "Authorization: Bearer <token_aqui>"
```

### 3. Criar Produto
```bash
curl -X POST http://localhost:3001/api/admin/products \
  -H "Authorization: Bearer <token_aqui>" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Sushi Hot",
    "price":28.00,
    "categoryId":"sushi",
    "emoji":"🔥"
  }'
```

---

## 📞 Troubleshooting

| Problema | Solução |
|----------|---------|
| "Credenciais inválidas" | Verifique username e password |
| "Token expirado" | Faça login novamente |
| "2FA inválido" | Verifique sincronização do app autenticador |
| "Produto não criado" | Verifique se token está válido |

---

## 🚀 Próximos Passos

1. **Melhorias de Segurança:** Implementar rate limiting e logs
2. **Database Real:** Migrar de JSON para PostgreSQL
3. **2FA por SMS:** Enviar OTP por SMS além de app
4. **Backup:** Sistema automático de backup
5. **Auditoria:** Log todas ações de admin

---

**Status**: ✅ Implementado e Pronto  
**Última atualização**: 2026-03-05  
**Versão**: 1.0.0
