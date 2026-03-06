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
('Sushi Filadélfia', 'Sushi com salmão, cream cheese e abacaxi', 28.90, (SELECT id FROM categories WHERE name = 'Sushi'), TRUE),
('Sushi Califórnia', 'Sushi com peixe branco, abacate e pepino', 24.90, (SELECT id FROM categories WHERE name = 'Sushi'), TRUE),
('Sushi Atum', 'Sushi com atum fresco nigeriri', 19.90, (SELECT id FROM categories WHERE name = 'Sushi'), TRUE),

-- Temaki
('Temaki Salmão', 'Cone com salmão, abacate e maionese de alho', 16.90, (SELECT id FROM categories WHERE name = 'Temaki'), TRUE),
('Temaki Atum', 'Cone com atum, pepino e gergelim', 14.90, (SELECT id FROM categories WHERE name = 'Temaki'), TRUE),

-- Hôs
('Hô de Salmão', 'Rolo quente com salmão', 32.90, (SELECT id FROM categories WHERE name = 'Hôs'), TRUE),
('Hô Vegetariano', 'Rolo quente com vegetais', 22.90, (SELECT id FROM categories WHERE name = 'Hôs'), TRUE),

-- Bebidas
('Refrigerante', 'Lata de refrigerante 350ml', 5.90, (SELECT id FROM categories WHERE name = 'Bebidas'), TRUE),
('Suco Natural', 'Suco natural 500ml', 8.90, (SELECT id FROM categories WHERE name = 'Bebidas'), TRUE),
('Chá Gelado', 'Chá gelado 500ml', 7.90, (SELECT id FROM categories WHERE name = 'Bebidas'), TRUE),

-- Sobremesas
('Brigadeiro Gourmet', 'Unidade de brigadeiro artesanal', 5.90, (SELECT id FROM categories WHERE name = 'Sobremesas'), TRUE),
('Torta de Sorvete', 'Fatia de torta gelada', 12.90, (SELECT id FROM categories WHERE name = 'Sobremesas'), TRUE);

-- Insert sample coupons
INSERT INTO coupons (code, discount_percent, max_uses, expires_at, active) VALUES
('BEMVINDO', 15.00, 100, NOW() + INTERVAL '30 days', TRUE),
('SEGUNDA', 10.00, 50, NOW() + INTERVAL '7 days', TRUE),
('FRETE5', NULL, 200, NOW() + INTERVAL '14 days', FALSE); -- será adicionado manualmente o desconto fixo

UPDATE coupons SET discount_fixed = 5.00 WHERE code = 'FRETE5';
