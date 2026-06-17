import fs from 'node:fs/promises';
import path from 'node:path';

function escapeCell(value) {
    return String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', '<br>');
}

export async function saveFailureScreenshot(driver, artifactsDir, testId) {
    await fs.mkdir(artifactsDir, { recursive: true });
    const timestamp = new Date().toISOString().replaceAll(':', '-').replaceAll('.', '-');
    const filename = `${testId}-${timestamp}.png`;
    const target = path.join(artifactsDir, filename);
    const image = await driver.takeScreenshot();
    await fs.writeFile(target, image, 'base64');
    return `tests/selenium/artifacts/${filename}`;
}

export async function writeReadme(rootDir, tests, results = []) {
    const resultMap = new Map(results.map((result) => [result.id, result]));
    const totals = { PASSED: 0, FAILED: 0, 'NOT RUN': 0 };

    const rows = tests.map((test) => {
        const result = resultMap.get(test.id) ?? {
            status: 'NOT RUN',
            actual: 'Test belum dijalankan.',
            screenshot: '-',
        };
        totals[result.status] += 1;

        return `| ${test.pbi} | ${escapeCell(test.story)} | ${escapeCell(`${test.id}: ${test.scenario}`)} | ${escapeCell(test.expected)} | ${escapeCell(result.actual)} | ${result.status} | ${result.screenshot === '-' ? '-' : `[Lihat screenshot](${result.screenshot})`} |`;
    });

    const runTime = results.length
        ? new Date().toLocaleString('id-ID', { timeZone: 'Asia/Bangkok' })
        : 'Belum dijalankan';

    const content = `# Automation Testing Selenium SIPES Sprint 2

## Tools yang Digunakan

- Selenium WebDriver untuk JavaScript
- Node.js
- Google Chrome/Chromium
- Laravel development server

## Base URL

\`http://127.0.0.1:8000\` (dapat dioverride melalui \`SELENIUM_BASE_URL\`).

## Role Akun yang Digunakan

- Pelapor: \`SELENIUM_USER_EMAIL\` dan \`SELENIUM_USER_PASSWORD\`
- Admin: \`SELENIUM_ADMIN_EMAIL\` dan \`SELENIUM_ADMIN_PASSWORD\`
- Petugas: \`SELENIUM_PETUGAS_EMAIL\` dan \`SELENIUM_PETUGAS_PASSWORD\`

## Test Case Sprint 2

| Kode PBI | User Story | Skenario | Expected Result | Actual Result | Status | Screenshot jika gagal |
|---|---|---|---|---|---|---|
${rows.join('\n')}

## Cara Menjalankan Test

Siapkan environment variable akun, kemudian jalankan:

\`\`\`powershell
php artisan serve
npm run test:selenium
\`\`\`

Runner tidak menjalankan migration atau seeder. Data yang dibuat automation memakai prefix \`${'SELENIUM_TEST_'}\`. Mode browser default adalah headless; gunakan \`SELENIUM_HEADLESS=false\` untuk menampilkan browser.

## Waktu Test Dijalankan

${runTime}

## Ringkasan Hasil

- Total test: ${tests.length}
- Passed: ${totals.PASSED}
- Failed: ${totals.FAILED}
- Not run: ${totals['NOT RUN']}
`;

    await fs.writeFile(path.join(rootDir, 'README_TESTING.md'), content, 'utf8');
}
