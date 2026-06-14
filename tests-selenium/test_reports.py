import unittest
import HtmlTestRunner
import time
import random
import os
import base64
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select

class TestSIPESReports(unittest.TestCase):
    BASE_URL = "http://127.0.0.1:8000"
    dummy_image_path = None

    @classmethod
    def setUpClass(cls):
        print("\n=== Memulai Pengujian Otomatis SIPES (Reports & Admin) ===")
        service = Service(ChromeDriverManager().install())
        cls.driver = webdriver.Chrome(service=service)
        cls.driver.implicitly_wait(10)
        cls.driver.maximize_window()

        # Buat file gambar dummy 1x1 px valid untuk pengujian upload
        cls.dummy_image_path = os.path.abspath("tests-selenium/dummy_test_photo.png")
        # 1x1 transparent PNG base64
        png_data = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=")
        with open(cls.dummy_image_path, "wb") as f:
            f.write(png_data)

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()
        # Hapus file gambar dummy setelah semua test selesai
        if cls.dummy_image_path and os.path.exists(cls.dummy_image_path):
            os.remove(cls.dummy_image_path)
        print("=== Pengujian Otomatis Reports Selesai. Browser Ditutup. ===\n")

    def setUp(self):
        self.driver.delete_all_cookies()
        self.random_id = random.randint(1000, 9999)
        self.test_email = f"reporter_{self.random_id}@sipes-test.com"
        self.test_password = "password123"
        self.test_name = f"Reporter {self.random_id}"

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

    def test_1_create_report_success(self):
        """Skenario: Pelapor berhasil membuat laporan sampah baru"""
        print("Menjalankan Test 1: Kirim Laporan Baru Berhasil")
        self.register_and_login_new_user()
        driver = self.driver

        driver.get(f"{self.BASE_URL}/reports/create")
        
        # Tunggu form create termuat
        desc_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "description"))
        )
        description_text = f"Tumpukan sampah plastik menyumbat selokan di RT {self.random_id}."
        desc_input.send_keys(description_text)
        driver.find_element(By.ID, "location").send_keys("Jl. Anggrek No. 24, Bandung")
        
        # Upload gambar dummy
        driver.find_element(By.ID, "photo").send_keys(self.dummy_image_path)
        
        # Submit form
        btn_submit = driver.find_element(By.XPATH, "//button[@type='submit']")
        driver.execute_script("arguments[0].click();", btn_submit)

        # Validasi: Dialihkan ke /reports
        WebDriverWait(driver, 10).until(EC.url_contains("/reports"))
        
        # Validasi: Laporan baru tercantum di halaman
        self.assertIn(description_text[:40], driver.page_source)

    def test_2_admin_access_control_forbidden_for_user(self):
        """Skenario: Memastikan user biasa tidak dapat mengakses halaman admin"""
        print("Menjalankan Test 2: Cek Otorisasi (Pelapor tidak boleh masuk Admin)")
        self.register_and_login_new_user()
        driver = self.driver

        # Coba buka halaman admin
        driver.get(f"{self.BASE_URL}/admin/laporan")
        
        # Validasi: Muncul error 403 Forbidden
        WebDriverWait(driver, 10).until(
            lambda d: "403" in d.page_source or "hanya dapat diakses oleh admin" in d.page_source.lower()
        )

    def test_3_admin_change_report_status(self):
        """Skenario: Admin berhasil mengubah status laporan dan pelapor melihat pembaruan status tersebut"""
        print("Menjalankan Test 3: Admin Mengubah Status Laporan")
        
        # 1. Login sebagai pelapor dan buat laporan terlebih dahulu
        self.register_and_login_new_user()
        driver = self.driver
        driver.get(f"{self.BASE_URL}/reports/create")
        
        desc_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "description"))
        )
        description_text = f"Laporan khusus untuk status update {self.random_id}."
        desc_input.send_keys(description_text)
        driver.find_element(By.ID, "location").send_keys("Jl. Kaktus No. 5")
        driver.find_element(By.ID, "photo").send_keys(self.dummy_image_path)
        
        btn_submit = driver.find_element(By.XPATH, "//button[@type='submit']")
        driver.execute_script("arguments[0].click();", btn_submit)
        
        WebDriverWait(driver, 10).until(EC.url_contains("/reports"))

        # Logout pelapor
        driver.delete_all_cookies()

        # 2. Login sebagai Admin
        driver.get(f"{self.BASE_URL}/login")
        email_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "email"))
        )
        email_input.send_keys("admin@sipes.com")
        driver.find_element(By.NAME, "password").send_keys("admin123")
        
        btn_login = driver.find_element(By.CLASS_NAME, "btn-login")
        driver.execute_script("arguments[0].click();", btn_login)
        
        WebDriverWait(driver, 10).until(EC.url_contains("/dashboard"))

        # Buka halaman admin
        driver.get(f"{self.BASE_URL}/admin/laporan")
        
        # Pastikan laporan kita ada di daftar paling atas admin
        WebDriverWait(driver, 10).until(
            lambda d: description_text[:40] in d.page_source
        )

        # Ambil elemen select status pertama
        select_element = driver.find_element(By.CLASS_NAME, "sel-status")
        Select(select_element).select_by_value("diproses")

        # Klik simpan status di baris tersebut
        submit_btn = select_element.find_element(By.XPATH, "./following-sibling::button")
        driver.execute_script("arguments[0].click();", submit_btn)

        # Validasi: Menampilkan alert sukses
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "alert-success"))
        )

        # Logout Admin
        driver.delete_all_cookies()

        # 3. Login kembali sebagai Pelapor untuk memverifikasi perubahan status
        driver.get(f"{self.BASE_URL}/login")
        email_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.NAME, "email"))
        )
        email_input.send_keys(self.test_email)
        driver.find_element(By.NAME, "password").send_keys(self.test_password)
        
        btn_login = driver.find_element(By.CLASS_NAME, "btn-login")
        driver.execute_script("arguments[0].click();", btn_login)
        
        WebDriverWait(driver, 10).until(EC.url_contains("/dashboard"))

        driver.get(f"{self.BASE_URL}/reports")
        
        # Validasi: Status laporan berubah menjadi "Diproses"
        WebDriverWait(driver, 10).until(
            lambda d: "Diproses" in d.page_source
        )

    def test_4_delete_report(self):
        """Skenario: Pelapor berhasil menghapus laporan sampahnya sendiri"""
        print("Menjalankan Test 4: Hapus Laporan Berhasil")
        self.register_and_login_new_user()
        driver = self.driver

        # Buat laporan baru
        driver.get(f"{self.BASE_URL}/reports/create")
        desc_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "description"))
        )
        description_text = f"Sampah daun gugur menumpuk di depan rumah {self.random_id}."
        desc_input.send_keys(description_text)
        driver.find_element(By.ID, "location").send_keys("Jl. Daun No. 99")
        driver.find_element(By.ID, "photo").send_keys(self.dummy_image_path)
        
        btn_submit = driver.find_element(By.XPATH, "//button[@type='submit']")
        driver.execute_script("arguments[0].click();", btn_submit)
        
        WebDriverWait(driver, 10).until(EC.url_contains("/reports"))

        # Masuk ke riwayat laporan
        driver.get(f"{self.BASE_URL}/reports")
        
        # Pastikan laporan ada
        WebDriverWait(driver, 10).until(
            lambda d: description_text[:40] in d.page_source
        )

        # Temukan tombol hapus (form delete pertama) dan klik
        delete_btn = driver.find_element(By.XPATH, "//form[contains(@action, 'reports')]/button[contains(@class, 'btn-outline-danger')]")
        driver.execute_script("arguments[0].click();", delete_btn)

        # Konfirmasi JS alert confirmation
        WebDriverWait(driver, 10).until(EC.alert_is_present())
        alert = driver.switch_to.alert
        alert.accept()

        # Validasi: Alert sukses terhapus ditampilkan
        WebDriverWait(driver, 10).until(
            lambda d: "Laporan berhasil dihapus" in d.page_source
        )
        self.assertNotIn(description_text, driver.page_source)

if __name__ == "__main__":
    unittest.main(testRunner=HtmlTestRunner.HTMLTestRunner(output='tests-selenium/reports'))
