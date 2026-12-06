# SmartResto — Smart Restaurant POS & AI Menu Recommender

SmartResto adalah aplikasi manajemen restoran modern berbasis **Laravel (Backend API)** dan **React + Vite (Frontend)** yang dilengkapi integrasi **Google Gemini AI** untuk rekomendasi menu berbasis bahasa alami (*Natural Language Recommender*) serta *AI Upselling* pada kasir (POS).

---

## Struktur Proyek

```text
UAS/
├── backend/                # Laravel 13 REST API & Sanctum Auth
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/   # Auth, Menu, Category, Table, Transaction, Ingredient, Dashboard, User, Ai
│   │   │   └── Resources/         # API Resource formatting
│   │   ├── Models/                # Eloquent Models
│   │   └── Services/AiService.php # Integrasi Google Gemini AI
│   ├── config/                    # Konfigurasi Laravel & services.php (Gemini)
│   ├── database/
│   │   ├── migrations/            # Skema tabel SmartResto & Sanctum
│   │   └── seeders/               # DatabaseSeeder (user, kategori, menu, bahan, transaksi)
│   └── routes/api.php             # Endpoint REST API
├── frontend/               # React 19 + Vite + Tailwind CSS v4
│   └── src/
│       ├── api/                   # Konfigurasi Axios & endpoint wrapper
│       ├── components/            # Komponen UI (Navbar, Footer, MenuCard, Modals, Sidebar)
│       ├── context/               # AuthContext, CartContext, MenuContext
│       └── pages/                 # Halaman Public, POS Cashier, dan Admin Dashboard
├── .gitignore              # Aturan ignore untuk Git & pengumpulan
└── README.md               # Dokumentasi proyek
```

---

## Prasyarat

- **PHP** >= 8.3 & **Composer**
- **Node.js** >= 18 & **npm**
- **Database**: MySQL / MariaDB atau SQLite
- **API Key Google Gemini** (opsional jika hanya menjalankan mode fallback lokal, direkomendasikan untuk fitur AI penuh)

---

## Instalasi & Konfigurasi

### 1. Backend (Laravel)

```bash
cd backend
composer install
```

Salin file konfigurasi contoh dan buat `APP_KEY`:

```bash
cp .env.example .env
php artisan key:generate
```

Buka `backend/.env` dan sesuaikan konfigurasi database serta Gemini AI:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smartresto
DB_USERNAME=root
DB_PASSWORD=

# Gemini AI
GEMINI_API_KEY=isi_api_key_gemini_anda
GEMINI_MODEL=gemini-2.5-flash
GEMINI_VERIFY_SSL=true
```

> **Catatan Keamanan:** Jangan pernah mengunggah atau menyertakan file `.env` yang berisi API key, password, atau kredensial ke Git maupun arsip ZIP pengumpulan.

Jalankan migrasi, seeder, dan buat symlink storage:

```bash
php artisan migrate --seed
php artisan storage:link
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
```

Secara default frontend terhubung ke `http://localhost:8000/api` (dapat diubah melalui environment variable `VITE_API_URL` pada `frontend/.env.local` bila diperlukan).

---

## Menjalankan Aplikasi

Jalankan kedua server pada terminal terpisah:

**Terminal 1 — Backend Laravel:**
```bash
cd backend
php artisan serve
```
Backend berjalan di `http://localhost:8000`.

**Terminal 2 — Frontend React:**
```bash
cd frontend
npm run dev
```
Frontend berjalan di `http://localhost:5173`.

---

## Akun Demo (Hasil Seeder)

| Role | Email | Password |
|---|---|---|
| Admin / Manager | `admin@smartresto.com` | `password` |
| Kasir 1 | `kasir@smartresto.com` | `password` |
| Kasir 2 | `kasir2@smartresto.com` | `password` |

---

## Pengujian & Verifikasi

**Backend:**
```bash
cd backend
php artisan test
```

**Frontend (Lint & Production Build):**
```bash
cd frontend
npm run lint
npm run build
```
