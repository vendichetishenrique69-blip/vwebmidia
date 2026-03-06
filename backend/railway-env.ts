import { config } from 'dotenv';
import path from 'path';

// Carregar as variáveis de ambiente necessárias
const envVars = {
  NODE_ENV: 'production',
  PORT: '3000',
  SUPABASE_URL: 'https://swgyebiyktipadhastph.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI3NDAzNDYsImV4cCI6MjA4ODMxNjM0Nn0.KP0E-z7KwSEITvQFIjvpxL0JYiI0KZIB8s2eLLHp1po',
  SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN3Z3llYml5a3RpcGFkaGFzdHBoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mjc0MDM0NiwiZXhwIjoyMDg4MzE2MzQ2fQ.hSzOr7tpPXdHbfqZbykMnGk7gjsGLhzyvmoRdU6kaDQ',
  GOOGLE_MAPS_API_KEY: 'AIzaSyD5sD_rvUlKOIhZq5OMVWBbPLSP3jQG9wE',
  JWT_SECRET: 'seu_jwt_secret_aqui_mude_em_producao'
};

// Exportar para Railway usar
export default envVars;
