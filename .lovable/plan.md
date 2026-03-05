

## Hana Nori — Phase 1: Frontend-First Build

### Overview
A sleek, mobile-first Japanese food delivery app with dark theme, gold/cherry accents, and oriental-inspired design. This phase covers the full customer-facing experience with mock data, WhatsApp ordering, and cart functionality.

---

### 1. Brand Setup & Design System
- Set dark theme colors: background #0B0B0B, cherry pink #B21E4B, gold #C6A45A, white/gray text
- Add the uploaded lotus logo to the project
- Add subtle oriental-inspired CSS details (cherry blossom particles, soft glows)
- Micro-animations throughout (fade-ins, hover effects, smooth scrolls)

### 2. Homepage / Hero
- Full-screen dark hero with centered logo
- "HANA NORI" title with gold gradient + tagline "Seu novo vício oriental"
- Subtitle: Temaki • Poke • Sushi Burguer
- Location badge: Garopaba / SC • Delivery rápido
- "Ver Cardápio" primary button (cherry pink)
- Subtle animated background (floating particles or blossoms)

### 3. Menu Page
- Horizontal scrollable category tabs: Temakis, Pokes, Sushi Burguer, Combos, Entradas, Bebidas
- Product cards with image, name, description, price, and "Adicionar" button
- Featured "Hana Burguer Oriental" card with "Mais pedido 🔥" badge
- Combo cards with eye-catching badges ("Melhor escolha", "Perfeito para compartilhar")
- "Promo do Dia" banner section at top
- Smooth scroll animations on card entry

### 4. Product Customization Modal
- Opens when adding a product to cart
- Radio buttons for protein choice (e.g., Salmão, Salmão grelhado, Salmão spicy)
- Checkbox extras with price additions (Cream cheese +R$2, Crispy +R$2, etc.)
- Dynamic price update as options change
- "Adicionar ao carrinho" button

### 5. Upsell Modal
- After adding an item, show "Complete seu pedido" suggestion modal
- Display 3-4 complementary items (Guioza, Hot Roll, Bebidas, Molho extra)
- Quick-add buttons

### 6. Cart System
- Floating cart button (bottom-right) with item count badge
- Cart page: item list with quantity controls (+/−), extras listed, remove button
- Subtotal, delivery fee, discount line, total
- Coupon code input field (PRIMEIROPEDIDO, TEMAKIDAY, SUNSET10 hardcoded)
- "Finalizar pedido" and "Continuar comprando" buttons

### 7. Address / Delivery Info Page
- Form fields: Name, Phone, Street, Number, Neighborhood, Complement
- "Usar minha localização" button (browser geolocation API)
- Delivery fee auto-calculated by distance tiers (0-3km: R$5, 3-6km: R$8, 6-10km: R$12)
- For now, use a simple distance estimation from a fixed restaurant coordinate in Garopaba

### 8. Checkout Page
- Summary of order + delivery info
- Payment method selection: PIX, Credit, Debit, Cash, WhatsApp (visual cards)
- For now, only WhatsApp ordering is functional
- "Pedir via WhatsApp" sends formatted message to 48991219648

### 9. WhatsApp Integration
- Auto-generate formatted order message with all items, prices, address, total
- Open WhatsApp with pre-filled message via `wa.me/5548991219648`

### 10. Order Confirmation Page
- Order number (generated locally)
- Items summary, delivery address, estimated time (30-40 min)
- "Pedido confirmado 🎉" message
- Buttons: "Voltar ao cardápio" and "Falar no WhatsApp"

### 11. Simple Order Tracking (Visual Only)
- Progress stepper: Pedido recebido → Preparando → Saiu para entrega → Entregue
- Static/mock state for now

### 12. SEO & PWA
- Meta tags for social sharing with logo, title, and description
- Mobile-optimized with proper viewport settings
- PWA-style experience (full-screen feel, app-like navigation)

### 13. Admin Dashboard (Basic, /admin)
- Simple product management UI (view/edit mock products)
- Order list view (mock data)
- Delivery fee settings
- Coupon management
- This will be fully functional once we add a backend in Phase 2

---

### Navigation Structure
- `/` — Homepage (hero)
- `/cardapio` — Menu
- `/carrinho` — Cart
- `/checkout` — Address + Payment
- `/confirmacao` — Order confirmation
- `/acompanhar` — Order tracking
- `/admin` — Admin dashboard

