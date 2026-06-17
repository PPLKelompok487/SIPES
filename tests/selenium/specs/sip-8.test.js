import { assert, assertBodyContains, By, elementExists, findVisible, until } from '../helpers/browser.js';
import { login } from '../helpers/auth.js';
import { createTestingReport } from '../helpers/test-data.js';

const story = 'Sebagai pengguna, saya ingin melihat detail laporan agar dapat mengetahui informasi laporan secara lengkap.';

export default [
    {
        id: 'SIP-8-01',
        pbi: 'SIP-8',
        story,
        scenario: 'Pengguna membuka daftar dan memilih detail laporan miliknya.',
        expected: 'Halaman detail laporan dapat dibuka.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            await createTestingReport(driver, baseUrl, rootDir, 'DETAIL_OPEN');
            await driver.get(`${baseUrl}/laporan`);
            await (await findVisible(driver, By.linkText('Lihat Detail'))).click();
            await driver.wait(until.urlMatches(/\/laporan\/\d+$/), 10000);
            await assertBodyContains(driver, 'Detail Laporan');
        },
    },
    {
        id: 'SIP-8-02',
        pbi: 'SIP-8',
        story,
        scenario: 'Detail laporan menampilkan informasi penting.',
        expected: 'Deskripsi, status, tanggal, dan lokasi tampil.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            await createTestingReport(driver, baseUrl, rootDir, 'DETAIL_FIELDS');
            await driver.get(`${baseUrl}/laporan`);
            await (await findVisible(driver, By.linkText('Lihat Detail'))).click();
            for (const text of ['Deskripsi Laporan', 'Lokasi', 'Tanggal Lapor']) {
                await assertBodyContains(driver, text);
            }
            const body = await (await findVisible(driver, By.css('body'))).getText();
            assert.match(body, /Menunggu|Diverifikasi|Diproses|Selesai|Ditolak/);
        },
    },
    {
        id: 'SIP-8-03',
        pbi: 'SIP-8',
        story,
        scenario: 'Pengguna membuka detail laporan dengan ID tidak valid.',
        expected: 'Sistem menampilkan not found atau respons penolakan yang sesuai.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'user');
            await driver.get(`${baseUrl}/laporan/999999999`);
            const text = await (await findVisible(driver, By.css('body'))).getText();
            assert.ok(/404|not found|tidak ditemukan/i.test(text), 'Halaman tidak menunjukkan respons not found.');
        },
    },
];
