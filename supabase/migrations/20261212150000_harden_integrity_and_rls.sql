-- ============================================================
-- 1. Fix CHECK constraints that currently allow invalid values.
-- ============================================================

ALTER TABLE public.person_preference_categories
    DROP CONSTRAINT preference_categories_weight_valid,
    ADD CONSTRAINT preference_categories_weight_valid
        CHECK (
            (preference_type = 'PREFER' AND weight IS NOT NULL AND weight BETWEEN 1 AND 5)
            OR
            (preference_type = 'EXCLUDE' AND weight IS NULL)
        );

ALTER TABLE public.gift_list_items
    DROP CONSTRAINT gift_list_items_product_or_name,
    ADD CONSTRAINT gift_list_items_product_or_name
        CHECK (
            product_id IS NOT NULL
            OR (custom_name IS NOT NULL AND BTRIM(custom_name) <> '')
        );

-- ============================================================
-- 2. Create a non-login role for the FastAPI database session.
-- The actual LOGIN role and its password are provisioned separately.
-- ============================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_catalog.pg_roles
        WHERE rolname = 'giftpresent_app'
    ) THEN
        EXECUTE 'CREATE ROLE giftpresent_app NOLOGIN NOINHERIT NOBYPASSRLS';
    END IF;
END
$$;

ALTER ROLE giftpresent_app NOLOGIN NOINHERIT NOBYPASSRLS;

GRANT USAGE ON SCHEMA public, auth TO giftpresent_app;
GRANT EXECUTE ON FUNCTION auth.uid() TO giftpresent_app;

-- Objects created later by the migration owner must not become public
-- through broad default privileges. New tables still need explicit grants
-- and RLS policies for giftpresent_app in their own migrations.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
    REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
    REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
    REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated;

-- The frontend uses FastAPI for data access. Do not grant the Supabase
-- Data API roles direct access to application tables.
REVOKE ALL PRIVILEGES ON TABLE
    public.user_profiles,
    public.people,
    public.person_preferences,
    public.person_interests,
    public.person_preference_categories,
    public.person_preference_brands,
    public.gift_lists,
    public.gift_list_items,
    public.interests,
    public.categories,
    public.brands,
    public.products
FROM PUBLIC, anon, authenticated, giftpresent_app;

GRANT SELECT, INSERT, UPDATE ON TABLE public.user_profiles
    TO giftpresent_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.people,
    public.person_preferences,
    public.person_interests,
    public.person_preference_categories,
    public.person_preference_brands,
    public.gift_lists,
    public.gift_list_items
TO giftpresent_app;

GRANT SELECT ON TABLE
    public.interests,
    public.categories,
    public.brands,
    public.products
TO giftpresent_app;

-- ============================================================
-- 3. Enable and FORCE RLS on every application table.
-- FORCE also subjects the table owner to policies; superusers and roles
-- with BYPASSRLS still bypass RLS, which is why the backend role above
-- must remain a non-owner and NOBYPASSRLS.
-- ============================================================

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.people ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.people FORCE ROW LEVEL SECURITY;
ALTER TABLE public.person_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.person_preferences FORCE ROW LEVEL SECURITY;
ALTER TABLE public.person_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.person_interests FORCE ROW LEVEL SECURITY;
ALTER TABLE public.person_preference_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.person_preference_categories FORCE ROW LEVEL SECURITY;
ALTER TABLE public.person_preference_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.person_preference_brands FORCE ROW LEVEL SECURITY;
ALTER TABLE public.gift_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_lists FORCE ROW LEVEL SECURITY;
ALTER TABLE public.gift_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_list_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests FORCE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories FORCE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands FORCE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products FORCE ROW LEVEL SECURITY;

-- All private-table policies are scoped to the dedicated backend role.
-- auth.uid() reads the subject claim set by FastAPI after JWT validation.

CREATE POLICY user_profiles_owner_access
    ON public.user_profiles
    FOR ALL TO giftpresent_app
    USING (id = (SELECT auth.uid()))
    WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY people_owner_access
    ON public.people
    FOR ALL TO giftpresent_app
    USING (owner_id = (SELECT auth.uid()))
    WITH CHECK (owner_id = (SELECT auth.uid()));

CREATE POLICY person_preferences_owner_access
    ON public.person_preferences
    FOR ALL TO giftpresent_app
    USING (
        EXISTS (
            SELECT 1
            FROM public.people AS p
            WHERE p.id = person_id
              AND p.owner_id = (SELECT auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.people AS p
            WHERE p.id = person_id
              AND p.owner_id = (SELECT auth.uid())
        )
    );

CREATE POLICY person_interests_owner_access
    ON public.person_interests
    FOR ALL TO giftpresent_app
    USING (
        EXISTS (
            SELECT 1
            FROM public.people AS p
            WHERE p.id = person_id
              AND p.owner_id = (SELECT auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.people AS p
            WHERE p.id = person_id
              AND p.owner_id = (SELECT auth.uid())
        )
    );

CREATE POLICY person_preference_categories_owner_access
    ON public.person_preference_categories
    FOR ALL TO giftpresent_app
    USING (
        EXISTS (
            SELECT 1
            FROM public.person_preferences AS pp
            JOIN public.people AS p ON p.id = pp.person_id
            WHERE pp.id = person_preference_id
              AND p.owner_id = (SELECT auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.person_preferences AS pp
            JOIN public.people AS p ON p.id = pp.person_id
            WHERE pp.id = person_preference_id
              AND p.owner_id = (SELECT auth.uid())
        )
    );

CREATE POLICY person_preference_brands_owner_access
    ON public.person_preference_brands
    FOR ALL TO giftpresent_app
    USING (
        EXISTS (
            SELECT 1
            FROM public.person_preferences AS pp
            JOIN public.people AS p ON p.id = pp.person_id
            WHERE pp.id = person_preference_id
              AND p.owner_id = (SELECT auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.person_preferences AS pp
            JOIN public.people AS p ON p.id = pp.person_id
            WHERE pp.id = person_preference_id
              AND p.owner_id = (SELECT auth.uid())
        )
    );

CREATE POLICY gift_lists_owner_access
    ON public.gift_lists
    FOR ALL TO giftpresent_app
    USING (
        EXISTS (
            SELECT 1
            FROM public.people AS p
            WHERE p.id = person_id
              AND p.owner_id = (SELECT auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.people AS p
            WHERE p.id = person_id
              AND p.owner_id = (SELECT auth.uid())
        )
    );

CREATE POLICY gift_list_items_owner_access
    ON public.gift_list_items
    FOR ALL TO giftpresent_app
    USING (
        EXISTS (
            SELECT 1
            FROM public.gift_lists AS gl
            JOIN public.people AS p ON p.id = gl.person_id
            WHERE gl.id = gift_list_id
              AND p.owner_id = (SELECT auth.uid())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1
            FROM public.gift_lists AS gl
            JOIN public.people AS p ON p.id = gl.person_id
            WHERE gl.id = gift_list_id
              AND p.owner_id = (SELECT auth.uid())
        )
    );

-- Global catalog: backend may read it, but cannot mutate it at runtime.
CREATE POLICY interests_read_access
    ON public.interests
    FOR SELECT TO giftpresent_app
    USING (true);

CREATE POLICY categories_read_access
    ON public.categories
    FOR SELECT TO giftpresent_app
    USING (true);

CREATE POLICY brands_read_access
    ON public.brands
    FOR SELECT TO giftpresent_app
    USING (true);

CREATE POLICY products_read_access
    ON public.products
    FOR SELECT TO giftpresent_app
    USING (true);

-- ============================================================
-- 4. Keep updated_at accurate on mutable entities.
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at()
    FROM PUBLIC, anon, authenticated, giftpresent_app;

CREATE TRIGGER user_profiles_set_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER people_set_updated_at
    BEFORE UPDATE ON public.people
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER person_preferences_set_updated_at
    BEFORE UPDATE ON public.person_preferences
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER products_set_updated_at
    BEFORE UPDATE ON public.products
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER gift_lists_set_updated_at
    BEFORE UPDATE ON public.gift_lists
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
