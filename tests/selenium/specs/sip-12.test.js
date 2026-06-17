import { assert, assertBodyContains, By, elementExists } from '../helpers/browser.js';
import { login } from '../helpers/auth.js';

const story = 'Sebagai admin, saya ingin melihat ringkasan laporan dalam dashboard.';

export default [
    {
        id: 'SIP-12-01',
        pbi: 'SIP-12',
        story,
        scenario: 'Admin membuka dashboard dan melihat ringkasan laporan.',
        expected: 'Dashboard menampilkan total laporan dan ringkasan status.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'admin');
            for (const text of ['Total Laporan', 'Laporan Diproses', 'Laporan Selesai']) {
                await assertBodyContains(driver, text);
            }
        },
    },
    {
        id: 'SIP-12-02',
        pbi: 'SIP-12',
        story,
        scenario: 'Pengguna non-admin mencoba mengakses fungsi dashboard admin.',
        expected: 'Kontrol admin tidak tersedia bagi pengguna biasa.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'user');
            assert.equal(await elementExists(driver, By.linkText('Kelola Pengguna')), false);
            assert.equal(await elementExists(driver, By.linkText('Kelola Laporan')), false);
            await driver.get(`${baseUrl}/admin/users`);
            await assertBodyContains(driver, '403');
        },
    },
];
