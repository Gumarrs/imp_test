# 🧠 IMP Blog — Django Implementation

## 📘 Overview
Implementasi **Django** dari proyek **Assessment Test Software Engineer**  
untuk **PT Informatika Media Pratama**.

Aplikasi ini merupakan sistem **Blog sederhana** yang memiliki fitur:
- Autentikasi (Sign Up, Sign In, Sign Out)
- CRUD Postingan dengan gambar
- Pagination
- UI berbasis **DaisyUI + TailwindCSS**

---

## ⚙️ Tech Stack

| Komponen | Versi | Deskripsi |
|-----------|--------|------------|
| **Python** | 3.8 | Bahasa utama |
| **Django** | 4.2 | Web framework |
| **PostgreSQL** | 13 | Database |
| **TailwindCSS + DaisyUI** | via CDN | UI Framework |
| **Pillow** | 10+ | Gambar (ImageField) |
| **psycopg2** | 2.9.9 | Driver PostgreSQL |
| **pybord** | 2.9.9 | Dependency tambahan proyek |
| **django-cors-headers** | 4.4.0|
| **drf-yasg** | 1.21.10|



---

## 📂 Struktur Proyek

```
django/
├── manage.py
├── setting/
│   ├── __init__.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
└── webapp/
    ├── models.py
    ├── views.py
    ├── urls.py
    ├── templates/
    │   ├── base.html
    │   ├── index.html
    │   ├── register.html
    │   └── blog/
    │       ├── index.html
    │       ├── detail.html
    │       └── form.html
    └── migrations/
```

---

## 🧩 Installation Guide

### 1️⃣ Prasyarat
Pastikan kamu sudah menginstal:
- **Python 3.8**
- **PostgreSQL 13**
- **pip** (package manager Python)

---

### 2️⃣ Clone Repository
```bash
git clone https://github.com/your-username/software-engineer-assessment-imp.git
cd software-engineer-assessment-imp/django
```

---

### 3️⃣ Buat Virtual Environment
```bash
python -m venv env
env\Scripts\activate       # Windows
# atau
source env/bin/activate    # Linux / macOS
```

---

### 4️⃣ Install Dependencies (Manual)
Jalankan satu per satu:

```bash
pip install django==4.2
pip install psycopg2==2.9.9
pip install pillow
pip install pybord==2.9.9
```

Verifikasi instalasi:
```bash
pip list
```

---

### 5️⃣ Konfigurasi Database
Edit file `setting/settings.py` dan pastikan seperti berikut:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'db_imp',
        'USER': 'postgres',
        'PASSWORD': 'agus12',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

---

### 6️⃣ Setup Media Folder
Tambahkan di `settings.py` (bagian bawah):

```python
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'
```

Lalu tambahkan di `setting/urls.py`:

```python
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # ... urls lainnya ...
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

---

### 7️⃣ Migrasi Database
Buat struktur tabel dan apply migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

---

### 8️⃣ Jalankan Server
```bash
python manage.py runserver
```

Akses di browser:
👉 http://127.0.0.1:8000/

---

## 🧠 Fitur Aplikasi

### 🔐 Authentication
- **Register**: Buat akun baru (name, email, password)
- **Login**: Autentikasi dengan email + password
- **Logout**: Konfirmasi logout menggunakan modal DaisyUI

### 📝 Post Management
- **List Post**: Semua postingan (grid 3 kolom, dengan pagination)
- **Create Post**: Tambah postingan baru (judul, konten, upload gambar)
- **Edit Post**: Ubah judul, konten, dan gambar
- **Delete Post**: Hapus postingan dengan konfirmasi
- **Detail View**: Buka halaman detail per posting

### 💅 UI / UX
- Desain modern dan clean dengan **DaisyUI + Tailwind (CDN)**
- Card layout untuk setiap posting
- Alert pesan otomatis muncul & hilang
- Modal untuk logout konfirmasi

---

## 🧾 Contoh Alur Pengguna

1. **Register akun baru** di `/register`
2. **Login** di halaman utama `/`
3. **Buat postingan** di `/blog/create`
4. **Lihat daftar postingan** di `/blog`
5. **Edit / Hapus** postingan
6. **Logout** melalui modal di navbar

---

## 🧠 Catatan Tambahan

- Tidak menggunakan model `User` bawaan Django — melainkan custom `User` di `models.py`.
- Password terenkripsi menggunakan `make_password()`.
- Session-based authentication (`request.session`).
- Pagination default: **6 posting per halaman**.
- Semua upload gambar tersimpan di:  
  ```
  media/posts/
  ```


