import assert from 'node:assert/strict';
import { Builder, By, until } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';

export const DEFAULT_TIMEOUT = Number(process.env.SELENIUM_TIMEOUT || 10000);

export async function createDriver() {
    const options = new chrome.Options();

    if (process.env.SELENIUM_HEADLESS !== 'false') {
        options.addArguments('--headless=new');
    }

    options.addArguments(
        '--window-size=1440,1000',
        '--disable-dev-shm-usage',
        '--no-sandbox',
    );

    return new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();
}

export async function resetBrowser(driver) {
    await driver.manage().deleteAllCookies();
    await driver.get('about:blank');
}

export async function find(driver, locator, timeout = DEFAULT_TIMEOUT) {
    return driver.wait(until.elementLocated(locator), timeout);
}

export async function findVisible(driver, locator, timeout = DEFAULT_TIMEOUT) {
    const element = await find(driver, locator, timeout);
    await driver.wait(until.elementIsVisible(element), timeout);
    return element;
}

export async function bodyText(driver) {
    return (await findVisible(driver, By.css('body'))).getText();
}

export async function assertBodyContains(driver, expected) {
    const text = await bodyText(driver);
    assert.ok(
        text.toLowerCase().includes(expected.toLowerCase()),
        `Halaman tidak memuat teks "${expected}".`,
    );
}

export async function elementExists(driver, locator, timeout = 1500) {
    try {
        await find(driver, locator, timeout);
        return true;
    } catch {
        return false;
    }
}

export async function submitForm(driver, locator) {
    const form = await findVisible(driver, locator);
    await form.submit();
}

export { assert, By, until };
