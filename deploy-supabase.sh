#!/bin/bash

# Deploy Automático Supabase - Linux/macOS

set -e

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Header
echo -e "\n${CYAN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║          🚀 DEPLOY AUTOMÁTICO SUPABASE                    ║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════════════════╝${NC}\n"

# Função para verificar arquivo
check_env_file() {
    local path=$1
    local description=$2
    
    echo -e "📋 Verificando: ${description}"
    
    if [ -f "$path" ]; then
        echo -e "   ${GREEN}✅ Arquivo encontrado: $path${NC}"
        return 0
    else
        echo -e "   ${RED}❌ Arquivo não encontrado: $path${NC}"
        echo -e "   ${YELLOW}💡 Copie: cp ${path//.env/.env.example} $path${NC}"
        return 1
    fi
}

# Verificar arquivos
frontend_ok=true
backend_ok=true

check_env_file "./.env" "Frontend (.env)" || frontend_ok=false
echo ""
check_env_file "./backend/.env" "Backend (.env)" || backend_ok=false
echo ""

if [ "$frontend_ok" = false ] || [ "$backend_ok" = false ]; then
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}⚠️  FALTAM ARQUIVOS .env${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
    echo "1. Copie os arquivos:"
    echo "   cp .env.example .env"
    echo "   cp backend/.env.example backend/.env"
    echo ""
    echo "2. Edite com suas credenciais Supabase"
    echo ""
    echo "3. Execute novamente este script"
    echo ""
    exit 1
fi

# Verificar dependências
echo -e "🔍 Verificando dependências..."
echo ""

if ! command -v bun &> /dev/null; then
    echo -e "   ${RED}❌ Bun não encontrado!${NC}"
    echo -e "   ${YELLOW}💡 Instale: npm install -g bun${NC}"
    exit 1
fi
echo -e "   ${GREEN}✅ Bun: $(bun --version)${NC}"

if ! command -v supabase &> /dev/null; then
    echo -e "   ${YELLOW}⚠️  Supabase CLI não encontrado (opcional)${NC}"
    echo -e "   ${YELLOW}💡 Para functions: npm install -g supabase${NC}"
else
    echo -e "   ${GREEN}✅ Supabase CLI: $(supabase --version)${NC}"
fi

echo ""
echo -e "${CYAN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║            🎯 ESCOLHA UMA OPÇÃO                          ║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════════════════╝${NC}\n"

echo "  1. ✅ Verificar configurações"
echo "  2. 🗄️  Deploy: Migrações SQL + Storage"
echo "  3. 📡 Deploy: Edge Functions"
echo "  4. 🚀 Deploy: Tudo (Opção recomendada)"
echo "  0. ❌ Sair"
echo ""

read -p "Escolha uma opção: " choice

case $choice in
    0)
        echo -e "${YELLOW}❌ Abortado${NC}"
        exit 0
        ;;
    1)
        echo -e "\n${CYAN}🔍 Verificando setup...${NC}"
        cd backend
        bun run supabase:check
        ;;
    2)
        echo -e "\n${CYAN}🗄️  Deployando migrações...${NC}"
        cd backend
        bun run supabase:deploy
        ;;
    3)
        echo -e "\n${CYAN}📡 Deployando functions...${NC}"
        cd backend
        bun run supabase:functions
        ;;
    4)
        echo -e "\n${CYAN}🚀 Deployando TUDO...${NC}"
        cd backend
        bun run supabase:all
        ;;
    *)
        echo -e "${RED}❌ Opção inválida${NC}"
        exit 1
        ;;
esac

echo -e "\n${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    ✅ CONCLUÍDO!                        ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}\n"

echo "📚 Próximos passos:"
echo ""
echo "  1. Abra seu projeto no dashboard:"
echo "     https://app.supabase.com"
echo ""
echo "  2. Verifique:"
echo "     - SQL Editor: Deve ter 7 tabelas"
echo "     - Storage: Deve ter 3 buckets (products, avatars, uploads)"
echo "     - Functions: Deve ter 4 functions"
echo ""
echo "  3. Configure OAuth:"
echo "     - Authentication → Providers → Google/GitHub"
echo ""
echo "  4. Toda a aplicação:"
echo "     bun dev"
echo ""
