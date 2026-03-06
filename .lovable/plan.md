

## Plano de Correção dos Erros de Build

Há 7 erros em 3 arquivos. Aqui está o plano para corrigir cada um:

---

### 1. `MercadoPagoCheckout.tsx` — linha 110
**Erro:** `self.handlePaymentSubmit` — `handlePaymentSubmit` não existe em `Window`.
**Correção:** Trocar `self.handlePaymentSubmit` por `handlePaymentSubmit` (referência direta à função local).

---

### 2. `Admin2.tsx` — linha 718
**Erro:** `"disable"` não é válido no tipo `"menu" | "setup" | "verify"`.
**Correção:** Adicionar `"disable"` ao tipo do estado `twoFAStep`: `useState<"menu" | "setup" | "verify" | "disable">`.

### 3. `Admin2.tsx` — linha 745
**Erro:** `maxLength="6"` — string em vez de number.
**Correção:** Trocar `maxLength="6"` por `maxLength={6}`.

### 4. `Admin2.tsx` — linha 773
**Erro:** Comparação `twoFAStep === "disable"` impossível com o tipo atual.
**Correção:** Já resolvido pelo fix #2 acima (adicionar `"disable"` ao tipo).

---

### 5. `Checkout.tsx` — linhas 80-81
**Erro:** `item.proteins` e `item.extras` não existem em `CartItem`.
**Correção:** Usar `item.selectedProtein` e `item.selectedExtras` (os campos corretos do `CartItem`). Mapear `selectedProtein` como array com 1 item se existir, e `selectedExtras` diretamente.

### 6. `Checkout.tsx` — linha 162
**Erro:** `setPayment(m.id)` — `m.id` é `string`, mas o state espera o union type.
**Correção:** Cast `m.id` com `as typeof payment` ou tipar o array `paymentMethods` com `as const`.

---

### Resumo das alterações
| Arquivo | Alterações |
|---------|-----------|
| `MercadoPagoCheckout.tsx` | 1 linha — remover `self.` |
| `Admin2.tsx` | 2 linhas — adicionar `"disable"` ao tipo + `maxLength={6}` |
| `Checkout.tsx` | 3 linhas — corrigir nomes de campos do CartItem + cast do payment id |

