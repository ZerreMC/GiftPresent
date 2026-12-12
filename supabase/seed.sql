-- GiftPresent demo seed
-- Source: giftpresent.demo.json
--
-- Loaded by `supabase db reset` after all migrations (configured in config.jsonc).
-- Intended for LOCAL DEVELOPMENT only. The demo Auth user is created with
-- password `demo1234`; never use this seed or credential in production.
--
-- Source-to-schema compatibility:
--   * The JSON uses relationship `FRIEND`; the current enum uses `FRIENDS`.
--     The seed maps FRIEND -> FRIENDS without changing the source document/schema.
--   * The JSON omits person_preference_categories.weight. The current schema
--     requires a weight between 1 and 5 for PREFER; a neutral value of 3 is
--     assigned to those rows. EXCLUDE rows keep weight NULL.
--   * The JSON contains no gift_lists or gift_list_items, so these tables
--     are intentionally not populated.
--
-- Idempotent for the fixed demo identifiers: rows are inserted or refreshed
-- by their primary keys. All statements run in one transaction.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. Supabase Auth identity
-- The auth.users trigger creates/updates public.user_profiles automatically.
-- ---------------------------------------------------------------------------

INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token,
    email_change_token_new, email_change
)
VALUES (
    '00000000-0000-0000-0000-000000000000'::uuid,
    'f814114a-44d4-5640-badb-1fc488008777'::uuid,
    'authenticated',
    'authenticated',
    'demo@example.com',
    crypt('demo1234', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"display_name":"Demo"}'::jsonb,
    now(), now(), '', '', '', ''
)
ON CONFLICT (id) DO UPDATE
SET
    email = EXCLUDED.email,
    encrypted_password = EXCLUDED.encrypted_password,
    email_confirmed_at = COALESCE(auth.users.email_confirmed_at, EXCLUDED.email_confirmed_at),
    raw_app_meta_data = EXCLUDED.raw_app_meta_data,
    raw_user_meta_data = EXCLUDED.raw_user_meta_data;

-- Explicit upsert also covers installations where the Auth profile trigger
-- did not run for an already-existing auth.users row.
INSERT INTO public.user_profiles (id, display_name, email)
VALUES (
    'f814114a-44d4-5640-badb-1fc488008777'::uuid,
    'Demo',
    'demo@example.com'
)
ON CONFLICT (id) DO UPDATE
SET display_name = EXCLUDED.display_name, email = EXCLUDED.email;

-- ---------------------------------------------------------------------------
-- 2. Global catalogs
-- ---------------------------------------------------------------------------

INSERT INTO public.categories (id, parent_id, name, description)
VALUES
    ('cf46c88d-f0c9-516b-a2da-5818caebc0b6'::uuid, NULL::uuid, 'Tecnología', NULL::text),
    ('14089774-f1f6-5618-b540-ed94de28ce04'::uuid, NULL::uuid, 'Fotografía', NULL::text),
    ('94247ceb-e48b-5fa8-baf7-20ec75a7b491'::uuid, NULL::uuid, 'Deporte', NULL::text),
    ('71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, NULL::uuid, 'Senderismo', NULL::text),
    ('ecfb6c89-c470-54b0-92af-529653553784'::uuid, NULL::uuid, 'Hogar', NULL::text),
    ('e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, NULL::uuid, 'Café', NULL::text),
    ('53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, NULL::uuid, 'Cocina', NULL::text),
    ('7dbb9694-1624-57c0-8f6d-38c62a0a804f'::uuid, NULL::uuid, 'Ocio', NULL::text),
    ('1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, NULL::uuid, 'Lectura', NULL::text),
    ('3eb9b4d7-369d-5578-b670-131335f13783'::uuid, NULL::uuid, 'Juegos de mesa', NULL::text),
    ('aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, NULL::uuid, 'Música', NULL::text),
    ('2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, NULL::uuid, 'Videojuegos', NULL::text),
    ('440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, NULL::uuid, 'Yoga', NULL::text),
    ('9aa93950-f79d-52b0-bbae-0833e44b2fc6'::uuid, NULL::uuid, 'Creatividad', NULL::text),
    ('00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, NULL::uuid, 'Dibujo', NULL::text),
    ('9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, NULL::uuid, 'Jardinería', NULL::text),
    ('94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, NULL::uuid, 'Costura', NULL::text)
ON CONFLICT (id) DO UPDATE
SET parent_id = EXCLUDED.parent_id,
    name = EXCLUDED.name,
    description = EXCLUDED.description;

UPDATE public.categories AS category
SET parent_id = source.parent_id
FROM (
    VALUES
        ('cf46c88d-f0c9-516b-a2da-5818caebc0b6'::uuid, NULL::uuid),
        ('14089774-f1f6-5618-b540-ed94de28ce04'::uuid, 'cf46c88d-f0c9-516b-a2da-5818caebc0b6'::uuid),
        ('94247ceb-e48b-5fa8-baf7-20ec75a7b491'::uuid, NULL::uuid),
        ('71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, '94247ceb-e48b-5fa8-baf7-20ec75a7b491'::uuid),
        ('ecfb6c89-c470-54b0-92af-529653553784'::uuid, NULL::uuid),
        ('e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'ecfb6c89-c470-54b0-92af-529653553784'::uuid),
        ('53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, 'ecfb6c89-c470-54b0-92af-529653553784'::uuid),
        ('7dbb9694-1624-57c0-8f6d-38c62a0a804f'::uuid, NULL::uuid),
        ('1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, '7dbb9694-1624-57c0-8f6d-38c62a0a804f'::uuid),
        ('3eb9b4d7-369d-5578-b670-131335f13783'::uuid, '7dbb9694-1624-57c0-8f6d-38c62a0a804f'::uuid),
        ('aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, 'cf46c88d-f0c9-516b-a2da-5818caebc0b6'::uuid),
        ('2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'cf46c88d-f0c9-516b-a2da-5818caebc0b6'::uuid),
        ('440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, '94247ceb-e48b-5fa8-baf7-20ec75a7b491'::uuid),
        ('9aa93950-f79d-52b0-bbae-0833e44b2fc6'::uuid, NULL::uuid),
        ('00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, '9aa93950-f79d-52b0-bbae-0833e44b2fc6'::uuid),
        ('9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, 'ecfb6c89-c470-54b0-92af-529653553784'::uuid),
        ('94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, '9aa93950-f79d-52b0-bbae-0833e44b2fc6'::uuid)
) AS source(id, parent_id)
WHERE category.id = source.id;

INSERT INTO public.brands (id, name, website)
VALUES
    ('224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'Lumen', NULL),
    ('b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'Cumbre', NULL),
    ('aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'Tueste', NULL),
    ('7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'Fogón', NULL),
    ('c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'Tinta', NULL),
    ('0b52408b-8330-50c0-b62b-827a77c063a3'::uuid, 'Dados', NULL),
    ('281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'Pulso', NULL),
    ('d6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'Nexo', NULL),
    ('a3554438-0425-5644-8384-bf734994f317'::uuid, 'Calma', NULL),
    ('720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'Trazo', NULL),
    ('c585ad51-dc77-508f-a3f2-87b709f6f275'::uuid, 'Brote', NULL),
    ('dc5fc521-fb65-581b-8530-63565e787e07'::uuid, 'Hebra', NULL)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name, website = EXCLUDED.website;

INSERT INTO public.interests (id, name, description)
VALUES
    ('9e46f9c2-2fcd-5df6-9a8b-615c26cd64bb'::uuid, 'Fotografía', NULL),
    ('8bcbe6ce-e09f-5db4-a24c-7ff1fb368d13'::uuid, 'Viajes', NULL),
    ('a51563ea-1b8a-5975-ab25-c8e805e1f071'::uuid, 'Senderismo', NULL),
    ('bc935a69-486e-5761-80b1-fa5078276c00'::uuid, 'Naturaleza', NULL),
    ('e8bd6e3c-4fea-5ea3-8b1e-9344e371bf4c'::uuid, 'Café', NULL),
    ('bd9bf664-9e51-5877-8b47-837b2c480483'::uuid, 'Barismo', NULL),
    ('1fb5909a-7e07-5e4f-9046-812f3c83a271'::uuid, 'Cocina', NULL),
    ('b5f362d3-e54d-5712-b8ec-cc4f14631fdf'::uuid, 'Repostería', NULL),
    ('627753ab-c15b-5dc1-9206-be3166f84a48'::uuid, 'Lectura', NULL),
    ('5c2fa103-7d44-5f8c-b9aa-fdd8a31527f1'::uuid, 'Literatura fantástica', NULL),
    ('1b557f1a-92e3-5366-89dc-16682f262a33'::uuid, 'Juegos de mesa', NULL),
    ('ecde8ed0-eaa1-5fb2-93fb-95b31a44d309'::uuid, 'Estrategia', NULL),
    ('78dddfc7-907e-520c-bc7d-86f66c447e6d'::uuid, 'Música', NULL),
    ('10d4f95a-49c3-571b-a205-dd9884c33149'::uuid, 'Producción musical', NULL),
    ('99d202ff-7965-5753-89b0-90e9ac3600a8'::uuid, 'Videojuegos', NULL),
    ('f0dfcf2a-8e2f-5d0f-b2e1-b8274cc2c77e'::uuid, 'Simulación', NULL),
    ('26229593-db68-55f6-9c31-730ec50d4171'::uuid, 'Yoga', NULL),
    ('8ff5f147-0838-5951-89e5-8f70d0ed5f88'::uuid, 'Meditación', NULL),
    ('7e69efbf-d60c-5ab8-a013-4721ef973217'::uuid, 'Dibujo', NULL),
    ('fe0769d4-06a2-5d88-a0cf-c875b7134a1e'::uuid, 'Acuarela', NULL),
    ('32d75809-b325-5472-ad9a-4638f374597a'::uuid, 'Jardinería', NULL),
    ('4173e59c-a955-5f3a-ad0b-acb7b5721bec'::uuid, 'Plantas de interior', NULL),
    ('92d5042b-8d40-54fa-a25b-294d2a75f4e0'::uuid, 'Costura', NULL),
    ('8b32282e-fbef-5935-be45-a111267bd7e7'::uuid, 'Bordado', NULL)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name, description = EXCLUDED.description;

-- ---------------------------------------------------------------------------
-- 3. Product catalog
-- ---------------------------------------------------------------------------

INSERT INTO public.products (
    id, category_id, brand_id, name, description, price, currency,
    product_url, image_url, is_available
)
VALUES
    ('0e026c3c-60a6-5ec8-b050-19169fa73f8e'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, NULL::uuid, 'Kit de limpieza', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('0585e4a0-47a2-5d93-9060-6b3933e46693'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'Correa de cámara', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('68808ca7-7ef0-5307-a143-9b172b235561'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'Trípode compacto', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('418e7cc7-a102-5edf-889e-55eda644ad24'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'Mochila fotográfica', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('32a35d80-225b-5ad3-9fcc-f4a8c316b93b'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'Flash portátil', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('24c9c97f-38b6-531d-8f88-fa441c4be698'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'Cámara instantánea', NULL, 109, 'EUR', NULL, NULL, TRUE),
    ('4f2191ce-9611-5464-b214-8c679f2fa2d2'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, NULL::uuid, 'Brújula', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('d3f3828e-3748-53ee-97ad-95e60e11f5ed'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, 'b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'Cantimplora', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('30a783d8-ed24-5110-a1eb-d5104cdb3d71'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, 'b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'Frontal recargable', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('4abfc40e-31bc-5e87-bfdd-43f01f517727'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, 'b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'Bastones plegables', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('fb4d2f98-3b2f-53d2-bd38-3cd5e00f1cf3'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, 'b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'Mochila de ruta', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('ee65c788-a8a1-5208-835f-36673775b76b'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, 'b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'Botas de montaña', NULL, 109, 'EUR', NULL, NULL, FALSE),
    ('513098d4-39b4-56d9-bd82-9100d7a358d3'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, NULL::uuid, 'Cuchara medidora', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('4ea6e123-655a-58da-9fb1-321d3cdf4679'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'Café de origen', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('41cd7c8f-f867-5a88-ab03-ab783bd761c7'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'Espumador', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('0b2acf0d-eaa0-5d26-9f2e-2b0eb35ae60f'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'Cafetera italiana', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('803b85f7-4f94-543b-87bc-dca97b17febc'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'Molinillo manual', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('290931d8-e9f1-5ea0-8fb7-71e4dfabcec5'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'Cafetera espresso', NULL, 109, 'EUR', NULL, NULL, TRUE),
    ('eb93d387-97f5-5d7d-accd-6ab74aa3fa85'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, NULL::uuid, 'Espátula', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('cac14dae-ae32-57cd-8b38-8b0aafd4b015'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, '7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'Molde de silicona', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('5ee4512d-d355-5eb4-86f0-270f8e33dae6'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, '7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'Báscula digital', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('8ca785be-4022-5e50-94e9-d410ff8c477f'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, '7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'Soplete de cocina', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('d2174b28-d4c6-5a80-98ee-3fa021c08372'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, '7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'Set de cuchillos', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('da422938-1300-5de3-a6d4-8d5d7bd139a5'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, '7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'Batidora de varillas', NULL, 109, 'EUR', NULL, NULL, FALSE),
    ('3cd951cd-8617-525a-b1b5-2c92116f09db'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, NULL::uuid, 'Marcapáginas', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('6f891dd5-4c31-5716-9688-81c215558573'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, 'c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'Novela de fantasía', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('c76bd3bc-dbd9-58a8-82ba-a3a3011d8055'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, 'c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'Luz de lectura', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('8c5562d8-bbc8-5161-bb7c-45da0de829f0'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, 'c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'Estuche de trilogía', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('191d047e-9f48-5fa9-82a8-271430b99c50'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, 'c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'Atril de madera', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('ac61b297-7f1d-565d-874c-752f039beb0d'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, 'c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'Lector electrónico', NULL, 109, 'EUR', NULL, NULL, TRUE),
    ('1e3c6f85-7b06-59c5-b5e5-7b504bfc2450'::uuid, '3eb9b4d7-369d-5578-b670-131335f13783'::uuid, NULL::uuid, 'Bolsa de dados', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('b6fcc301-e5b3-54f6-b852-7cf3cd095116'::uuid, '3eb9b4d7-369d-5578-b670-131335f13783'::uuid, '0b52408b-8330-50c0-b62b-827a77c063a3'::uuid, 'Baraja de viaje', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('022f3e69-6a3e-57f6-b0ca-f8b67f263cae'::uuid, '3eb9b4d7-369d-5578-b670-131335f13783'::uuid, '0b52408b-8330-50c0-b62b-827a77c063a3'::uuid, 'Juego cooperativo', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('f108e38a-b50f-5b21-a9ac-3f5ea959e88c'::uuid, '3eb9b4d7-369d-5578-b670-131335f13783'::uuid, '0b52408b-8330-50c0-b62b-827a77c063a3'::uuid, 'Juego de exploración', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('097cc919-ce59-57bb-9097-427d037b0a7a'::uuid, '3eb9b4d7-369d-5578-b670-131335f13783'::uuid, '0b52408b-8330-50c0-b62b-827a77c063a3'::uuid, 'Ajedrez de madera', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('6a919d4d-6e80-5cf4-b7af-5e2ea982875c'::uuid, '3eb9b4d7-369d-5578-b670-131335f13783'::uuid, '0b52408b-8330-50c0-b62b-827a77c063a3'::uuid, 'Juego de campaña', NULL, 109, 'EUR', NULL, NULL, FALSE),
    ('ac3409a0-d761-586b-a169-4d583eb4273d'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, NULL::uuid, 'Púas de guitarra', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('d8b73df5-13f2-582d-8c14-bfb7a7fed9de'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, '281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'Soporte de auriculares', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('7d71bb1d-ade7-55fa-af55-98248bf5fab5'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, '281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'Auriculares de botón', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('5502d7f2-46ce-5490-b36f-a611337dd772'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, '281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'Altavoz compacto', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('95db3ac2-bcf3-57d2-bfac-168ce6d3272d'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, '281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'Teclado MIDI', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('b1444b9b-4404-50a9-ab8c-66579887388e'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, '281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'Micrófono USB', NULL, 109, 'EUR', NULL, NULL, TRUE),
    ('c23f54e6-c48d-57c5-a393-25315ab982c5'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, NULL::uuid, 'Grips de mando', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('a5b92345-f88a-5f55-9825-0226fdce0aee'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'Alfombrilla', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('d7bb374c-eb65-506d-9acd-98ddb7fa85e2'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'Ratón óptico', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('550c54aa-87fb-5640-bd55-dc304940428d'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'Mando inalámbrico', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('a8e7604f-bf46-5d8c-9070-09327df7662f'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'Teclado mecánico', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('2e0db9e2-c539-55b4-8647-a8484eae4974'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'Volante de carreras', NULL, 109, 'EUR', NULL, NULL, FALSE),
    ('b446a3d2-f4c4-571c-9412-0e4fd54bad56'::uuid, '440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, NULL::uuid, 'Cinta de yoga', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('fd17e3e3-e29e-5a12-a2de-d2f81786165f'::uuid, '440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, 'a3554438-0425-5644-8384-bf734994f317'::uuid, 'Bloques de corcho', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('c8bff0a8-792f-5617-b83c-487388f2aabf'::uuid, '440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, 'a3554438-0425-5644-8384-bf734994f317'::uuid, 'Cojín de meditación', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('2def8556-a77b-5437-93e3-8d65594eb147'::uuid, '440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, 'a3554438-0425-5644-8384-bf734994f317'::uuid, 'Esterilla', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('8d1f812f-c68c-57c1-bec8-8e56b7649a14'::uuid, '440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, 'a3554438-0425-5644-8384-bf734994f317'::uuid, 'Bolster de algodón', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('6faf9096-5f31-555d-a65e-242513c3c7d6'::uuid, '440f2b46-821f-5954-b8e2-78313c17ae38'::uuid, 'a3554438-0425-5644-8384-bf734994f317'::uuid, 'Banco de meditación', NULL, 109, 'EUR', NULL, NULL, TRUE),
    ('74fa42a1-ef7b-5639-a32f-6ee2e3c52e6f'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, NULL::uuid, 'Lápices de grafito', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('11f756a7-c21e-58d0-aecc-03b5ee27cace'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, '720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'Cuaderno de bocetos', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('1d903c29-dd3c-584a-9bcf-26296fd3dd3c'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, '720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'Pinceles de viaje', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('508e7850-ad2b-5c39-af94-a7057692ed49'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, '720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'Caja de acuarelas', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('267704d9-57a4-560e-9c23-495cf5420bdd'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, '720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'Caballete', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('e6ad8bac-d3fa-513e-9c85-2e4a778926f7'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, '720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'Tableta gráfica', NULL, 109, 'EUR', NULL, NULL, FALSE),
    ('28e94816-469e-5e63-8a3a-f4a93777e569'::uuid, '9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, NULL::uuid, 'Semillas aromáticas', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('59ad8769-80fe-5779-a432-a00f9cae6af4'::uuid, '9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, 'c585ad51-dc77-508f-a3f2-87b709f6f275'::uuid, 'Maceta de barro', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('7f880787-8d80-5216-83ae-48c58692e398'::uuid, '9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, 'c585ad51-dc77-508f-a3f2-87b709f6f275'::uuid, 'Tijeras de poda', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('5a53f334-9ba1-5ea1-9ad2-bf454fff2312'::uuid, '9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, 'c585ad51-dc77-508f-a3f2-87b709f6f275'::uuid, 'Kit de terrario', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('5745ef01-a037-52b0-9a5f-6ceb44d9ae6b'::uuid, '9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, 'c585ad51-dc77-508f-a3f2-87b709f6f275'::uuid, 'Huerto de balcón', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('cd03d613-e005-5978-ab72-7b035d98709a'::uuid, '9af6a50d-45fd-565a-958c-bf5ea68c6f7c'::uuid, 'c585ad51-dc77-508f-a3f2-87b709f6f275'::uuid, 'Sistema de riego', NULL, 109, 'EUR', NULL, NULL, TRUE),
    ('6f87828b-0a12-5ddd-aa27-1e8047200fe1'::uuid, '94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, NULL::uuid, 'Hilos de colores', NULL, 6, 'EUR', NULL, NULL, TRUE),
    ('ee4ef0ec-c877-57a8-b94c-929e03c41087'::uuid, '94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, 'dc5fc521-fb65-581b-8530-63565e787e07'::uuid, 'Bastidor', NULL, 14.95, 'EUR', NULL, NULL, TRUE),
    ('97b14522-0556-5161-aea3-6e54f03e4006'::uuid, '94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, 'dc5fc521-fb65-581b-8530-63565e787e07'::uuid, 'Kit de bordado', NULL, 24.5, 'EUR', NULL, NULL, TRUE),
    ('58441436-4549-5696-8ea6-329e9fd4ed50'::uuid, '94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, 'dc5fc521-fb65-581b-8530-63565e787e07'::uuid, 'Tijeras de sastre', NULL, 39.99, 'EUR', NULL, NULL, TRUE),
    ('331ef88e-3b57-5eac-86ba-d5d37b1321af'::uuid, '94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, 'dc5fc521-fb65-581b-8530-63565e787e07'::uuid, 'Maletín de costura', NULL, 59, 'EUR', NULL, NULL, TRUE),
    ('f5b7aa54-f8ab-52a5-a941-39b92c6ebee5'::uuid, '94cfbc9c-ccc7-5b8d-9787-d88401d52405'::uuid, 'dc5fc521-fb65-581b-8530-63565e787e07'::uuid, 'Máquina de coser', NULL, 109, 'EUR', NULL, NULL, FALSE)
ON CONFLICT (id) DO UPDATE
SET category_id = EXCLUDED.category_id,
    brand_id = EXCLUDED.brand_id,
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    currency = EXCLUDED.currency,
    product_url = EXCLUDED.product_url,
    image_url = EXCLUDED.image_url,
    is_available = EXCLUDED.is_available;

-- ---------------------------------------------------------------------------
-- 4. People and preferences
-- ---------------------------------------------------------------------------

INSERT INTO public.people (
    id, owner_id, name, surname, nickname, relationship, birthday, description,
    height_cm, weight_kg, clothing_size, shoe_size, ring_size
)
VALUES
    ('9bb859ee-693e-5fc3-9543-436996ca8c4d'::uuid, 'f814114a-44d4-5640-badb-1fc488008777'::uuid, 'Laura', NULL, NULL, 'FRIENDS'::public.person_relationship, '1990-01-15', NULL, NULL, NULL, NULL, NULL, NULL),
    ('98d86ed9-2642-5172-a4ef-ee47e604cc2a'::uuid, 'f814114a-44d4-5640-badb-1fc488008777'::uuid, 'Marc', NULL, NULL, 'FAMILY'::public.person_relationship, '1991-02-15', NULL, NULL, NULL, NULL, NULL, NULL),
    ('53434409-e93a-52f0-9893-7f520ab5d9f7'::uuid, 'f814114a-44d4-5640-badb-1fc488008777'::uuid, 'Nora', NULL, NULL, 'RELATIONSHIP'::public.person_relationship, '1992-03-15', NULL, NULL, NULL, NULL, NULL, NULL),
    ('f47a8bca-de02-5a40-b778-34f0c83def66'::uuid, 'f814114a-44d4-5640-badb-1fc488008777'::uuid, 'Pau', NULL, NULL, 'ACQUAINTANCE'::public.person_relationship, '1993-04-15', NULL, NULL, NULL, NULL, NULL, NULL),
    ('9b38ff11-2e65-5dcc-aead-059d8d75be37'::uuid, 'f814114a-44d4-5640-badb-1fc488008777'::uuid, 'Inés', NULL, NULL, 'FRIENDS'::public.person_relationship, '1994-05-15', NULL, NULL, NULL, NULL, NULL, NULL)
ON CONFLICT (id) DO UPDATE
SET owner_id = EXCLUDED.owner_id,
    name = EXCLUDED.name,
    surname = EXCLUDED.surname,
    nickname = EXCLUDED.nickname,
    relationship = EXCLUDED.relationship,
    birthday = EXCLUDED.birthday,
    description = EXCLUDED.description,
    height_cm = EXCLUDED.height_cm,
    weight_kg = EXCLUDED.weight_kg,
    clothing_size = EXCLUDED.clothing_size,
    shoe_size = EXCLUDED.shoe_size,
    ring_size = EXCLUDED.ring_size;

INSERT INTO public.person_preferences (
    id, person_id, budget_min, budget_max, currency,
    additional_notes, recommendation_enabled
)
VALUES
    ('edb5f0f6-2d87-5524-8b67-90d1bd4920bc'::uuid, '9bb859ee-693e-5fc3-9543-436996ca8c4d'::uuid, 10, 60, 'EUR', 'Viaja con poco equipaje. Prefiere accesorios compactos.', TRUE),
    ('7fd82f0d-ccc4-5b79-b1f6-0d4aa06b3a17'::uuid, '98d86ed9-2642-5172-a4ef-ee47e604cc2a'::uuid, 5, 45, 'EUR', 'Prepara café a mano y hace pan los domingos.', TRUE),
    ('10e99bda-c5b9-55e2-b1eb-26aeedaf9d9c'::uuid, '53434409-e93a-52f0-9893-7f520ab5d9f7'::uuid, 10, 80, 'EUR', 'Le gustan las sagas y las partidas cooperativas.', TRUE),
    ('3f55bdb0-3f3b-5ac0-bff5-454198cdb288'::uuid, 'f47a8bca-de02-5a40-b778-34f0c83def66'::uuid, 5, 30, 'EUR', 'Juega en PC y comparte escritorio.', TRUE),
    ('282bd440-0dcd-5fd4-a468-351e6e30cb22'::uuid, '9b38ff11-2e65-5dcc-aead-059d8d75be37'::uuid, 5, 60, 'EUR', 'Pinta acuarelas y borda durante los viajes.', TRUE)
ON CONFLICT (id) DO UPDATE
SET person_id = EXCLUDED.person_id,
    budget_min = EXCLUDED.budget_min,
    budget_max = EXCLUDED.budget_max,
    currency = EXCLUDED.currency,
    additional_notes = EXCLUDED.additional_notes,
    recommendation_enabled = EXCLUDED.recommendation_enabled;

-- ---------------------------------------------------------------------------
-- 5. Person-to-interest relations
-- ---------------------------------------------------------------------------

INSERT INTO public.person_interests (person_id, interest_id, relevance, notes)
VALUES
    ('9bb859ee-693e-5fc3-9543-436996ca8c4d'::uuid, '9e46f9c2-2fcd-5df6-9a8b-615c26cd64bb'::uuid, 5, NULL),
    ('9bb859ee-693e-5fc3-9543-436996ca8c4d'::uuid, '8bcbe6ce-e09f-5db4-a24c-7ff1fb368d13'::uuid, 4, NULL),
    ('9bb859ee-693e-5fc3-9543-436996ca8c4d'::uuid, 'a51563ea-1b8a-5975-ab25-c8e805e1f071'::uuid, 3, NULL),
    ('98d86ed9-2642-5172-a4ef-ee47e604cc2a'::uuid, 'e8bd6e3c-4fea-5ea3-8b1e-9344e371bf4c'::uuid, 5, NULL),
    ('98d86ed9-2642-5172-a4ef-ee47e604cc2a'::uuid, 'bd9bf664-9e51-5877-8b47-837b2c480483'::uuid, 4, NULL),
    ('98d86ed9-2642-5172-a4ef-ee47e604cc2a'::uuid, '1fb5909a-7e07-5e4f-9046-812f3c83a271'::uuid, 3, NULL),
    ('53434409-e93a-52f0-9893-7f520ab5d9f7'::uuid, '627753ab-c15b-5dc1-9206-be3166f84a48'::uuid, 5, NULL),
    ('53434409-e93a-52f0-9893-7f520ab5d9f7'::uuid, '5c2fa103-7d44-5f8c-b9aa-fdd8a31527f1'::uuid, 4, NULL),
    ('53434409-e93a-52f0-9893-7f520ab5d9f7'::uuid, '1b557f1a-92e3-5366-89dc-16682f262a33'::uuid, 3, NULL),
    ('f47a8bca-de02-5a40-b778-34f0c83def66'::uuid, '99d202ff-7965-5753-89b0-90e9ac3600a8'::uuid, 5, NULL),
    ('f47a8bca-de02-5a40-b778-34f0c83def66'::uuid, 'f0dfcf2a-8e2f-5d0f-b2e1-b8274cc2c77e'::uuid, 4, NULL),
    ('f47a8bca-de02-5a40-b778-34f0c83def66'::uuid, '78dddfc7-907e-520c-bc7d-86f66c447e6d'::uuid, 3, NULL),
    ('9b38ff11-2e65-5dcc-aead-059d8d75be37'::uuid, '7e69efbf-d60c-5ab8-a013-4721ef973217'::uuid, 5, NULL),
    ('9b38ff11-2e65-5dcc-aead-059d8d75be37'::uuid, 'fe0769d4-06a2-5d88-a0cf-c875b7134a1e'::uuid, 4, NULL),
    ('9b38ff11-2e65-5dcc-aead-059d8d75be37'::uuid, '92d5042b-8d40-54fa-a25b-294d2a75f4e0'::uuid, 3, NULL)
ON CONFLICT (person_id, interest_id) DO UPDATE
SET relevance = EXCLUDED.relevance, notes = EXCLUDED.notes;

-- ---------------------------------------------------------------------------
-- 6. Preference relations
-- ---------------------------------------------------------------------------

INSERT INTO public.person_preference_categories (
    person_preference_id, category_id, preference_type, weight
)
VALUES
    ('edb5f0f6-2d87-5524-8b67-90d1bd4920bc'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, 'PREFER'::public.preference_type, 3),
    ('edb5f0f6-2d87-5524-8b67-90d1bd4920bc'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'EXCLUDE'::public.preference_type, NULL),
    ('7fd82f0d-ccc4-5b79-b1f6-0d4aa06b3a17'::uuid, 'e8d1469d-5749-5c61-8d8f-87de039a4b88'::uuid, 'PREFER'::public.preference_type, 3),
    ('7fd82f0d-ccc4-5b79-b1f6-0d4aa06b3a17'::uuid, 'aa172c1f-535b-5acd-a6ba-158aacb1301c'::uuid, 'EXCLUDE'::public.preference_type, NULL),
    ('10e99bda-c5b9-55e2-b1eb-26aeedaf9d9c'::uuid, '1e4404f5-72ef-593c-8b21-5b4647f556f1'::uuid, 'PREFER'::public.preference_type, 3),
    ('10e99bda-c5b9-55e2-b1eb-26aeedaf9d9c'::uuid, '71397382-6f56-5788-bb6d-deabb146ca4d'::uuid, 'EXCLUDE'::public.preference_type, NULL),
    ('3f55bdb0-3f3b-5ac0-bff5-454198cdb288'::uuid, '2a0678a4-309e-5a2c-84bd-1ecc4cbdd208'::uuid, 'PREFER'::public.preference_type, 3),
    ('3f55bdb0-3f3b-5ac0-bff5-454198cdb288'::uuid, '53a1abfe-e43a-52aa-9d4d-d0231bde7c7c'::uuid, 'EXCLUDE'::public.preference_type, NULL),
    ('282bd440-0dcd-5fd4-a468-351e6e30cb22'::uuid, '00f4ba99-5cb2-5dad-8885-2da85662b423'::uuid, 'PREFER'::public.preference_type, 3),
    ('282bd440-0dcd-5fd4-a468-351e6e30cb22'::uuid, '14089774-f1f6-5618-b540-ed94de28ce04'::uuid, 'EXCLUDE'::public.preference_type, NULL)
ON CONFLICT (person_preference_id, category_id) DO UPDATE
SET preference_type = EXCLUDED.preference_type, weight = EXCLUDED.weight;

INSERT INTO public.person_preference_brands (
    person_preference_id, brand_id, preference_type
)
VALUES
    ('edb5f0f6-2d87-5524-8b67-90d1bd4920bc'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'PREFER'::public.preference_type),
    ('edb5f0f6-2d87-5524-8b67-90d1bd4920bc'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'EXCLUDE'::public.preference_type),
    ('7fd82f0d-ccc4-5b79-b1f6-0d4aa06b3a17'::uuid, 'aa5a836e-1904-5222-a2b4-effa1e67d7f5'::uuid, 'PREFER'::public.preference_type),
    ('7fd82f0d-ccc4-5b79-b1f6-0d4aa06b3a17'::uuid, '281c6aa0-60d8-571f-ad08-871ab1a312cd'::uuid, 'EXCLUDE'::public.preference_type),
    ('10e99bda-c5b9-55e2-b1eb-26aeedaf9d9c'::uuid, 'c012d8c2-af5d-5289-abf9-cd3feeaf67ff'::uuid, 'PREFER'::public.preference_type),
    ('10e99bda-c5b9-55e2-b1eb-26aeedaf9d9c'::uuid, 'b65175b3-58e6-5a81-a1ad-5a17e5ade395'::uuid, 'EXCLUDE'::public.preference_type),
    ('3f55bdb0-3f3b-5ac0-bff5-454198cdb288'::uuid, 'd6ba14c1-bce1-5e7f-b246-65c3fa37a267'::uuid, 'PREFER'::public.preference_type),
    ('3f55bdb0-3f3b-5ac0-bff5-454198cdb288'::uuid, '7806fc9d-bc41-5679-9294-fb16f117a8ff'::uuid, 'EXCLUDE'::public.preference_type),
    ('282bd440-0dcd-5fd4-a468-351e6e30cb22'::uuid, '720a3be2-56a1-555c-8e0c-bab662c908cc'::uuid, 'PREFER'::public.preference_type),
    ('282bd440-0dcd-5fd4-a468-351e6e30cb22'::uuid, '224c6ae4-f8df-5f21-97a0-1a914cd4228f'::uuid, 'EXCLUDE'::public.preference_type)
ON CONFLICT (person_preference_id, brand_id) DO UPDATE
SET preference_type = EXCLUDED.preference_type;

COMMIT;
