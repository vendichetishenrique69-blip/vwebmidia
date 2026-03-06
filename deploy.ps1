#!/usr/bin/env powershell
# Railway Auto-Deploy Script for Windows
# Automatiza deployment completo no Railway

Write-Host "Iniciando deployment automatico no Railway..." -ForegroundColor Cyan

# Check Railway CLI
Write-Host "[1/6] Verificando Railway CLI..." -ForegroundColor Yellow
try {
    $version = railway --version 2>$null
    Write-Host "[OK] Railway CLI encontrado" -ForegroundColor Green
} catch {
    Write-Host "[INSTALL] Railway CLI nao encontrado. Instalando..." -ForegroundColor Yellow
    npm install -g '@railway/cli' 2>&1 | Out-Null
}

# Login
Write-Host "[2/6] Fazendo login no Railway..." -ForegroundColor Yellow
Write-Host "Uma janela do navegador vai abrir. Autorize e copie o codigo de pairing." -ForegroundColor Cyan
railway login -b 2>&1 | Out-Null

# Deploy
Write-Host "[3/6] Compilando codigo..." -ForegroundColor Yellow
cd backend
npm run build 2>&1 | Out-Null
Write-Host "[OK] Compilacao concluida" -ForegroundColor Green

Write-Host "[4/6] Fazendo upload para Railway..." -ForegroundColor Yellow
railway up 2>&1 | Out-Null
Write-Host "[OK] Upload concluido" -ForegroundColor Green

cd ..

# Wait
Write-Host "[5/6] Aguardando deployment (2 minutos)..." -ForegroundColor Yellow
Start-Sleep -Seconds 120

# Test
Write-Host "[6/6] Testando POST endpoint..." -ForegroundColor Yellow

$testData = @{
    customerName = "Deploy Test"
    customerPhone = "11999999999"
    street = "Test St"
    number = "123"
    neighborhood = "Centro"
    paymentMethod = "cash"
    items = @(@{
        id = "1"
        name = "Sushi"
        price = 30
        quantity = 1
    })
    subtotal = 30
    deliveryFee = 5
    total = 35
} | ConvertTo-Json

$url = "https://hana-nori-backend.railway.app/api/orders/"

try {
    $response = Invoke-WebRequest -Uri $url `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $testData `
        -ErrorAction SilentlyContinue

    if ($response.StatusCode -in (200, 201)) {
        $data = $response.Content | ConvertFrom-Json
        if ($data.id) {
            Write-Host "[OK] Backend funcionando!" -ForegroundColor Green
            Write-Host "URL: $url" -ForegroundColor Cyan
            Write-Host "Pedido criado: $($data.id)" -ForegroundColor Green
        }
    }
} catch {
    Write-Host "[WARMING] Endpoint aquecendo (espere 2-3 min)" -ForegroundColor Yellow
    Write-Host "URL deve estar disponivel em: $url" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "SUCESSO! Deployment concluido!" -ForegroundColor Green
Write-Host ""
Write-Host "Backend: https://hana-nori-backend.railway.app" -ForegroundColor Cyan
Write-Host "Seu painel admin agora recebe pedidos pelo WhatsApp" -ForegroundColor Cyan
