#!/usr/bin/env node

/**
 * Script de Deploy Automático para Vercel
 * Correção de erros comuns no deploy
 * 
 * Uso:
 *   npm run vercel:auto
 *   node deploy-vercel.mjs
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class VercelAutoFix {
  constructor() {
    this.rootDir = process.cwd();
    this.backendDir = path.join(this.rootDir, 'backend');
    this.steps = [];
    this.errors = [];
  }

  log(type, message) {
    const icons = {
      success: '✅',
      error: '❌',
      info: 'ℹ️',
      warning: '⚠️',
      step: '📍',
      arrow: '→'
    };

    const colors = {
      success: '\x1b[32m',
      error: '\x1b[31m',
      warning: '\x1b[33m',
      info: '\x1b[36m',
      step: '\x1b[35m',
      reset: '\x1b[0m'
    };

    const color = colors[type] || colors.info;
    const icon = icons[type] || type;
    console.log(`${color}${icon} ${message}${colors.reset}`);
  }

  header(title) {
    console.log('\n' + '='.repeat(70));
    console.log(`🚀 ${title}`);
    console.log('='.repeat(70) + '\n');
  }

  // ==================== VALIDAÇÕES ====================

  validateStructure() {
    this.header('VALIDANDO ESTRUTURA DO PROJETO');

    const checks = [
      { file: 'backend/vercel.json', name: 'vercel.json' },
      { file: 'backend/package.json', name: 'package.json' },
      { file: 'backend/src/server.ts', name: 'server.ts' },
      { file: 'backend/api/index.ts', name: 'api/index.ts' },
      { file: 'backend/.env', name: '.env' },
      { file: '.git', name: 'repositório git' },
    ];

    for (const check of checks) {
      const fullPath = path.join(this.backendDir, '..', check.file);
      if (fs.existsSync(fullPath)) {
        this.log('success', `${check.name} encontrado`);
      } else {
        this.log('error', `${check.name} NÃO encontrado em ${check.file}`);
        this.errors.push(`Arquivo faltando: ${check.file}`);
      }
    }
  }

  validateVercelJson() {
    this.header('VALIDANDO VERCEL.JSON');

    const vercelPath = path.join(this.backendDir, 'vercel.json');
    
    try {
      const content = fs.readFileSync(vercelPath, 'utf-8');
      const config = JSON.parse(content);

      this.log('success', 'vercel.json é JSON válido');

      // Validar propriedades obrigatórias
      const required = ['version', 'builds', 'routes'];
      for (const prop of required) {
        if (config[prop]) {
          this.log('success', `✓ "${prop}" configurado`);
        } else {
          this.log('error', `✗ "${prop}" não configurado`);
          this.errors.push(`vercel.json: propriedade "${prop}" faltando`);
        }
      }

      // Validar buildCommand
      if (config.buildCommand) {
        this.log('success', `buildCommand: ${config.buildCommand}`);
      } else {
        this.log('warning', 'buildCommand não especificado');
      }

      // Validar outputDirectory
      if (config.outputDirectory) {
        this.log('success', `outputDirectory: ${config.outputDirectory}`);
      }

    } catch (error) {
      this.log('error', `Erro ao parsear vercel.json: ${error.message}`);
      this.errors.push('vercel.json inválido');
    }
  }

  validatePackageJson() {
    this.header('VALIDANDO PACKAGE.JSON');

    const pkgPath = path.join(this.backendDir, 'package.json');
    
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));

      this.log('success', `Nome: ${pkg.name}`);
      this.log('success', `Versão: ${pkg.version}`);

      // Verificar scripts necessários
      const requiredScripts = ['build', 'start', 'dev'];
      for (const script of requiredScripts) {
        if (pkg.scripts?.[script]) {
          this.log('success', `script "${script}" definido`);
        } else {
          this.log('error', `script "${script}" NÃO definido`);
          this.errors.push(`package.json: script "${script}" faltando`);
        }
      }

      // Verificar dependências importantes
      const requiredDeps = ['express', 'cors', 'dotenv'];
      for (const dep of requiredDeps) {
        if (pkg.dependencies?.[dep]) {
          this.log('success', `dependência "${dep}" instalada`);
        } else {
          this.log('warning', `dependência "${dep}" pode ser necessária`);
        }
      }

    } catch (error) {
      this.log('error', `Erro ao ler package.json: ${error.message}`);
      this.errors.push('package.json inválido');
    }
  }

  validateEnv() {
    this.header('VALIDANDO ARQUIVO .ENV');

    const envPath = path.join(this.backendDir, '.env');
    
    if (!fs.existsSync(envPath)) {
      this.log('error', '.env não encontrado');
      this.errors.push('.env não encontrado');
      return;
    }

    const content = fs.readFileSync(envPath, 'utf-8');
    const requiredVars = [
      'SUPABASE_URL',
      'SUPABASE_SERVICE_ROLE_KEY',
      'SUPABASE_ANON_KEY',
      'GOOGLE_MAPS_API_KEY',
      'MERCADO_PAGO_ACCESS_TOKEN',
      'JWT_SECRET',
    ];

    const missingVars = [];

    for (const varName of requiredVars) {
      if (content.includes(varName)) {
        // Verificar se tem valor
        const regex = new RegExp(`${varName}=(.+)`, 'i');
        const match = content.match(regex);
        if (match && match[1] && match[1].trim()) {
          this.log('success', `${varName} configurada`);
        } else {
          this.log('warning', `${varName} está vazia`);
          missingVars.push(varName);
        }
      } else {
        this.log('error', `${varName} NÃO encontrada`);
        missingVars.push(varName);
      }
    }

    if (missingVars.length > 0) {
      this.log('warning', `${missingVars.length} variáveis faltando ou vazias`);
    }
  }

  checkGit() {
    this.header('VALIDANDO GIT');

    try {
      const status = execSync('git status --porcelain', { encoding: 'utf-8' });
      
      if (status.trim()) {
        this.log('warning', 'Há mudanças não commitadas');
        console.log(status);
      } else {
        this.log('success', 'Repositório git limpo');
      }

      const branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim();
      this.log('info', `Branch atual: ${branch}`);

    } catch (error) {
      this.log('error', `Erro ao verificar git: ${error.message}`);
    }
  }

  // ==================== CORREÇÕES ====================

  fixDependencies() {
    this.header('CORRIGINDO DEPENDÊNCIAS');

    try {
      this.log('info', 'Instalando dependências...');
      execSync('npm install', { cwd: this.backendDir, stdio: 'inherit' });
      this.log('success', 'Dependências instaladas com sucesso');
    } catch (error) {
      this.log('error', `Erro ao instalar dependências: ${error.message}`);
      this.errors.push('Falha na instalação de dependências');
    }
  }

  buildProject() {
    this.header('COMPILANDO PROJETO');

    try {
      this.log('info', 'Compilando TypeScript...');
      execSync('npm run build', { cwd: this.backendDir, stdio: 'inherit' });
      
      if (fs.existsSync(path.join(this.backendDir, 'dist', 'server.js'))) {
        this.log('success', 'Build concluído com sucesso');
        this.log('success', 'Arquivo dist/server.js gerado');
      } else {
        this.log('error', 'dist/server.js não foi gerado');
        this.errors.push('Build falhou - dist/server.js não encontrado');
      }
    } catch (error) {
      this.log('error', `Erro ao compilar: ${error.message}`);
      this.errors.push('Falha na compilação');
    }
  }

  pushToGit() {
    this.header('ENVIANDO PARA GITHUB');

    try {
      const status = execSync('git status --porcelain', { encoding: 'utf-8' });
      
      if (status.trim()) {
        this.log('warning', 'Mudanças detectadas, fazendo commit...');
        execSync('git add .', { cwd: this.rootDir });
        execSync('git commit -m "Configurar deploy Vercel automático"', { cwd: this.rootDir });
        this.log('success', 'Commit realizado');
      }

      this.log('info', 'Fazendo git push...');
      execSync('git push', { cwd: this.rootDir, stdio: 'inherit' });
      this.log('success', 'Git push concluído');
      this.log('success', 'Deploy será iniciado automaticamente no Vercel!');

    } catch (error) {
      this.log('error', `Erro ao fazer push: ${error.message}`);
      this.errors.push('Falha no git push');
    }
  }

  // ==================== RELATÓRIO FINAL ====================

  printSummary() {
    this.header('RESUMO DO DEPLOY');

    if (this.errors.length === 0) {
      this.log('success', 'NENHUM ERRO ENCONTRADO!');
      console.log('\n📊 Status: ✅ PRONTO PARA PRODUÇÃO\n');
      
      console.log('🌍 Links Úteis:');
      console.log('  • Dashboard: https://vercel.com/dashboard');
      console.log('  • Deployments: https://vercel.com/dashboard/projects');
      console.log('  • Projeto: https://vercel.com/dashboard/hana-nori-delivery\n');

      console.log('📋 Próximos passos:');
      console.log('  1. ✅ Código enviado para GitHub');
      console.log('  2. ⏳ Vercel iniciando deploy automaticamente');
      console.log('  3. 📋 Configure variáveis de ambiente no Vercel');
      console.log('  4. 🚀 Seu site estará online em minutos!\n');

    } else {
      this.log('error', `${this.errors.length} ERRO(S) ENCONTRADO(S):`);
      console.log('');
      for (let i = 0; i < this.errors.length; i++) {
        console.log(`  ${i + 1}. ${this.errors[i]}`);
      }
      console.log('');
      this.log('info', 'Resolva os erros acima e tente novamente');
    }
  }

  // ==================== EXECUTAR ====================

  async run() {
    console.clear();
    console.log('\n🚀 VERCEL AUTO-FIX & DEPLOY\n');

    this.validateStructure();
    this.validateVercelJson();
    this.validatePackageJson();
    this.validateEnv();
    this.checkGit();

    if (this.errors.length === 0) {
      this.fixDependencies();
    }

    if (this.errors.length === 0) {
      this.buildProject();
    }
    
    if (this.errors.length === 0) {
      const response = await new Promise((resolve) => {
        console.log('\n⚠️  Deseja fazer git push e iniciar deploy? (s/n)');
        process.stdin.once('data', (data) => {
          resolve(data.toString().trim().toLowerCase());
        });
      });

      if (response === 's' || response === 'y') {
        this.pushToGit();
      } else {
        this.log('info', 'Deploy cancelado pelo usuário');
      }
    }

    this.printSummary();

    if (this.errors.length > 0) {
      process.exit(1);
    }
  }
}

// Executar
const fixer = new VercelAutoFix();
fixer.run().catch(console.error);
