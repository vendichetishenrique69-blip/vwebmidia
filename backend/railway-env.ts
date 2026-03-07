// Railway environment variables — set these in the Railway dashboard, NOT here.
// This file serves as documentation of required env vars.

const envVars = {
  NODE_ENV: 'production',
  PORT: '3000',
  SUPABASE_URL: process.env.SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || '',
  JWT_SECRET: process.env.JWT_SECRET || ''
};

export default envVars;
