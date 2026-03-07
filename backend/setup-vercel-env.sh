#!/bin/bash

# Script para configurar variáveis de ambiente no Vercel automaticamente
# Uso: ./setup-vercel-env.sh
# IMPORTANT: Set these values in your terminal or CI before running.

echo "🔧 Configurando variáveis de ambiente no Vercel..."

vercel env add SUPABASE_URL "$SUPABASE_URL" --yes
vercel env add SUPABASE_SERVICE_ROLE_KEY "$SUPABASE_SERVICE_ROLE_KEY" --yes
vercel env add GOOGLE_MAPS_API_KEY "$GOOGLE_MAPS_API_KEY" --yes

echo "✅ Variáveis configuradas!"
echo "📝 Agora precisa fazer deploy:"
echo "  git add ."
echo "  git commit -m 'deploy with env'"
echo "  git push"
