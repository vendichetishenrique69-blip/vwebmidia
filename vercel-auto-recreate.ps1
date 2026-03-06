#!/usr/bin/env pwsh

# Vercel Auto-Recreate Project
# Requer: VERCEL_TOKEN como variável de ambiente

Write-Host "🔄 VERCEL AUTO-RECREATE" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Verificar token
if (-not $env:VERCEL_TOKEN) {
    Write-Host "❌ VERCEL_TOKEN não encontrado!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📌 Como obter o token:" -ForegroundColor Yellow
    Write-Host "   1. Acesse: https://vercel.com/account/tokens" -ForegroundColor Gray
    Write-Host "   2. Clique em 'Create'" -ForegroundColor Gray
    Write-Host "   3. Nome: 'Automation'" -ForegroundColor Gray
    Write-Host "   4. Escolha 'Full Account'" -ForegroundColor Gray
    Write-Host "   5. Copie o token" -ForegroundColor Gray
    Write-Host ""
    Write-Host "📝 Depois execute:" -ForegroundColor Yellow
    Write-Host '   $env:VERCEL_TOKEN = "seu-token-aqui"' -ForegroundColor Gray
    Write-Host "   node vercel-auto-recreate.mjs" -ForegroundColor Gray
    Write-Host ""
    exit 1
}

Write-Host "✅ Token encontrado" -ForegroundColor Green
Write-Host ""

# Executar script Node.js
node vercel-auto-recreate.mjs
