import { execSync } from 'node:child_process';
import fs from 'node:fs';

const run = (cmd) => {
  try {
    execSync(cmd, { stdio: 'inherit' });
    return true;
  } catch (_) {
    return false;
  }
};

fs.mkdirSync('test-results', { recursive: true });
const buildOk = run('npm run build');
const unitOk = run('npx vitest run');
const e2eOk = run('npx playwright test');

const vitestData = fs.existsSync('test-results/vitest.json')
  ? JSON.parse(fs.readFileSync('test-results/vitest.json', 'utf8'))
  : null;
const pwData = fs.existsSync('test-results/playwright.json')
  ? JSON.parse(fs.readFileSync('test-results/playwright.json', 'utf8'))
  : null;

const unitPassed = vitestData?.numPassedTests ?? 0;
const unitTotal = vitestData?.numTotalTests ?? 0;
const e2eExpected = pwData?.stats?.expected ?? 0;
const e2eUnexpected = pwData?.stats?.unexpected ?? 0;
const allOk = buildOk && unitOk && e2eOk;

const md = `# Test-Protokoll – CPR Assist by Moe

- **Zeitstempel:** ${new Date().toLocaleString('de-DE')}
- **Gesamtstatus:** ${allOk ? 'BESTANDEN' : 'FEHLER GEFUNDEN'}

| Stufe | Ergebnis | Details |
| :--- | :--- | :--- |
| **Production Build** | ${buildOk ? 'PASS' : 'FAIL'} | \`npm run build\` |
| **Unit & Fuzzing (Vitest + fast-check)** | ${unitOk ? 'PASS' : 'FAIL'} | ${unitPassed} / ${unitTotal} Tests bestanden |
| **E2E, UI-Geometrie, Audio & PDF (Playwright)** | ${e2eOk ? 'PASS' : 'FAIL'} | ${e2eExpected} bestanden, ${e2eUnexpected} fehlgeschlagen |

*Details & Fehler-Screenshots: \`npx playwright show-report\`*
`;

fs.writeFileSync('TEST_PROTOKOLL.md', md, 'utf8');
console.log('\nTEST_PROTOKOLL.md wurde erzeugt.');
if (!allOk) process.exit(1);
