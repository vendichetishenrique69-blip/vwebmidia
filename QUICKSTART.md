# ⚡ Quick Start: Mercado Pago + Google Maps

## 🎯 O que foi implementado?

✅ **Mercado Pago** - Integração completa de pagamento  
✅ **Google Maps** - Cálculo automático de taxa de entrega  
✅ **Autocomplete** - Sugestão inteligente de endereços  
✅ **Validação** - Verifica se endereço está na área de cobertura (máx 15km)  

---

## 🚀 Setup em 5 minutos

### 1️⃣ Criar chaves de API

**Google Maps**
- Vai em: https://console.cloud.google.com/
- Cria novo projeto
- Ativa APIs: Maps JavaScript, Distance Matrix, Geocoding, Places
- Cria chave de API em "Credenciais"

**Mercado Pago**
- Vai em: https://www.mercadopago.com.br/developers/panel
- Cria aplicação
- Copia Access Token (backend) e Public Key (frontend)

### 2️⃣ Configurar .env.local (raiz do projeto)

```env
VITE_GOOGLE_MAPS_API_KEY=cole_aqui_google
VITE_MERCADO_PAGO_PUBLIC_KEY=cole_aqui_mercado_pago
VITE_API_URL=http://localhost:3001/api
```

### 3️⃣ Configurar backend/.env

```env
MERCADO_PAGO_ACCESS_TOKEN=cole_aqui_token
GOOGLE_MAPS_API_KEY=cole_aqui_google
FRONTEND_URL=http://localhost:8080
BACKEND_URL=http://localhost:3001
```

### 4️⃣ Instalar dependências

```bash
npm install
cd backend && npm install
```

### 5️⃣ Executar

```bash
# Terminal 1: Backend (porta 3001)
cd backend && npm run dev

# Terminal 2: Frontend (porta 8080)
npm run dev
```

---

## 🧪 Testar

1. Abra http://localhost:8080
2. Selecione produtos
3. Va para Checkout
4. **Digite endereço** (tenta "Av. Paulista, São Paulo")
5. **Vê sugestões aparecer** (Google Places)
6. **Clica em uma sugestão**
7. **Taxa atualiza automaticamente** (Google Maps calcula distância)
8. **Valor total muda** com a taxa de entrega
9. Clica **"Pagar com Mercado Pago"**
10. Redireciona para Mercado Pago
11. Use cartão de teste: `4111 1111 1111 1111`

---

## 📂 Arquivos Principais

### Backend
```
backend/src/
├── services/
│   ├── mercadopago.ts      ← Criação de preferências de pagamento
│   └── googlemaps.ts        ← Cálculo de distância e autocomplete
└── routes/
    ├── payment.ts           ← POST /api/payment/create
    └── delivery.ts          ← GET /api/delivery/distance
```

### Frontend
```
src/
├── components/
│   ├── GooglePlacesAutocomplete.tsx
│   └── MercadoPagoCheckout.tsx
└── pages/
    └── Checkout.tsx (ATUALIZADO)
```

---

## 🔑 Cartão de Teste Mercado Pago

| Campo | Valor |
|-------|-------|
| Número | 4111 1111 1111 1111 |
| Mes | 12 |
| Ano | 25 |
| CVV | 123 |

---

## 🔄 Fluxo Checkout

```
┌─────────────────────────────────────────┐
│         Hana Nori Delivery              │
│            Checkout Page                │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│ Nome: [______________]                  │
│ Telefone: [______________]              │
│ Endereço: [_____ ↓ Sugestões]          │ ← Google Places Autocomplete
└─────────────────────────────────────────┘
              ↓
    GET /api/delivery/autocomplete
              ↓
  ┌──────────────────────────┐
  │ Av. Paulista, São Paulo  │
  │ Av. Paulista, 1000...    │
  │ Av. Paulista, 2000...    │
  └──────────────────────────┘
              ↓ (clica em um)
              ↓
    GET /api/delivery/distance
              ↓
  Backend: Google Maps Distance Matrix
              ↓
    Distância: 5km → Taxa: R$9.00
              ↓
┌─────────────────────────────────────────┐
│ Subtotal:    R$50.00                    │
│ Entrega:     R$9.00  ← DINÂMICO         │
│ TOTAL:       R$59.00                    │
│                                         │
│ [Pagar com Mercado Pago]               │
└─────────────────────────────────────────┘
              ↓
    POST /api/payment/create
              ↓
   Backend: Criar Preferência MP
              ↓
   Redirecionar para checkout.js
              ↓
┌─────────────────────────────────────────┐
│      MERCADO PAGO CHECKOUT              │
│  Cartão: 4111 1111 1111 1111           │
│  [Pagar R$59.00]                       │
└─────────────────────────────────────────┘
              ↓ (sucesso)
              ↓
    POST /api/payment/webhook
              ↓
   Backend: Atualizar status pedido
              ↓
              ↓ (retorna para app)
              ↓
┌─────────────────────────────────────────┐
│    RASTREAMENTO DO PEDIDO               │
│  #ORDER-1234567890                      │
│                                         │
│  ✅ Pedido recebido                    │
│  👨‍🍳 Preparando                         │
│  🛵 Saiu para entrega                   │
│  ✅ Entregue                            │
└─────────────────────────────────────────┘
```

---

## ⚙️ Configurar Taxa de Entrega

Arquivo: `backend/src/services/googlemaps.ts`

```typescript
function calculateDeliveryFeeFromDistance(distanceKm: number): number {
  const baseFee = 5.0;      // Taxa base (R$5.00)
  const perKm = 2.0;        // R$2.00 por km após 3km

  if (distanceKm <= 3) {
    return baseFee;         // Até 3km = R$5.00
  }

  return parseFloat((baseFee + (distanceKm - 3) * perKm).toFixed(2));
  // Depois de 3km = R$5.00 + (distância - 3) * R$2.00
}
```

**Exemplo:**
- 2km = R$5.00
- 3km = R$5.00
- 5km = R$9.00
- 10km = R$19.00

---

## 🐛 Troubleshooting

### "Chave do Google Maps inválida"
→ Verifique se a chave está no `.env.local`  
→ Verifique se a chave tem as APIs habilitadas  

### "Mercado Pago não funciona"
→ Verifique se está em modo sandbox (público vs privado)  
→ Use o cartão de teste fornecido  

### "Autocomplete não aparece"
→ Verifique console para erros  
→ Confirme que a chave de Google Maps está correta  

### "Taxa de entrega não calcula"
→ Verifique que tem Google Maps com Distance Matrix API habilitada  
→ Teste com um endereço em São Paulo (próximo ao teste)  

---

## 📚 Documentação Completa

Para detalhes técnicos completos, veja:
- `INTEGRACOES.md` - Setup e configuração detalhada
- `INTEGRATION_SUMMARY.md` - Resumo técnico do que foi implementado

---

## ✅ Checklist Final

- [ ] Chaves de API do Google Maps criadas
- [ ] Chaves de API do Mercado Pago criadas
- [ ] `.env.local` configurado
- [ ] `backend/.env` configurado
- [ ] `npm install` executado (raiz)
- [ ] `cd backend && npm install` executado
- [ ] Backend rodando em localhost:3001
- [ ] Frontend rodando em localhost:8080
- [ ] Consegue digitar endereço no checkout
- [ ] Sugestões de endereços aparecem
- [ ] Taxa de entrega calcula quando seleciona endereço
- [ ] Botão Mercado Pago funciona
- [ ] Consegue fazer pagamento de teste

---

**Pronto! 🎉 Sistema de pagamento integrado com Mercado Pago + Google Maps operacional!**
