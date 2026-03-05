# 🏗️ Arquitetura da Integração

## 📐 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────────┐
│                       FRONTEND (React 18)                       │
│                         Port: 8080                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Pages                  Components                             │
│  ├─ Menu.tsx           ├─ GooglePlacesAutocomplete.tsx        │
│  ├─ Cart.tsx           ├─ MercadoPagoCheckout.tsx             │
│  ├─ Checkout.tsx ◄─────┤ (+ 6 componentes UI)                 │
│  ├─ Tracking.tsx       │                                       │
│  └─ Admin.tsx          │                                       │
│                        │                                       │
│  Contexts              Libraries                              │
│  └─ CartContext.tsx    ├─ apiClient.ts                        │
│                        └─ utils/*.ts                          │
│                                                                 │
│  Hooks & Utils                                                │
│  ├─ use-toast.ts                                              │
│  ├─ use-mobile.tsx                                            │
│  ├─ delivery.ts                                               │
│  └─ whatsapp.ts                                               │
│                                                                 │
│                    ↓↑ HTTP REST API ↓↑                        │
│                  (Axios com timeout)                          │
└─────────────────────────────────────────────────────────────────┘
                                |
                                |
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (Express + TS)                       │
│                    Node.js + Port: 3001                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Routes                Services              Database         │
│  ├─ categories.ts      ├─ mercadopago.ts →  JSON files       │
│  ├─ products.ts        ├─ googlemaps.ts  →  /database/       │
│  ├─ coupons.ts         ├─ (helpers)          ├─ db.json       │
│  ├─ promotions.ts      │                     ├─ products.json │
│  ├─ orders.ts          │                     ├─ orders.json   │
│  ├─ payment.ts ◄───────┤ mercadopago API    └─ ...           │
│  └─ delivery.ts ◄──────┤ google maps API                      │
│                        │                                       │
│  Server                Middleware                             │
│  └─ server.ts          ├─ cors()                              │
│     (Express setup)     ├─ express.json()                     │
│                        └─ compression()                       │
│                                                                 │
│                    ↓↑ REST API ↓↑                             │
│            (JSON + Error Handling)                            │
└─────────────────────────────────────────────────────────────────┘
                                |
                                |
┌─────────────────────────────────────────────────────────────────┐
│                     EXTERNAL APIs                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  GOOGLE MAPS                MERCADO PAGO                      │
│  ├─ Geocoding API      ├─ Payment API                         │
│  ├─ Distance Matrix    ├─ Checkout API                        │
│  └─ Places API         └─ Webhook endpoint                    │
│                                                                 │
│     ↑↓ (HTTPS)            ↑↓ (HTTPS)                          │
│                                                                 │
│  Google Cloud Console      Mercado Pago Dashboard             │
│  └─ API Keys & Billing     └─ Access Tokens & Public Keys    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Fluxo de Dados: Checkout com Endereço

```
┌──────────┐
│  Cliente │ digita endereço "Av. Paulista"
└─────┬────┘
      │ onChange event
      ↓
┌─────────────────────────────────────────┐
│ GooglePlacesAutocomplete.tsx             │
│ (debounce 300ms)                        │
└────────────┬────────────────────────────┘
             │ GET /api/delivery/autocomplete
             ↓
┌──────────────────────────────────┐
│ Backend: delivery.ts              │
│ GET /api/delivery/autocomplete    │
└────────────┬─────────────────────┘
             │ fetch Google Places API
             ↓
┌──────────────────────────────────┐
│ Google Places Autocomplete        │
│ (API externa)                    │
└────────────┬─────────────────────┘
             │ [sugestões]
             ↓
┌──────────────────────────────────┐
│ Frontend: Mostra dropdown         │
│ com 5-10 sugestões               │
└────────────┬─────────────────────┘
             │ Cliente clica sugestão
             │ "Avenida Paulista, 1000"
             ↓
┌──────────────────────────────────┐
│ GooglePlacesAutocomplete onChange │
│ Chama onDistanceCalculated cb     │
└────────────┬─────────────────────┘
             │ GET /api/delivery/distance
             │ ?address=Avenida Paulista, 1000...
             ↓
┌──────────────────────────────────┐
│ Backend: delivery.ts              │
│ GET /api/delivery/distance        │
└────────────┬─────────────────────┘
             │ googlemaps.getDistanceFromAddress()
             ↓
┌──────────────────────────────────┐
│ Google Geocoding API              │
│ (endereço → lat, lng)            │
└────────────┬─────────────────────┘
             │ (lat, lng) da entrega
             ↓
┌──────────────────────────────────┐
│ Google Distance Matrix API        │
│ (restaurante vs entrega)         │
└────────────┬─────────────────────┘
             │ { distance, duration }
             │ Calcula: taxa = $5 + (km-3)*$2
             │ Valida: <= 15km
             ↓
┌──────────────────────────────────┐
│ Backend retorna JSON              │
│ {                                │
│   distance: 5.2,                 │
│   fee: 9.00,                     │
│   duration: 18                   │
│ }                                │
└────────────┬─────────────────────┘
             │ JSON response
             ↓
┌──────────────────────────────────┐
│ Frontend: Checkout.tsx            │
│ onDistanceCalculated()            │
│ Atualiza estado:                  │
│ - currentDeliveryFee = 9.00       │
│ - total = subtotal − desc + fee  │
└────────────┬─────────────────────┘
             │ Re-render
             ↓
┌──────────────────────────────────┐
│ UI Atualizada                    │
│ ├─ Subtotal: R$50.00            │
│ ├─ Desconto: -R$5.00 (10%)       │
│ ├─ Entrega: R$9.00 [NOVO]       │
│ └─ TOTAL: R$54.00 [NOVO]        │
└──────────────────────────────────┘
```

---

## 💳 Fluxo de Dados: Pagamento

```
┌────────────────────┐
│ Cliente clica:     │
│ "Pagar com MP"    │
└─────────┬──────────┘
          │ onClick: MercadoPagoCheckout
          ↓
┌────────────────────────────────────┐
│ MercadoPagoCheckout.tsx             │
│ handlePayment()                     │
└──────────┬───────────────────────────┘
           │ POST /api/payment/create
           │ {
           │   orderId, amount,
           │   customerName, email,
           │   items, ...
           │ }
           ↓
┌──────────────────────────────────┐
│ Backend: payment.ts               │
│ POST /api/payment/create          │
└──────────┬───────────────────────┘
           │ createPaymentPreference()
           │ mercadopago.ts
           ↓
┌──────────────────────────────────┐
│ Mercado Pago API                  │
│ /checkout/preferences             │
└──────────┬───────────────────────┘
           │ {
           │   id: "62311223-abc...",
           │   init_point: "https://..."
           │ }
           ↓
┌──────────────────────────────────┐
│ Backend retorna JSON              │
│ {                                │
│   preferenceId: "62311...",       │
│   initPoint: "https://..."        │
│ }                                │
└──────────┬───────────────────────┘
           │ response
           ↓
┌──────────────────────────────────┐
│ Frontend detecta initPoint        │
│ window.location.href = initPoint │
└──────────┬───────────────────────┘
           │ Redireciona
           ↓
┌──────────────────────────────────┐
│ Mercado Pago Checkout             │
│ Cliente insere dados:             │
│ ├─ Número do cartão             │
│ ├─ Validade                     │
│ ├─ CVV                          │
│ └─ Nome                         │
│ [PAGAR]                         │
└──────────┬───────────────────────┘
           │ Processa pagamento
           │ (em Mercado Pago)
           ↓
      [BEM-SUCEDIDO]
           │ Webhook HTTP POST
           │ para /api/payment/webhook
           │ ?topic=payment&id=123456789
           ↓
┌──────────────────────────────────┐
│ Backend: payment.ts               │
│ POST /api/payment/webhook         │
│                                  │
│ // TODO: Implementar              │
│ // - Validar assinatura           │
│ // - Atualizar status pedido      │
│ // - Enviar notificação           │
└──────────┬───────────────────────┘
           │ { status: "received" }
           ↓
┌──────────────────────────────────┐
│ Mercado Pago confirma webhook     │
│ (200 OK)                         │
└──────────────────────────────────┘

┌──────────────────────────────────┐
│ Frontend recebe resposta OK       │
│ da Mercado Pago                  │
│                                  │
│ Redireciona para:                │
│ /rastreamento/{orderId}          │
└──────────┬───────────────────────┘
           │ GET /api/orders/{id}/tracking
           ↓
┌──────────────────────────────────┐
│ Backend retorna status            │
│ { status: "received", ... }       │
└──────────┬───────────────────────┘
           │ Mostra página
           ↓
┌──────────────────────────────────┐
│ Tracking Page                    │
│ ✅ Pedido recebido              │
│ 👨‍🍳 Preparando                   │
│ 🛵 Saiu para entrega             │
│ ❌ Entregue                      │
└──────────────────────────────────┘
```

---

## 📊 Estados dos Dados

### Checkout Component State
```typescript
{
  payment: "mercadopago",           // Método de pagamento
  form: {                            // Dados do cliente
    name: "João Silva",
    phone: "11999999999",
    street: "Avenida Paulista",
    number: "1000",
    neighborhood: "Bela Vista",
    complement: "Apto 201"
  },
  currentDeliveryFee: 9.00,          // Taxa calculada
  locating: false,
  submitting: false
}
```

### API Response: Delivery Distance
```json
{
  "distance": 5.2,
  "duration": 18,
  "address": "Avenida Paulista, 1000 - São Paulo",
  "deliveryFee": 9.00,
  "estimatedTime": "18 - 38 min"
}
```

### API Response: Payment Create
```json
{
  "preferenceId": "62311223-abcd1234",
  "initPoint": "https://www.mercadopago.com.br/checkout/..."
}
```

---

## 🔐 Fluxo de Autenticação & Segurança

```
┌─────────────────┐
│  Google Maps    │
│  └─ API Key     │ FRONTEND (.env.local)
│                 │ BACKEND (.env para validar)
└────────┬────────┘
         │ Requisições autenticadas na header

┌─────────────────┐
│ Mercado Pago    │
│ ├─ Public Key   │ FRONTEND (.env.local)
│ └─ Access Token │ BACKEND (.env)
└────────┬────────┘
         │
         ├─→ Frontend: cria request
         │   (sem dados sensíveis)
         │
         └─→ Backend: processa pagamento
             (usa access token seguro)
```

---

## 🌐 Requisições HTTP

### Autocomplete
```http
GET /api/delivery/autocomplete?input=Av.%20Paulista HTTP/1.1
Host: localhost:3001
Content-Type: application/json
```

### Distance
```http
GET /api/delivery/distance?address=Avenida%20Paulista HTTP/1.1
Host: localhost:3001
Content-Type: application/json
```

### Payment Create
```http
POST /api/payment/create HTTP/1.1
Host: localhost:3001
Content-Type: application/json

{
  "orderId": "ORDER-123",
  "amount": 59.00,
  "customerName": "João",
  "customerEmail": "joao@email.com",
  "customerPhone": "11999999999",
  "items": [...]
}
```

---

## 📡 Comunicação Entre Serviços

```
┌─────────────────────────────────────────────┐
│ Frontend                                    │
│ (TypeScript + React)                       │
└────────────────┬────────────────────────────┘
                 │ REST API (JSON)
                 │ (Axios + timeout)
                 ↓
┌─────────────────────────────────────────────┐
│ Backend                                     │
│ (Express + TypeScript)                     │
└────────────────┬────────────────────────────┘
                 │ HTTP (HTTPS em prod)
                 ├─→ Google Maps API
                 │   (REST)
                 │
                 └─→ Mercado Pago API
                     (REST JSON)
```

---

## 🔄 Lifecycle: Componentes Importantes

### GooglePlacesAutocomplete
```
render
  ↓
useEffect() [input]
  ├─ clear debounce timer
  ├─ if input.length >= 3
  │  └─ debounce 300ms → fetch autocomplete
  └─ return cleanup (clear timeout)

user types → state update → re-render
```

### Checkout
```
render
  ↓
useEffect() [componente montou]
  └─ (nenhum efeito inicial)

user actions:
├─ input name/phone → state update
├─ select address → calculate distance
├─ click pay → submit order + payment
└─ re-render UI
```

---

## 🎯 Pontos de Integração Críticos

1. **GooglePlacesAutocomplete**
   - Chama `/api/delivery/autocomplete`
   - Se sucesso → mostra sugestões
   - Se erro → toast error
   - Chama `/api/delivery/distance` ao selecionar
   - Atualiza estado: `currentDeliveryFee`

2. **Checkout handleSubmit**
   - Valida campos obrigatórios
   - Cria order object
   - POST `/api/orders` via apiClient
   - Se Mercado Pago:
     - Cria preference (POST `/api/payment/create`)
     - Redireciona para initPoint
   - Se outro método:
     - Redireciona para `/rastreamento/{id}`

3. **MercadoPagoCheckout**
   - Carrega script SDK MP
   - onClick → fetch `/api/payment/create`
   - Redireciona customer para initPoint
   - Backend retorna webhook após pagamento

---

## 🚀 Escalabilidade & Otimizações

### Sugeridas
- [ ] Cache de distâncias (Redis)
- [ ] Rate limiting na API
- [ ] Service Worker para offline
- [ ] Lazy loading de componentes
- [ ] Image optimization

### Segurança
- [ ] Validar webhook do MP
- [ ] Rate limit por IP
- [ ] Sanitizar inputs
- [ ] HTTPS forçado
- [ ] Secrets rotation

---

**Arquivo gerado**: 2026-03-05  
**Versão**: 1.0.0
