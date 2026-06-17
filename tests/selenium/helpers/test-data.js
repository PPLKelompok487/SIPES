import fs from 'node:fs/promises';
import path from 'node:path';
import { By, findVisible, until } from './browser.js';
import { SkipTestError } from './auth.js';

export const TEST_PREFIX = 'SELENIUM_TEST_';

export function uniqueValue(label) {
    return `${TEST_PREFIX}${label}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
}

export async function ensureUploadFixture(rootDir) {
    const fixturePath = path.join(rootDir, 'tests', 'selenium', 'artifacts', 'selenium-test-report.png');
    const onePixelPng =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    await fs.mkdir(path.dirname(fixturePath), { recursive: true });
    await fs.writeFile(fixturePath, Buffer.from(onePixelPng, 'base64'));
    return fixturePath;
}

export async function createTestingReport(driver, baseUrl, rootDir, label) {
    const description = uniqueValue(label);
    const fixturePath = await ensureUploadFixture(rootDir);

    await driver.get(`${baseUrl}/reports/create`);
    if (!await driver.getCurrentUrl().then((url) => url.includes('/reports/create'))) {
        throw new SkipTestError('Akun pelapor tidak dapat membuka form pembuatan laporan.');
    }

    await (await findVisible(driver, By.name('description'))).sendKeys(description);
    await (await findVisible(driver, By.name('location'))).sendKeys('Lokasi data automation Selenium');
    await (await findVisible(driver, By.name('photo'))).sendKeys(fixturePath);
    await (await findVisible(driver, By.css('button[type="submit"]'))).click();
    await driver.wait(until.urlContains('/reports'), 10000);

    return description;
}

export async function registerTestingUser(driver, baseUrl, role = 'pelapor') {
    const name = uniqueValue('USER');
    const email = `${name.toLowerCase()}@example.test`;
    const password = 'SeleniumTest123!';

    await driver.get(`${baseUrl}/register`);
    await (await findVisible(driver, By.name('name'))).sendKeys(name);
    await (await findVisible(driver, By.name('email'))).sendKeys(email);
    await (await findVisible(driver, By.name('role'))).sendKeys(role);
    await (await findVisible(driver, By.name('password'))).sendKeys(password);
    await (await findVisible(driver, By.name('password_confirmation'))).sendKeys(password);
    await (await findVisible(driver, By.css('button[type="submit"]'))).click();
    await driver.wait(until.urlContains('/login'), 10000);

    return { name, email, password };
}
