--
-- PostgreSQL database dump
--

\restrict vvP7vMaHDGY9ewbLgDb9OZ7sb73MOAU605Cll2qGGgscg85i2Vm6CcCjeFENxXd

-- Dumped from database version 18.1 (Postgres.app)
-- Dumped by pg_dump version 18.0

-- Started on 2025-12-19 18:27:04 +03

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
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
-- TOC entry 224 (class 1259 OID 16424)
-- Name: books; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.books (
    book_id integer NOT NULL,
    title character varying(255) NOT NULL,
    author character varying(100) NOT NULL,
    summary text,
    publication_year integer NOT NULL,
    stock_quantity integer NOT NULL,
    available_stock integer NOT NULL,
    shelf_location character varying(50),
    category_id integer,
    isbn character varying(20),
    publisher character varying(100),
    publish_year integer,
    available_quantity integer DEFAULT 0 NOT NULL,
    shelf_no character varying(50),
    CONSTRAINT books_available_stock_check CHECK ((available_stock >= 0)),
    CONSTRAINT books_stock_quantity_check CHECK ((stock_quantity >= 0))
);


ALTER TABLE public.books OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16423)
-- Name: books_book_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.books_book_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.books_book_id_seq OWNER TO postgres;

--
-- TOC entry 3892 (class 0 OID 0)
-- Dependencies: 223
-- Name: books_book_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.books_book_id_seq OWNED BY public.books.book_id;


--
-- TOC entry 228 (class 1259 OID 16480)
-- Name: borrowings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.borrowings (
    borrow_id integer NOT NULL,
    user_id integer NOT NULL,
    book_id integer NOT NULL,
    borrow_date date DEFAULT CURRENT_DATE NOT NULL,
    due_date date,
    return_date date,
    status character varying(20) DEFAULT 'Beklemede'::character varying
);


ALTER TABLE public.borrowings OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16479)
-- Name: borrowings_borrow_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.borrowings_borrow_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.borrowings_borrow_id_seq OWNER TO postgres;

--
-- TOC entry 3893 (class 0 OID 0)
-- Dependencies: 227
-- Name: borrowings_borrow_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.borrowings_borrow_id_seq OWNED BY public.borrowings.borrow_id;


--
-- TOC entry 220 (class 1259 OID 16392)
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    category_id integer NOT NULL,
    category_name character varying(50) NOT NULL
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16391)
-- Name: categories_category_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categories_category_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categories_category_id_seq OWNER TO postgres;

--
-- TOC entry 3894 (class 0 OID 0)
-- Dependencies: 219
-- Name: categories_category_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categories_category_id_seq OWNED BY public.categories.category_id;


--
-- TOC entry 226 (class 1259 OID 16446)
-- Name: loans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.loans (
    loan_id integer NOT NULL,
    user_id integer,
    book_id integer,
    request_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    approval_date timestamp without time zone,
    delivery_date timestamp without time zone,
    due_date date,
    return_date timestamp without time zone,
    status character varying(20) NOT NULL,
    processed_by integer,
    CONSTRAINT loans_status_check CHECK (((status)::text = ANY ((ARRAY['Beklemede'::character varying, 'Onaylandı'::character varying, 'Teslim Edildi'::character varying, 'Gecikmiş'::character varying, 'İade Edildi'::character varying])::text[])))
);


ALTER TABLE public.loans OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16445)
-- Name: loans_loan_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.loans_loan_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.loans_loan_id_seq OWNER TO postgres;

--
-- TOC entry 3895 (class 0 OID 0)
-- Dependencies: 225
-- Name: loans_loan_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.loans_loan_id_seq OWNED BY public.loans.loan_id;


--
-- TOC entry 222 (class 1259 OID 16403)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    email character varying(100) NOT NULL,
    password_hash character varying(255) NOT NULL,
    first_name character varying(50) NOT NULL,
    last_name character varying(50) NOT NULL,
    student_number character varying(20),
    phone_number character varying(15),
    role character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['Student'::character varying, 'Librarian'::character varying, 'Admin'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16402)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_user_id_seq OWNER TO postgres;

--
-- TOC entry 3896 (class 0 OID 0)
-- Dependencies: 221
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- TOC entry 3693 (class 2604 OID 16427)
-- Name: books book_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.books ALTER COLUMN book_id SET DEFAULT nextval('public.books_book_id_seq'::regclass);


--
-- TOC entry 3697 (class 2604 OID 16483)
-- Name: borrowings borrow_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.borrowings ALTER COLUMN borrow_id SET DEFAULT nextval('public.borrowings_borrow_id_seq'::regclass);


--
-- TOC entry 3690 (class 2604 OID 16395)
-- Name: categories category_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories ALTER COLUMN category_id SET DEFAULT nextval('public.categories_category_id_seq'::regclass);


--
-- TOC entry 3695 (class 2604 OID 16449)
-- Name: loans loan_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans ALTER COLUMN loan_id SET DEFAULT nextval('public.loans_loan_id_seq'::regclass);


--
-- TOC entry 3691 (class 2604 OID 16406)
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- TOC entry 3882 (class 0 OID 16424)
-- Dependencies: 224
-- Data for Name: books; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.books (book_id, title, author, summary, publication_year, stock_quantity, available_stock, shelf_location, category_id, isbn, publisher, publish_year, available_quantity, shelf_no) FROM stdin;
2	Sıfırdan İleri Seviye Python	Data Uzman	Veri bilimi ve yapay zeka giriş.	2022	10	10	R2B03	2	\N	\N	\N	0	YAZ-101 / Yazılım
3	Bir Programcının Hikayesi	Usta Kodcu	Yazılım dünyasında ilham verici bir kurgu.	2024	11	10	K5C12	3	\N	\N	\N	0	YAZ-101 / Yazılım
8	Otomatik Portakal	Anthony Burgess	\N	1996	1	0	\N	\N	9781234567892	Kültür Yayınları	\N	0	A-12 Edebiyat
6	Yapay Zeka ve Etik Sorunlar (Güncel Baskı)	Teknoloji Felsefecisi	\N	2025	20	20	\N	\N	978-605-111-222-3	Gelecek Kitapları	\N	0	YAZ-101 / Yazılım
\.


--
-- TOC entry 3886 (class 0 OID 16480)
-- Dependencies: 228
-- Data for Name: borrowings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.borrowings (borrow_id, user_id, book_id, borrow_date, due_date, return_date, status) FROM stdin;
22	9	8	2025-12-19	\N	\N	Teslim Edildi
23	9	3	2025-12-19	\N	\N	Beklemede
3	9	3	2025-12-16	2025-12-30	2025-12-16	İade Edildi
2	9	3	2025-12-16	2025-12-30	2025-12-16	İade Edildi
1	9	6	2025-12-14	2025-12-28	2025-12-16	İade Edildi
4	10	6	2025-12-16	2025-12-30	2025-12-16	İade Edildi
12	9	6	2025-12-16	\N	2025-12-18	İade Edildi
14	9	6	2025-12-18	\N	2025-12-18	İade Edildi
13	9	3	2025-12-18	\N	2025-12-18	İade Edildi
11	9	3	2025-12-16	\N	2025-12-18	İade Edildi
15	9	3	2025-12-18	\N	2025-12-18	İade Edildi
16	9	6	2025-12-18	\N	2025-12-18	İade Edildi
18	9	2	2025-12-19	\N	2025-12-19	İade Edildi
17	9	3	2025-12-18	\N	2025-12-19	İade Edildi
19	9	6	2025-12-19	\N	2025-12-19	İade Edildi
21	9	3	2025-12-19	\N	2025-12-19	İade Edildi
20	9	2	2025-12-19	\N	2025-12-19	İade Edildi
\.


--
-- TOC entry 3878 (class 0 OID 16392)
-- Dependencies: 220
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (category_id, category_name) FROM stdin;
1	Yazılım Mühendisliği
2	Veri Bilimi
3	Kurgu
4	Tarih
\.


--
-- TOC entry 3884 (class 0 OID 16446)
-- Dependencies: 226
-- Data for Name: loans; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.loans (loan_id, user_id, book_id, request_date, approval_date, delivery_date, due_date, return_date, status, processed_by) FROM stdin;
\.


--
-- TOC entry 3880 (class 0 OID 16403)
-- Dependencies: 222
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, email, password_hash, first_name, last_name, student_number, phone_number, role, created_at) FROM stdin;
3	ogrenci@lib.com	hashed_student_pass	Ali	Veli	\N	\N	Student	2025-12-13 21:47:31.460059
4	deniz.tekin@ogr.com	$2b$10$KZcRPZ36aZE8J5TaBZy3HeAsa/8RNSvbfKaasmH9NDm6U0ZJZ4gdu	Deniz	Tekin	2025005	5557778899	Student	2025-12-14 14:45:17.118345
1	admin@lib.com	hashed_admin_pass	Yönetici	Sistem	\N	\N	Student	2025-12-13 21:47:31.460059
2	personel@lib.com	hashed_personel_pass	Gizem	Deneme	\N	\N	Student	2025-12-13 21:47:31.460059
7	ayse.kutlu_yeni@lib.com	$2b$10$wFtn.xP8HOnDgA23fgly9.OztKmBf7ZUuBg/9e8gkKIxVgjJUM2VW	Ayşe	Kutlu	1000003	5551110003	Student	2025-12-14 17:35:05.759118
8	hakan.demir@lib.com	$2b$10$9raUXOzDUs5dQPQS9iyDkemepSjFvqC/kHuOk8W.HdaeeAkiZAFa2	Hakan	Demir	1000004	5551110004	Librarian	2025-12-14 17:39:20.729782
9	ali.veli@std.com	$2b$10$mS61y2QUNJOIhkdKxVXpa.ThnU5hQXGNu9M3JY5/PnGJellCf3Fza	Ali	Veli	2000001	5552220001	Student	2025-12-14 18:17:58.065
10	denizomer05@gmail.com	$2b$10$sRK.WxwoPLaxPMDKVle9mePwfmTaTniW26kGG3GaZosRJ9besEOlm	Ömer Faruk	Ayhan	1230505041		Admin	2025-12-16 19:14:52.128853
\.


--
-- TOC entry 3897 (class 0 OID 0)
-- Dependencies: 223
-- Name: books_book_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.books_book_id_seq', 8, true);


--
-- TOC entry 3898 (class 0 OID 0)
-- Dependencies: 227
-- Name: borrowings_borrow_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.borrowings_borrow_id_seq', 23, true);


--
-- TOC entry 3899 (class 0 OID 0)
-- Dependencies: 219
-- Name: categories_category_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_category_id_seq', 4, true);


--
-- TOC entry 3900 (class 0 OID 0)
-- Dependencies: 225
-- Name: loans_loan_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.loans_loan_id_seq', 1, false);


--
-- TOC entry 3901 (class 0 OID 0)
-- Dependencies: 221
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 10, true);


--
-- TOC entry 3715 (class 2606 OID 16476)
-- Name: books books_isbn_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_isbn_key UNIQUE (isbn);


--
-- TOC entry 3717 (class 2606 OID 16439)
-- Name: books books_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_pkey PRIMARY KEY (book_id);


--
-- TOC entry 3721 (class 2606 OID 16491)
-- Name: borrowings borrowings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_pkey PRIMARY KEY (borrow_id);


--
-- TOC entry 3705 (class 2606 OID 16401)
-- Name: categories categories_category_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_category_name_key UNIQUE (category_name);


--
-- TOC entry 3707 (class 2606 OID 16399)
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (category_id);


--
-- TOC entry 3719 (class 2606 OID 16455)
-- Name: loans loans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_pkey PRIMARY KEY (loan_id);


--
-- TOC entry 3709 (class 2606 OID 16420)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 3711 (class 2606 OID 16418)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 3713 (class 2606 OID 16422)
-- Name: users users_student_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_student_number_key UNIQUE (student_number);


--
-- TOC entry 3722 (class 2606 OID 16440)
-- Name: books books_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(category_id) ON DELETE RESTRICT;


--
-- TOC entry 3726 (class 2606 OID 16497)
-- Name: borrowings borrowings_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(book_id);


--
-- TOC entry 3727 (class 2606 OID 16507)
-- Name: borrowings borrowings_book_id_fkey1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_book_id_fkey1 FOREIGN KEY (book_id) REFERENCES public.books(book_id);


--
-- TOC entry 3728 (class 2606 OID 16492)
-- Name: borrowings borrowings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- TOC entry 3729 (class 2606 OID 16502)
-- Name: borrowings borrowings_user_id_fkey1; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.borrowings
    ADD CONSTRAINT borrowings_user_id_fkey1 FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- TOC entry 3723 (class 2606 OID 16461)
-- Name: loans loans_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(book_id) ON DELETE RESTRICT;


--
-- TOC entry 3724 (class 2606 OID 16466)
-- Name: loans loans_processed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_processed_by_fkey FOREIGN KEY (processed_by) REFERENCES public.users(user_id);


--
-- TOC entry 3725 (class 2606 OID 16456)
-- Name: loans loans_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.loans
    ADD CONSTRAINT loans_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE RESTRICT;


-- Completed on 2025-12-19 18:27:04 +03

--
-- PostgreSQL database dump complete
--

\unrestrict vvP7vMaHDGY9ewbLgDb9OZ7sb73MOAU605Cll2qGGgscg85i2Vm6CcCjeFENxXd

