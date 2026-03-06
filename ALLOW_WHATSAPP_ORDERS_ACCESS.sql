-- Disable RLS on whatsapp_orders table to allow service role access
ALTER TABLE whatsapp_orders DISABLE ROW LEVEL SECURITY;

-- Or if you want to keep RLS enabled, run these policies instead:
-- ALTER TABLE whatsapp_orders ENABLE ROW LEVEL SECURITY;
-- 
-- DROP POLICY IF EXISTS "service_role_access" ON whatsapp_orders;
-- CREATE POLICY "service_role_access" ON whatsapp_orders
--   FOR ALL TO service_role
--   USING (true) WITH CHECK (true);
