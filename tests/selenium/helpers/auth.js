import { By, findVisible, until } from './browser.js';

const accountVariables = {
    user: ['SELENIUM_USER_EMAIL', 'SELENIUM_USER_PASSWORD'],
    admin: ['SELENIUM_ADMIN_EMAIL', 'SELENIUM_ADMIN_PASSWORD'],
    petugas: ['SELENIUM_PETUGAS_EMAIL', 'SELENIUM_PETUGAS_PASSWORD'],
};

export class SkipTestError extends Error {
    constructor(message) {
        super(message);
        this.name = 'SkipTestError';
    }
}

export function accountFor(role) {
    const variables = accountVariables[role];
    const email = process.env[variables[0]];
    const password = process.env[variables[1]];

    if (!email || !password) {
        throw new SkipTestError(
            `Environment variable ${variables.join(' dan ')} belum diisi.`,
        );
    }

    return { email, password };
}

export async function login(driver, baseUrl, role) {
    const account = accountFor(role);
    await driver.get(`${baseUrl}/login`);

    await (await findVisible(driver, By.name('email'))).sendKeys(account.email);
    await (await findVisible(driver, By.name('password'))).sendKeys(account.password);
    await (await findVisible(driver, By.css('button[type="submit"]'))).click();
    await driver.wait(until.urlContains('/dashboard'), 10000);

    return account;
}
