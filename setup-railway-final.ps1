#!/usr/bin/env powershell
# Script para guiar o usuário através da configuração Railway

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  🚀 CONFIGURAÇÃO AUTOMÁTICA RAILWAY   " -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "⏱️  Abrindo Railway Dashboard em 3 segundos..." -ForegroundColor Yellow
Start-Sleep -Seconds 3

# Abrir dashboard
Start-Process "https://railway.app/dashboard"

Write-Host "`n📋 GUIA RÁPIDO (siga os passos abaixo):`n" -ForegroundColor Green

Write-Host " PASSO 1: Procure pelo projeto" -ForegroundColor White
Write-Host "   └─ Nome: 'railway link' ou 'hana-nori-backend'" -ForegroundColor Gray

Write-Host "`n PASSO 2: Clique na aba 'Variables'" -ForegroundColor White
Write-Host "   └─ Localizado no menu superior" -ForegroundColor Gray

Write-Host "`n PASSO 3: Clique em 'Add Variable'" -ForegroundColor White
Write-Host "   └─ Botão no canto direito" -ForegroundColor Gray

Write-Host "`n PASSO 4: Adicione EXATAMENTE estas 5 variáveis:`n" -ForegroundColor White

Write-Host "1️⃣  NODE_ENV" -ForegroundColor Cyan
Write-Host "   Valor: production`n" -ForegroundColor Gray

Write-Host "2️⃣  PORT" -ForegroundColor Cyan  
Write-Host "   Valor: 3000`n" -ForegroundColor Gray

Write-Host "3️⃣  SUPABASE_URL" -ForegroundColor Cyan
Write-Host "   Valor: https://swgyebiyktipadhastph.supabase.co`n" -ForegroundColor Gray

Write-Host "4️⃣  SUPABASE_ANON_KEY" -ForegroundColor Cyan
Write-Host "   Valor (copiar tudo abaixo):" -ForegroundColor Gray
$anon_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po"
Write-Host "   📋 $anon_key" -ForegroundColor Yellow
$anon_key | Set-Clipboard
Write-Host "   ✅ COPIADO PARA CLIPBOARD!`n" -ForegroundColor Green

Write-Host "5️⃣  SUPABASE_SERVICE_ROLE_KEY" -ForegroundColor Cyan
Write-Host "   Valor (copiar tudo abaixo):" -ForegroundColor Gray
$service_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ"
Write-Host "   📋 $service_key" -ForegroundColor Yellow
$service_key | Set-Clipboard
Write-Host "   ✅ COPIADO PARA CLIPBOARD!`n" -ForegroundColor Green

Write-Host " PASSO 5: Após adicionar todas as 5 variáveis" -ForegroundColor White
Write-Host "   └─ Clique em 'Save' ou 'Deploy'" -ForegroundColor Gray

Write-Host "`n ⏰ PASSO 6: Aguarde 3-5 minutos" -ForegroundColor White
Write-Host "   └─ Railway vai fazer rebuild automático" -ForegroundColor Gray

Write-Host "`n✨ PRONTO! Seu backend estará 100% funcional!`n" -ForegroundColor Green

Write-Host "════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "❓ Dúvidas? Verifique:" -ForegroundColor Yellow
Write-Host "   • URL do Dashboard: https://railway.app/dashboard" -ForegroundColor Gray
Write-Host "   • ID do Projeto: 6b9a2746-b86e-42bd-b1e1-0d3a08f5def4" -ForegroundColor Gray
Write-Host "   • Ambiente: production (id: cd09c899-23fe-478e-afa7-f1f22d669626)" -ForegroundColor Gray

Write-Host "`n🧪 APÓS CONFIGURAR - Teste o backend:`n" -ForegroundColor Green
Write-Host "   Terminal: node -e `"fetch('https://hana-nori-backend.railway.app/api/orders/', {method:'POST', ...})...`"" -ForegroundColor Cyan

Pause
