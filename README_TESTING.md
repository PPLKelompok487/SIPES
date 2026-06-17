# Automation Testing Selenium SIPES Sprint 2

## Tools yang Digunakan

- Selenium WebDriver untuk JavaScript
- Node.js
- Google Chrome/Chromium
- Laravel development server

## Base URL

`http://127.0.0.1:8000` (dapat dioverride melalui `SELENIUM_BASE_URL`).

## Role Akun yang Digunakan

- Pelapor: `SELENIUM_USER_EMAIL` dan `SELENIUM_USER_PASSWORD`
- Admin: `SELENIUM_ADMIN_EMAIL` dan `SELENIUM_ADMIN_PASSWORD`
- Petugas: `SELENIUM_PETUGAS_EMAIL` dan `SELENIUM_PETUGAS_PASSWORD`

## Test Case Sprint 2

| Kode PBI | User Story | Skenario | Expected Result | Actual Result | Status | Screenshot jika gagal |
|---|---|---|---|---|---|---|
| SIP-8 | Sebagai pengguna, saya ingin melihat detail laporan agar dapat mengetahui informasi laporan secara lengkap. | SIP-8-01: Pengguna membuka daftar dan memilih detail laporan miliknya. | Halaman detail laporan dapat dibuka. | Sesuai expected result. | PASSED | - |
| SIP-8 | Sebagai pengguna, saya ingin melihat detail laporan agar dapat mengetahui informasi laporan secara lengkap. | SIP-8-02: Detail laporan menampilkan informasi penting. | Deskripsi, status, tanggal, dan lokasi tampil. | Sesuai expected result. | PASSED | - |
| SIP-8 | Sebagai pengguna, saya ingin melihat detail laporan agar dapat mengetahui informasi laporan secara lengkap. | SIP-8-03: Pengguna membuka detail laporan dengan ID tidak valid. | Sistem menampilkan not found atau respons penolakan yang sesuai. | Sesuai expected result. | PASSED | - |
| SIP-12 | Sebagai admin, saya ingin melihat ringkasan laporan dalam dashboard. | SIP-12-01: Admin membuka dashboard dan melihat ringkasan laporan. | Dashboard menampilkan total laporan dan ringkasan status. | Sesuai expected result. | PASSED | - |
| SIP-12 | Sebagai admin, saya ingin melihat ringkasan laporan dalam dashboard. | SIP-12-02: Pengguna non-admin mencoba mengakses fungsi dashboard admin. | Kontrol admin tidak tersedia bagi pengguna biasa. | Sesuai expected result. | PASSED | - |
| SIP-13 | Sebagai admin/petugas, saya ingin mengubah status laporan. | SIP-13-01: Admin mengubah status laporan testing dari menunggu menjadi diverifikasi. | Status baru tersimpan dan tampil pada detail laporan. | Sesuai expected result. | PASSED | - |
| SIP-13 | Sebagai admin/petugas, saya ingin mengubah status laporan. | SIP-13-02: Petugas mengubah laporan testing sesuai workflow status. | Petugas dapat mengubah status diverifikasi menjadi diproses. | Waiting for element to be located By(css selector, *[name="status"])<br>Wait timed out after 10097ms | FAILED | [Lihat screenshot](tests/selenium/artifacts/SIP-13-02-2026-06-15T14-50-31-083Z.png) |
| SIP-13 | Sebagai admin/petugas, saya ingin mengubah status laporan. | SIP-13-03: User biasa mencoba mengubah status laporan. | Akses ditolak dan kontrol ubah status tidak tersedia. | Sesuai expected result. | PASSED | - |
| SIP-14 | Sebagai admin, saya ingin mengelola lihat/hapus laporan. | SIP-14-01: Admin membuka halaman manajemen laporan. | Daftar laporan dan jumlah laporan ditampilkan. | Sesuai expected result. | PASSED | - |
| SIP-14 | Sebagai admin, saya ingin mengelola lihat/hapus laporan. | SIP-14-02: Admin menghapus laporan khusus data testing. | Notifikasi berhasil tampil dan laporan tidak lagi ada di daftar. | Sesuai expected result. | PASSED | - |
| SIP-14 | Sebagai admin, saya ingin mengelola lihat/hapus laporan. | SIP-14-03: User non-admin mencoba mengakses aksi hapus admin. | Akses ditolak atau tombol hapus admin tidak tersedia. | Sesuai expected result. | PASSED | - |
| SIP-15 | Sebagai admin, saya ingin mengelola data pengguna. | SIP-15-01: Admin membuka halaman manajemen pengguna. | Daftar pengguna ditampilkan. | Sesuai expected result. | PASSED | - |
| SIP-15 | Sebagai admin, saya ingin mengelola data pengguna. | SIP-15-02: Admin menambah pengguna testing. | Pengguna testing baru tersimpan melalui halaman admin. | Fitur tambah pengguna melalui halaman admin belum tersedia. | NOT RUN | - |
| SIP-15 | Sebagai admin, saya ingin mengelola data pengguna. | SIP-15-03: Admin mengedit nama atau email pengguna testing. | Perubahan data pengguna testing tersimpan. | Fitur edit nama/email pengguna melalui halaman admin belum tersedia. | NOT RUN | - |
| SIP-15 | Sebagai admin, saya ingin mengelola data pengguna. | SIP-15-04: Admin menghapus pengguna testing. | Hanya pengguna berprefix SELENIUM_TEST_ yang dihapus. | Sesuai expected result. | PASSED | - |
| SIP-15 | Sebagai admin, saya ingin mengelola data pengguna. | SIP-15-05: Admin mengirim input kosong atau email tidak valid. | Pesan validasi ditampilkan pada form admin. | Form tambah/edit pengguna admin belum tersedia untuk menguji validasi. | NOT RUN | - |
| SIP-15 | Sebagai admin, saya ingin mengelola data pengguna. | SIP-15-06: User non-admin membuka halaman manajemen pengguna. | Sistem menolak akses. | Sesuai expected result. | PASSED | - |
| SIP-16 | Sebagai pengguna dan admin, saya ingin mencari dan memfilter laporan. | SIP-16-01: Pengguna mencari laporan berdasarkan kata kunci. | Hanya hasil yang sesuai kata kunci yang ditampilkan. | Sesuai expected result. | PASSED | - |
| SIP-16 | Sebagai pengguna dan admin, saya ingin mencari dan memfilter laporan. | SIP-16-02: Pengguna memfilter laporan berdasarkan status. | Hasil sesuai status yang dipilih. | Sesuai expected result. | PASSED | - |
| SIP-16 | Sebagai pengguna dan admin, saya ingin mencari dan memfilter laporan. | SIP-16-03: Admin mencari dan memfilter laporan. | Daftar admin menampilkan laporan yang sesuai pencarian dan status. | Sesuai expected result. | PASSED | - |
| SIP-16 | Sebagai pengguna dan admin, saya ingin mencari dan memfilter laporan. | SIP-16-04: Pencarian menggunakan kata kunci yang tidak ada. | Sistem menampilkan hasil kosong atau pesan data tidak ditemukan. | Sesuai expected result. | PASSED | - |

## Cara Menjalankan Test

Siapkan environment variable akun, kemudian jalankan:

```powershell
php artisan serve
npm run test:selenium
```

Runner tidak menjalankan migration atau seeder. Data yang dibuat automation memakai prefix `SELENIUM_TEST_`. Mode browser default adalah headless; gunakan `SELENIUM_HEADLESS=false` untuk menampilkan browser.

## Waktu Test Dijalankan

15/6/2026, 21.52.00

## Ringkasan Hasil

- Total test: 21
- Passed: 17
- Failed: 1
- Not run: 3
