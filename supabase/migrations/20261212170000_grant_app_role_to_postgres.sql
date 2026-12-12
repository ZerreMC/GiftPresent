-- Allow the local Supabase PostgreSQL connection role to assume the
-- restricted application role used by the FastAPI request transaction.
-- The application still switches to giftpresent_app with SET LOCAL ROLE;
-- this grant does not change the default role or grant BYPASSRLS to it.
GRANT giftpresent_app TO postgres;
