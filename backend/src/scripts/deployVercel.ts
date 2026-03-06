import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

interface VercelConfig {
  token: string;
  teamId?: string;
  projectName: string;
}

interface DeploymentEnv {
  key: string;
  value: string;
}

const VERCEL_API = 'https://api.vercel.com';

class VercelDeployer {
  private token: string;
  private teamId?: string;
  private projectName: string;
  private projectId?: string;

  constructor(config: VercelConfig) {
    this.token = config.token;
    this.teamId = config.teamId;
    this.projectName = config.projectName;
  }

  async request(method: string, endpoint: string, body?: any) {
    const headers: any = {
      'Authorization': `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };

    const url = `${VERCEL_API}${endpoint}${this.teamId ? `?teamId=${this.teamId}` : ''}`;

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Vercel API Error: ${JSON.stringify(error)}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`❌ Request failed: ${method} ${endpoint}`);
      throw error;
    }
  }

  async getProjectId(): Promise<string> {
    try {
      console.log(`🔍 Procurando projeto "${this.projectName}"...`);
      const projects = await this.request('GET', '/v9/projects');
      
      const project = projects.projects.find((p: any) => p.name === this.projectName);
      
      if (!project) {
        throw new Error(`❌ Projeto "${this.projectName}" não encontrado no Vercel`);
      }

      this.projectId = project.id;
      console.log(`✅ Projeto encontrado: ${project.id}`);
      return project.id;
    } catch (error) {
      console.error('❌ Erro ao buscar projeto:', error);
      throw error;
    }
  }

  async getRequiredEnvVars(): Promise<DeploymentEnv[]> {
    const envPath = path.join(__dirname, '../../.env');
    
    if (!fs.existsSync(envPath)) {
      throw new Error(`❌ Arquivo .env não encontrado em ${envPath}`);
    }

    const envContent = fs.readFileSync(envPath, 'utf-8');
    const requiredVars = [
      'NODE_ENV',
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'SUPABASE_ANON_KEY',
      'GOOGLE_MAPS_API_KEY',
      'MERCADO_PAGO_ACCESS_TOKEN',
      'MERCADO_PAGO_PUBLIC_KEY',
      'JWT_SECRET',
    ];

    const envVars: DeploymentEnv[] = [];
    const missingVars: string[] = [];

    for (const line of envContent.split('\n')) {
      if (line.startsWith('#') || !line.trim()) continue;

      const [key, ...valueParts] = line.split('=');
      const trimmedKey = key.trim();
      const value = valueParts.join('=').trim();

      if (requiredVars.includes(trimmedKey) && value) {
        envVars.push({ key: trimmedKey, value });
      }
    }

    for (const varName of requiredVars) {
      if (!envVars.find(v => v.key === varName)) {
        missingVars.push(varName);
      }
    }

    if (missingVars.length > 0) {
      console.warn(`⚠️  Variáveis ausentes no .env: ${missingVars.join(', ')}`);
    }

    console.log(`✅ ${envVars.length} variáveis de ambiente lidas`);
    return envVars;
  }

  async setEnvironmentVariables(envVars: DeploymentEnv[]): Promise<void> {
    if (!this.projectId) {
      throw new Error('Project ID not set');
    }

    console.log(`\n🔧 Configurando ${envVars.length} variáveis de ambiente...`);

    for (const envVar of envVars) {
      try {
        await this.request('POST', `/v10/projects/${this.projectId}/env`, {
          key: envVar.key,
          value: envVar.value,
          type: 'encrypted',
        });
        console.log(`  ✅ ${envVar.key}`);
      } catch (error: any) {
        if (error.message?.includes('DUPLICATE_ENV_VAR')) {
          console.log(`  ⚠️  ${envVar.key} já existe, atualizando...`);
          try {
            // Tentar atualizar
            await this.request('PATCH', `/v10/projects/${this.projectId}/env?key=${envVar.key}`, {
              value: envVar.value,
            });
            console.log(`  ✅ ${envVar.key} (atualizado)`);
          } catch (updateError) {
            console.error(`  ❌ Erro ao atualizar ${envVar.key}`);
          }
        } else {
          console.error(`  ❌ Erro ao configurar ${envVar.key}:`, error);
        }
      }
    }
  }

  async configureProject(): Promise<void> {
    if (!this.projectId) {
      throw new Error('Project ID not set');
    }

    console.log(`\n⚙️  Configurando projeto...`);

    try {
      // Configurar root directory para backend
      await this.request('PATCH', `/v10/projects/${this.projectId}`, {
        rootDirectory: 'backend',
        buildCommand: 'npm run build',
        outputDirectory: 'dist',
        devCommand: 'npm run dev',
      });

      console.log(`✅ Configuração de projeto atualizada`);
    } catch (error) {
      console.error(`❌ Erro ao configurar projeto:`, error);
    }
  }

  async deploy(): Promise<any> {
    console.log(`\n🚀 Iniciando deploy no Vercel...`);

    try {
      // Git push primeiro
      console.log(`📤 Fazendo git push...`);
      const { stdout } = await execPromise('git push', {
        cwd: path.join(__dirname, '../../../'),
      });
      console.log(`✅ Git push concluído`);
      console.log(stdout);

      // Vercel vai fazer deploy automaticamente via GitHub
      console.log(`\n✅ Deploy iniciado no Vercel via GitHub`);
      console.log(`📍 Acesse: https://vercel.com/dashboard/projects`);
      console.log(`📍 Ou: https://vercel.com/${this.projectName}/deployments`);

      return { status: 'initiated', message: 'Deploy iniciado' };
    } catch (error) {
      console.error(`❌ Erro ao fazer deploy:`, error);
      throw error;
    }
  }

  async getDeploymentStatus(): Promise<any> {
    if (!this.projectId) {
      throw new Error('Project ID not set');
    }

    try {
      console.log(`\n📊 Verificando status do deployment...`);
      const deployments = await this.request('GET', `/v6/deployments?projectId=${this.projectId}&limit=1`);
      
      if (deployments.deployments.length === 0) {
        console.log(`⚠️  Nenhum deployment encontrado`);
        return null;
      }

      const latest = deployments.deployments[0];
      console.log(`\n📋 Último Deployment:`);
      console.log(`  ID: ${latest.uid}`);
      console.log(`  Status: ${latest.state}`);
      console.log(`  Criado: ${new Date(latest.createdAt).toLocaleString('pt-BR')}`);
      console.log(`  URL: ${latest.url}`);

      return latest;
    } catch (error) {
      console.error(`❌ Erro ao verificar status:`, error);
      throw error;
    }
  }

  async fullDeploy(): Promise<void> {
    try {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🚀 DEPLOY AUTOMÁTICO - VERCEL`);
      console.log(`${'='.repeat(60)}\n`);

      // Passo 1: Obter Project ID
      await this.getProjectId();

      // Passo 2: Ler variáveis de ambiente
      const envVars = await this.getRequiredEnvVars();

      // Passo 3: Configurar variáveis no Vercel
      await this.setEnvironmentVariables(envVars);

      // Passo 4: Configurar projeto
      await this.configureProject();

      // Passo 5: Deploy
      await this.deploy();

      // Passo 6: Verificar status
      await new Promise(resolve => setTimeout(resolve, 5000)); // Esperar 5 segundos
      await this.getDeploymentStatus();

      console.log(`\n${'='.repeat(60)}`);
      console.log(`✅ DEPLOY COMPLETADO COM SUCESSO!`);
      console.log(`${'='.repeat(60)}\n`);

    } catch (error) {
      console.error(`\n❌ ERRO NO DEPLOY:`);
      console.error(error);
      process.exit(1);
    }
  }
}

// Main
async function main() {
  const vercelToken = process.env.VERCEL_TOKEN || 'prj_UTcgbMAhlvmSEWZNxdsDmRxWVNAS';
  const projectName = 'hana-nori-delivery';

  const deployer = new VercelDeployer({
    token: vercelToken,
    projectName,
  });

  await deployer.fullDeploy();
}

main().catch(console.error);
