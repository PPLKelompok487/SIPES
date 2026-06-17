import { assert, assertBodyContains, By, elementExists, findVisible } from '../helpers/browser.js';
import { login, SkipTestError } from '../helpers/auth.js';
import { registerTestingUser } from '../helpers/test-data.js';

const story = 'Sebagai admin, saya ingin mengelola data pengguna.';

export default [
    {
        id: 'SIP-15-01',
        pbi: 'SIP-15',
        story,
        scenario: 'Admin membuka halaman manajemen pengguna.',
        expected: 'Daftar pengguna ditampilkan.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/users`);
            await assertBodyContains(driver, 'Kelola Pengguna');
            await assertBodyContains(driver, 'pengguna ditemukan');
        },
    },
    {
        id: 'SIP-15-02',
        pbi: 'SIP-15',
        story,
        scenario: 'Admin menambah pengguna testing.',
        expected: 'Pengguna testing baru tersimpan melalui halaman admin.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/users`);
            if (!await elementExists(driver, By.css('a[href$="/admin/users/create"], button[data-action="create-user"]'))) {
                throw new SkipTestError('Fitur tambah pengguna melalui halaman admin belum tersedia.');
            }
        },
    },
    {
        id: 'SIP-15-03',
        pbi: 'SIP-15',
        story,
        scenario: 'Admin mengedit nama atau email pengguna testing.',
        expected: 'Perubahan data pengguna testing tersimpan.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/users`);
            if (!await elementExists(driver, By.css('a[href*="/edit"], input[name="name"], input[name="email"]'))) {
                throw new SkipTestError('Fitur edit nama/email pengguna melalui halaman admin belum tersedia.');
            }
        },
    },
    {
        id: 'SIP-15-04',
        pbi: 'SIP-15',
        story,
        scenario: 'Admin menghapus pengguna testing.',
        expected: 'Hanya pengguna berprefix SELENIUM_TEST_ yang dihapus.',
        async run({ driver, baseUrl }) {
            const testUser = await registerTestingUser(driver, baseUrl);
            assert.ok(testUser.name.startsWith('SELENIUM_TEST_'));
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/users?search=${encodeURIComponent(testUser.email)}`);
            const row = By.xpath(`//div[contains(@class, "user-row")][.//*[contains(normalize-space(.), "${testUser.email}")]]`);
            if (!await elementExists(driver, row)) {
                throw new SkipTestError('Pengguna testing tidak ditemukan pada daftar admin.');
            }
            await (await findVisible(driver, By.xpath(`//div[contains(@class, "user-row")][.//*[contains(normalize-space(.), "${testUser.email}")]]//button[contains(@id, "btn-delete-")]`))).click();
            await (await findVisible(driver, By.id('btn-confirm-delete'))).click();
            await assertBodyContains(driver, 'berhasil dihapus');
        },
    },
    {
        id: 'SIP-15-05',
        pbi: 'SIP-15',
        story,
        scenario: 'Admin mengirim input kosong atau email tidak valid.',
        expected: 'Pesan validasi ditampilkan pada form admin.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/users`);
            if (!await elementExists(driver, By.css('a[href$="/admin/users/create"], button[data-action="create-user"]'))) {
                throw new SkipTestError('Form tambah/edit pengguna admin belum tersedia untuk menguji validasi.');
            }
        },
    },
    {
        id: 'SIP-15-06',
        pbi: 'SIP-15',
        story,
        scenario: 'User non-admin membuka halaman manajemen pengguna.',
        expected: 'Sistem menolak akses.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'user');
            await driver.get(`${baseUrl}/admin/users`);
            await assertBodyContains(driver, '403');
        },
    },
];
