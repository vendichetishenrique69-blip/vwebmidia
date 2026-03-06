param(
    [string]$ServiceRoleKey
)

if (-not $ServiceRoleKey) {
    Write-Host "❌ Cole a chave como argumento:" -ForegroundColor Red
    Write-Host "   powershell -Command `"& './test-key.ps1' -ServiceRoleKey 'eyJ...seu_key...'`"" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Você pode copiar a chave de:" -ForegroundColor Cyan
    Write-Host "   https://supabase.com/dashboard/project/swgyebiyktipadhastph/settings/api" -ForegroundColor Cyan
    exit 1
}

Write-Host "🔑 Testando chave Supabase..." -ForegroundColor Cyan
Write-Host "Key length: $($ServiceRoleKey.Length)" -ForegroundColor Gray
Write-Host ""

# Criar arquivo de teste
$content = @"
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://swgyebiyktipadhastph.supabase.co';
const serviceRoleKey = '$ServiceRoleKey';

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function test() {
  const { count, error } = await supabase
    .from('whatsapp_orders')
    .select('*', { count: 'exact' });
  
  if (error) {
    console.error('ERROR:', error.message);
    process.exit(1);
  }
  
  console.log('SUCCESS');
  console.log('Orders count:', count);
}

test();
"@

$content | Out-File -FilePath "test-key.mjs" -Encoding UTF8

Write-Host "Testando..." -ForegroundColor Yellow
$result = node test-key.mjs 2>&1

if ($result -match "SUCCESS") {
    Write-Host "✅ Chave é válida!" -ForegroundColor Green
    Write-Host "Atualize a variável SUPABASE_SERVICE_ROLE_KEY no Vercel com esta chave" -ForegroundColor Green
} else {
    Write-Host "❌ Erro ao testar chave:" -ForegroundColor Red
    Write-Host $result -ForegroundColor Yellow
}

Remove-Item "test-key.mjs" -Force -ErrorAction SilentlyContinue
