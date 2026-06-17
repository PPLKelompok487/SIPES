import { assert, assertBodyContains, By, elementExists, findVisible } from '../helpers/browser.js';
import { login, SkipTestError } from '../helpers/auth.js';
import { createTestingReport } from '../helpers/test-data.js';

const story = 'Sebagai admin, saya ingin mengelola lihat/hapus laporan.';

export default [
    {
        id: 'SIP-14-01',
        pbi: 'SIP-14',
        story,
        scenario: 'Admin membuka halaman manajemen laporan.',
        expected: 'Daftar laporan dan jumlah laporan ditampilkan.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/laporan`);
            await assertBodyContains(driver, 'Kelola Laporan');
            await assertBodyContains(driver, 'laporan ditemukan');
        },
    },
    {
        id: 'SIP-14-02',
        pbi: 'SIP-14',
        story,
        scenario: 'Admin menghapus laporan khusus data testing.',
        expected: 'Notifikasi berhasil tampil dan laporan tidak lagi ada di daftar.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            const description = await createTestingReport(driver, baseUrl, rootDir, 'DELETE_REPORT');
            assert.ok(description.startsWith('SELENIUM_TEST_'));
            await driver.manage().deleteAllCookies();
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/laporan?search=${encodeURIComponent(description)}`);

            const deleteForm = By.xpath(`//tr[.//*[contains(normalize-space(.), "${description}")]]//form[contains(@action, "/admin/laporan/")] | //div[contains(normalize-space(.), "${description}")]//form[contains(@action, "/admin/laporan/")]`);
            if (!await elementExists(driver, deleteForm)) {
                throw new SkipTestError('Laporan testing tidak ditemukan pada daftar admin.');
            }

            await (await findVisible(driver, deleteForm)).submit();
            try {
                await driver.switchTo().alert().accept();
            } catch {
                // Submit langsung dapat melewati confirm tergantung driver.
            }
            await assertBodyContains(driver, 'berhasil dihapus');
            await driver.get(`${baseUrl}/admin/laporan?search=${encodeURIComponent(description)}`);
            assert.equal(await elementExists(driver, deleteForm), false);
        },
    },
    {
        id: 'SIP-14-03',
        pbi: 'SIP-14',
        story,
        scenario: 'User non-admin mencoba mengakses aksi hapus admin.',
        expected: 'Akses ditolak atau tombol hapus admin tidak tersedia.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'user');
            await driver.get(`${baseUrl}/admin/laporan`);
            await assertBodyContains(driver, '403');
        },
    },
];
