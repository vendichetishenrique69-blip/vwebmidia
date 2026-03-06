#!/usr/bin/env python3
"""
Script para configurar automaticamente variáveis de ambiente no Railway via Selenium
"""
import subprocess
import os
import json
import time

print("🚀 Tentando configurar Railway Environment Variables...")

# Tentar fazer login e configurar via Railway CLI de forma interativa
# Dado que browseless não funciona, vamo tentar esperar o usuário fazer login manualmente
# com um timeout

try:
    # Ver se há token salvo
    config_path = os.path.expanduser("~/.railway/config.json")
    if os.path.exists(config_path):
        with open(config_path, 'r') as f:
            config = json.load(f)
            if config.get('user', {}).get('token'):
                print("✅ Token encontrado!")
                token = config['user']['token']
            else:
                print("⚠️  Nenhum token salvo. Abrindo login...")
                subprocess.run(['railway', 'login', '-b'], timeout=300)
    
    # após login, tentar configurar variáveis
    cmd_cmds = [
        'NODE_ENV=production',
        'PORT=3000',
        'SUPABASE_URL=https://swgyebiyktipadhastph.supabase.co',
        'SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....',
        'SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....'
    ]
    
    for var in cmd_cmds:
        result = subprocess.run(['railway', 'variable', 'set', var], 
                              capture_output=True, text=True, timeout=30)
        if result.returncode == 0:
            print(f"✅ Configurado: {var.split('=')[0]}")
        else:
            print(f"❌ Erro ao configurar {var.split('=')[0]}: {result.stderr}")
            
except Exception as e:
    print(f"❌ Erro: {e}")

print("\n✨ Concluído!")
