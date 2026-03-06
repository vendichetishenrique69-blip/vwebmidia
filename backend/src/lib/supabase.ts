import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

// Configurar dotenv
const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.warn('⚠️ Variáveis de ambiente Supabase não configuradas no backend');
}

// Cliente com permissões de admin (use apenas no backend)
export const supabaseAdmin: SupabaseClient = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Cliente para uso geral (com autenticação de usuário)
export function createSupabaseClient(accessToken?: string) {
  const client = createClient(SUPABASE_URL, process.env.SUPABASE_ANON_KEY || '', {
    auth: {
      persistSession: false,
    },
  });

  if (accessToken) {
    client.auth.setSession({
      access_token: accessToken,
      refresh_token: '',
    });
  }

  return client;
}

// Middleware para extrair usuário do JWT
export async function getUserFromToken(token: string) {
  if (!token) return null;

  try {
    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.admin.getUserById(token);

    if (error) {
      console.error('Erro ao obter usuário:', error);
      return null;
    }

    return user;
  } catch (error) {
    console.error('Erro ao processar token:', error);
    return null;
  }
}

export default supabaseAdmin;
