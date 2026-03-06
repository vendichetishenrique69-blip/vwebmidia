
$API_BASE_URL = "https://backend-gules-one-87.vercel.app"

# Teste 1: Buscar pedidos existentes
Write-Host "📊 Buscando pedidos existentes..." -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "$API_BASE_URL/api/orders" -TimeoutSec 5
    $orders = $response.Content | ConvertFrom-Json
    Write-Host "✅ Total de pedidos: $($orders.Count)" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao buscar pedidos: $_" -ForegroundColor Red
}

# Teste 2: Criar novo pedido
Write-Host "`n📝 Criando novo pedido de teste..." -ForegroundColor Yellow
$newOrder = @{
    customerName = "João Silva"
    customerPhone = "11987654321"
    street = "Rua A"
    number = "123"
    neighborhood = "Centro"
    complement = "Apt 42"
    paymentMethod = "card"
    items = @(
        @{ id = 1; name = "Temaki California"; quantity = 2; price = 25.90 }
    )
    subtotal = 51.80
    deliveryFee = 5.00
    discount = 0
    total = 56.80
}

try {
    $response = Invoke-WebRequest -Uri "$API_BASE_URL/api/orders" `
        -Method POST `
        -ContentType "application/json" `
        -Body ($newOrder | ConvertTo-Json) `
        -TimeoutSec 5
    
    $result = $response.Content | ConvertFrom-Json
    if ($response.StatusCode -eq 201) {
        Write-Host "✅ Pedido criado com sucesso!" -ForegroundColor Green
        Write-Host "   ID: $($result.id)" -ForegroundColor Cyan
        Write-Host "   Status: $($result.status)" -ForegroundColor Cyan
    } else {
        Write-Host "❌ Erro: $($result.error)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Erro ao criar pedido: $_" -ForegroundColor Red
}

# Teste 3: Buscar pedidos novamente
Write-Host "`n📊 Buscando pedidos após criação..." -ForegroundColor Green
try {
    $response = Invoke-WebRequest -Uri "$API_BASE_URL/api/orders" -TimeoutSec 5
    $orders = $response.Content | ConvertFrom-Json
    Write-Host "✅ Total de pedidos agora: $($orders.Count)" -ForegroundColor Green
    
    if ($orders.Count -gt 0) {
        Write-Host "`n✅ Pedidos no banco de dados:" -ForegroundColor Green
        foreach ($order in $orders) {
            Write-Host "   - ID: $($order.id) | Status: $($order.status) | Cliente: $($order.customer_name)" -ForegroundColor Cyan
        }
    }
} catch {
    Write-Host "❌ Erro ao buscar pedidos: $_" -ForegroundColor Red
}

Write-Host "`n✅ Testes concluídos!" -ForegroundColor Green
