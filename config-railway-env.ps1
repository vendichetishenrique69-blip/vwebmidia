#!/usr/bin/env powershell
# Script que mostra como configurar variáveis no Railway

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Railway Environment Variables Setup" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "POR QUE NENHUM PEDIDO FOI RECEBIDO?" -ForegroundColor Yellow
Write-Host "Resposta: Variaveis de ambiente Supabase nao foram configuradas no Railway" -ForegroundColor Yellow
Write-Host ""

Write-Host "SOLUCAO - Adicionar variaveis no Railway:" -ForegroundColor Green
Write-Host ""
Write-Host "PASSO 1: Abra Railway Dashboard" -ForegroundColor Cyan
Write-Host "  URL: https://railway.app/dashboard" -ForegroundColor White
Write-Host ""

Write-Host "PASSO 2: Selecione seu projeto" -ForegroundColor Cyan
Write-Host "  - Procure por: 'railway link' ou 'hana-nori-backend'" -ForegroundColor White
Write-Host "  - Clique nele" -ForegroundColor White
Write-Host ""

Write-Host "PASSO 3: Clique em 'Variables'" -ForegroundColor Cyan
Write-Host ""

Write-Host "PASSO 4: Adicione estas 5 variaveis:" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. NODE_ENV = production" -ForegroundColor Yellow
Write-Host "2. PORT = 3000" -ForegroundColor Yellow
Write-Host "3. SUPABASE_URL = https://swgyebiyktipadhastph.supabase.co" -ForegroundColor Yellow
Write-Host ""
Write-Host "4. SUPABASE_ANON_KEY =" -ForegroundColor Yellow
Write-Host "   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po" -ForegroundColor White
Write-Host ""
Write-Host "5. SUPABASE_SERVICE_ROLE_KEY =" -ForegroundColor Yellow
Write-Host "   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ" -ForegroundColor White
Write-Host ""

Write-Host "PASSO 5: Click 'Save'" -ForegroundColor Cyan
Write-Host ""

Write-Host "PASSO 6: Aguarde o redeploy automatico (3-5 minutos)" -ForegroundColor Cyan
Write-Host ""

Write-Host "E PRONTO! Seu backend estara 100% funcionando!" -ForegroundColor Green
Write-Host ""

Write-Host "TESTE:" -ForegroundColor Cyan
Write-Host "Acesse seu admin em: https://hana-nori-frontend.vercel.app/admin" -ForegroundColor White
Write-Host "E faca um pedido test para validar!" -ForegroundColor White
Write-Host ""
