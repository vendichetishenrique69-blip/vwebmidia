# Deploy Automático Supabase - Windows/PowerShell

$ErrorActionPreference = "Stop"

Write-Host "`n" -ForegroundColor Green
Write-Host "╔" + ("═" * 58) + "╗" -ForegroundColor Cyan
Write-Host "║" + (" " * 10) + "🚀 DEPLOY AUTOMÁTICO SUPABASE" + (" " * 18) + "║" -ForegroundColor Cyan
Write-Host "╚" + ("═" * 58) + "╝" -ForegroundColor Cyan
Write-Host "`n"

# Verificar .env files
function Check-EnvFile {
    param([string]$Path, [string]$Description)
    
    Write-Host "📋 Verificando: $Description"
    
    if (Test-Path $Path) {
        Write-Host "   ✅ Arquivo encontrado: $Path" -ForegroundColor Green
        
        $env:EXAMPLE_FILE = $Path
        $ExampleFile = $Path.Replace(".env", ".env.example")
        
        if (-not (Test-Path $Path.Replace(".env", ".env.example"))) {
            Write-Host "   ⚠️  Arquivo .example não encontrado" -ForegroundColor Yellow
        }
        
        return $true
    } else {
        Write-Host "   ❌ Arquivo não encontrado: $Path" -ForegroundColor Red
        Write-Host "   💡 Copie: copy $(($Path -replace '.env', '.env.example')) $Path" -ForegroundColor Yellow
        return $false
    }
}

# Check frontend .env
$frontendOk = Check-EnvFile "./.env" "Frontend (.env)"
Write-Host ""

# Check backend .env
$backendOk = Check-EnvFile "./backend/.env" "Backend (.env)"
Write-Host ""

if (-not $frontendOk -or -not $backendOk) {
    Write-Host "━" * 60 -ForegroundColor Yellow
    Write-Host "⚠️  FALTAM ARQUIVOS .env" -ForegroundColor Yellow
    Write-Host "━" * 60 -ForegroundColor Yellow
    Write-Host "`n1. Copie os arquivos:"
    Write-Host "   copy .env.example .env"
    Write-Host "   copy backend\.env.example backend\.env"
    Write-Host "`n2. Edite com suas credenciais Supabase"
    Write-Host "`n3. Execute novamente este script"
    Write-Host "`n"
    exit 1
}

# Verificar bun
Write-Host "🔍 Verificando dependências..."
Write-Host ""

try {
    $bunVersion = bun --version
    Write-Host "   ✅ Bun: $bunVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Bun não encontrado!" -ForegroundColor Red
    Write-Host "   💡 Instale: npm install -g bun" -ForegroundColor Yellow
    exit 1
}

# Verificar supabase cli (opcional)
try {
    $supVersion = supabase --version
    Write-Host "   ✅ Supabase CLI: $supVersion" -ForegroundColor Green
} catch {
    Write-Host "   ⚠️  Supabase CLI não encontrado (opcional)" -ForegroundColor Yellow
    Write-Host "   💡 Para functions: npm install -g supabase" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "╔" + ("═" * 58) + "╗" -ForegroundColor Cyan
Write-Host "║" + (" " * 15) + "🎯 ESCOLHA UMA OPÇÃO" + (" " * 18) + "║" -ForegroundColor Cyan
Write-Host "╚" + ("═" * 58) + "╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "  1. ✅ Verificar configurações"
Write-Host "  2. 🗄️  Deploy: Migrações SQL + Storage"
Write-Host "  3. 📡 Deploy: Edge Functions"
Write-Host "  4. 🚀 Deploy: Tudo (Opção recomendada)"
Write-Host "  0. ❌ Sair"
Write-Host ""

$choice = Read-Host "Escolha uma opção"

switch ($choice) {
    "0" {
        Write-Host "❌ Abortado" -ForegroundColor Yellow
        exit 0
    }
    "1" {
        Write-Host "`n🔍 Verificando setup..." -ForegroundColor Cyan
        cd backend
        bun run supabase:check
        break
    }
    "2" {
        Write-Host "`n🗄️  Deployando migrações..." -ForegroundColor Cyan
        cd backend
        bun run supabase:deploy
        break
    }
    "3" {
        Write-Host "`n📡 Deployando functions..." -ForegroundColor Cyan
        cd backend
        bun run supabase:functions
        break
    }
    "4" {
        Write-Host "`n🚀 Deployando TUDO..." -ForegroundColor Cyan
        cd backend
        bun run supabase:all
        break
    }
    default {
        Write-Host "❌ Opção inválida" -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n"
Write-Host "╔" + ("═" * 58) + "╗" -ForegroundColor Green
Write-Host "║" + (" " * 20) + "✅ CONCLUÍDO!" + (" " * 22) + "║" -ForegroundColor Green
Write-Host "╚" + ("═" * 58) + "╝" -ForegroundColor Green

Write-Host ""
Write-Host "📚 Próximos passos:"
Write-Host ""
Write-Host "  1. Abra seu projeto no dashboard:"
Write-Host "     https://app.supabase.com"
Write-Host ""
Write-Host "  2. Verifique:"
Write-Host "     - SQL Editor: Deve ter 7 tabelas"
Write-Host "     - Storage: Deve ter 3 buckets (products, avatars, uploads)"
Write-Host "     - Functions: Deve ter 4 functions"
Write-Host ""
Write-Host "  3. Configure OAuth:"
Write-Host "     - Authentication → Providers → Google/GitHub"
Write-Host ""
Write-Host "  4. Toda a aplicação:"
Write-Host "     bun dev"
Write-Host ""
