$maxAttempts = 5
$attemptCount = 0
$success = $false

while ($attemptCount -lt $maxAttempts -and -not $success) {
    $attemptCount++
    Write-Host "Tentativa $attemptCount/$maxAttempts..." -ForegroundColor Cyan
    
    $body = @{
        customerName = "Maria Silva"
        customerPhone = "11987654321"
        street = "Rua Exemplo"
        number = "456"
        neighborhood = "Vila"
        complement = "Apto 10"
        paymentMethod = "card"
        items = @(@{id = 1; name = "Temaki"; quantity = 2; price = 25.90})
        subtotal = 51.80
        deliveryFee = 5.00
        discount = 0
        total = 56.80
    } | ConvertTo-Json

    try {
        $response = Invoke-WebRequest `
            -Uri "https://backend-gules-one-87.vercel.app/api/orders" `
            -Method POST `
            -ContentType "application/json" `
            -Body $body `
            -TimeoutSec 10 `
            -ErrorAction Stop

        Write-Host "✅ Sucesso! Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "Resposta:" -ForegroundColor Green
        $response.Content | ConvertFrom-Json | Format-List
        $success = $true

    } catch {
        if ($_.Exception.Response.StatusCode -eq "InternalServerError") {
            Write-Host "❌ Erro 500 - Backend pode estar updating..." -ForegroundColor Yellow
            if ($attemptCount -lt $maxAttempts) {
                Write-Host "   Aguardando 30 segundos antes de tentar novamente..." -ForegroundColor Gray
                Start-Sleep -Seconds 30
            }
        } else {
            Write-Host "❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
            break
        }
    }
}

if (-not $success) {
    Write-Host "`n⚠️  Todas as tentativas falharam. Verifique:" -ForegroundColor Red
    Write-Host "   1. Se a variável SUPABASE_SERVICE_ROLE_KEY foi salva no Vercel" -ForegroundColor Yellow
    Write-Host "   2. Se o Vercel terminou o redeploy (procure por 'Ready')" -ForegroundColor Yellow
    Write-Host "   3. Se a tabela whatsapp_orders existe no Supabase" -ForegroundColor Yellow
}
