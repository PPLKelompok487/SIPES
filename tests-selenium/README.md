# Panduan Pengujian Otomatis (Automation Testing) dengan Selenium

Folder ini berisi skenario pengujian otomatis untuk menguji fitur **Autentikasi (Register & Login)** pada aplikasi **SIPES** menggunakan **Python** dan **Selenium WebDriver**.

---

## 📋 Persyaratan Sistem
Sebelum menjalankan pengujian, pastikan sistem Anda memiliki:
1. **Python 3.x** terinstal (bisa dicek dengan perintah `python --version` di terminal).
2. **Google Chrome** terinstal (WebDriver akan diunduh secara otomatis menggunakan `webdriver-manager`).

---

## 🛠️ Langkah Instalasi

1. Buka terminal atau PowerShell, lalu arahkan ke folder ini:
   ```bash
   cd SIPES/tests-selenium
   ```
2. Instal library Python yang diperlukan menggunakan file `requirements.txt`:
   ```bash
   pip install -r requirements.txt
   ```

---

## 🚀 Cara Menjalankan Pengujian

1. **Jalankan Aplikasi SIPES Terlebih Dahulu**
   Pastikan database Anda sudah di-seed (`php artisan db:seed` agar akun admin aktif) dan web server lokal Laravel Anda menyala. Jalankan perintah berikut di folder `SIPES`:
   ```bash
   php artisan serve
   ```
   *Secara default, aplikasi akan berjalan di `http://127.0.0.1:8000`.*

2. **Jalankan Script Pengujian**
   Buka tab terminal/PowerShell baru di folder `SIPES` dan jalankan script pengujian sesuai kebutuhan:

   * **Pengujian Autentikasi (Registrasi & Login):**
     ```bash
     python tests-selenium/test_auth.py
     ```
   * **Pengujian Kelola Profil (Edit Profil & Ganti Password):**
     ```bash
     python tests-selenium/test_profile.py
     ```
   * **Pengujian Kelola Laporan (Buat Laporan, Otorisasi, Kelola Status Admin, Hapus Laporan):**
     ```bash
     python tests-selenium/test_reports.py
     ```

3. **Lihat Hasil Uji**
   * Browser Chrome akan terbuka secara otomatis untuk menyimulasikan seluruh langkah pengujian.
   * Setelah selesai, terminal akan menampilkan konfirmasi bahwa pengujian berhasil, dan laporan HTML akan dibuat.
   * Laporan visual interaktif (HTML) dapat ditemukan di folder:
     `SIPES/tests-selenium/reports/`
   * Buka file `.html` terbaru sesuai modul yang diuji (misal: `TestResults___main__.TestSIPESProfile_YYYY-MM-DD_HH-MM-SS.html`) di browser Chrome Anda untuk melihat detail grafik hijau/merah dari pengujian.

