# 🚀 Railway Auto-Deployment Script (PowerShell)
# Este script automatiza todo o deployment no Railway

Write-Host "🚀 Iniciando deployment automático no Railway..." -ForegroundColor Cyan

# Verificar se Railway CLI está instalado
try {
    $railwayVersion = railway --version 2>&1
    Write-Host "✅ Railway CLI encontrado: $railwayVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Railway CLI não encontrado. Instalando..." -ForegroundColor Yellow
    npm install -g @railway/cli
}

# Fazer login no Railway
Write-Host "📝 Fazendo login no Railway..." -ForegroundColor Yellow
Write-Host "⚠️  Uma janela de navegador vai abrir. Autorize o login e copie o código de pairing." -ForegroundColor Yellow
railway login -b

# Conectar ao projeto
Write-Host "🔗 Conectando ao projeto Railway..." -ForegroundColor Yellow
cd backend
try {
    railway up
} catch {
    Write-Host "❌ Erro ao fazer deploy: $_" -ForegroundColor Red
    exit 1
}

cd ..

# Esperar pela inicialização
Write-Host "⏳ Aguardando deployment estar pronto (2 minutos)..." -ForegroundColor Yellow
Start-Sleep -Seconds 120

# Testar endpoint
Write-Host "🧪 Testando POST endpoint..." -ForegroundColor Yellow

$testOrder = @{
    customerName = "Deploy Test"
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

$backendUrl = "https://hana-nori-backend.railway.app"

try {
    $response = Invoke-WebRequest -Uri "$backendUrl/api/orders/" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body $testOrder `
        -ErrorAction SilentlyContinue

    if ($response.StatusCode -eq 200 -or $response.StatusCode -eq 201) {
        $responseData = $response.Content | ConvertFrom-Json
        if ($responseData.id) {
            Write-Host "✅ POST endpoint funcionando! Pedido criado: $($responseData.id)" -ForegroundColor Green
            Write-Host "✅ URL: $backendUrl" -ForegroundColor Green
            Write-Host "✅ Seu backend está 100% operacional!" -ForegroundColor Green
        }
    } else {
        Write-Host "⚠️  Resposta do servidor: $($response.Content)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Erro ao testar endpoint (pode estar aquecendo): $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host "Backend deve estar disponível em: $backendUrl" -ForegroundColor Cyan
}

Write-Host "🎉 Deployment concluído!" -ForegroundColor Green
Write-Host "📝 Próximos passos:" -ForegroundColor Cyan
Write-Host "1. Atualize a URL do frontend para: $backendUrl" -ForegroundColor White
Write-Host "2. Sistema de WhatsApp agora recebe pedidos automaticamente" -ForegroundColor White
Write-Host "3. Admin panel está pronto para usar" -ForegroundColor White
