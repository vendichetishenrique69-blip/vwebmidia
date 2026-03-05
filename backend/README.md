# Hana Nori Delivery - Backend API

Backend REST API para o sistema de delivery Hana Nori.

## 🚀 Tecnologias

- **Node.js** + **TypeScript**
- **Express** - Framework web
- **Better-SQLite3** - Banco de dados SQLite
- **Zod** - Validação de dados
- **CORS** - Habilitado para o frontend

## 📦 Instalação

```bash
# Instalar dependências
npm install

# Copiar arquivo de ambiente
cp .env.example .env

# Executar migração inicial (popular banco de dados)
npm run migrate

# Iniciar servidor em modo desenvolvimento
npm run dev
```

## 🗄️ Banco de Dados

O projeto usa **SQLite** para facilitar o desenvolvimento. Os dados são armazenados em `database.sqlite`.

### Estrutura das Tabelas

- **categories** - Categorias de produtos
- **products** - Produtos do cardápio
- **protein_options** - Opções de proteínas
- **extras** - Extras adicionais
- **product_proteins** - Relação produto-proteína
- **product_extras** - Relação produto-extras
- **coupons** - Cupons de desconto
- **promotions** - Promoções ativas
- **orders** - Pedidos realizados
- **order_items** - Itens dos pedidos

## 📡 Endpoints da API

### Produtos
- `GET /api/products` - Listar todos os produtos
- `GET /api/products?category=temakis` - Filtrar por categoria
- `GET /api/products/:id` - Buscar produto específico
- `GET /api/products/special/upsell` - Produtos de upsell

### Categorias
- `GET /api/categories` - Listar todas as categorias

### Cupons
- `GET /api/coupons` - Listar cupons ativos
- `POST /api/coupons/validate` - Validar cupom
  ```json
  { "code": "PRIMEIROPEDIDO" }
  ```

### Promoções
- `GET /api/promotions` - Listar promoções ativas

### Pedidos
- `GET /api/orders` - Listar todos os pedidos
- `GET /api/orders?status=received` - Filtrar por status
- `GET /api/orders/:id` - Buscar pedido específico
- `POST /api/orders` - Criar novo pedido
- `PATCH /api/orders/:id/status` - Atualizar status
- `GET /api/orders/:id/tracking` - Rastreamento do pedido

### Status de Pedidos

- `received` - Pedido recebido
- `preparing` - Em preparação
- `out_for_delivery` - Saiu para entrega
- `delivered` - Entregue
- `cancelled` - Cancelado

## 🔧 Scripts Disponíveis

```bash
npm run dev        # Desenvolvimento com hot reload
npm run build      # Build para produção
npm start          # Executar versão de produção
npm run migrate    # Popular banco de dados
```

## 🌐 Configuração

Arquivo `.env`:

```env
PORT=3001
NODE_ENV=development
DATABASE_PATH=./database.sqlite
```

## 📝 Exemplo de Criação de Pedido

```json
POST /api/orders
{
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
      "unitPrice": 24,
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
}
```

## 🔄 Migração para PostgreSQL/MySQL

Para migrar para um banco de dados mais robusto:

1. Instalar o driver apropriado (pg, mysql2)
2. Substituir `better-sqlite3` pelo ORM desejado (Prisma, TypeORM, Drizzle)
3. Ajustar as queries SQL conforme a sintaxe do banco

## 📄 Licença

MIT
