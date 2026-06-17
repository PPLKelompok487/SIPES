import { assertBodyContains, By, elementExists, findVisible, until } from '../helpers/browser.js';
import { login, SkipTestError } from '../helpers/auth.js';
import { createTestingReport } from '../helpers/test-data.js';

const story = 'Sebagai admin/petugas, saya ingin mengubah status laporan.';

async function openReportBySearch(driver, baseUrl, description) {
    await driver.get(`${baseUrl}/admin/laporan?search=${encodeURIComponent(description)}`);
    const detailLink = By.xpath(`//tr[.//*[contains(normalize-space(.), "${description}")]]//a[contains(@href, "/admin/laporan/")] | //div[contains(normalize-space(.), "${description}")]//a[contains(@href, "/admin/laporan/")]`);
    if (!await elementExists(driver, detailLink)) {
        throw new SkipTestError(`Laporan testing "${description}" tidak ditemukan.`);
    }
    await (await findVisible(driver, detailLink)).click();
    return driver.getCurrentUrl();
}

async function setStatus(driver, status) {
    const select = await findVisible(driver, By.name('status'));
    await select.sendKeys(status);
    await (await findVisible(driver, By.css('#form-update-status button[type="submit"]'))).click();
    try {
        await driver.switchTo().alert().accept();
    } catch {
        // Tidak semua browser memunculkan dialog konfirmasi.
    }
    await driver.wait(until.elementLocated(By.css('body')), 10000);
    await assertBodyContains(driver, 'Status laporan berhasil diperbarui');
}

export default [
    {
        id: 'SIP-13-01',
        pbi: 'SIP-13',
        story,
        scenario: 'Admin mengubah status laporan testing dari menunggu menjadi diverifikasi.',
        expected: 'Status baru tersimpan dan tampil pada detail laporan.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            const description = await createTestingReport(driver, baseUrl, rootDir, 'STATUS_ADMIN');
            await driver.manage().deleteAllCookies();
            await login(driver, baseUrl, 'admin');
            await openReportBySearch(driver, baseUrl, description);
            await setStatus(driver, 'diverifikasi');
            await assertBodyContains(driver, 'Diverifikasi');
        },
    },
    {
        id: 'SIP-13-02',
        pbi: 'SIP-13',
        story,
        scenario: 'Petugas mengubah laporan testing sesuai workflow status.',
        expected: 'Petugas dapat mengubah status diverifikasi menjadi diproses.',
        async run({ driver, baseUrl, rootDir }) {
            await login(driver, baseUrl, 'user');
            const description = await createTestingReport(driver, baseUrl, rootDir, 'STATUS_PETUGAS');
            await driver.manage().deleteAllCookies();
            await login(driver, baseUrl, 'admin');
            const detailUrl = await openReportBySearch(driver, baseUrl, description);
            await setStatus(driver, 'diverifikasi');
            await driver.manage().deleteAllCookies();
            await login(driver, baseUrl, 'petugas');
            await driver.get(detailUrl);
            await setStatus(driver, 'diproses');
            await assertBodyContains(driver, 'Diproses');
        },
    },
    {
        id: 'SIP-13-03',
        pbi: 'SIP-13',
        story,
        scenario: 'User biasa mencoba mengubah status laporan.',
        expected: 'Akses ditolak dan kontrol ubah status tidak tersedia.',
        async run({ driver, baseUrl }) {
            await login(driver, baseUrl, 'user');
            await driver.get(`${baseUrl}/admin/laporan`);
            await assertBodyContains(driver, '403');
            await driver.get(`${baseUrl}/laporan`);
            if (await elementExists(driver, By.linkText('Lihat Detail'))) {
                await (await findVisible(driver, By.linkText('Lihat Detail'))).click();
                if (await elementExists(driver, By.css('#form-update-status'))) {
                    throw new Error('Form ubah status tampil untuk user biasa.');
                }
            }
        },
    },
];
