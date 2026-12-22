-- EcoReward Database Schema Migration
-- This script creates RLS policies, indexes, and EcoCommunity tables
-- Run this in Supabase SQL Editor after backing up your current schema

-- ============================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all existing tables (if they exist)
DO $$
DECLARE
    table_name text;
BEGIN
    FOR table_name IN 
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT LIKE 'pg_%'
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_name);
    END LOOP;
END $$;

-- ============================================================
-- ECOCOMMUNITY TABLES
-- ============================================================

-- Organizations table
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization members table
CREATE TABLE IF NOT EXISTS public.organization_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'moderator', 'member')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(organization_id, user_id)
);

-- Organization channels table
CREATE TABLE IF NOT EXISTS public.organization_channels (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    channel_type TEXT DEFAULT 'text' CHECK (channel_type IN ('text', 'voice', 'announcement')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization messages table
CREATE TABLE IF NOT EXISTS public.organization_messages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    channel_id UUID REFERENCES public.organization_channels(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Organization invites table
CREATE TABLE IF NOT EXISTS public.organization_invites (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    max_uses INTEGER DEFAULT 1,
    uses INTEGER DEFAULT 0,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================

-- Organizations indexes
CREATE INDEX IF NOT EXISTS idx_organizations_owner ON public.organizations(owner_id);
CREATE INDEX IF NOT EXISTS idx_organizations_created ON public.organizations(created_at DESC);

-- Organization members indexes
CREATE INDEX IF NOT EXISTS idx_org_members_org ON public.organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_members_user ON public.organization_members(user_id);
CREATE INDEX IF NOT EXISTS idx_org_members_role ON public.organization_members(role);

-- Organization channels indexes
CREATE INDEX IF NOT EXISTS idx_org_channels_org ON public.organization_channels(organization_id);

-- Organization messages indexes
CREATE INDEX IF NOT EXISTS idx_org_messages_channel ON public.organization_messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_org_messages_sender ON public.organization_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_org_messages_created ON public.organization_messages(created_at DESC);

-- Organization invites indexes
CREATE INDEX IF NOT EXISTS idx_org_invites_org ON public.organization_invites(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_invites_token ON public.organization_invites(token_hash);
CREATE INDEX IF NOT EXISTS idx_org_invites_expires ON public.organization_invites(expires_at);

-- ============================================================
-- RLS POLICIES FOR ECOCOMMUNITY TABLES
-- ============================================================

-- Organizations RLS
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Organizations are viewable by members"
    ON public.organizations FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members
            WHERE organization_members.organization_id = organizations.id
            AND organization_members.user_id = auth.uid()
        )
    );

CREATE POLICY "Owners can insert organizations"
    ON public.organizations FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update organizations"
    ON public.organizations FOR UPDATE
    USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete organizations"
    ON public.organizations FOR DELETE
    USING (auth.uid() = owner_id);

-- Organization members RLS
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members are viewable by organization members"
    ON public.organization_members FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om
            WHERE om.organization_id = organization_members.organization_id
            AND om.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view their own memberships"
    ON public.organization_members FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Owners can manage members"
    ON public.organization_members FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om
            WHERE om.organization_id = organization_members.organization_id
            AND om.user_id = auth.uid()
            AND om.role IN ('owner', 'admin')
        )
    );

-- Organization channels RLS
ALTER TABLE public.organization_channels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Channels are viewable by organization members"
    ON public.organization_channels FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members
            WHERE organization_members.organization_id = organization_channels.organization_id
            AND organization_members.user_id = auth.uid()
        )
    );

CREATE POLICY "Owners and admins can manage channels"
    ON public.organization_channels FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members
            WHERE organization_members.organization_id = organization_channels.organization_id
            AND organization_members.user_id = auth.uid()
            AND organization_members.role IN ('owner', 'admin')
        )
    );

-- Organization messages RLS
ALTER TABLE public.organization_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Messages are viewable by organization members"
    ON public.organization_messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om
            JOIN public.organization_channels oc ON oc.organization_id = om.organization_id
            WHERE oc.id = organization_messages.channel_id
            AND om.user_id = auth.uid()
        )
    );

CREATE POLICY "Members can send messages"
    ON public.organization_messages FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.organization_members om
            JOIN public.organization_channels oc ON oc.organization_id = om.organization_id
            WHERE oc.id = organization_messages.channel_id
            AND om.user_id = auth.uid()
        )
        AND auth.uid() = sender_id
    );

CREATE POLICY "Senders can update their own messages"
    ON public.organization_messages FOR UPDATE
    USING (auth.uid() = sender_id);

CREATE POLICY "Senders can delete their own messages"
    ON public.organization_messages FOR DELETE
    USING (auth.uid() = sender_id);

CREATE POLICY "Admins can delete any message"
    ON public.organization_messages FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members om
            JOIN public.organization_channels oc ON oc.organization_id = om.organization_id
            WHERE oc.id = organization_messages.channel_id
            AND om.user_id = auth.uid()
            AND om.role IN ('owner', 'admin', 'moderator')
        )
    );

-- Organization invites RLS
ALTER TABLE public.organization_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Invites are viewable by organization members"
    ON public.organization_invites FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members
            WHERE organization_members.organization_id = organization_invites.organization_id
            AND organization_members.user_id = auth.uid()
        )
    );

CREATE POLICY "Owners and admins can manage invites"
    ON public.organization_invites FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.organization_members
            WHERE organization_members.organization_id = organization_invites.organization_id
            AND organization_members.user_id = auth.uid()
            AND organization_members.role IN ('owner', 'admin')
        )
    );

-- ============================================================
-- FUNCTIONS FOR ORGANIZATION MANAGEMENT
-- ============================================================

-- Function to create organization and add owner as member
CREATE OR REPLACE FUNCTION public.create_organization(org_name TEXT, org_description TEXT)
RETURNS UUID AS $$
DECLARE
    new_org_id UUID;
BEGIN
    INSERT INTO public.organizations (name, description, owner_id)
    VALUES (org_name, org_description, auth.uid())
    RETURNING id INTO new_org_id;
    
    INSERT INTO public.organization_members (organization_id, user_id, role)
    VALUES (new_org_id, auth.uid(), 'owner');
    
    RETURN new_org_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to join organization via invite token
CREATE OR REPLACE FUNCTION public.join_organization_by_token(token TEXT)
RETURNS UUID AS $$
DECLARE
    invite_record RECORD;
    org_id UUID;
BEGIN
    SELECT * INTO invite_record
    FROM public.organization_invites
    WHERE token_hash = encode(sha256(token::bytea), 'hex')
    AND expires_at > NOW()
    AND uses < max_uses
    LIMIT 1;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid or expired invite token';
    END IF;
    
    -- Check if already a member
    IF EXISTS (
        SELECT 1 FROM public.organization_members
        WHERE organization_id = invite_record.organization_id
        AND user_id = auth.uid()
    ) THEN
        RETURN invite_record.organization_id;
    END IF;
    
    -- Add as member
    INSERT INTO public.organization_members (organization_id, user_id, role)
    VALUES (invite_record.organization_id, auth.uid(), 'member');
    
    -- Increment uses
    UPDATE public.organization_invites
    SET uses = uses + 1
    WHERE id = invite_record.id;
    
    RETURN invite_record.organization_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to auto-add owner when organization is created
CREATE OR REPLACE FUNCTION public.handle_new_organization()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.organization_members (organization_id, user_id, role)
    VALUES (NEW.id, NEW.owner_id, 'owner');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-create owner membership when organization is created
DROP TRIGGER IF EXISTS on_organization_created ON public.organizations;
CREATE TRIGGER on_organization_created
    AFTER INSERT ON public.organizations
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_organization();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_organizations_updated_at ON public.organizations;
CREATE TRIGGER update_organizations_updated_at
    BEFORE UPDATE ON public.organizations
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================
-- GRANT PERMISSIONS
-- ============================================================

-- Grant usage on schemas
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant select on tables for authenticated users
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;

-- Grant usage on sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant execute on functions
GRANT EXECUTE ON FUNCTION public.create_organization(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.join_organization_by_token(TEXT) TO authenticated;

-- ============================================================
-- CLEANUP EXPIRED INVITES (optional maintenance)
-- ============================================================

-- Function to clean up expired invites
CREATE OR REPLACE FUNCTION public.cleanup_expired_invites()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.organization_invites
    WHERE expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- COMPLETION MESSAGE
-- ============================================================

DO $$
BEGIN
    RAISE NOTICE 'EcoReward database schema migration completed successfully.';
    RAISE NOTICE 'RLS policies enabled for all tables.';
    RAISE NOTICE 'EcoCommunity tables created with security policies.';
    RAISE NOTICE 'Indexes created for performance optimization.';
END $$;
