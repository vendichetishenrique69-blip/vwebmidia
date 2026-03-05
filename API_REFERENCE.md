# 📡 API Endpoints Reference

## 🛒 Payment Endpoints

### POST `/api/payment/create`
Cria uma preferência de pagamento no Mercado Pago

**Request:**
```json
{
  "orderId": "ORDER-1234567890",
  "amount": 59.00,
  "customerName": "João Silva",
  "customerEmail": "joao@example.com",
  "customerPhone": "11999999999",
  "items": [
    {
      "quantity": 2,
      "name": "Temaki Salmão"
    }
  ]
}
```

**Response (Success):**
```json
{
  "preferenceId": "62311223-abcd1234efgh5678",
  "initPoint": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=62311223"
}
```

**Response (Error):**
```json
{
  "error": "Dados incompletos"
}
```

---

### POST `/api/payment/webhook`
Recebe notificações de pagamento do Mercado Pago

**Query Parameters:**
```
?topic=payment&id=123456&resource=/v1/payments/123456
```

**Response:**
```json
{
  "status": "received"
}
```

---

## 📍 Delivery Endpoints

### GET `/api/delivery/distance`
Calcula distância e taxa de entrega para um endereço

**Query Parameters:**
```
?address=Av. Paulista, 1000, São Paulo, SP
```

**Response (Success):**
```json
{
  "distance": 5.50,
  "duration": 15,
  "address": "Avenida Paulista, 1000 - Bela Vista, São Paulo - State of São Paulo, Brazil",
  "deliveryFee": 9.00,
  "estimatedTime": "15 - 35 min"
}
```

**Response (Error):**
```json
{
  "error": "Endereço fora da área de entrega"
}
```

---

### GET `/api/delivery/autocomplete`
Busca sugestões de endereço

**Query Parameters:**
```
?input=Av. Paulista
```

**Response (Success):**
```json
{
  "suggestions": [
    {
      "placeId": "ChIJ28W-H60ZzpQRIa84K1bvN1c",
      "description": "Avenida Paulista, São Paulo - State of São Paulo, Brazil",
      "mainText": "Avenida Paulista"
    },
    {
      "placeId": "ChIJ4f5LH24ZzpQR-AZfDfjCrY8",
      "description": "Avenida Paulista, 1000, São Paulo - State of São Paulo, Brazil",
      "mainText": "Avenida Paulista, 1000"
    }
  ]
}
```

**Response (Error):**
```json
{
  "error": "Digite pelo menos 3 caracteres"
}
```

---

## 📦 Order Endpoints (Existentes)

### POST `/api/orders`
Cria um novo pedido

**Request:**
```json
{
  "customerName": "João Silva",
  "customerPhone": "11999999999",
  "street": "Avenida Paulista",
  "number": "1000",
  "neighborhood": "Bela Vista",
  "complement": "Apto 201",
  "paymentMethod": "mercadopago",
  "items": [
    {
      "productId": "temaki-salmon",
      "quantity": 2,
      "unitPrice": 25.00,
      "proteins": ["salmao"],
      "extras": ["ginger"]
    }
  ],
  "subtotal": 50.00,
  "deliveryFee": 9.00,
  "discount": 10,
  "total": 49.00,
  "couponCode": "PROMO10"
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "id": "ORDER-1234567890",
    "status": "received",
    "createdAt": "2026-03-05T10:30:00Z",
    ...
  },
  "orderId": "ORDER-1234567890"
}
```

---

### GET `/api/orders/{orderId}`
Obtém detalhes de um pedido

**Response:**
```json
{
  "id": "ORDER-1234567890",
  "status": "preparing",
  "customerName": "João Silva",
  "total": 49.00,
  ...
}
```

---

### GET `/api/orders/{orderId}/tracking`
Obtém status de rastreamento

**Response:**
```json
{
  "id": "ORDER-1234567890",
  "status": "preparing",
  "total": 49.00,
  "street": "Avenida Paulista",
  "number": "1000",
  "neighborhood": "Bela Vista",
  "couponCode": "PROMO10"
}
```

---

### PATCH `/api/orders/{orderId}/status`
Atualiza status do pedido

**Request:**
```json
{
  "status": "out_for_delivery"
}
```

**Response:**
```json
{
  "success": true,
  "order": { ... }
}
```

---

## 📦 Categories Endpoints

### GET `/api/categories`
Lista todas as categorias

**Response:**
```json
[
  {
    "id": "sushi",
    "name": "Sushi",
    "emoji": "🍣"
  },
  {
    "id": "temaki",
    "name": "Temaki",
    "emoji": "🌮"
  }
]
```

---

## 🍱 Products Endpoints

### GET `/api/products`
Lista todos os produtos

**Query Parameters:**
```
?category=sushi (opcional)
```

**Response:**
```json
[
  {
    "id": "temaki-salmon",
    "name": "Temaki Salmão",
    "price": 25.00,
    "categoryId": "temaki",
    "emoji": "🌮",
    "proteins": [...],
    "extras": [...]
  }
]
```

---

### GET `/api/products/{id}`
Obtém detalhes de um produto

---

## 🎟️ Coupons Endpoints

### GET `/api/coupons`
Lista todos os cupons

---

### POST `/api/coupons/validate`
Valida um código de cupom

**Request:**
```json
{
  "code": "PROMO10"
}
```

**Response:**
```json
{
  "valid": true,
  "discount": 10,
  "description": "10% de desconto"
}
```

---

## 📢 Promotions Endpoints

### GET `/api/promotions`
Lista todas as promoções

**Response:**
```json
[
  {
    "id": "promo-1",
    "title": "Promoção de Sushi",
    "description": "10% off em todos os sushi",
    "emoji": "🍣"
  }
]
```

---

## 🔐 Error Handling

Todos os endpoints retornam erros no formato:

```json
{
  "error": "Mensagem de erro descritiva"
}
```

**Status Codes:**
- `200` - OK
- `201` - Created
- `400` - Bad Request (dados inválidos)
- `404` - Not Found
- `500` - Server Error

---

## 🧪 Testar Endpoints com cURL

### Testar Autocomplete
```bash
curl "http://localhost:3001/api/delivery/autocomplete?input=Av"
```

### Testar Distância
```bash
curl "http://localhost:3001/api/delivery/distance?address=Av.%20Paulista,%201000,%20São%20Paulo"
```

### Testar Pagamento
```bash
curl -X POST http://localhost:3001/api/payment/create \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-123",
    "amount": 50.00,
    "customerName": "João",
    "customerEmail": "joao@test.com",
    "customerPhone": "11999999999",
    "items": [{"quantity": 1, "name": "Temaki"}]
  }'
```

---

## 📊 Taxa de Entrega

A taxa é calculada automaticamente baseada na distância:

```
Distância ≤ 3km → R$5.00
Distância > 3km → R$5.00 + (distance - 3) * R$2.00

Exemplos:
- 2km → R$5.00
- 5km → R$9.00
- 10km → R$19.00
```

**Máximo**: 15km (fora da área = erro)

---

## 🔄 Status de Pedido

```
received          → Pedido recebido 📋
preparing         → Em preparação 👨‍🍳
out_for_delivery  → Saiu para entrega 🛵
delivered         → Entregue ✅
```

---

**Última atualização**: 2026-03-05  
**Versão API**: v1.0.0
