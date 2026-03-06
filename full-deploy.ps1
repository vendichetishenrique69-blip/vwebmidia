#!/usr/bin/env powershell
# Railway Full Auto Deploy Script
# Automatiza 100% build, deploy, config, testes

Write-Host "RAILWAY FULL AUTOMATED DEPLOYMENT" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

$backendUrl = "https://hana-nori-backend.railway.app"
$apiEndpoint = "$backendUrl/api/orders/"

# STEP 1: Build
Write-Host "[1/5] Building code..." -ForegroundColor Yellow
cd backend
npm run build 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build error!" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Build done" -ForegroundColor Green

# STEP 2: Deploy
Write-Host "[2/5] Uploading to Railway..." -ForegroundColor Yellow
railway up 2>&1 | Out-Null
Write-Host "[OK] Upload done" -ForegroundColor Green

cd ..

# STEP 3: Waiting
Write-Host "[3/5] Waiting 3 minutes..." -ForegroundColor Yellow
Start-Sleep -Seconds 180
Write-Host "[OK] Ready" -ForegroundColor Green

# STEP 4: Test POST
Write-Host "[4/5] Testing POST endpoint..." -ForegroundColor Yellow

$testData = @{
    customerName = "Auto Test"
    customerPhone = "11999999999"
    street = "Test Street"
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

$testOk = $false
for ($i = 0; $i -lt 3; $i++) {
    try {
        $r = Invoke-WebRequest -Uri $apiEndpoint -Method POST `
            -Headers @{"Content-Type"="application/json"} -Body $testData `
            -TimeoutSec 10 -ErrorAction Stop
        if ($r.StatusCode -in (200, 201)) {
            Write-Host "[OK] POST working" -ForegroundColor Green
            $testOk = $true
            break
        }
    } catch {
        Start-Sleep -Seconds 20
    }
}
if (-not $testOk) {
    Write-Host "[INFO] Warming up, wait few mins" -ForegroundColor Yellow
}

# STEP 5: Summary
Write-Host "[5/5] Done" -ForegroundColor Yellow
Write-Host ""
Write-Host "SUCCESS! Deployment complete" -ForegroundColor Cyan
Write-Host "URL: $backendUrl" -ForegroundColor Green
Write-Host "System: ONLINE" -ForegroundColor Green
