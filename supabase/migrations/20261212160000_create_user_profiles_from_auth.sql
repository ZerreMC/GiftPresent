-- Keep the application profile in sync with Supabase Auth identity.
-- The auth.users row remains the source of truth for authentication and email.

CREATE OR REPLACE FUNCTION public.handle_auth_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    profile_display_name text;
BEGIN
    IF NEW.email IS NULL THEN
        RAISE EXCEPTION 'GiftPresent requires email-based Supabase Auth users';
    END IF;

    profile_display_name := COALESCE(
        NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'display_name'), ''),
        NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
        pg_catalog.split_part(NEW.email, '@', 1)
    );

    INSERT INTO public.user_profiles (
        id,
        display_name,
        email
    )
    VALUES (
        NEW.id,
        profile_display_name,
        NEW.email
    )
    ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_auth_user_profile()
    FROM PUBLIC, anon, authenticated, giftpresent_app;

DROP TRIGGER IF EXISTS on_auth_user_profile_created ON auth.users;

CREATE TRIGGER on_auth_user_profile_created
    AFTER INSERT OR UPDATE OF email ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_auth_user_profile();

-- Backfill profiles for Auth users that existed before this migration.
INSERT INTO public.user_profiles (id, display_name, email)
SELECT
    u.id,
    COALESCE(
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data ->> 'display_name'), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), ''),
        pg_catalog.split_part(u.email, '@', 1)
    ),
    u.email
FROM auth.users AS u
WHERE u.email IS NOT NULL
ON CONFLICT (id) DO NOTHING;
