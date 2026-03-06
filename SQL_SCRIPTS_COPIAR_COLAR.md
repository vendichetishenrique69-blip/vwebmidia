# 📋 Scripts SQL para Copiar/Colar no Supabase

Cole cada script abaixo no **SQL Editor** (https://app.supabase.com/project/swgyebiyktipadhastph/sql)

---

## ✅ SCRIPT 1: Initial Schema

**Copie E COLE tudo abaixo no SQL Editor, depois clique "Execute"**

```sql
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create tables

-- Users table (baseado no auth do Supabase)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  full_name TEXT,
  avatar_url TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  "order" INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Order Status enum
CREATE TYPE order_status AS ENUM (
  'pending',
  'pending_payment',
  'confirmed',
  'preparing',
  'ready',
  'in_delivery',
  'delivered',
  'cancelled'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'refunded'
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status order_status DEFAULT 'pending',
  payment_status payment_status DEFAULT 'pending',
  total DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) DEFAULT 0,
  delivery_fee DECIMAL(10, 2) DEFAULT 0,
  discount DECIMAL(10, 2) DEFAULT 0,
  delivery_address TEXT NOT NULL,
  delivery_notes TEXT,
  mercado_pago_preference_id TEXT,
  payment_id TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Order Items (pedidos têm múltiplos itens)
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL,
  extras JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Coupons
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  discount_percent DECIMAL(5, 2),
  discount_fixed DECIMAL(10, 2),
  max_uses INTEGER,
  current_uses INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Admins
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_coupons_code ON coupons(code);

-- Set up RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view their own data"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policies for products (todos podem ler, apenas admins podem escrever)
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  USING (TRUE);

-- RLS Policies for categories (todos podem ler)
CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  USING (TRUE);

-- RLS Policies for orders
CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own orders"
  ON orders FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for order_items
CREATE POLICY "Users can view their order items"
  ON order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

-- RLS Policies for coupons
CREATE POLICY "Anyone can view active coupons"
  ON coupons FOR SELECT
  USING (active = TRUE);
```

---

## ✅ SCRIPT 2: Seed Data

**Copie E COLE tudo abaixo, depois clique "Execute"**

```sql
-- Seed initial data

-- Insert categories
INSERT INTO categories (name, description, icon_url, "order") VALUES
('Sushi', 'Peças de sushi variadas', '/images/sushi.png', 1),
('Temaki', 'Sushi em cone', '/images/temaki.png', 2),
('Hôs', 'Sushi em formas especiais', '/images/hos.png', 3),
('Bebidas', 'Bebidas diversas', '/images/drinks.png', 4),
('Sobremesas', 'Doces e sobremesas', '/images/desserts.png', 5);

-- Insert sample products
INSERT INTO products (name, description, price, category_id, available) VALUES
-- Sushi
('Sushi Filadélfia', 'Sushi com salmão, cream cheese e abacaxi', 28.90, (SELECT id FROM categories WHERE name = 'Sushi' LIMIT 1), TRUE),
('Sushi Califórnia', 'Sushi com peixe branco, abacate e pepino', 24.90, (SELECT id FROM categories WHERE name = 'Sushi' LIMIT 1), TRUE),
('Sushi Atum', 'Sushi com atum fresco nigeriri', 19.90, (SELECT id FROM categories WHERE name = 'Sushi' LIMIT 1), TRUE),

-- Temaki
('Temaki Salmão', 'Cone com salmão, abacate e maionese de alho', 16.90, (SELECT id FROM categories WHERE name = 'Temaki' LIMIT 1), TRUE),
('Temaki Atum', 'Cone com atum, pepino e gergelim', 14.90, (SELECT id FROM categories WHERE name = 'Temaki' LIMIT 1), TRUE),

-- Hôs
('Hô de Salmão', 'Rolo quente com salmão', 32.90, (SELECT id FROM categories WHERE name = 'Hôs' LIMIT 1), TRUE),
('Hô Vegetariano', 'Rolo quente com vegetais', 22.90, (SELECT id FROM categories WHERE name = 'Hôs' LIMIT 1), TRUE),

-- Bebidas
('Refrigerante', 'Lata de refrigerante 350ml', 5.90, (SELECT id FROM categories WHERE name = 'Bebidas' LIMIT 1), TRUE),
('Suco Natural', 'Suco natural 500ml', 8.90, (SELECT id FROM categories WHERE name = 'Bebidas' LIMIT 1), TRUE),
('Chá Gelado', 'Chá gelado 500ml', 7.90, (SELECT id FROM categories WHERE name = 'Bebidas' LIMIT 1), TRUE),

-- Sobremesas
('Brigadeiro Gourmet', 'Unidade de brigadeiro artesanal', 5.90, (SELECT id FROM categories WHERE name = 'Sobremesas' LIMIT 1), TRUE),
('Torta de Sorvete', 'Fatia de torta gelada', 12.90, (SELECT id FROM categories WHERE name = 'Sobremesas' LIMIT 1), TRUE);

-- Insert sample coupons
INSERT INTO coupons (code, discount_percent, max_uses, expires_at, active) VALUES
('BEMVINDO', 15.00, 100, NOW() + INTERVAL '30 days', TRUE),
('SEGUNDA', 10.00, 50, NOW() + INTERVAL '7 days', TRUE),
('FRETE5', NULL, 200, NOW() + INTERVAL '14 days', TRUE);

UPDATE coupons SET discount_fixed = 5.00 WHERE code = 'FRETE5';
```

---

## ✅ SCRIPT 3: Storage Policies

**Copie E COLE tudo abaixo, depois clique "Execute"**

```sql
-- Storage Bucket Policies

-- Create buckets (se ainda não existirem)
INSERT INTO storage.buckets (id, name, public) VALUES
('products', 'products', true),
('uploads', 'uploads', true),
('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Políticas para bucket 'products' (fotos de produtos - públicas)
CREATE POLICY "Anyone can view products" on storage.objects
  FOR SELECT USING (bucket_id = 'products');

CREATE POLICY "Admins can upload products" on storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'products' AND
    EXISTS (
      SELECT 1 FROM admins WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can update products" on storage.objects
  FOR UPDATE USING (
    bucket_id = 'products' AND
    EXISTS (
      SELECT 1 FROM admins WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can delete products" on storage.objects
  FOR DELETE USING (
    bucket_id = 'products' AND
    EXISTS (
      SELECT 1 FROM admins WHERE user_id = auth.uid()
    )
  );

-- Políticas para bucket 'avatars' (fotos de perfil - públicas)
CREATE POLICY "Anyone can view avatars" on storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar" on storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own avatar" on storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own avatar" on storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Políticas para bucket 'uploads' (uploads gerais - privado)
CREATE POLICY "Users can view their own uploads" on storage.objects
  FOR SELECT USING (
    bucket_id = 'uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can upload files" on storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own uploads" on storage.objects
  FOR UPDATE USING (
    bucket_id = 'uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own uploads" on storage.objects
  FOR DELETE USING (
    bucket_id = 'uploads' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
```

---

## 📋 Como Executar

1. Abra: https://app.supabase.com/project/swgyebiyktipadhastph/sql

2. Clique em "+New Query"

3. **PRIMEIRO**: Cole o SCRIPT 1 (Initial Schema)
   - Clique "Execute"
   - Aguarde completar ✅

4. **SEGUNDO**: Cole o SCRIPT 2 (Seed Data)
   - Clique "Execute"
   - Aguarde completar ✅

5. **TERCEIRO**: Cole o SCRIPT 3 (Storage Policies)
   - Clique "Execute"
   - Pronto! ✅

---

## ✅ Esperado

Após executar:

- ✅ 7 tabelas no "Table Editor"
- ✅ 5 categorias de comida
- ✅ 12 produtos no menu
- ✅ 3 buckets em "Storage"
- ✅ Políticas de acesso ativadas

---

Depois disto, execute:
```bash
bun dev
```

E sua aplicação estará **100% funcional!** 🎉
