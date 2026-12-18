import { test, expect } from '@playwright/test';
import { installAudioSpy, checkLayoutGeometry, extractPdfText } from './helpers/auditHelpers.js';

const dismissDisclaimer = async (page) => {
  const btn = page.getByRole('button', { name: /ich verstehe/i });
  if (await btn.isVisible()) await btn.click();
};

test.describe('CPR Assist – Vollständiges E2E-, Safety- & UI-Audit', () => {
  test('1. Erwachsener VF-Flow, Button-Matrix, Audio-Spion & PDF-Inhaltsprüfung', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await installAudioSpy(page);
    await page.goto('/');
    await dismissDisclaimer(page);
    await checkLayoutGeometry(page, 'Onboarding');

    await page.getByRole('button', { name: /erwachsener/i }).click();
    await checkLayoutGeometry(page, 'Kompression gestartet');
    await page.getByRole('button', { name: /kompression starten/i }).click();
    await page.getByRole('button', { name: /analyse starten/i }).click();
    await checkLayoutGeometry(page, 'Rhythmusanalyse');

    await page.getByRole('button', { name: /^schockbar/i }).click();
    await page.getByRole('button', { name: '150 J' }).click();
    await page.getByRole('button', { name: /bestätigen/i }).click();
    await checkLayoutGeometry(page, 'Running Orbit');

    // WebAudio-Spion: Metronom muss nach Start Töne erzeugt haben
    await page.waitForTimeout(700);
    const audioBeforeRosc = await page.evaluate(() => window.__AUDIO_EVENTS__.length);
    expect(audioBeforeRosc).toBeGreaterThan(0);

    // Adrenalin & Amiodaron + Atemweg (ET-Tubus)
    await page.getByRole('button', { name: /1 mg/i }).click();
    await page.getByRole('button', { name: /amio.*300 mg/i }).click();
    await page.getByRole('button', { name: /atemweg sichern/i }).click();
    await checkLayoutGeometry(page, 'Atemweg-Menü');
    await page.getByRole('button', { name: /et-tubus/i }).click();
    await page.getByRole('button', { name: /speichern/i }).click();

    // ROSC -> Audio muss komplett schweigen
    await page.getByRole('button', { name: /rosc \/ abbruch/i }).click();
    await page.getByRole('button', { name: /rosc \(spontankreislauf\)/i }).click();
    const countAtRosc = await page.evaluate(() => window.__AUDIO_EVENTS__.length);
    await page.waitForTimeout(900);
    const countAfterRosc = await page.evaluate(() => window.__AUDIO_EVENTS__.length);
    expect(countAfterRosc).toBe(countAtRosc);

    // Debriefing & PDF-Inhaltsprüfung
    await page.getByRole('button', { name: /protokoll abschliessen/i }).click();
    await page.getByRole('button', { name: /protokoll \/ export/i }).click();
    await page.getByRole('button', { name: /debriefing/i }).click();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /pdf speichern/i }).click()
    ]);
    const pdfPath = await download.path();
    const pdfText = await extractPdfText(pdfPath);
    expect(pdfText).toContain('REANIMATIONSPROTOKOLL');
    expect(pdfText).toContain('150J');
    expect(pdfText).toContain('ET-Tubus');
    expect(errors).toEqual([]);
  });

  test('2. Pädiatrie-Guardrail (ohne Gewicht -> Modal -> 6 kg) & 360px-Viewport', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await dismissDisclaimer(page);
    await checkLayoutGeometry(page, 'Onboarding 360px');

    await page.getByRole('button', { name: /^kind$/i }).click();
    await page.getByRole('button', { name: /später/i }).click();
    await page.getByRole('button', { name: /onboarding überspringen/i }).click();

    // Tipp auf ?? µg darf NICHT buchen, sondern muss Gewichts-Modal öffnen
    await page.getByRole('button', { name: /\?\? µg/i }).click();
    await expect(page.getByText(/gewicht & maßband/i)).toBeVisible();

    // Broselow Rosa (6.5 kg) wählen & übernehmen
    await page.getByRole('button', { name: /rosa/i }).click();
    await page.getByRole('button', { name: /übernehmen/i }).click();
    await expect(page.getByRole('button', { name: /65 µg/i })).toBeVisible();
    await checkLayoutGeometry(page, 'Running Kind 360px');
  });

  test('3. Reload-, Corrupt-Storage-Resilienz & Offline-Flugmodus', async ({ page, context }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await dismissDisclaimer(page);

    // Kaputtes JSON im localStorage injizieren -> darf nicht crashen
    await page.evaluate(() => localStorage.setItem('cprAssist_db', '{BROKEN_JSON'));
    await page.reload();
    await expect(page.getByRole('button', { name: /erwachsener/i })).toBeVisible();

    // Flugmodus aktivieren & Direktstart testen
    await context.setOffline(true);
    await page.getByRole('button', { name: /direktstart/i }).click();
    await expect(page.getByRole('button', { name: /1 mg/i })).toBeVisible();
    await context.setOffline(false);
    expect(errors).toEqual([]);
  });

  test('4. Chaos-Klicker (40 schnelle Aktionen ohne Crash / NaN)', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/?dev=1');
    await dismissDisclaimer(page);
    await page.getByRole('button', { name: /direktstart/i }).click();

    const targets = [/1 mg/i, /amio/i, /cpr pausieren|cpr fortsetzen/i, /hits anamnese/i, /schließen/i, /log/i];
    for (let i = 0; i < 40; i++) {
      const pattern = targets[i % targets.length];
      const btn = page.getByRole('button', { name: pattern }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click({ timeout: 1000 }).catch(() => {});
      }
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toContain('NaN');
      expect(bodyText).not.toContain('undefined');
    }
    expect(errors).toEqual([]);
  });
});
