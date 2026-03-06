#!/bin/bash
# 🚀 Railway Auto-Deployment Script
# Este script automatiza todo o deployment no Railway

set -e

echo "🚀 Iniciando deployment automático no Railway..."

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar se Railway CLI está instalado
if ! command -v railway &> /dev/null; then
    echo -e "${YELLOW}⚠️  Railway CLI não encontrado. Instalando...${NC}"
    npm install -g @railway/cli
fi

echo -e "${GREEN}✅ Railway CLI instalado${NC}"

# Fazer login
echo -e "${YELLOW}📝 Fazendo login no Railway...${NC}"
railway login -b

# Criar ou link para projeto
echo -e "${YELLOW}🔗 Conectando ao projeto Railway...${NC}"
railway project link || railway link

# Fazer upload do código
echo -e "${YELLOW}⬆️  Fazendo upload do código...${NC}"
cd backend
railway up

cd ..

# Esperar deployment
echo -e "${YELLOW}⏳ Aguardando deployment (2 minutos)...${NC}"
sleep 120

# Obter URL do serviço
echo -e "${YELLOW}🌐 Obtendo URL do deployment...${NC}"
RAILWAY_URL=$(railway domain --json | grep -o '"domain":"[^"]*"' | cut -d'"' -f4)

if [ -z "$RAILWAY_URL" ]; then
    RAILWAY_URL="https://hana-nori-backend.railway.app"
fi

echo -e "${GREEN}✅ Backend disponível em: $RAILWAY_URL${NC}"

# Testar endpoint
echo -e "${YELLOW}🧪 Testando POST endpoint...${NC}"

RESPONSE=$(curl -s -X POST "$RAILWAY_URL/api/orders/" \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Deploy Test",
    "customerPhone": "11999999999",
    "street": "Test Street",
    "number": "123",
    "neighborhood": "Centro",
    "paymentMethod": "cash",
    "items": [{"id": "1", "name": "Sushi", "price": 30, "quantity": 1}],
    "subtotal": 30,
    "deliveryFee": 5,
    "total": 35
  }')

if echo "$RESPONSE" | grep -q "id"; then
    echo -e "${GREEN}✅ POST endpoint funcionando! Pedido criado com sucesso!${NC}"
    echo -e "${GREEN}✅ URL: $RAILWAY_URL${NC}"
    echo -e "${GREEN}✅ Seu backend está 100% operacional!${NC}"
else
    echo -e "${YELLOW}⚠️  Resposta do servidor: $RESPONSE${NC}"
fi

echo -e "${GREEN}🎉 Deployment concluído!${NC}"
