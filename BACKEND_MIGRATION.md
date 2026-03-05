# 🚀 Documentação - Migração para Backend

## 📋 Resumo do Projeto

O projeto **Hana Nori Delivery** foi mapeado e todos os **dados mockados foram migrados para um backend REST API** funcional.

---

## 🗺️ Dados Mockados Encontrados e Migrados

### 1. **Cardápio Completo** ([src/data/menu.ts](../src/data/menu.ts))
- ✅ **6 categorias**: Temakis, Pokes, Sushi Burguer, Combos, Entradas, Bebidas
- ✅ **~23 produtos**: Cada um com descrição, preço e imagem
- ✅ **Opções customizáveis**: Proteínas (salmão, atum, etc) e Extras (cream cheese, crispy, etc)
- ✅ **3 cupons de desconto**: PRIMEIROPEDIDO, TEMAKIDAY, SUNSET10
- ✅ **2 promoções**: Terça do Temaki, Combo Sunset

### 2. **Estado do Carrinho** ([src/contexts/CartContext.tsx](../src/contexts/CartContext.tsx))
- Itens do carrinho
- Taxa de entrega (R$ 5)
- Informações de entrega
- Validação de cupons

### 3. **Status de Pedidos** ([src/pages/Tracking.tsx](../src/pages/Tracking.tsx))
- Status mockado hardcoded
- Agora com endpoints dinâmicos

---

## 🛠️ Backend Criado

### Estrutura do Projeto
```
backend/
├── src/
│   ├── server.ts           # Entrada principal
│   ├── database/
│   │   ├── init.ts         # Inicialização do banco JSON
│   │   ├── seed.js         # Script de migração dos dados
│   │   └── migrate.ts      # (Descontinuado - usamos JSON)
│   └── routes/
│       ├── categories.ts   # Categorias
│       ├── products.ts     # Produtos com proteínas e extras
│       ├── coupons.ts      # Cupons e validação
│       ├── promotions.ts   # Promoções
│       └── orders.ts       # Pedidos, criação e rastreamento
├── data/                   # Banco JSON
│   ├── categories.json
│   ├── products.json
│   ├── protein_options.json
│   ├── extras.json
│   ├── product_proteins.json
│   ├── product_extras.json
│   ├── coupons.json
│   ├── promotions.json
│   └── orders.json
├── package.json
├── tsconfig.json
└── .env
```

### Tecnologias Usadas
- **Express.js** - Framework web
- **TypeScript** - Tipagem estática
- **JSON** - Banco de dados (sem dependências nativas)
- **CORS** - Habilitado para requisições do frontend

---

## 📡 API Endpoints

### ✅ **Categorias**
```
GET /api/categories
```
Retorna todas as 6 categorias

### ✅ **Produtos**
```
GET /api/products                    # Todos os produtos
GET /api/products?category=temakis   # Filtrar por categoria
GET /api/products/:id                # Produto específico
GET /api/products/special/upsell     # Produtos de upsell
```

Cada produto retorna:
- Informações básicas (nome, preço, descrição, imagem)
- Proteínas disponíveis
- Extras disponíveis
- Badge e featured flag

### ✅ **Cupons**
```
GET /api/coupons                     # Listar cupons ativos
POST /api/coupons/validate           # Validar um cupom
  Body: { "code": "PRIMEIROPEDIDO" }
```

### ✅ **Promoções**
```
GET /api/promotions                  # Listar promoções ativas
```

### ✅ **Pedidos**
```
GET /api/orders                      # Todos os pedidos
GET /api/orders?status=received      # Filtrar por status
GET /api/orders/:id                  # Pedido específico
POST /api/orders                     # Criar novo pedido
PATCH /api/orders/:id/status         # Atualizar status
GET /api/orders/:id/tracking         # Rastreamento com steps
```

#### Status disponíveis
- `received` - Pedido recebido
- `preparing` - Em preparação
- `out_for_delivery` - Saiu para entrega
- `delivered` - Entregue
- `cancelled` - Cancelado

---

## 🚀 Como Usar

### 1. Instalar e Popular Dados
```bash
cd backend
npm install
npm run migrate
```

### 2. Iniciar Servidor
```bash
npm run dev
```

Servidor roda em: `http://localhost:3001`

### 3. Compilar para Produção
```bash
npm run build
npm start
```

---

## 📝 Exemplo de Requisição - Criar Pedido

```bash
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "João Silva",
    "customerPhone": "(11) 98765-4321",
    "street": "Rua das Flores",
    "number": "123",
    "neighborhood": "Centro",
    "complement": "Apto 45",
    "paymentMethod": "pix",
    "items": [
      {
        "product": {
          "id": "temaki-salmao",
          "name": "Temaki Salmão",
          "price": 22
        },
        "quantity": 2,
        "unitPrice": 22,
        "selectedProtein": {
          "id": "salmao-spicy",
          "name": "Salmão spicy",
          "price": 2
        },
        "selectedExtras": [
          {
            "id": "cream-cheese",
            "name": "Cream cheese",
            "price": 2
          }
        ]
      }
    ],
    "subtotal": 48,
    "deliveryFee": 5,
    "discount": 0,
    "total": 53,
    "couponCode": null
  }'
```

---

## 🔄 Próximos Passos

### Frontend
- [ ] Substituir fetch dos dados mockados por chamadas à API
- [ ] Usar `@tanstack/react-query` para gerenciar estado
- [ ] Adicionar interceptor de erro HTTP

### Backend
- [ ] Migrar para **PostgreSQL** (substitua JSON por Prisma/TypeORM)
- [ ] Autenticação com JWT
- [ ] Webhook de pagamento
- [ ] Notificações por email/WhatsApp
- [ ] Admin dashboard com autenticação

---

## 📊 Dados Migrados

| Item | Quantidade | Status |
|------|-----------|--------|
| Categorias | 6 | ✅ |
| Produtos | 19 | ✅ |
| Proteínas | 3 | ✅ |
| Extras | 12 | ✅ |
| Cupons | 3 | ✅ |
| Promoções | 2 | ✅ |
| Pedidos | 0 (vazio) | ✅ |

---

## 🧪 Teste Rápido

Terminal 1:
```bash
cd backend
npm run dev
```

Terminal 2:
```bash
curl http://localhost:3001/api/categories
curl http://localhost:3001/api/products
curl http://localhost:3001/api/coupons
```

---

## 📝 Arquivo de Configuração

**.env**
```env
PORT=3001
NODE_ENV=development
DATABASE_PATH=./database.sqlite
```

---

## 🎯 Status do Projeto

✅ **Backend operacional**
✅ **Dados migrados**
✅ **API testada**
⏳ **Frontend ainda usando dados locais** (próximo passo: conectar à API)
