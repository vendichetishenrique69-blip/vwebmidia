#!/usr/bin/env node

// Script simples para popular os dados mocka dos no backend
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../../data');

// Criar diretório se não existir
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

console.log('🚀 Populando banco de dados JSON...\n');

// Categorias
fs.writeFileSync(path.join(dataDir, 'categories.json'), JSON.stringify([
  { id: "temakis", name: "Temakis", emoji: "🍣" },
  { id: "pokes", name: "Pokes", emoji: "🥗" },
  { id: "sushi-burguer", name: "Sushi Burguer", emoji: "🍔" },
  { id: "combos", name: "Combos", emoji: "🎁" },
  { id: "entradas", name: "Entradas", emoji: "🥟" },
  { id: "bebidas", name: "Bebidas", emoji: "🥤" }
], null, 2));
console.log('✅ Categorias salvas');

// Proteínas
fs.writeFileSync(path.join(dataDir, 'protein_options.json'), JSON.stringify([
  { id: "salmao", name: "Salmão", price: 0 },
  { id: "salmao-grelhado", name: "Salmão grelhado", price: 0 },
  { id: "salmao-spicy", name: "Salmão spicy", price: 2 }
], null, 2));
console.log('✅ Proteínas salvas');

// Extras
fs.writeFileSync(path.join(dataDir, 'extras.json'), JSON.stringify([
  { id: "cream-cheese", name: "Cream cheese", price: 2 },
  { id: "crispy", name: "Crispy", price: 2 },
  { id: "cebolinha", name: "Cebolinha", price: 1 },
  { id: "gergelim", name: "Gergelim", price: 1 },
  { id: "molho-especial", name: "Molho especial", price: 3 },
  { id: "abacate", name: "Abacate", price: 3 },
  { id: "manga", name: "Manga extra", price: 2 },
  { id: "crispy-onion", name: "Crispy onion", price: 2 },
  { id: "molho-teriyaki", name: "Molho teriyaki", price: 2 },
  { id: "bacon-crispy", name: "Bacon crispy", price: 4 },
  { id: "ovo", name: "Ovo", price: 3 },
  { id: "cheddar", name: "Cheddar", price: 3 }
], null, 2));
console.log('✅ Extras salvos');

// Produtos (resumido para testar)
fs.writeFileSync(path.join(dataDir, 'products.json'), JSON.stringify([
  { id: "temaki-salmao", name: "Temaki Salmão", description: "Alga nori crocante recheada com salmão fresco, arroz temperado e cream cheese.", price: 22, image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop", category: "temakis" },
  { id: "temaki-skin", name: "Temaki Skin", description: "Pele de salmão crocante com arroz, cream cheese e cebolinha.", price: 20, image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop", category: "temakis" },
  { id: "poke-salmao", name: "Poke Salmão", description: "Bowl com arroz japonês, salmão fresco, manga, pepino, edamame e molho ponzu.", price: 32, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop", category: "pokes" },
  { id: "hana-burguer", name: "Hana Burguer Oriental", description: "Arroz crocante, salmão fresco, cream cheese, molho especial e alga nori.", price: 28, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop", category: "sushi-burguer", badge: "Mais pedido 🔥", featured: true },
  { id: "combo-mare-alta", name: "Combo Maré Alta", description: "2 temakis + 1 poke + 2 hot rolls. O combo mais completo.", price: 79, image: "https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400&h=300&fit=crop", category: "combos", badge: "Melhor escolha ⭐" },
  { id: "guioza", name: "Guioza (6 un.)", description: "Pastéis japoneses recheados com carne su ína e legumes, grelhados na chapa.", price: 18, image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&h=300&fit=crop", category: "entradas" },
  { id: "hot-roll", name: "Hot Roll (8 un.)", description: "Rolinhos empanados e fritos com salmão e cream cheese.", price: 22, image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop", category: "entradas" },
  { id: "coca", name: "Coca-Cola 350ml", description: "Refrigerante lata gelado.", price: 6, image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop", category: "bebidas" },
  { id: "guarana", name: "Guaraná 350ml", description: "Refrigerante guaraná lata gelado.", price: 6, image: "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&h=300&fit=crop", category: "bebidas" }
], null, 2));
console.log('✅ Produtos salvos');

// Relações produto-proteína
fs.writeFileSync(path.join(dataDir, 'product_proteins.json'), JSON.stringify([
  { product_id: "temaki-salmao", protein_id: "salmao" },
  { product_id: "temaki-salmao", protein_id: "salmao-grelhado" },
  { product_id: "temaki-salmao", protein_id: "salmao-spicy" },
  { product_id: "poke-salmao", protein_id: "salmao" },
  { product_id: "poke-salmao", protein_id: "salmao-grelhado" }
], null, 2));
console.log('✅ Relações produto-proteína salvas');

// Relações produto-extras
fs.writeFileSync(path.join(dataDir, 'product_extras.json'), JSON.stringify([
  { product_id: "temaki-salmao", extra_id: "cream-cheese" },
  { product_id: "temaki-salmao", extra_id: "crispy" },
  { product_id: "poke-salmao", extra_id: "abacate" },
  { product_id: "poke-salmao", extra_id: "manga" },
  { product_id: "hana-burguer", extra_id: "bacon-crispy" }
], null, 2));
console.log('✅ Relações produto-extras salvas');

// Cupons
fs.writeFileSync(path.join(dataDir, 'coupons.json'), JSON.stringify([
  { code: "PRIMEIROPEDIDO", discount: 15, description: "15% de desconto no primeiro pedido", active: true },
  { code: "TEMAKIDAY", discount: 10, description: "10% de desconto em temakis", active: true },
  { code: "SUNSET10", discount: 10, description: "10% de desconto", active: true }
], null, 2));
console.log('✅ Cupons salvos');

// Promoções
fs.writeFileSync(path.join(dataDir, 'promotions.json'), JSON.stringify([
  { id: "1", title: "Terça do Temaki 🍣", description: "Todos temakis por R$18", emoji: "🍣", active: true },
  { id: "2", title: "Combo Sunset 🌅", description: "2 temakis + poke + bebida por R$72", emoji: "🌅", active: true }
], null, 2));
console.log('✅ Promoções salvas');

// Pedidos (vazio inicialmente)
fs.writeFileSync(path.join(dataDir, 'orders.json'), JSON.stringify([], null, 2));
console.log('✅ Pedidos inicializados');

console.log('\n✅ Migração concluída com sucesso!');
