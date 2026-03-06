#!/bin/bash

# Script para configurar variáveis de ambiente no Vercel automaticamente
# Uso: ./setup-vercel-env.sh

echo "🔧 Configurando variáveis de ambiente no Vercel..."

vercel env add SUPABASE_URL "https://swgyebiyktipadhastph.supabase.co" --yes
vercel env add SUPABASE_SERVICE_ROLE_KEY "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ" --yes
vercel env add GOOGLE_MAPS_API_KEY "$GOOGLE_MAPS_API_KEY" --yes

echo "✅ Variáveis configuradas!"
echo "📝 Agora precisa fazer deploy:"
echo "  git add ."
echo "  git commit -m 'deploy with env'"
echo "  git push"
