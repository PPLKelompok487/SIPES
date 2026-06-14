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

class TestSIPESProfile(unittest.TestCase):
    BASE_URL = "http://127.0.0.1:8000"

    @classmethod
    def setUpClass(cls):
        print("\n=== Memulai Pengujian Otomatis SIPES (Profile) ===")
        service = Service(ChromeDriverManager().install())
        cls.driver = webdriver.Chrome(service=service)
        cls.driver.implicitly_wait(10)
        cls.driver.maximize_window()

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()
        print("=== Pengujian Otomatis Profile Selesai. Browser Ditutup. ===\n")

    def setUp(self):
        self.driver.delete_all_cookies()
        self.random_id = random.randint(1000, 9999)
        self.test_email = f"profile_{self.random_id}@sipes-test.com"
        self.test_password = "password123"
        self.test_name = f"Profile Tester {self.random_id}"

    def register_and_login_new_user(self):
        """Helper untuk mendaftarkan user baru dan login langsung"""
        driver = self.driver
        # 1. Registrasi
        driver.get(f"{self.BASE_URL}/register")
        
        name_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "name"))
        )
        name_input.send_keys(self.test_name)
        driver.find_element(By.NAME, "email").send_keys(self.test_email)
        role_select = Select(driver.find_element(By.NAME, "role"))
        role_select.select_by_value("pelapor")
        driver.find_element(By.NAME, "password").send_keys(self.test_password)
        driver.find_element(By.NAME, "password_confirmation").send_keys(self.test_password)
        
        btn_register = driver.find_element(By.CLASS_NAME, "btn-register")
        driver.execute_script("arguments[0].click();", btn_register)
        
        # Tunggu sampai dialihkan ke halaman login
        WebDriverWait(driver, 10).until(EC.url_contains("/login"))

        # 2. Login
        email_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "email"))
        )
        email_input.send_keys(self.test_email)
        driver.find_element(By.NAME, "password").send_keys(self.test_password)
        
        btn_login = driver.find_element(By.CLASS_NAME, "btn-login")
        driver.execute_script("arguments[0].click();", btn_login)
        
        # Tunggu sampai berhasil masuk ke dashboard
        WebDriverWait(driver, 10).until(EC.url_contains("/dashboard"))

    def test_1_edit_profile_success(self):
        """Skenario: Berhasil memperbarui nama dan email profil"""
        print("Menjalankan Test 1: Edit Profil Berhasil")
        self.register_and_login_new_user()
        driver = self.driver

        # Buka halaman profil
        driver.get(f"{self.BASE_URL}/profile")
        
        btn_edit = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "btn-edit-profile"))
        )
        driver.execute_script("arguments[0].click();", btn_edit)

        # Tunggu form edit termuat
        WebDriverWait(driver, 10).until(EC.url_contains("/profile/edit"))

        # Isi data profil baru
        new_name = f"Updated Name {self.random_id}"
        new_email = f"updated_{self.random_id}@sipes-test.com"

        name_input = driver.find_element(By.NAME, "name")
        name_input.clear()
        name_input.send_keys(new_name)

        email_input = driver.find_element(By.NAME, "email")
        email_input.clear()
        email_input.send_keys(new_email)

        # Simpan perubahan
        btn_save = driver.find_element(By.CLASS_NAME, "btn-save")
        driver.execute_script("arguments[0].click();", btn_save)

        # Validasi: Kembali ke profil dan ada pesan sukses
        WebDriverWait(driver, 10).until(EC.url_contains("/profile"))
        
        success_el = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-success-custom"))
        )
        self.assertIn("Profil berhasil diperbarui!", success_el.text)

        # Validasi: Nama dan email baru tertera di halaman
        self.assertIn(new_name, driver.page_source)
        self.assertIn(new_email, driver.page_source)

    def test_2_edit_profile_validation_email_taken(self):
        """Skenario: Gagal edit profil karena email sudah digunakan user lain"""
        print("Menjalankan Test 2: Edit Profil Gagal (Email Sudah Terdaftar)")
        self.register_and_login_new_user()
        driver = self.driver

        driver.get(f"{self.BASE_URL}/profile/edit")
        
        # Tunggu form edit termuat
        email_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "email"))
        )
        email_input.clear()
        email_input.send_keys("admin@sipes.com")

        btn_save = driver.find_element(By.CLASS_NAME, "btn-save")
        driver.execute_script("arguments[0].click();", btn_save)

        # Validasi: Ada pesan error bahwa email sudah terdaftar
        error_el = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-danger-custom"))
        )
        self.assertIn("email", error_el.text.lower())

    def test_3_change_password_validation_errors(self):
        """Skenario: Gagal ganti password karena kesalahan input"""
        print("Menjalankan Test 3: Ganti Password Gagal (Validasi Error)")
        self.register_and_login_new_user()
        driver = self.driver

        # 1. Uji password saat ini salah
        driver.get(f"{self.BASE_URL}/profile/password")
        
        curr_pass_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "current_password"))
        )
        curr_pass_input.send_keys("password_salah")
        driver.find_element(By.ID, "password").send_keys("newpassword123")
        driver.find_element(By.ID, "password_confirmation").send_keys("newpassword123")
        
        btn_save = driver.find_element(By.CLASS_NAME, "btn-save")
        driver.execute_script("arguments[0].click();", btn_save)
        
        error_el = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-danger-custom"))
        )
        self.assertIn("Password saat ini tidak sesuai", error_el.text)

        # 2. Uji konfirmasi password tidak cocok
        driver.get(f"{self.BASE_URL}/profile/password")
        curr_pass_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "current_password"))
        )
        curr_pass_input.send_keys(self.test_password)
        driver.find_element(By.ID, "password").send_keys("newpassword123")
        driver.find_element(By.ID, "password_confirmation").send_keys("different_confirm")
        
        btn_save = driver.find_element(By.CLASS_NAME, "btn-save")
        driver.execute_script("arguments[0].click();", btn_save)
        
        error_el = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-danger-custom"))
        )
        self.assertTrue("confirmation" in error_el.text.lower() or "konfirmasi" in error_el.text.lower())

        # 3. Uji password kurang dari 8 karakter
        driver.get(f"{self.BASE_URL}/profile/password")
        curr_pass_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "current_password"))
        )
        curr_pass_input.send_keys(self.test_password)
        driver.find_element(By.ID, "password").send_keys("short")
        driver.find_element(By.ID, "password_confirmation").send_keys("short")
        
        btn_save = driver.find_element(By.CLASS_NAME, "btn-save")
        driver.execute_script("arguments[0].click();", btn_save)
        
        error_el = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-danger-custom"))
        )
        self.assertTrue("least 8" in error_el.text.lower() or "minimal 8" in error_el.text.lower() or "8 karakter" in error_el.text.lower())

    def test_4_change_password_success(self):
        """Skenario: Berhasil ganti password dan bisa login menggunakan password baru"""
        print("Menjalankan Test 4: Ganti Password Berhasil")
        self.register_and_login_new_user()
        driver = self.driver

        driver.get(f"{self.BASE_URL}/profile/password")
        
        curr_pass_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "current_password"))
        )
        new_password = "NewSecurePassword123"
        curr_pass_input.send_keys(self.test_password)
        driver.find_element(By.ID, "password").send_keys(new_password)
        driver.find_element(By.ID, "password_confirmation").send_keys(new_password)
        
        btn_save = driver.find_element(By.CLASS_NAME, "btn-save")
        driver.execute_script("arguments[0].click();", btn_save)

        # Validasi: Kembali ke profil dan ada pesan sukses
        WebDriverWait(driver, 10).until(EC.url_contains("/profile"))
        
        success_el = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-success-custom"))
        )
        self.assertIn("Password berhasil diubah!", success_el.text)

        # Bersihkan cookies untuk logout secara efektif
        driver.delete_all_cookies()

        # Login menggunakan email yang sama dan password baru
        driver.get(f"{self.BASE_URL}/login")
        email_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "email"))
        )
        email_input.send_keys(self.test_email)
        driver.find_element(By.NAME, "password").send_keys(new_password)
        
        btn_login = driver.find_element(By.CLASS_NAME, "btn-login")
        driver.execute_script("arguments[0].click();", btn_login)

        # Validasi: Berhasil masuk ke dashboard
        WebDriverWait(driver, 10).until(EC.url_contains("/dashboard"))

if __name__ == "__main__":
    unittest.main(testRunner=HtmlTestRunner.HTMLTestRunner(output='tests-selenium/reports'))
