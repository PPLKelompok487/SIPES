import { assert, assertBodyContains, By, findVisible } from '../helpers/browser.js';
import { login } from '../helpers/auth.js';
import { createTestingReport } from '../helpers/test-data.js';

const story = 'Sebagai pengguna dan admin, saya ingin mencari dan memfilter laporan.';

export default [
    {
        id: 'SIP-16-01',
        pbi: 'SIP-16',
        story,
        scenario: 'Pengguna mencari laporan berdasarkan kata kunci.',
        expected: 'Hanya hasil yang sesuai kata kunci yang ditampilkan.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            const description = await createTestingReport(driver, baseUrl, rootDir, 'SEARCH_USER');
            await driver.get(`${baseUrl}/laporan?search=${encodeURIComponent(description)}`);
            await assertBodyContains(driver, description);
        },
    },
    {
        id: 'SIP-16-02',
        pbi: 'SIP-16',
        story,
        scenario: 'Pengguna memfilter laporan berdasarkan status.',
        expected: 'Hasil sesuai status yang dipilih.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            const description = await createTestingReport(driver, baseUrl, rootDir, 'FILTER_USER');
            await driver.get(`${baseUrl}/laporan?status=pending&search=${encodeURIComponent(description)}`);
            await assertBodyContains(driver, description);
            await assertBodyContains(driver, 'Menunggu');
        },
    },
    {
        id: 'SIP-16-03',
        pbi: 'SIP-16',
        story,
        scenario: 'Admin mencari dan memfilter laporan.',
        expected: 'Daftar admin menampilkan laporan yang sesuai pencarian dan status.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            const description = await createTestingReport(driver, baseUrl, rootDir, 'SEARCH_ADMIN');
            await driver.manage().deleteAllCookies();
            await login(driver, baseUrl, 'admin');
            await driver.get(`${baseUrl}/admin/laporan?status=pending&search=${encodeURIComponent(description)}`);
            await assertBodyContains(driver, description);
            await assertBodyContains(driver, 'Menunggu');
        },
    },
    {
        id: 'SIP-16-04',
        pbi: 'SIP-16',
        story,
        scenario: 'Pencarian menggunakan kata kunci yang tidak ada.',
        expected: 'Sistem menampilkan hasil kosong atau pesan data tidak ditemukan.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'user');
            const missing = `SELENIUM_NOT_FOUND_${Date.now()}`;
            await driver.get(`${baseUrl}/laporan?search=${missing}`);
            const body = await (await findVisible(driver, By.css('body'))).getText();
            assert.ok(
                /0 Laporan ditemukan|Belum ada laporan/i.test(body),
                'Halaman tidak menunjukkan hasil pencarian kosong.',
            );
        },
    },
];
