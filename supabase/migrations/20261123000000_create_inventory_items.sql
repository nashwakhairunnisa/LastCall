-- ==============================================================================
-- LastCall — Phase 7 Database Schema & Row Level Security (RLS)
-- Table: inventory_items
-- ==============================================================================

-- 1. Create table
CREATE TABLE IF NOT EXISTS public.inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    expiration_date DATE NOT NULL,
    opened_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Indexes for fast user queries and expiration sorting
CREATE INDEX IF NOT EXISTS idx_inventory_items_user_id 
    ON public.inventory_items(user_id);

CREATE INDEX IF NOT EXISTS idx_inventory_items_user_expiry 
    ON public.inventory_items(user_id, expiration_date ASC);

CREATE INDEX IF NOT EXISTS idx_inventory_items_user_category 
    ON public.inventory_items(user_id, category);

-- 3. Enable Row Level Security (RLS)
-- Crucial: Zero trust. Users can NEVER access rows where user_id != auth.uid()
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;

-- 4. Table Privileges for authenticated role
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.inventory_items TO authenticated;

-- 5. RLS Policies
-- SELECT: Users can only view their own items
CREATE POLICY "Users can view own items"
    ON public.inventory_items
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

-- INSERT: Users can only insert items assigned to their own user_id
CREATE POLICY "Users can insert own items"
    ON public.inventory_items
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can only update their own items
CREATE POLICY "Users can update own items"
    ON public.inventory_items
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can only delete their own items
CREATE POLICY "Users can delete own items"
    ON public.inventory_items
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- 6. Automatically maintain updated_at column
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_inventory_items_updated_at ON public.inventory_items;

CREATE TRIGGER trigger_inventory_items_updated_at
    BEFORE UPDATE ON public.inventory_items
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 7. Enable Realtime broadcasting for cross-device updates (optional/if enabled in project)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.inventory_items;
    END IF;
END $$;
