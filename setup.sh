#!/bin/bash
# Setup rápido para développement local

echo "🍣 Hana Nori Delivery - Setup de Integrações"
echo "==========================================="

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não encontrado. Instale em: https://nodejs.org/${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js encontrado: $(node -v)${NC}"

# Verificar arquivos .env
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  Arquivo .env.local não encontrado${NC}"
    echo "Crie o arquivo com:"
    echo ""
    echo "VITE_GOOGLE_MAPS_API_KEY=sua_chave_aqui"
    echo "VITE_MERCADO_PAGO_PUBLIC_KEY=sua_chave_aqui"
    echo "VITE_API_URL=http://localhost:3001/api"
fi

if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠️  Arquivo backend/.env não encontrado${NC}"
    echo "Crie o arquivo com:"
    echo ""
    echo "PORT=3001"
    echo "MERCADO_PAGO_ACCESS_TOKEN=seu_token_aqui"
    echo "GOOGLE_MAPS_API_KEY=sua_chave_aqui"
fi

# Instalar dependências
echo -e "${YELLOW}📦 Instalando dependências...${NC}"
npm install
cd backend
npm install
cd ..

echo -e "${GREEN}✅ Setup concluído!${NC}"
echo ""
echo "Próximos passos:"
echo "1. Configure as variáveis de ambiente (.env.local e backend/.env)"
echo "2. Execute: npm run dev (frontend em http://localhost:8080)"
echo "3. Em outro terminal: cd backend && npm run dev (backend em http://localhost:3001)"
echo ""
echo "Veja INTEGRACOES.md para detalhes completos"
