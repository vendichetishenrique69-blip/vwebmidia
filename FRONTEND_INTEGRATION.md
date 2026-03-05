# 🔗 Guia de Integração Frontend-Backend

## 📌 Status Atual

- ✅ **Backend**: Funcionando em `http://localhost:3001`
- ⏳ **Frontend**: Ainda usando dados mockados localmente
- 🎯 **Próximo**: Conectar frontend à API

---

## 🔄 Migrando o Frontend

### 1. **Atualizar Context do Menu**

**Arquivo**: [src/pages/Menu.tsx](../src/pages/Menu.tsx)

Substituir:
```typescript
import { products, categories } from "@/data/menu";
```

Por:
```typescript
import { useQuery } from '@tanstack/react-query';

const API_BASE = 'http://localhost:3001/api';

// Dentro do componente Menu:
const { data: products = [] } = useQuery({
  queryKey: ['products'],
  queryFn: async () => {
    const res = await fetch(`${API_BASE}/products`);
    return res.json();
  }
});

const { data: categories = [] } = useQuery({
  queryKey: ['categories'],
  queryFn: async () => {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  }
});
```

### 2. **Atualizar Cart Context**

**Arquivo**: [src/contexts/CartContext.tsx](../src/contexts/CartContext.tsx)

Adicionar função para validar cupom:
```typescript
const applyCoupon = useCallback(async (code: string) => {
  try {
    const res = await fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    
    const data = await res.json();
    if (data.valid) {
      setDiscount(data.coupon.discount);
      setCouponCode(data.coupon.code);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Erro ao validar cupom:', error);
    return false;
  }
}, []);
```

### 3. **Atualizar Checkout**

**Arquivo**: [src/pages/Checkout.tsx](../src/pages/Checkout.tsx)

Substituir o submit do formulário:
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  const orderData = {
    customerName: form.name,
    customerPhone: form.phone,
    street: form.street,
    number: form.number,
    neighborhood: form.neighborhood,
    complement: form.complement,
    paymentMethod: payment,
    items: cart.items,
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    discount: cart.discount,
    total: cart.total,
    couponCode: cart.couponCode
  };

  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    if (res.ok) {
      const data = await res.json();
      // Redirecionar para confirmação com orderId
      navigate(`/confirmation/${data.orderId}`);
    }
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    toast.error('Erro ao criar pedido');
  }
};
```

### 4. **Atualizar Tracking**

**Arquivo**: [src/pages/Tracking.tsx](../src/pages/Tracking.tsx)

```typescript
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

const Tracking = () => {
  const { orderId } = useParams();
  
  const { data: tracking } = useQuery({
    queryKey: ['tracking', orderId],
    queryFn: async () => {
      const res = await fetch(`http://localhost:3001/api/orders/${orderId}/tracking`);
      if (!res.ok) throw new Error('Pedido não encontrado');
      return res.json();
    }
  });

  if (!tracking) return <div>Carregando...</div>;

  return (
    <div className="min-h-screen bg-background px-6 py-4">
      <h1 className="font-display text-lg font-semibold">Acompanhar pedido</h1>
      <div className="mx-auto max-w-sm space-y-0">
        {tracking.steps.map((step: any, i: number) => (
          <div key={i} className="flex gap-4">
            {/* ... renderizar steps ... */}
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## ⚙️ Configuração Recomendada

### 1. **Variáveis de Ambiente**

Criar [.env.local](.env.local):
```env
VITE_API_URL=http://localhost:3001/api
```

Usar no código:
```typescript
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
```

### 2. **Criar API Client Centralizado**

Arquivo: [src/lib/api.ts](../src/lib/api.ts)

```typescript
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = {
  categories: () => fetch(`${API_BASE}/categories`).then(r => r.json()),
  products: (category?: string) => 
    fetch(`${API_BASE}/products${category ? `?category=${category}` : ''}`).then(r => r.json()),
  validateCoupon: (code: string) =>
    fetch(`${API_BASE}/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    }).then(r => r.json()),
  createOrder: (order: any) =>
    fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    }).then(r => r.json()),
  getTracking: (orderId: string) =>
    fetch(`${API_BASE}/orders/${orderId}/tracking`).then(r => r.json())
};
```

### 3. **Instalar React Query** (se não tiver)

```bash
npm install @tanstack/react-query
```

Envolver app em [src/main.tsx](../src/main.tsx):
```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

ReactDOM.render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
  document.getElementById('root')
);
```

---

## 🧪 Teste Passo a Passo

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend
```bash
npm run dev
```

### 3. Teste no Navegador
1. Abra `http://localhost:5173`
2. Inspecionar Network (DevTools → Network)
3. Adicione item ao carrinho
4. Verifique se as requisições vão para `http://localhost:3001/api/...`

---

## 🚨 Troubleshooting

### CORS Error?
O backend já tem CORS habilitado, mas se der erro, verifique:
```typescript
app.use(cors()); // já está em backend/src/server.ts
```

### Porta já está em uso?
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3001
kill -9 <PID>
```

### Dados não carregam?
- Verifique se backend está rodando: `curl http://localhost:3001/api/products`
- Verifique console do navegador (F12)
- Verifique Network tab para ver requisições

---

## 📈 Checklist de Integração

- [ ] Backend rodando em porta 3001
- [ ] Frontend carregando categorias da API
- [ ] Frontend carregando produtos da API
- [ ] Validação de cupons funcionando
- [ ] Criar pedido salvando no backend
- [ ] Rastreamento lendo status do backend
- [ ] Remover arquivo [src/data/menu.ts](../src/data/menu.ts)
- [ ] Adicionar variável de ambiente VITE_API_URL
- [ ] Testar em produção com URL correta

---

## 📝 Commits Recomendados

```bash
git commit -m "refactor: integrar frontend com API REST"
git commit -m "feat: usar React Query para gerenciar estado"
git commit -m "chore: remover dados mockados"
```

---

## 🎉 Após a Integração

- ✅ Frontend conectado ao backend
- 🔜 Implementar autenticação
- 🔜 Persistência em banco de dados real (PostgreSQL)
- 🔜 Webhooks de pagamento
- 🔜 Notificações automáticas
