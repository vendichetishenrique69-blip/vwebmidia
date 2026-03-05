export interface Extra {
  id: string;
  name: string;
  price: number;
}

export interface ProteinOption {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  badge?: string;
  featured?: boolean;
  proteins?: ProteinOption[];
  extras?: Extra[];
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export const categories: Category[] = [
  { id: "temakis", name: "Temakis", emoji: "🍣" },
  { id: "pokes", name: "Pokes", emoji: "🥗" },
  { id: "sushi-burguer", name: "Sushi Burguer", emoji: "🍔" },
  { id: "combos", name: "Combos", emoji: "🎁" },
  { id: "entradas", name: "Entradas", emoji: "🥟" },
  { id: "bebidas", name: "Bebidas", emoji: "🥤" },
];

const defaultProteins: ProteinOption[] = [
  { id: "salmao", name: "Salmão", price: 0 },
  { id: "salmao-grelhado", name: "Salmão grelhado", price: 0 },
  { id: "salmao-spicy", name: "Salmão spicy", price: 2 },
];

const defaultExtras: Extra[] = [
  { id: "cream-cheese", name: "Cream cheese", price: 2 },
  { id: "crispy", name: "Crispy", price: 2 },
  { id: "cebolinha", name: "Cebolinha", price: 1 },
  { id: "gergelim", name: "Gergelim", price: 1 },
  { id: "molho-especial", name: "Molho especial", price: 3 },
];

export const products: Product[] = [
  // Temakis
  {
    id: "temaki-salmao",
    name: "Temaki Salmão",
    description: "Alga nori crocante recheada com salmão fresco, arroz temperado e cream cheese.",
    price: 22,
    image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop",
    category: "temakis",
    proteins: defaultProteins,
    extras: defaultExtras,
  },
  {
    id: "temaki-skin",
    name: "Temaki Skin",
    description: "Pele de salmão crocante com arroz, cream cheese e cebolinha.",
    price: 20,
    image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop",
    category: "temakis",
    extras: defaultExtras,
  },
  {
    id: "temaki-camarao",
    name: "Temaki Camarão",
    description: "Camarões empanados com cream cheese, arroz e molho especial.",
    price: 26,
    image: "https://images.unsplash.com/photo-1562802378-063ec186a863?w=400&h=300&fit=crop",
    category: "temakis",
    extras: defaultExtras,
  },
  {
    id: "temaki-atum",
    name: "Temaki Atum",
    description: "Atum fresco com arroz temperado, gergelim e cebolinha.",
    price: 24,
    image: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=400&h=300&fit=crop",
    category: "temakis",
    extras: defaultExtras,
  },
  // Pokes
  {
    id: "poke-salmao",
    name: "Poke Salmão",
    description: "Bowl com arroz japonês, salmão fresco, manga, pepino, edamame e molho ponzu.",
    price: 32,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    category: "pokes",
    proteins: defaultProteins,
    extras: [
      { id: "abacate", name: "Abacate", price: 3 },
      { id: "manga", name: "Manga extra", price: 2 },
      { id: "crispy-onion", name: "Crispy onion", price: 2 },
      { id: "molho-teriyaki", name: "Molho teriyaki", price: 2 },
    ],
  },
  {
    id: "poke-atum",
    name: "Poke Atum",
    description: "Bowl com arroz, atum, abacate, tomate cereja, edamame e molho de gengibre.",
    price: 34,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&h=300&fit=crop",
    category: "pokes",
    extras: [
      { id: "abacate", name: "Abacate", price: 3 },
      { id: "manga", name: "Manga extra", price: 2 },
    ],
  },
  {
    id: "poke-camarao",
    name: "Poke Camarão",
    description: "Bowl com arroz, camarões grelhados, manga, pepino e molho spicy.",
    price: 36,
    image: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=300&fit=crop",
    category: "pokes",
  },
  // Sushi Burguer
  {
    id: "hana-burguer",
    name: "Hana Burguer Oriental",
    description: "Arroz crocante, salmão fresco, cream cheese, molho especial e alga nori.",
    price: 28,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop",
    category: "sushi-burguer",
    badge: "Mais pedido 🔥",
    featured: true,
    extras: [
      { id: "bacon-crispy", name: "Bacon crispy", price: 4 },
      { id: "ovo", name: "Ovo", price: 3 },
      { id: "cheddar", name: "Cheddar", price: 3 },
    ],
  },
  {
    id: "burguer-camarao",
    name: "Burguer Camarão",
    description: "Arroz crocante, camarão empanado, alface, molho tarê e nori.",
    price: 30,
    image: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&h=300&fit=crop",
    category: "sushi-burguer",
  },
  // Combos
  {
    id: "combo-mare-alta",
    name: "Combo Maré Alta",
    description: "2 temakis + 1 poke + 2 hot rolls. O combo mais completo.",
    price: 79,
    image: "https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=400&h=300&fit=crop",
    category: "combos",
    badge: "Melhor escolha ⭐",
  },
  {
    id: "combo-flor-oriente",
    name: "Combo Flor do Oriente",
    description: "1 temaki + 1 sushi burguer + 1 guioza + 1 bebida.",
    price: 65,
    image: "https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=400&h=300&fit=crop",
    category: "combos",
  },
  {
    id: "combo-sunset",
    name: "Combo Sunset",
    description: "2 temakis + 1 poke + 1 bebida. Perfeito para o fim de tarde.",
    price: 72,
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=300&fit=crop",
    category: "combos",
    badge: "Perfeito para compartilhar 💕",
  },
  {
    id: "combo-casal",
    name: "Combo Casal",
    description: "2 temakis + 2 pokes + 4 hot rolls + 2 bebidas.",
    price: 120,
    image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&h=300&fit=crop",
    category: "combos",
    badge: "Perfeito para compartilhar 💕",
  },
  // Entradas
  {
    id: "guioza",
    name: "Guioza (6 un.)",
    description: "Pastéis japoneses recheados com carne suína e legumes, grelhados na chapa.",
    price: 18,
    image: "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=400&h=300&fit=crop",
    category: "entradas",
  },
  {
    id: "hot-roll",
    name: "Hot Roll (8 un.)",
    description: "Rolinhos empanados e fritos com salmão e cream cheese.",
    price: 22,
    image: "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=400&h=300&fit=crop",
    category: "entradas",
  },
  {
    id: "edamame",
    name: "Edamame",
    description: "Vagem de soja cozida no vapor com sal grosso.",
    price: 14,
    image: "https://images.unsplash.com/photo-1515516969-d4008cc6241a?w=400&h=300&fit=crop",
    category: "entradas",
  },
  {
    id: "sunomono",
    name: "Sunomono",
    description: "Salada japonesa de pepino com gergelim e molho agridoce.",
    price: 12,
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&h=300&fit=crop",
    category: "entradas",
  },
  // Bebidas
  {
    id: "coca",
    name: "Coca-Cola 350ml",
    description: "Refrigerante lata gelado.",
    price: 6,
    image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=300&fit=crop",
    category: "bebidas",
  },
  {
    id: "guarana",
    name: "Guaraná 350ml",
    description: "Refrigerante guaraná lata gelado.",
    price: 6,
    image: "https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=400&h=300&fit=crop",
    category: "bebidas",
  },
  {
    id: "suco-manga",
    name: "Suco de Manga",
    description: "Suco natural de manga 300ml.",
    price: 10,
    image: "https://images.unsplash.com/photo-1546173159-315724a31696?w=400&h=300&fit=crop",
    category: "bebidas",
  },
  {
    id: "agua",
    name: "Água Mineral 500ml",
    description: "Água mineral sem gás.",
    price: 4,
    image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&h=300&fit=crop",
    category: "bebidas",
  },
];

export const upsellProducts = products.filter(p => 
  ["guioza", "hot-roll", "coca", "guarana"].includes(p.id)
);

export interface Coupon {
  code: string;
  discount: number; // percentage
  description: string;
}

export const coupons: Coupon[] = [
  { code: "PRIMEIROPEDIDO", discount: 15, description: "15% de desconto no primeiro pedido" },
  { code: "TEMAKIDAY", discount: 10, description: "10% de desconto em temakis" },
  { code: "SUNSET10", discount: 10, description: "10% de desconto" },
];

export interface Promotion {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const promotions: Promotion[] = [
  { id: "1", title: "Terça do Temaki 🍣", description: "Todos temakis por R$18", emoji: "🍣" },
  { id: "2", title: "Combo Sunset 🌅", description: "2 temakis + poke + bebida por R$72", emoji: "🌅" },
];
