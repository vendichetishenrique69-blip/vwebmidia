# PowerShell Script para Deploy Automático no Vercel
# =====================================================

param(
    [string]$VercelToken = "prj_UTcgbMAhlvmSEWZNxdsDmRxWVNAS",
    [string]$Action = "all"
)

$ErrorActionPreference = "Stop"

function Write-Header {
    param([string]$Message)
    Write-Host ""
    Write-Host "=" * 70
    Write-Host "🚀 $Message" -ForegroundColor Green
    Write-Host "=" * 70
    Write-Host ""
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Error-Message {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Cyan
}

function Write-Warning-Message {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

# =====================================================
# VALIDAÇÕES INICIAIS
# =====================================================

Write-Header "VALIDAÇÃO INICIAL"

# Verificar se está no diretório correto
if (-not (Test-Path "backend")) {
    Write-Error-Message "Diretório 'backend' não encontrado!"
    Write-Info "Execute este script na raiz do projeto"
    exit 1
}
Write-Success "Diretório raiz validado"

# Verificar se .env existe
if (-not (Test-Path "backend\.env")) {
    Write-Error-Message "Arquivo backend\.env não encontrado!"
    exit 1
}
Write-Success "Arquivo .env encontrado"

# Verificar se está num repositório git
if (-not (Test-Path ".git")) {
    Write-Error-Message "Repositório Git não encontrado!"
    exit 1
}
Write-Success "Repositório Git validado"

# Verificar Node.js
try {
    $nodeVersion = node --version
    Write-Success "Node.js $nodeVersion instalado"
} catch {
    Write-Error-Message "Node.js não está instalado!"
    exit 1
}

# =====================================================
# INSTALAR DEPENDÊNCIAS (Se necessário)
# =====================================================

if ($Action -eq "all" -or $Action -eq "install") {
    Write-Header "INSTALANDO DEPENDÊNCIAS"
    
    Set-Location "backend"
    
    if (-not (Test-Path "node_modules")) {
        Write-Info "node_modules não encontrado, instalando..."
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Error-Message "Erro na instalação de dependências"
            exit 1
        }
        Write-Success "Dependências instaladas"
    } else {
        Write-Info "node_modules já existe, pulando instalação"
    }
    
    Set-Location ".."
}

# =====================================================
# BUILD TYPESCRIPT
# =====================================================

if ($Action -eq "all" -or $Action -eq "build") {
    Write-Header "COMPILANDO TYPESCRIPT"
    
    Set-Location "backend"
    npm run build
    
    if ($LASTEXITCODE -ne 0) {
        Write-Error-Message "Erro na compilação TypeScript"
        exit 1
    }
    Write-Success "TypeScript compilado com sucesso"
    Write-Success "Arquivo: dist\server.js gerado"
    
    Set-Location ".."
}

# =====================================================
# VALIDAR GIT
# =====================================================

if ($Action -eq "all" -or $Action -eq "git") {
    Write-Header "VALIDANDO GIT"
    
    # Verificar se há mudanças não commitadas
    $status = git status --porcelain
    
    if ($status) {
        Write-Warning-Message "Há mudanças não commitadas:"
        Write-Host $status
        Write-Info "Faça commit das mudanças antes do deploy"
        Write-Host ""
        Write-Host "Comandos sugeridos:"
        Write-Host "  git add ."
        Write-Host "  git commit -m 'Preparar para deploy Vercel'"
        Write-Host "  .\vercel-deploy.ps1"
        exit 1
    }
    Write-Success "Repositório git limpo"
}

# =====================================================
# CONFIGURAR VARIÁVEIS DE AMBIENTE
# =====================================================

if ($Action -eq "all" -or $Action -eq "env") {
    Write-Header "CONFIGURAR VARIÁVEIS DE AMBIENTE NO VERCEL"
    
    Write-Info "Credencial Vercel: $VercelToken"
    Write-Info ""
    Write-Warning-Message "Configure manualmente no Vercel Dashboard:"
    Write-Info "  1. Acesse: https://vercel.com/dashboard"
    Write-Info "  2. Vá para seu projeto: hana-nori-delivery"
    Write-Info "  3. Clique em Settings → Environment Variables"
    Write-Info "  4. Adicione as variáveis de backend\.env"
    Write-Info ""
    Write-Info "Variáveis esperadas:"
    Write-Host "  • NODE_ENV"
    Write-Host "  • SUPABASE_URL"
    Write-Host "  • SUPABASE_SERVICE_ROLE_KEY"
    Write-Host "  • SUPABASE_ANON_KEY"
    Write-Host "  • GOOGLE_MAPS_API_KEY"
    Write-Host "  • MERCADO_PAGO_ACCESS_TOKEN"
    Write-Host "  • MERCADO_PAGO_PUBLIC_KEY"
    Write-Host "  • JWT_SECRET"
}

# =====================================================
# GIT PUSH
# =====================================================

if ($Action -eq "all" -or $Action -eq "push") {
    Write-Header "FAZENDO GIT PUSH"
    
    $branch = git rev-parse --abbrev-ref HEAD
    Write-Info "Branch atual: $branch"
    
    git push origin $branch
    
    if ($LASTEXITCODE -eq 0) {
        Write-Success "Git push realizado com sucesso"
        Write-Success "Deploy será iniciado automaticamente no Vercel!"
    } else {
        Write-Error-Message "Erro ao fazer git push"
        exit 1
    }
}

# =====================================================
# INFORMAÇÕES FINAIS
# =====================================================

Write-Header "DEPLOY INICIADO COM SUCESSO! ✨"

Write-Info "Application pronta para deploy:"
Write-Host ""
Write-Host "📍 Arquitetura:"
Write-Host "   • Root Directory: backend/"
Write-Host "   • Build Command: npm run build"
Write-Host "   • Output Directory: dist/"
Write-Host "   • Start Command: node dist/server.js"
Write-Host ""
Write-Host "🌍 Links:"
Write-Host "   • Dashboard: https://vercel.com/dashboard"
Write-Host "   • Projeto: https://vercel.com/dashboard/projects"
Write-Host "   • Deployments: https://vercel.com/dashboard/[seu-user]/hana-nori-delivery"
Write-Host ""
Write-Host "📊 Próximos passos:"
Write-Host "   1. ✅ Código enviado para GitHub"
Write-Host "   2. ⏳ Vercel iniciará deploy automaticamente"
Write-Host "   3. 📋 Configure variaveis de ambiente no Vercel"
Write-Host "   4. ✅ Seu site estará online em minutos!"
Write-Host ""
Write-Success "Deploy completado!"
Write-Host ""

pause
