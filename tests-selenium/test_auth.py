import unittest
import HtmlTestRunner
import time
import random
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select

class TestSIPESAuth(unittest.TestCase):
    BASE_URL = "http://127.0.0.1:8000"
    registered_email = None
    registered_password = None

    @classmethod
    def setUpClass(cls):
        print("\n=== Memulai Pengujian Otomatis SIPES (Auth) ===")
        # Setup Chrome driver menggunakan webdriver-manager
        service = Service(ChromeDriverManager().install())
        cls.driver = webdriver.Chrome(service=service)
        cls.driver.implicitly_wait(10)
        cls.driver.maximize_window()

    @classmethod
    def tearDownClass(cls):
        # Menutup browser setelah semua pengujian selesai
        cls.driver.quit()
        print("=== Pengujian Otomatis Selesai. Browser Ditutup. ===\n")

    def setUp(self):
        # Bersihkan cookies sebelum setiap pengujian
        self.driver.delete_all_cookies()
        # Membuat email acak untuk pengujian registrasi
        self.random_id = random.randint(1000, 9999)
        self.test_email = f"user_{self.random_id}@sipes-test.com"
        self.test_password = "password123"

    def test_1_register_failed_password_mismatch(self):
        """Skenario: Pendaftaran gagal karena password konfirmasi tidak cocok"""
        print("Menjalankan Test 1: Registrasi Gagal (Password Tidak Cocok)")
        driver = self.driver
        driver.get(f"{self.BASE_URL}/register")

        # Mengisi form registrasi
        driver.find_element(By.NAME, "name").send_keys("Test Mismatch")
        driver.find_element(By.NAME, "email").send_keys(self.test_email)
        
        # Memilih kategori pengguna (role)
        role_select = Select(driver.find_element(By.NAME, "role"))
        role_select.select_by_value("pelapor")

        driver.find_element(By.NAME, "password").send_keys(self.test_password)
        driver.find_element(By.NAME, "password_confirmation").send_keys("different_password")
        
        # Klik tombol daftar
        driver.find_element(By.CLASS_NAME, "btn-register").click()
        
        # Tunggu 2 detik untuk melihat feedback visual
        time.sleep(2)
        
        # Validasi: Tetap berada di halaman register
        current_url = driver.current_url
        self.assertTrue("/register" in current_url, f"Harusnya tetap di halaman /register, tapi ke {current_url}")
        
        # Validasi: Alert error ditampilkan
        error_alerts = driver.find_elements(By.CLASS_NAME, "alert-danger")
        self.assertTrue(len(error_alerts) > 0, "Alert error harusnya muncul karena password tidak cocok")

    def test_2_register_success(self):
        """Skenario: Pendaftaran berhasil dengan data valid"""
        print("Menjalankan Test 2: Registrasi Berhasil")
        driver = self.driver
        driver.get(f"{self.BASE_URL}/register")

        # Mengisi form registrasi
        driver.find_element(By.NAME, "name").send_keys(f"Pelapor {self.random_id}")
        driver.find_element(By.NAME, "email").send_keys(self.test_email)
        
        # Memilih kategori pengguna
        role_select = Select(driver.find_element(By.NAME, "role"))
        role_select.select_by_value("pelapor")

        driver.find_element(By.NAME, "password").send_keys(self.test_password)
        driver.find_element(By.NAME, "password_confirmation").send_keys(self.test_password)
        
        # Klik tombol daftar
        driver.find_element(By.CLASS_NAME, "btn-register").click()
        
        # Simpan kredensial untuk digunakan pada pengujian login selanjutnya
        TestSIPESAuth.registered_email = self.test_email
        TestSIPESAuth.registered_password = self.test_password
        
        # Tunggu pengalihan halaman selesai
        time.sleep(3)
        
        # Validasi: Dialihkan ke halaman login setelah registrasi sukses
        current_url = driver.current_url
        self.assertTrue("/login" in current_url, f"Harusnya masuk ke /login setelah registrasi sukses, tetapi ke {current_url}")
        
        # Validasi: Pesan sukses ditampilkan
        success_alerts = driver.find_elements(By.CLASS_NAME, "alert-success")
        self.assertTrue(len(success_alerts) > 0, "Alert sukses harusnya muncul setelah registrasi")

    def test_3_login_failed_invalid_credentials(self):
        """Skenario: Login gagal karena password salah"""
        print("Menjalankan Test 3: Login Gagal (Kredensial Salah)")
        driver = self.driver
        driver.get(f"{self.BASE_URL}/login")

        # Mengisi email acak yang belum terdaftar atau password salah
        driver.find_element(By.NAME, "email").send_keys(self.test_email)
        driver.find_element(By.NAME, "password").send_keys("password_salah_123")
        
        # Klik tombol masuk
        driver.find_element(By.CLASS_NAME, "btn-login").click()
        
        time.sleep(2)
        
        # Validasi: Tetap berada di halaman login
        current_url = driver.current_url
        self.assertTrue("/login" in current_url, f"Harusnya tetap di halaman /login, tetapi ke {current_url}")
        
        # Validasi: Alert error ditampilkan
        error_alerts = driver.find_elements(By.CLASS_NAME, "alert-danger")
        self.assertTrue(len(error_alerts) > 0, "Alert error harusnya muncul karena login gagal")

    def test_4_login_success(self):
        """Skenario: Login berhasil menggunakan kredensial yang dibuat pada Test 2"""
        print("Menjalankan Test 4: Login Berhasil")
        email = TestSIPESAuth.registered_email
        password = TestSIPESAuth.registered_password
        
        if not email or not password:
            self.skipTest("Pengujian login sukses dilewati karena kredensial pendaftaran tidak ditemukan")

        driver = self.driver
        driver.get(f"{self.BASE_URL}/login")

        # Mengisi form login
        driver.find_element(By.NAME, "email").send_keys(email)
        driver.find_element(By.NAME, "password").send_keys(password)
        
        # Klik tombol masuk
        driver.find_element(By.CLASS_NAME, "btn-login").click()
        
        time.sleep(3)
        
        # Validasi: Dialihkan ke halaman dashboard setelah sukses login
        current_url = driver.current_url
        self.assertTrue("/dashboard" in current_url, f"Harusnya masuk ke /dashboard setelah login sukses, tetapi ke {current_url}")

if __name__ == "__main__":
    unittest.main(testRunner=HtmlTestRunner.HTMLTestRunner(output='tests-selenium/reports'))
