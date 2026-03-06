#!/usr/bin/env python3
import os
import subprocess

# Railway project and service IDs (from your deployment)
PROJECT_ID = "6b9a2746-b86e-42bd-b1e1-0d3a08f5def4"
ENVIRONMENT_ID = "cd09c899-23fe-478e-afa7-f1f22d669626" 
SERVICE_ID = "213c3718-5cb5-41de-a9f8-2d5683b11edc"

print("🚀 Forçando redeploy no Railway...")
print(f"Project: {PROJECT_ID}")
print(f"Environment: {ENVIRONMENT_ID}")
print(f"Service: {SERVICE_ID}")

# Try using Railway CLI directly
try:
    result = subprocess.run(
        ["railway", "redeploy"],
        capture_output=True,
        text=True,
        env={**os.environ, "RAILWAY_PROJECT_ID": PROJECT_ID}
    )
    
    if result.returncode == 0:
        print("✅ Redeploy iniciado com sucesso!")
        print(result.stdout)
    else:
        print("❌ Erro ao fazer redeploy:")
        print(result.stderr)
except Exception as e:
    print(f"❌ Erro: {e}")
    print("\n💡 Alternativa: Abra o Railway Dashboard manualmente:")
    print("   1. https://railway.app/dashboard")
    print("   2. Clique no seu projeto 'hana-nori-backend'")
    print("   3. Clique no botão 'Redeploy' ou menu '⋮' > 'Redeploy'")
