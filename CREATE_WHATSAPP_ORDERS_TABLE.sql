-- Execute this SQL in Supabase Dashboard to create the orders table
-- URL: https://supabase.com/dashboard/project/swgyebiyktipadhastph/sql/new

CREATE TABLE IF NOT EXISTS whatsapp_orders (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  street TEXT NOT NULL,
  number TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  complement TEXT,
  payment_method TEXT NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  delivery_fee DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  coupon_code TEXT,
  status TEXT DEFAULT 'received',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_whatsapp_orders_phone ON whatsapp_orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_whatsapp_orders_status ON whatsapp_orders(status);
CREATE INDEX IF NOT EXISTS idx_whatsapp_orders_created_at ON whatsapp_orders(created_at DESC);

-- Enable RLS (Row Level Security) if needed
ALTER TABLE whatsapp_orders ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow service role unrestricted access
CREATE POLICY "Service role can manage orders" ON whatsapp_orders
  FOR ALL
  USING (true)
  WITH CHECK (true)
  TO service_role;
