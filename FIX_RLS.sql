#!/bin/bash
# Execute this in Supabase SQL Editor

# 1. First, disable RLS temporarily for debugging
ALTER TABLE whatsapp_orders DISABLE ROW LEVEL SECURITY;

-- 2. Test if table exists and is accessible
SELECT COUNT(*) as order_count FROM whatsapp_orders;

-- 3. If you want RLS enabled with service_role access:
-- ALTER TABLE whatsapp_orders ENABLE ROW LEVEL SECURITY;
-- 
-- DROP POLICY IF EXISTS "allow_service_role" ON whatsapp_orders;
-- CREATE POLICY "allow_service_role" ON whatsapp_orders
--   FOR ALL
--   TO service_role
--   USING (true)
--   WITH CHECK (true);
