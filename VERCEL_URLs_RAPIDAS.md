# 🔗 URLs Rápidas - Suas Rotas Vercel

## 📍 Base URL

```
https://seu-projeto.vercel.app
```

## 🔗 Rotas Principais

### Autenticação
- `POST` `/api/auth/signup` - Criar conta
- `POST` `/api/auth/login` - Fazer login
- `GET` `/api/auth/me` - Obter dados
- `POST` `/api/auth/logout` - Fazer logout

### Menu
- `GET` `/api/categories` - Listar categorias
- `GET` `/api/products` - Todos os produtos
- `GET` `/api/products/category/:id` - Produtos por categoria

### Pedido
- `POST` `/api/orders` - Criar pedido
- `GET` `/api/orders` - Meus pedidos
- `GET` `/api/orders/:id` - Detalhes do pedido

### Pagamento
- `POST` `/api/payment/create` - Criar pagamento
- `GET` `/api/payment/status/:id` - Status do pagamento

### Entrega
- `POST` `/api/delivery/calculate` - Calcular taxa
- `GET` `/api/delivery/status/:orderId` - Rastreamento

### Cupons
- `GET` `/api/coupons/validate/:code` - Validar cupom

### Saúde
- `GET` `/health` - Verificar status da API

---

## 📡 Exemplo de Requisição

```bash
curl https://seu-projeto.vercel.app/api/products
```

---

**Criado**: 6 de Março, 2026
**Status**: ✅ Pronto para Produção
