# 🔗 Rotas URL - Vercel Deploy

## 📍 URLs Base

```
LOCAL:      http://localhost:3001
VERCEL:     https://hana-nori-delivery-backend.vercel.app
```

---

## 📌 Rotas da API

### 🏥 Health Check

| Método | Rota | URL |
|--------|------|-----|
| `GET` | `/health` | `https://hana-nori-delivery-backend.vercel.app/health` |

**Resposta:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-06T10:30:00.000Z"
}
```

---

### 🔐 Autenticação (`/api/auth`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/auth/signup` | Criar nova conta |
| `POST` | `/api/auth/login` | Fazer login |
| `POST` | `/api/auth/logout` | Fazer logout |
| `POST` | `/api/auth/refresh` | Renovar token JWT |
| `POST` | `/api/auth/forgot-password` | Solicitação de reset de senha |
| `POST` | `/api/auth/reset-password` | Resetar senha com token |
| `GET` | `/api/auth/verify-email/:token` | Verificar email |
| `GET` | `/api/auth/me` | Obter dados do usuário autenticado |

**Exemplo - Login:**
```bash
curl -X POST https://hana-nori-delivery-backend.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "senha123"
  }'
```

---

### 👤 Admin (`/api/admin`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/admin/dashboard` | Painel admin |
| `GET` | `/api/admin/stats` | Estatísticas |
| `POST` | `/api/admin/users` | Criar usuário admin |
| `GET` | `/api/admin/users` | Listar usuários |
| `PUT` | `/api/admin/users/:id` | Atualizar usuário |
| `DELETE` | `/api/admin/users/:id` | Deletar usuário |

**Exemplo:**
```bash
curl -X GET https://hana-nori-delivery-backend.vercel.app/api/admin/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 🍣 Produtos (`/api/products`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/products` | Listar todos os produtos |
| `GET` | `/api/products/:id` | Obter detalhes do produto |
| `POST` | `/api/products` | Criar novo produto (admin) |
| `PUT` | `/api/products/:id` | Atualizar produto (admin) |
| `DELETE` | `/api/products/:id` | Deletar produto (admin) |
| `GET` | `/api/products/category/:categoryId` | Produtos por categoria |

**Exemplo - Listar Produtos:**
```bash
curl https://hana-nori-delivery-backend.vercel.app/api/products
```

**Resposta:**
```json
[
  {
    "id": "uuid-1",
    "name": "Sushi Filadélfia",
    "price": 28.90,
    "category_id": "uuid-cat-1",
    "available": true
  }
]
```

---

### 📂 Categorias (`/api/categories`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/categories` | Listar todas as categorias |
| `GET` | `/api/categories/:id` | Obter detalhes da categoria |
| `POST` | `/api/categories` | Criar categoria (admin) |
| `PUT` | `/api/categories/:id` | Atualizar categoria (admin) |
| `DELETE` | `/api/categories/:id` | Deletar categoria (admin) |

**Exemplo:**
```bash
curl https://hana-nori-delivery-backend.vercel.app/api/categories
```

---

### 🎟️ Cupons (`/api/coupons`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/coupons` | Listar cupons (admin) |
| `GET` | `/api/coupons/validate/:code` | Validar cupom |
| `POST` | `/api/coupons` | Criar cupom (admin) |
| `PUT` | `/api/coupons/:id` | Atualizar cupom (admin) |
| `DELETE` | `/api/coupons/:id` | Deletar cupom (admin) |

**Exemplo - Validar Cupom:**
```bash
curl https://hana-nori-delivery-backend.vercel.app/api/coupons/validate/BEMVINDO
```

---

### 📢 Promoções (`/api/promotions`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/promotions` | Listar promoções ativas |
| `GET` | `/api/promotions/:id` | Detalhes da promoção |
| `POST` | `/api/promotions` | Criar promoção (admin) |
| `PUT` | `/api/promotions/:id` | Atualizar promoção (admin) |
| `DELETE` | `/api/promotions/:id` | Deletar promoção (admin) |

---

### 📦 Pedidos (`/api/orders`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/api/orders` | Meus pedidos |
| `GET` | `/api/orders/:id` | Detalhes do pedido |
| `POST` | `/api/orders` | Criar novo pedido |
| `PUT` | `/api/orders/:id` | Atualizar pedido |
| `DELETE` | `/api/orders/:id` | Cancelar pedido |
| `GET` | `/api/orders/user/:userId` | Pedidos do usuário |
| `GET` | `/api/orders/status/:status` | Pedidos por status |

**Exemplo - Criar Pedido:**
```bash
curl -X POST https://hana-nori-delivery-backend.vercel.app/api/orders \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {
        "product_id": "uuid-1",
        "quantity": 2,
        "unit_price": 28.90
      }
    ],
    "delivery_address": "Rua Principal, 123",
    "notes": "Sem wasabi"
  }'
```

---

### 💳 Pagamentos (`/api/payment`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/payment/create` | Criar preferência de pagamento (Mercado Pago) |
| `POST` | `/api/payment/webhook` | Webhook do Mercado Pago |
| `GET` | `/api/payment/status/:preferenceId` | Status do pagamento |

**Exemplo - Criar Pagamento:**
```bash
curl -X POST https://hana-nori-delivery-backend.vercel.app/api/payment/create \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "uuid-order",
    "amount": 45.80,
    "description": "Pedido de Sushi"
  }'
```

---

### 🚗 Entrega (`/api/delivery`)

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/delivery/calculate` | Calcular taxa de entrega |
| `GET` | `/api/delivery/fee/:distance` | Taxa por distância |
| `GET` | `/api/delivery/status/:orderId` | Status da entrega |

**Exemplo - Calcular Entrega:**
```bash
curl -X POST https://hana-nori-delivery-backend.vercel.app/api/delivery/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "from": "-23.55052,-46.63330",
    "to": "-23.55100,-46.63400"
  }'
```

---

## 🔑 Autenticação

### JWT Token

Todas as rotas protegidas requerem:

```bash
Authorization: Bearer <JWT_TOKEN>
```

**Exemplo:**
```bash
curl -X GET https://hana-nori-delivery-backend.vercel.app/api/orders \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 🌍 Variáveis de Ambiente (Vercel)

Configure no dashboard Vercel:

```env
NODE_ENV=production
SUPABASE_URL=https://swgyebiyktipadhastph.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_ANON_KEY=your_anon_key
GOOGLE_MAPS_API_KEY=your_google_maps_key
MERCADOPAGO_ACCESS_TOKEN=your_mp_token
MERCADOPAGO_PUBLIC_KEY=your_mp_public_key
JWT_SECRET=your_jwt_secret
```

---

## 📊 Status dos Pedidos

| Status | Descrição |
|--------|-----------|
| `pending` | Pendente de pagamento |
| `pending_payment` | Aguardando confirmação de pagamento |
| `confirmed` | Pedido confirmado |
| `preparing` | Em preparação |
| `ready` | Pronto para entrega |
| `in_delivery` | Em entrega |
| `delivered` | Entregue |
| `cancelled` | Cancelado |

---

## 🧪 Teste Rápido

```bash
# Health check
curl https://hana-nori-delivery-backend.vercel.app/health

# Listar categorias
curl https://hana-nori-delivery-backend.vercel.app/api/categories

# Listar produtos
curl https://hana-nori-delivery-backend.vercel.app/api/products
```

---

## 📝 Notas Importantes

- ✅ CORS está habilitado para `http://localhost:3000` e domínios Vercel
- ✅ Todos os endpoints suportam `OPTIONS` para CORS preflight
- ✅ Content-Type obrigatório: `application/json`
- ✅ Respostas de erro incluem mensagem descritiva
- ✅ Rate limiting em produção: 100 req/min por IP

---

## 🚀 Deploy no Vercel

```bash
# Fazer deploy
vercel deploy

# Deploy em produção
vercel deploy --prod

# Verificar logs
vercel logs --follow
```

---

**Última atualização**: 6 de Março, 2026
**Versão da API**: 1.0.0
**Status**: ✅ Pronto para Produção
