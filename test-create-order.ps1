$Uri = "https://backend-gules-one-87.vercel.app/api/orders"
$Body = @{
    customerName = "Maria"
    customerPhone = "11987654321"
    street = "Rua B"
    number = "456"
    neighborhood = "Vila"
    paymentMethod = "cash"
    items = @(@{id = 1; name = "Temaki"; quantity = 1; price = 25})
    subtotal = 25
    deliveryFee = 5
    discount = 0
    total = 30
} | ConvertTo-Json

Write-Host "Enviando POST..." -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri $Uri -Method POST -ContentType "application/json" -Body $Body -TimeoutSec 10
    Write-Host "Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response: $($response.Content)" -ForegroundColor Green
} catch {
    $errorResponse = $null
    try {
        $errorResponse = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream()).ReadToEnd()
    } catch {}
    
    Write-Host "HTTP Status: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red
    if ($errorResponse) {
        Write-Host "Resposta: $errorResponse" -ForegroundColor Yellow
    }
}
