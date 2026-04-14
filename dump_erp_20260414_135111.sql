--
-- PostgreSQL database dump
--

\restrict cqmEdWXYCaq7D5fUWmu7sYssrcFHpQ17GXVJ09A6N3mldqhoK3YkfJYrPiKf7jq

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: cart_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cart_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cart_id uuid NOT NULL,
    product_id uuid NOT NULL,
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT cart_item_qty_positive CHECK ((quantity > 0))
);


ALTER TABLE public.cart_items OWNER TO postgres;

--
-- Name: carts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.carts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.carts OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    product_id uuid NOT NULL,
    product_name character varying(255) NOT NULL,
    product_sku character varying(100),
    quantity integer NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    subtotal numeric(10,2) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT order_item_qty_positive CHECK ((quantity > 0))
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid NOT NULL,
    status character varying(30) DEFAULT 'pendente'::character varying NOT NULL,
    subtotal numeric(10,2) NOT NULL,
    discount numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    total numeric(10,2) NOT NULL,
    notes text,
    payment_id character varying(255),
    payment_method character varying(50),
    cancelled_reason text,
    cancelled_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT order_status_check CHECK (((status)::text = ANY ((ARRAY['pendente'::character varying, 'pago'::character varying, 'em_separacao'::character varying, 'enviado'::character varying, 'entregue'::character varying, 'cancelado'::character varying])::text[])))
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    category_id uuid,
    name character varying(255) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    stock_quantity integer DEFAULT 0 NOT NULL,
    sku character varying(100),
    images jsonb DEFAULT '[]'::jsonb NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT price_non_negative CHECK ((price >= (0)::numeric)),
    CONSTRAINT stock_non_negative CHECK ((stock_quantity >= 0))
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: refresh_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refresh_tokens (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    token text NOT NULL,
    revoked boolean DEFAULT false NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.refresh_tokens OWNER TO postgres;

--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stock_movements (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    product_id uuid NOT NULL,
    type character varying(20) NOT NULL,
    quantity integer NOT NULL,
    quantity_before integer NOT NULL,
    quantity_after integer NOT NULL,
    reason text,
    reference_id uuid,
    reference_type character varying(50),
    created_by uuid,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT movement_type_check CHECK (((type)::text = ANY ((ARRAY['entrada'::character varying, 'saida'::character varying, 'ajuste'::character varying])::text[])))
);


ALTER TABLE public.stock_movements OWNER TO postgres;

--
-- Name: tenants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(100) NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.tenants OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(50) NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT role_check CHECK (((role)::text = ANY ((ARRAY['super_admin'::character varying, 'admin_empresa'::character varying, 'cliente'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cart_items (id, cart_id, product_id, quantity, unit_price, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: carts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.carts (id, tenant_id, user_id, created_at, updated_at) FROM stdin;
5f5b4d16-5768-4ae6-ad34-a98755f37ca3	ed030ae7-1495-4617-828a-45a78ad3c545	48b95897-cf80-4b90-a55f-84c24fab9d07	2026-04-13 19:25:43.214189	2026-04-13 19:25:43.214189
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, tenant_id, name, description, active, created_at, updated_at) FROM stdin;
108eb475-47ba-4290-a344-08bd53603c01	ed030ae7-1495-4617-828a-45a78ad3c545	Eletrônicos	\N	t	2026-04-13 16:32:22.867707	2026-04-13 16:32:22.867707
82046ac6-503f-431c-a896-25608683d62c	ed030ae7-1495-4617-828a-45a78ad3c545	Vestuário	\N	t	2026-04-13 16:32:22.903325	2026-04-13 16:32:22.903325
8279a8c9-f691-4ad9-8d11-2715643da9ea	ed030ae7-1495-4617-828a-45a78ad3c545	Alimentos	\N	t	2026-04-13 16:32:22.908145	2026-04-13 16:32:22.908145
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, product_name, product_sku, quantity, unit_price, subtotal, created_at) FROM stdin;
a394ea7e-adb0-4acf-ade3-602d5b28a9df	37ce94aa-ef1f-444e-9d9a-00acc36684ef	52fbcd09-e710-4972-a931-c6205a70ab9a	Produto de teste	TESTEPOR	2	5.00	10.00	2026-04-13 19:25:43.556715
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, tenant_id, user_id, status, subtotal, discount, total, notes, payment_id, payment_method, cancelled_reason, cancelled_at, created_at, updated_at) FROM stdin;
37ce94aa-ef1f-444e-9d9a-00acc36684ef	ed030ae7-1495-4617-828a-45a78ad3c545	48b95897-cf80-4b90-a55f-84c24fab9d07	pendente	10.00	0.00	10.00	Teste Sprint 3	\N	\N	\N	\N	2026-04-13 19:25:43.556715	2026-04-13 19:25:43.556715
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, tenant_id, category_id, name, description, price, stock_quantity, sku, images, active, created_at, updated_at) FROM stdin;
4eb6fd69-fe0f-4048-ade5-f2186547188b	ed030ae7-1495-4617-828a-45a78ad3c545	108eb475-47ba-4290-a344-08bd53603c01	Smartphone Galaxy A55	Smartphone Samsung Galaxy A55 5G 256GB	2499.90	15	SGAL-A55	[]	t	2026-04-13 16:32:22.912159	2026-04-13 16:32:22.912159
66aba1a0-3e6b-45e3-a153-c23d1c081ad0	ed030ae7-1495-4617-828a-45a78ad3c545	108eb475-47ba-4290-a344-08bd53603c01	Notebook Dell Inspiron	Notebook Dell Inspiron 15 polegadas i5 16GB	3799.00	8	DELL-INS-15	[]	t	2026-04-13 16:32:22.919932	2026-04-13 16:32:22.919932
2a7f98a7-724c-485c-a804-9504960784a1	ed030ae7-1495-4617-828a-45a78ad3c545	108eb475-47ba-4290-a344-08bd53603c01	Fone Bluetooth Sony WH	Fone de ouvido Sony WH-1000XM5 com cancelamento de ruído	1199.00	3	SONY-WH1000	[]	t	2026-04-13 16:32:22.92633	2026-04-13 16:32:22.92633
145720fd-d564-46bf-ac21-09b0fe16ec28	ed030ae7-1495-4617-828a-45a78ad3c545	108eb475-47ba-4290-a344-08bd53603c01	Smartwatch Xiaomi Mi	Smartwatch Xiaomi Mi Band 8	299.90	5	XIAO-MI8	[]	t	2026-04-13 16:32:22.93339	2026-04-13 16:32:22.93339
b869c4f6-ca83-42b5-8f9b-a2414f5dc456	ed030ae7-1495-4617-828a-45a78ad3c545	82046ac6-503f-431c-a896-25608683d62c	Camiseta Polo Masculina	Camiseta polo masculina tamanho G	89.90	30	POLO-M-G	[]	t	2026-04-13 16:32:22.939337	2026-04-13 16:32:22.939337
8e34df9c-0f57-4f36-9c5c-e4feaa5c9236	ed030ae7-1495-4617-828a-45a78ad3c545	82046ac6-503f-431c-a896-25608683d62c	Jeans Skinny Feminino	Calça jeans skinny feminina tamanho 38	149.90	12	JEAN-F-38	[]	t	2026-04-13 16:32:22.945855	2026-04-13 16:32:22.945855
eb2da1e5-9fdd-489a-bb23-2d50d6af831e	ed030ae7-1495-4617-828a-45a78ad3c545	82046ac6-503f-431c-a896-25608683d62c	Tênis Running Nike	Tênis Nike Running masculino tamanho 42	349.90	0	NIKE-RUN-42	[]	t	2026-04-13 16:32:22.959325	2026-04-13 16:32:22.959325
4191f886-fa08-460d-ad4f-ea732a8c9ea5	ed030ae7-1495-4617-828a-45a78ad3c545	8279a8c9-f691-4ad9-8d11-2715643da9ea	Café Gourmet 500g	Café gourmet torrado e moído 500g	32.90	0	CAFE-GOUR-500	[]	t	2026-04-13 16:32:22.963028	2026-04-13 16:32:22.963028
2dfda4ff-efb8-44ed-99f1-3aac40228b70	ed030ae7-1495-4617-828a-45a78ad3c545	8279a8c9-f691-4ad9-8d11-2715643da9ea	Azeite Extra Virgem 500ml	Azeite de oliva extra virgem 500ml	28.50	2	AZEI-EV-500	[]	t	2026-04-13 16:32:22.966697	2026-04-13 16:32:22.966697
5d8680cd-f887-4c29-8e6c-879c10e1e236	ed030ae7-1495-4617-828a-45a78ad3c545	8279a8c9-f691-4ad9-8d11-2715643da9ea	Granola Natural 400g	Granola natural com frutas e sementes 400g	19.90	25	GRAN-NAT-400	[]	t	2026-04-13 16:32:22.971601	2026-04-13 16:32:22.971601
52fbcd09-e710-4972-a931-c6205a70ab9a	ed030ae7-1495-4617-828a-45a78ad3c545	8279a8c9-f691-4ad9-8d11-2715643da9ea	Produto de teste		5.00	13	TESTEPOR	[]	t	2026-04-13 19:11:49.3633	2026-04-13 19:25:43.561
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refresh_tokens (id, user_id, token, revoked, expires_at, created_at) FROM stdin;
cee53fd0-7e1c-48bf-bd50-4e2230120c68	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYwOTQyOTgsImV4cCI6MTc3NjY5OTA5OH0.07mX4pHNgQk0k8Xy5t-Zy6QmkGadQMfEdfIM4f_GfBw	f	2026-04-20 15:31:38.414+00	2026-04-13 15:31:38.415298+00
31fd1af5-63c7-4c7f-959a-e7acc5bb8334	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYwOTczNDMsImV4cCI6MTc3NjcwMjE0M30._VFJhBbmkBOkIx8lPAPV159y3D1RHBT3TYL3q_Rwb1U	f	2026-04-20 16:22:23.181+00	2026-04-13 16:22:23.182487+00
e09c4313-c54f-43e5-8b31-c709cc4ce41d	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYwOTc1MjUsImV4cCI6MTc3NjcwMjMyNX0.dVuMcs2fYNQV4z7PyL5CH70NVaBIdgDFeF5jp9p7sls	f	2026-04-20 16:25:25.274+00	2026-04-13 16:25:25.27534+00
e7d140e2-d6a8-4519-9f65-d54c06c23326	40d272d3-c3c3-4879-9448-612acb864e07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQwZDI3MmQzLWMzYzMtNDg3OS05NDQ4LTYxMmFjYjg2NGUwNyIsImVtYWlsIjoiYWRtaW5AZW1wcmVzYS10ZXN0ZS5jb20iLCJyb2xlIjoiYWRtaW5fZW1wcmVzYSIsInRlbmFudElkIjoiZWQwMzBhZTctMTQ5NS00NjE3LTgyOGEtNDVhNzhhZDNjNTQ1IiwiaWF0IjoxNzc2MDk4NjEzLCJleHAiOjE3NzY3MDM0MTN9.2Qij3F7_gsS_8oVvH19wbG7Zp-zmObr_OVEkwls5rSI	f	2026-04-20 16:43:33.598+00	2026-04-13 16:43:33.599353+00
045c0271-6a99-41ae-94b9-b09c74648dcf	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYwOTg4ODcsImV4cCI6MTc3NjcwMzY4N30.IhnK9QyKOvyrkOVnDm1gN4WivpskTW2jLchQzX5dS8o	f	2026-04-20 16:48:07.577+00	2026-04-13 16:48:07.578087+00
a7229ec1-6b6f-46d6-8d6b-cef44bfaebd6	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYxMDU0NTYsImV4cCI6MTc3NjcxMDI1Nn0.SemxPI9JnFw9qfzHlqtB4kfFkBTQN1bu4_zeJ4YNPKk	f	2026-04-20 18:37:36.709+00	2026-04-13 18:37:36.710736+00
8be603f1-6d0f-44aa-a9eb-c15398b25a50	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYxMDU1NTUsImV4cCI6MTc3NjcxMDM1NX0.I2CGVLu1GLymONNIpXK8oMUftiBtkiP7mqc17zjQqlU	t	2026-04-20 18:39:15.622+00	2026-04-13 18:39:15.622882+00
24519274-165b-4a1b-872b-b47783ab44c7	40d272d3-c3c3-4879-9448-612acb864e07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQwZDI3MmQzLWMzYzMtNDg3OS05NDQ4LTYxMmFjYjg2NGUwNyIsImVtYWlsIjoiYWRtaW5AZW1wcmVzYS10ZXN0ZS5jb20iLCJyb2xlIjoiYWRtaW5fZW1wcmVzYSIsInRlbmFudElkIjoiZWQwMzBhZTctMTQ5NS00NjE3LTgyOGEtNDVhNzhhZDNjNTQ1IiwiaWF0IjoxNzc2MTA3NDUxLCJleHAiOjE3NzY3MTIyNTF9.xEbMAtmrwYuzXo3Zp25ECg1IU9Xs7CyyOHdaVfel5_A	t	2026-04-20 19:10:51.791+00	2026-04-13 19:10:51.791666+00
313440f7-c1bd-4000-9bf8-bfc8ea777db9	48b95897-cf80-4b90-a55f-84c24fab9d07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4Yjk1ODk3LWNmODAtNGI5MC1hNTVmLTg0YzI0ZmFiOWQwNyIsImVtYWlsIjoiY2xpZW50ZUBlbXByZXNhLXRlc3RlLmNvbSIsInJvbGUiOiJjbGllbnRlIiwidGVuYW50SWQiOiJlZDAzMGFlNy0xNDk1LTQ2MTctODI4YS00NWE3OGFkM2M1NDUiLCJpYXQiOjE3NzYxMDc1NDcsImV4cCI6MTc3NjcxMjM0N30.OdNu6Y0sDqj-kNrS2DuXBwJQGzvNPLviPvePej40GzY	f	2026-04-20 19:12:27.232+00	2026-04-13 19:12:27.232823+00
8fbcb78f-d7fb-45a9-bcd2-e1a37e951a53	48b95897-cf80-4b90-a55f-84c24fab9d07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4Yjk1ODk3LWNmODAtNGI5MC1hNTVmLTg0YzI0ZmFiOWQwNyIsImVtYWlsIjoiY2xpZW50ZUBlbXByZXNhLXRlc3RlLmNvbSIsInJvbGUiOiJjbGllbnRlIiwidGVuYW50SWQiOiJlZDAzMGFlNy0xNDk1LTQ2MTctODI4YS00NWE3OGFkM2M1NDUiLCJpYXQiOjE3NzYxMDgzNDMsImV4cCI6MTc3NjcxMzE0M30.IHUMzjBU6WYu9KRyfFhPv8878Sio0-Gu4YvqdKhqCBc	f	2026-04-20 19:25:43.013+00	2026-04-13 19:25:43.015028+00
9905463f-14a9-42c9-9324-1053cb473b0a	40d272d3-c3c3-4879-9448-612acb864e07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQwZDI3MmQzLWMzYzMtNDg3OS05NDQ4LTYxMmFjYjg2NGUwNyIsImVtYWlsIjoiYWRtaW5AZW1wcmVzYS10ZXN0ZS5jb20iLCJyb2xlIjoiYWRtaW5fZW1wcmVzYSIsInRlbmFudElkIjoiZWQwMzBhZTctMTQ5NS00NjE3LTgyOGEtNDVhNzhhZDNjNTQ1IiwiaWF0IjoxNzc2MTA4MzU1LCJleHAiOjE3NzY3MTMxNTV9.n0IXCN8cBa41akynOzjLiamd4UixmY9k89fvhCgSgHM	f	2026-04-20 19:25:55.607+00	2026-04-13 19:25:55.607741+00
c7090765-a6fb-451a-9b30-858a1428de53	48b95897-cf80-4b90-a55f-84c24fab9d07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4Yjk1ODk3LWNmODAtNGI5MC1hNTVmLTg0YzI0ZmFiOWQwNyIsImVtYWlsIjoiY2xpZW50ZUBlbXByZXNhLXRlc3RlLmNvbSIsInJvbGUiOiJjbGllbnRlIiwidGVuYW50SWQiOiJlZDAzMGFlNy0xNDk1LTQ2MTctODI4YS00NWE3OGFkM2M1NDUiLCJpYXQiOjE3NzYxMDgzNTYsImV4cCI6MTc3NjcxMzE1Nn0.E_6atApAbXQ-8jWXXYFZ1HTGEOtr1nUM_p_dWxz5CgU	f	2026-04-20 19:25:56.315+00	2026-04-13 19:25:56.316125+00
6efbe574-55bf-4309-b95f-e86f04040d31	48b95897-cf80-4b90-a55f-84c24fab9d07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4Yjk1ODk3LWNmODAtNGI5MC1hNTVmLTg0YzI0ZmFiOWQwNyIsImVtYWlsIjoiY2xpZW50ZUBlbXByZXNhLXRlc3RlLmNvbSIsInJvbGUiOiJjbGllbnRlIiwidGVuYW50SWQiOiJlZDAzMGFlNy0xNDk1LTQ2MTctODI4YS00NWE3OGFkM2M1NDUiLCJpYXQiOjE3NzYxNjYwOTIsImV4cCI6MTc3Njc3MDg5Mn0.n5FxL04O5jOKD1PhpODdabMKiDASJlTM3M4Mj65wUPM	t	2026-04-21 11:28:12.185+00	2026-04-14 11:28:12.186167+00
f9d33c27-61e6-4024-8252-8149812a4e7b	48b95897-cf80-4b90-a55f-84c24fab9d07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4Yjk1ODk3LWNmODAtNGI5MC1hNTVmLTg0YzI0ZmFiOWQwNyIsImVtYWlsIjoiY2xpZW50ZUBlbXByZXNhLXRlc3RlLmNvbSIsInJvbGUiOiJjbGllbnRlIiwidGVuYW50SWQiOiJlZDAzMGFlNy0xNDk1LTQ2MTctODI4YS00NWE3OGFkM2M1NDUiLCJpYXQiOjE3NzYxNjY4OTEsImV4cCI6MTc3Njc3MTY5MX0.B4mKGzTH-Td7_ipcjhGA7ez3tI-HblGZFrPwubyOIEM	f	2026-04-21 11:41:31.663+00	2026-04-14 11:41:31.664525+00
80fe514b-3b18-4ec1-b97d-06d251e4999c	8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhjM2Y5ZGNjLTVmMzItNDE0Yi05MmYyLTJlYzJmYTRhMjc2MSIsImVtYWlsIjoiYWRtaW5AZXJwLmNvbSIsInJvbGUiOiJzdXBlcl9hZG1pbiIsInRlbmFudElkIjpudWxsLCJpYXQiOjE3NzYxNjY5MDAsImV4cCI6MTc3Njc3MTcwMH0.4wkuiSkYHKkkBeTnAun_-_FHQVUWYN3_e4zXoFI81DE	f	2026-04-21 11:41:40.29+00	2026-04-14 11:41:40.29144+00
18790f48-913b-4e4f-bf52-c3d7131f6d67	40d272d3-c3c3-4879-9448-612acb864e07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQwZDI3MmQzLWMzYzMtNDg3OS05NDQ4LTYxMmFjYjg2NGUwNyIsImVtYWlsIjoiYWRtaW5AZW1wcmVzYS10ZXN0ZS5jb20iLCJyb2xlIjoiYWRtaW5fZW1wcmVzYSIsInRlbmFudElkIjoiZWQwMzBhZTctMTQ5NS00NjE3LTgyOGEtNDVhNzhhZDNjNTQ1IiwiaWF0IjoxNzc2MTY2OTAwLCJleHAiOjE3NzY3NzE3MDB9.w3drSkAruLZ_tB_pGQJmrQUqzNrlGWjKkpcvYemOJYM	f	2026-04-21 11:41:40.667+00	2026-04-14 11:41:40.668136+00
60b8917b-8944-4dc5-b25e-5f286d3b841e	48b95897-cf80-4b90-a55f-84c24fab9d07	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjQ4Yjk1ODk3LWNmODAtNGI5MC1hNTVmLTg0YzI0ZmFiOWQwNyIsImVtYWlsIjoiY2xpZW50ZUBlbXByZXNhLXRlc3RlLmNvbSIsInJvbGUiOiJjbGllbnRlIiwidGVuYW50SWQiOiJlZDAzMGFlNy0xNDk1LTQ2MTctODI4YS00NWE3OGFkM2M1NDUiLCJpYXQiOjE3NzYxNzMxNTMsImV4cCI6MTc3Njc3Nzk1M30.eveH65ZYGEOr521vFCmSW17t_AkuKeGzjYAkUxc5ImU	f	2026-04-21 13:25:53.658+00	2026-04-14 13:25:53.659687+00
\.


--
-- Data for Name: stock_movements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stock_movements (id, tenant_id, product_id, type, quantity, quantity_before, quantity_after, reason, reference_id, reference_type, created_by, created_at) FROM stdin;
b8bfb964-b846-4ecb-b7dd-60f872d8b3aa	ed030ae7-1495-4617-828a-45a78ad3c545	4eb6fd69-fe0f-4048-ade5-f2186547188b	entrada	15	0	15	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.915324
9212eaa7-cfa2-4191-bece-326f27e66357	ed030ae7-1495-4617-828a-45a78ad3c545	66aba1a0-3e6b-45e3-a153-c23d1c081ad0	entrada	8	0	8	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.923571
3ff45fce-8ccb-4ef5-8674-9891fb676f2f	ed030ae7-1495-4617-828a-45a78ad3c545	2a7f98a7-724c-485c-a804-9504960784a1	entrada	3	0	3	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.929607
eb62639e-c0c9-426b-b558-bf1979091039	ed030ae7-1495-4617-828a-45a78ad3c545	145720fd-d564-46bf-ac21-09b0fe16ec28	entrada	5	0	5	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.936158
450d1946-e239-4de0-af3a-f553161cd215	ed030ae7-1495-4617-828a-45a78ad3c545	b869c4f6-ca83-42b5-8f9b-a2414f5dc456	entrada	30	0	30	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.942362
6e539ad1-42bc-442e-bb3c-9fe45fe13aba	ed030ae7-1495-4617-828a-45a78ad3c545	8e34df9c-0f57-4f36-9c5c-e4feaa5c9236	entrada	12	0	12	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.948742
750bde47-6b94-4b16-a7a9-9ce7da26349e	ed030ae7-1495-4617-828a-45a78ad3c545	2dfda4ff-efb8-44ed-99f1-3aac40228b70	entrada	2	0	2	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.968834
23dd5abc-8a13-40f4-b412-b339814cc90a	ed030ae7-1495-4617-828a-45a78ad3c545	5d8680cd-f887-4c29-8e6c-879c10e1e236	entrada	25	0	25	Estoque inicial (seed)	\N	\N	\N	2026-04-13 16:32:22.974879
48a62ad8-e1cc-426d-b270-75ed03e24ceb	ed030ae7-1495-4617-828a-45a78ad3c545	52fbcd09-e710-4972-a931-c6205a70ab9a	entrada	15	0	15	Estoque inicial	\N	\N	40d272d3-c3c3-4879-9448-612acb864e07	2026-04-13 19:11:49.482978
490aa723-443c-4985-aa8b-78f78039abf0	ed030ae7-1495-4617-828a-45a78ad3c545	52fbcd09-e710-4972-a931-c6205a70ab9a	saida	2	15	13	Pedido #37ce94aa	37ce94aa-ef1f-444e-9d9a-00acc36684ef	order	48b95897-cf80-4b90-a55f-84c24fab9d07	2026-04-13 19:25:43.556715
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenants (id, name, slug, active, created_at, updated_at) FROM stdin;
ed030ae7-1495-4617-828a-45a78ad3c545	Empresa Teste	empresa-teste	t	2026-04-13 15:31:31.111476+00	2026-04-13 15:31:31.111476+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, tenant_id, name, email, password_hash, role, active, created_at, updated_at) FROM stdin;
8c3f9dcc-5f32-414b-92f2-2ec2fa4a2761	\N	Super Admin	admin@erp.com	$2b$12$eeapQILZUsIWSDm6GdiFkeb21eo5BLmdC/tUoPuZcaVAkw0OMvlAS	super_admin	t	2026-04-13 15:31:31.104957+00	2026-04-13 15:31:31.104957+00
40d272d3-c3c3-4879-9448-612acb864e07	ed030ae7-1495-4617-828a-45a78ad3c545	Admin Empresa Teste	admin@empresa-teste.com	$2b$12$di79VjoSxi4K.hGYeu9rQ.m6M.XliTzcCCxXIYWpfZo6DaWIXIXbq	admin_empresa	t	2026-04-13 15:31:31.426057+00	2026-04-13 15:31:31.426057+00
48b95897-cf80-4b90-a55f-84c24fab9d07	ed030ae7-1495-4617-828a-45a78ad3c545	João Cliente	cliente@empresa-teste.com	$2b$12$0rKhiEq.CmaEFPkSGioB2O2RFEJcVZVdxIu0ynyo5jFV4Su1je.aS	cliente	t	2026-04-13 16:32:23.301186+00	2026-04-13 16:32:23.301186+00
\.


--
-- Name: cart_items cart_items_cart_product; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_cart_product UNIQUE (cart_id, product_id);


--
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- Name: carts carts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_pkey PRIMARY KEY (id);


--
-- Name: carts carts_tenant_user; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_tenant_user UNIQUE (tenant_id, user_id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_tenant_sku; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_tenant_sku UNIQUE (tenant_id, sku);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_unique UNIQUE (token);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_slug_unique UNIQUE (slug);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_cart_items_cart; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_cart_items_cart ON public.cart_items USING btree (cart_id);


--
-- Name: idx_carts_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_carts_tenant ON public.carts USING btree (tenant_id);


--
-- Name: idx_carts_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_carts_user ON public.carts USING btree (user_id);


--
-- Name: idx_categories_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_categories_tenant ON public.categories USING btree (tenant_id);


--
-- Name: idx_order_items_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_items_order ON public.order_items USING btree (order_id);


--
-- Name: idx_order_items_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_items_product ON public.order_items USING btree (product_id);


--
-- Name: idx_orders_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_created ON public.orders USING btree (tenant_id, created_at);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_status ON public.orders USING btree (tenant_id, status);


--
-- Name: idx_orders_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_tenant ON public.orders USING btree (tenant_id);


--
-- Name: idx_orders_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_user ON public.orders USING btree (user_id);


--
-- Name: idx_products_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_products_category ON public.products USING btree (category_id);


--
-- Name: idx_products_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_products_tenant ON public.products USING btree (tenant_id);


--
-- Name: idx_products_tenant_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_products_tenant_active ON public.products USING btree (tenant_id, active);


--
-- Name: idx_stock_movements_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stock_movements_product ON public.stock_movements USING btree (product_id);


--
-- Name: idx_stock_movements_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stock_movements_tenant ON public.stock_movements USING btree (tenant_id);


--
-- Name: cart_items cart_items_cart_id_carts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_cart_id_carts_id_fk FOREIGN KEY (cart_id) REFERENCES public.carts(id) ON DELETE CASCADE;


--
-- Name: cart_items cart_items_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: carts carts_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: carts carts_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carts
    ADD CONSTRAINT carts_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: categories categories_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_orders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_orders_id_fk FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: orders orders_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: orders orders_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: products products_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: products products_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: refresh_tokens refresh_tokens_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: stock_movements stock_movements_created_by_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_created_by_users_id_fk FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: stock_movements stock_movements_product_id_products_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_product_id_products_id_fk FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: stock_movements stock_movements_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: users users_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict cqmEdWXYCaq7D5fUWmu7sYssrcFHpQ17GXVJ09A6N3mldqhoK3YkfJYrPiKf7jq

