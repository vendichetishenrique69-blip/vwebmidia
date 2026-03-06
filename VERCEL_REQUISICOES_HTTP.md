## 📬 Exemplos de Requisições HTTP

Copie e cole nas ferramentas:
- Postman
- Insomnia
- Thunder Client
- REST Client do VS Code

---

## 🔐 Autenticação

### 1. Criar Conta (Signup)

```http
POST /api/auth/signup HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json

{
  "email": "novo@email.com",
  "password": "Senha123!",
  "full_name": "João Silva",
  "phone": "(11) 98765-4321"
}
```

**Resposta (201):**
```json
{
  "id": "uuid-user-id",
  "email": "novo@email.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 2. Fazer Login

```http
POST /api/auth/login HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json

{
  "email": "novo@email.com",
  "password": "Senha123!"
}
```

**Resposta (200):**
```json
{
  "id": "uuid-user-id",
  "email": "novo@email.com",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600
}
```

---

### 3. Renovar Token

```http
POST /api/auth/refresh HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

{
  "refresh_token": "seu_refresh_token"
}
```

---

### 4. Obter Dados do Usuário

```http
GET /api/auth/me HTTP/1.1
Host: seu-projeto.vercel.app
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Resposta (200):**
```json
{
  "id": "uuid-user-id",
  "email": "novo@email.com",
  "full_name": "João Silva",
  "phone": "(11) 98765-4321",
  "avatar_url": "https://...",
  "created_at": "2026-03-06T10:00:00Z"
}
```

---

## 🍣 Produtos

### 1. Listar Todos os Produtos

```http
GET /api/products HTTP/1.1
Host: seu-projeto.vercel.app
```

**Resposta (200):**
```json
[
  {
    "id": "uuid-1",
    "name": "Sushi Filadélfia",
    "description": "Sushi com salmão, cream cheese e abacaxi",
    "price": 28.90,
    "category_id": "uuid-cat-1",
    "image_url": "https://...",
    "available": true,
    "created_at": "2026-03-06T10:00:00Z"
  },
  {
    "id": "uuid-2",
    "name": "Sushi Califórnia",
    "description": "Sushi com peixe branco, abacate e pepino",
    "price": 24.90,
    "category_id": "uuid-cat-1",
    "image_url": "https://...",
    "available": true,
    "created_at": "2026-03-06T10:00:00Z"
  }
]
```

---

### 2. Obter Detalhes do Produto

```http
GET /api/products/uuid-1 HTTP/1.1
Host: seu-projeto.vercel.app
```

**Resposta (200):**
```json
{
  "id": "uuid-1",
  "name": "Sushi Filadélfia",
  "description": "Sushi com salmão, cream cheese e abacaxi",
  "price": 28.90,
  "category_id": "uuid-cat-1",
  "image_url": "https://...",
  "available": true
}
```

---

### 3. Produtos por Categoria

```http
GET /api/products/category/uuid-cat-1 HTTP/1.1
Host: seu-projeto.vercel.app
```

---

### 4. Criar Produto (Admin)

```http
POST /api/products HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer ADMIN_TOKEN

{
  "name": "Novo Sushi",
  "description": "Descrição do produto",
  "price": 35.90,
  "category_id": "uuid-cat-1",
  "image_url": "https://...",
  "available": true
}
```

---

## 📂 Categorias

### 1. Listar Categorias

```http
GET /api/categories HTTP/1.1
Host: seu-projeto.vercel.app
```

**Resposta (200):**
```json
[
  {
    "id": "uuid-cat-1",
    "name": "Sushi",
    "description": "Peças de sushi variadas",
    "icon_url": "https://...",
    "order": 1
  },
  {
    "id": "uuid-cat-2",
    "name": "Temaki",
    "description": "Sushi em cone",
    "icon_url": "https://...",
    "order": 2
  }
]
```

---

### 2. Criar Categoria (Admin)

```http
POST /api/categories HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer ADMIN_TOKEN

{
  "name": "Sobremesas",
  "description": "Doces e sobremesas",
  "icon_url": "https://...",
  "order": 5
}
```

---

## 🎟️ Cupons

### 1. Validar Cupom

```http
GET /api/coupons/validate/BEMVINDO HTTP/1.1
Host: seu-projeto.vercel.app
```

**Resposta (200):**
```json
{
  "valid": true,
  "code": "BEMVINDO",
  "discount_percent": 15.00,
  "discount_fixed": null,
  "max_uses": 100,
  "current_uses": 45
}
```

---

### 2. Criar Cupom (Admin)

```http
POST /api/coupons HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer ADMIN_TOKEN

{
  "code": "PROMO2026",
  "discount_percent": 20.00,
  "max_uses": 500,
  "expires_at": "2026-12-31T23:59:59Z"
}
```

---

## 📦 Pedidos

### 1. Criar Pedido

```http
POST /api/orders HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer USER_TOKEN

{
  "items": [
    {
      "product_id": "uuid-1",
      "quantity": 2,
      "unit_price": 28.90,
      "extras": {
        "observacoes": "Sem wasabi"
      }
    },
    {
      "product_id": "uuid-2",
      "quantity": 1,
      "unit_price": 24.90,
      "extras": null
    }
  ],
  "delivery_address": "Rua Principal, 123, Apto 45 - São Paulo",
  "coupon_code": "BEMVINDO",
  "notes": "Entrega na porta"
}
```

**Resposta (201):**
```json
{
  "id": "uuid-order-1",
  "user_id": "uuid-user",
  "status": "pending_payment",
  "payment_status": "pending",
  "subtotal": 82.70,
  "delivery_fee": 10.00,
  "discount": 12.41,
  "total": 80.29,
  "delivery_address": "Rua Principal, 123, Apto 45 - São Paulo",
  "created_at": "2026-03-06T10:30:00Z"
}
```

---

### 2. Listar Meus Pedidos

```http
GET /api/orders HTTP/1.1
Host: seu-projeto.vercel.app
Authorization: Bearer USER_TOKEN
```

**Resposta (200):**
```json
[
  {
    "id": "uuid-order-1",
    "status": "confirmed",
    "total": 80.29,
    "created_at": "2026-03-05T14:00:00Z"
  },
  {
    "id": "uuid-order-2",
    "status": "delivered",
    "total": 45.50,
    "created_at": "2026-03-04T18:30:00Z"
  }
]
```

---

### 3. Obter Detalhes do Pedido

```http
GET /api/orders/uuid-order-1 HTTP/1.1
Host: seu-projeto.vercel.app
Authorization: Bearer USER_TOKEN
```

**Resposta (200):**
```json
{
  "id": "uuid-order-1",
  "user_id": "uuid-user",
  "status": "in_delivery",
  "payment_status": "approved",
  "items": [
    {
      "id": "uuid-item-1",
      "product_id": "uuid-1",
      "product_name": "Sushi Filadélfia",
      "quantity": 2,
      "unit_price": 28.90,
      "subtotal": 57.80
    }
  ],
  "subtotal": 82.70,
  "delivery_fee": 10.00,
  "discount": 12.41,
  "total": 80.29,
  "delivery_address": "Rua Principal, 123, Apto 45",
  "notes": "Entrega na porta",
  "created_at": "2026-03-06T10:30:00Z"
}
```

---

### 4. Cancelar Pedido

```http
DELETE /api/orders/uuid-order-1 HTTP/1.1
Host: seu-projeto.vercel.app
Authorization: Bearer USER_TOKEN
Content-Type: application/json

{
  "reason": "Mudei de ideia"
}
```

---

## 💳 Pagamentos

### 1. Criar Preferência de Pagamento

```http
POST /api/payment/create HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer USER_TOKEN

{
  "order_id": "uuid-order-1",
  "amount": 80.29,
  "description": "Pedido #12345"
}
```

**Resposta (201):**
```json
{
  "preference_id": "12345678901234567890",
  "init_point": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=12345678901234567890",
  "qr_code": "iVBORw0KGgoAAAANSUhEUgAAABkAAAAZCAYAAADe9...",
  "external_reference": "uuid-order-1"
}
```

---

### 2. Status do Pagamento

```http
GET /api/payment/status/12345678901234567890 HTTP/1.1
Host: seu-projeto.vercel.app
Authorization: Bearer USER_TOKEN
```

**Resposta (200):**
```json
{
  "status": "approved",
  "payment_id": "87654321",
  "amount": 80.29,
  "order_id": "uuid-order-1",
  "created_at": "2026-03-06T10:35:00Z"
}
```

---

## 🚗 Entrega

### 1. Calcular Taxa de Entrega

```http
POST /api/delivery/calculate HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json

{
  "from": "-23.55052,-46.63330",
  "to": "-23.55100,-46.63400"
}
```

**Resposta (200):**
```json
{
  "distance": 0.8,
  "duration": "5 minutos",
  "fee": 5.00,
  "base_fee": 5.00,
  "per_km_fee": 0.00,
  "estimated_time": "15 minutos"
}
```

---

### 2. Status da Entrega

```http
GET /api/delivery/status/uuid-order-1 HTTP/1.1
Host: seu-projeto.vercel.app
Authorization: Bearer USER_TOKEN
```

**Resposta (200):**
```json
{
  "order_id": "uuid-order-1",
  "status": "in_delivery",
  "delivery_person": "Carlos Silva",
  "phone": "(11) 98765-4321",
  "location": {
    "latitude": -23.5510,
    "longitude": -46.6340
  },
  "estimated_arrival": "2026-03-06T11:15:00Z"
}
```

---

## 👤 Usuário

### 1. Atualizar Perfil

```http
PUT /api/auth/profile HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer USER_TOKEN

{
  "full_name": "João Silva Santos",
  "phone": "(11) 99876-5432",
  "address": "Rua Nova, 456",
  "city": "São Paulo",
  "state": "SP",
  "zip_code": "01234-567"
}
```

---

### 2. Trocar Senha

```http
POST /api/auth/change-password HTTP/1.1
Host: seu-projeto.vercel.app
Content-Type: application/json
Authorization: Bearer USER_TOKEN

{
  "current_password": "SenhaAntiga123!",
  "new_password": "NovaSenha456!"
}
```

---

## 🏥 Health Check

```http
GET /health HTTP/1.1
Host: seu-projeto.vercel.app
```

**Resposta (200):**
```json
{
  "status": "ok",
  "timestamp": "2026-03-06T10:30:00Z"
}
```

---

## 📌 Headers Necessários

Sempre inclua:

```
Content-Type: application/json
Authorization: Bearer {TOKEN}
```

---

## 🔑 Como Usar Tokens

1. **Fazer Login** → Recebe `token`
2. **Copiar o Token** (tira "Bearer " se houver)
3. **Adicionar em Authorization**: `Bearer seu_token_aqui`
4. **Usar em todas as requisições autenticadas**

---

## 🧪 Teste Agora

Copie cada requisição acima na sua ferramenta favorita:
- Postman (recomendado)
- Insomnia
- Thunder Client (VS Code)
- REST Client (VS Code)

---

**Versão**: 1.0.0
**Última atualização**: 6 de Março, 2026
**API**: Hana Nori Delivery Vercel
