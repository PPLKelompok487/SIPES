import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDriver, resetBrowser } from './helpers/browser.js';
import { SkipTestError } from './helpers/auth.js';
import { saveFailureScreenshot, writeReadme } from './helpers/reporter.js';
import sip8 from './specs/sip-8.test.js';
import sip12 from './specs/sip-12.test.js';
import sip13 from './specs/sip-13.test.js';
import sip14 from './specs/sip-14.test.js';
import sip15 from './specs/sip-15.test.js';
import sip16 from './specs/sip-16.test.js';

const currentFile = fileURLToPath(import.meta.url);
const rootDir = path.resolve(path.dirname(currentFile), '..', '..');
const artifactsDir = path.join(rootDir, 'tests', 'selenium', 'artifacts');
const baseUrl = (process.env.SELENIUM_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const tests = [...sip8, ...sip12, ...sip13, ...sip14, ...sip15, ...sip16];
const results = [];

let driver;

try {
    driver = await createDriver();

    for (const test of tests) {
        process.stdout.write(`[RUN] ${test.id} - ${test.scenario}\n`);
        await resetBrowser(driver);

        try {
            await test.run({ driver, baseUrl, rootDir });
            results.push({
                id: test.id,
                status: 'PASSED',
                actual: 'Sesuai expected result.',
                screenshot: '-',
            });
            process.stdout.write(`[PASSED] ${test.id}\n`);
        } catch (error) {
            if (error instanceof SkipTestError) {
                results.push({
                    id: test.id,
                    status: 'NOT RUN',
                    actual: error.message,
                    screenshot: '-',
                });
                process.stdout.write(`[NOT RUN] ${test.id}: ${error.message}\n`);
                continue;
            }

            let screenshot = '-';
            try {
                screenshot = await saveFailureScreenshot(driver, artifactsDir, test.id);
            } catch {
                // Kegagalan screenshot tidak boleh menutupi penyebab test utama.
            }

            results.push({
                id: test.id,
                status: 'FAILED',
                actual: error.message || String(error),
                screenshot,
            });
            process.stdout.write(`[FAILED] ${test.id}: ${error.message}\n`);
        }
    }
} catch (error) {
    process.stderr.write(`Runner Selenium tidak dapat dimulai: ${error.message}\n`);
    for (const test of tests) {
        if (!results.some((result) => result.id === test.id)) {
            results.push({
                id: test.id,
                status: 'NOT RUN',
                actual: `Runner tidak dapat dimulai: ${error.message}`,
                screenshot: '-',
            });
        }
    }
} finally {
    if (driver) {
        await driver.quit();
    }
    await writeReadme(rootDir, tests, results);
}

const failed = results.filter((result) => result.status === 'FAILED').length;
const passed = results.filter((result) => result.status === 'PASSED').length;
const notRun = results.filter((result) => result.status === 'NOT RUN').length;

process.stdout.write(`\nTotal: ${tests.length}, Passed: ${passed}, Failed: ${failed}, Not Run: ${notRun}\n`);
process.exitCode = failed > 0 ? 1 : 0;
