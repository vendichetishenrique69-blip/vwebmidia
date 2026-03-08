

# Plano: Novas Regras de Entrega, Tempo de Preparo e Fluxo de Pedidos

## 1. Novas taxas de entrega

Atualizar em 3 locais:

- `src/utils/delivery.ts` — tabela principal
- `src/components/GooglePlacesAutocomplete.tsx` — cálculo no autocomplete (linhas 48-53, 131, 245)
- `supabase/functions/calculate-delivery/index.ts` — edge function

Nova tabela:
- Até 5km: R$8,00
- 5-10km: R$12,00
- 10-15km: R$18,00
- 15-25km: R$25,00
- Acima de 25km: sem cobertura

Limite de área sobe de 15km para 25km.

## 2. Tempo estimado na confirmação

A página `Confirmation.tsx` atualmente mostra "30–40 minutos" fixo. Será atualizado para calcular com base na distância (armazenada no CartContext):

- Até 5km: 30-45 min
- 5-10km: 40-55 min
- 10-15km: 50-70 min
- 15-25km: 60-90 min

Adicionar `deliveryDistance` ao CartContext para que a Confirmation use essa informação.

## 3. Fluxo do pedido: criar order no backend ao enviar pelo WhatsApp

Atualmente o `Checkout.tsx` apenas abre o WhatsApp e navega para `/confirmacao` sem salvar nada no backend. Corrigir para:

1. No `handleSubmit` do Checkout, chamar `createOrder()` do apiClient para salvar o pedido no backend (Supabase via Railway)
2. Armazenar o `orderId` retornado no CartContext
3. Só então abrir o WhatsApp e navegar para `/confirmacao`
4. A Confirmation usa o `orderId` real para o link de rastreamento

## 4. Página de pedidos (AdminOrders) com dados reais

O componente `AdminOrders.tsx` já busca de `${apiBase}/orders` que conecta ao Supabase via `whatsapp_orders`. O problema é que nenhum pedido está sendo criado lá porque o checkout não chamava `createOrder`. Com a correção do item 3, os pedidos passarão a existir no banco.

Também garantir que o `items` field no backend aceita o formato correto dos itens do carrinho.

## Arquivos a modificar

1. `src/utils/delivery.ts` — nova tabela de taxas
2. `src/components/GooglePlacesAutocomplete.tsx` — nova função de fee + limite 25km
3. `src/contexts/CartContext.tsx` — adicionar `deliveryDistance`, `orderId`
4. `src/pages/Checkout.tsx` — criar pedido no backend antes de abrir WhatsApp
5. `src/pages/Confirmation.tsx` — tempo estimado dinâmico baseado na distância
6. `supabase/functions/calculate-delivery/index.ts` — nova tabela de fees
7. `backend/src/services/googlemaps.ts` — verificar se `calculateDeliveryFeeFromDistance` existe e atualizar

