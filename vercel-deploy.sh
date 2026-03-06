#!/bin/bash

# Bash Script para Deploy Automático no Vercel
# ============================================

set -e

VERCEL_TOKEN="${1:-prj_UTcgbMAhlvmSEWZNxdsDmRxWVNAS}"
ACTION="${2:-all}"

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Funções
write_header() {
    echo ""
    echo "══════════════════════════════════════════════════════════════════"
    echo "🚀 $1"
    echo "══════════════════════════════════════════════════════════════════"
    echo ""
}

write_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

write_error() {
    echo -e "${RED}❌ $1${NC}"
}

write_info() {
    echo -e "${CYAN}ℹ️  $1${NC}"
}

write_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# ============================================
# VALIDAÇÕES INICIAIS
# ============================================

write_header "VALIDAÇÃO INICIAL"

# Verificar se está no diretório correto
if [ ! -d "backend" ]; then
    write_error "Diretório 'backend' não encontrado!"
    write_info "Execute este script na raiz do projeto"
    exit 1
fi
write_success "Diretório raiz validado"

# Verificar se .env existe
if [ ! -f "backend/.env" ]; then
    write_error "Arquivo backend/.env não encontrado!"
    exit 1
fi
write_success "Arquivo .env encontrado"

# Verificar se está num repositório git
if [ ! -d ".git" ]; then
    write_error "Repositório Git não encontrado!"
    exit 1
fi
write_success "Repositório Git validado"

# Verificar Node.js
if ! command -v node &> /dev/null; then
    write_error "Node.js não está instalado!"
    exit 1
fi
NODE_VERSION=$(node --version)
write_success "Node.js $NODE_VERSION instalado"

# ============================================
# INSTALAR DEPENDÊNCIAS
# ============================================

if [ "$ACTION" == "all" ] || [ "$ACTION" == "install" ]; then
    write_header "INSTALANDO DEPENDÊNCIAS"
    
    cd backend
    
    if [ ! -d "node_modules" ]; then
        write_info "node_modules não encontrado, instalando..."
        npm install
        if [ $? -ne 0 ]; then
            write_error "Erro na instalação de dependências"
            exit 1
        fi
        write_success "Dependências instaladas"
    else
        write_info "node_modules já existe, pulando instalação"
    fi
    
    cd ..
fi

# ============================================
# BUILD TYPESCRIPT
# ============================================

if [ "$ACTION" == "all" ] || [ "$ACTION" == "build" ]; then
    write_header "COMPILANDO TYPESCRIPT"
    
    cd backend
    npm run build
    
    if [ $? -ne 0 ]; then
        write_error "Erro na compilação TypeScript"
        exit 1
    fi
    write_success "TypeScript compilado com sucesso"
    write_success "Arquivo: dist/server.js gerado"
    
    cd ..
fi

# ============================================
# VALIDAR GIT
# ============================================

if [ "$ACTION" == "all" ] || [ "$ACTION" == "git" ]; then
    write_header "VALIDANDO GIT"
    
    # Verificar se há mudanças não commitadas
    if ! git diff-index --quiet HEAD --; then
        write_warning "Há mudanças não commitadas:"
        git status --porcelain
        write_info "Faça commit das mudanças antes do deploy"
        echo ""
        write_info "Comandos sugeridos:"
        echo "  git add ."
        echo "  git commit -m 'Preparar para deploy Vercel'"
        echo "  ./vercel-deploy.sh"
        exit 1
    fi
    write_success "Repositório git limpo"
fi

# ============================================
# CONFIGURAR VARIÁVEIS DE AMBIENTE
# ============================================

if [ "$ACTION" == "all" ] || [ "$ACTION" == "env" ]; then
    write_header "CONFIGURAR VARIÁVEIS DE AMBIENTE NO VERCEL"
    
    write_info "Credencial Vercel: $VERCEL_TOKEN"
    echo ""
    write_warning "Configure manualmente no Vercel Dashboard:"
    write_info "  1. Acesse: https://vercel.com/dashboard"
    write_info "  2. Vá para seu projeto: hana-nori-delivery"
    write_info "  3. Clique em Settings → Environment Variables"
    write_info "  4. Adicione as variáveis de backend/.env"
    echo ""
    write_info "Variáveis esperadas:"
    echo "  • NODE_ENV"
    echo "  • SUPABASE_URL"
    echo "  • SUPABASE_SERVICE_ROLE_KEY"
    echo "  • SUPABASE_ANON_KEY"
    echo "  • GOOGLE_MAPS_API_KEY"
    echo "  • MERCADO_PAGO_ACCESS_TOKEN"
    echo "  • MERCADO_PAGO_PUBLIC_KEY"
    echo "  • JWT_SECRET"
fi

# ============================================
# GIT PUSH
# ============================================

if [ "$ACTION" == "all" ] || [ "$ACTION" == "push" ]; then
    write_header "FAZENDO GIT PUSH"
    
    BRANCH=$(git rev-parse --abbrev-ref HEAD)
    write_info "Branch atual: $BRANCH"
    
    git push origin "$BRANCH"
    
    if [ $? -eq 0 ]; then
        write_success "Git push realizado com sucesso"
        write_success "Deploy será iniciado automaticamente no Vercel!"
    else
        write_error "Erro ao fazer git push"
        exit 1
    fi
fi

# ============================================
# INFORMAÇÕES FINAIS
# ============================================

write_header "DEPLOY INICIADO COM SUCESSO! ✨"

write_info "Application pronta para deploy:"
echo ""
echo "📍 Arquitetura:"
echo "   • Root Directory: backend/"
echo "   • Build Command: npm run build"
echo "   • Output Directory: dist/"
echo "   • Start Command: node dist/server.js"
echo ""
echo "🌍 Links:"
echo "   • Dashboard: https://vercel.com/dashboard"
echo "   • Projeto: https://vercel.com/dashboard/projects"
echo "   • Deployments: https://vercel.com/dashboard/[seu-user]/hana-nori-delivery"
echo ""
echo "📊 Próximos passos:"
echo "   1. ✅ Código enviado para GitHub"
echo "   2. ⏳ Vercel iniciará deploy automaticamente"
echo "   3. 📋 Configure variáveis de ambiente no Vercel"
echo "   4. ✅ Seu site estará online em minutos!"
echo ""
write_success "Deploy completado!"
echo ""
