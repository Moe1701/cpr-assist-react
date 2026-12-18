import fs from 'node:fs';
import { expect } from '@playwright/test';

export async function installAudioSpy(page) {
  await page.addInitScript(() => {
    window.__AUDIO_EVENTS__ = [];
    const NativeCtx = window.AudioContext || window.webkitAudioContext;
    if (!NativeCtx) return;

    class SpyAudioContext extends NativeCtx {
      createOscillator() {
        const osc = super.createOscillator();
        const origStart = osc.start.bind(osc);
        osc.start = (when) => {
          window.__AUDIO_EVENTS__.push({ type: 'osc', ts: Date.now(), when: when ?? 0 });
          return origStart(when);
        };
        return osc;
      }
      createBufferSource() {
        const src = super.createBufferSource();
        const origStart = src.start.bind(src);
        src.start = (when) => {
          window.__AUDIO_EVENTS__.push({ type: 'buffer', ts: Date.now(), when: when ?? 0 });
          return origStart(when);
        };
        return src;
      }
    }
    window.AudioContext = SpyAudioContext;
    window.webkitAudioContext = SpyAudioContext;
  });
}

export async function checkLayoutGeometry(page, label) {
  const issues = await page.evaluate(() => {
    const problems = [];
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const buttons = Array.from(document.querySelectorAll('button')).filter((el) => {
      const style = window.getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return style.visibility !== 'hidden' && style.display !== 'none' && parseFloat(style.opacity) > 0.1 && r.width > 0 && r.height > 0;
    });

    for (const btn of buttons) {
      const r = btn.getBoundingClientRect();
      if (r.left < -2 || r.right > vw + 2 || r.top < -2 || r.bottom > vh + 2) {
        problems.push(`Offscreen button "${btn.innerText.trim().slice(0, 24)}": [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
      }
    }
    return problems;
  });
  expect(issues, `Geometrie-Fehler auf Screen "${label}"`).toEqual([]);
}

export async function extractPdfText(filePath) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(fs.readFileSync(filePath));
  const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
  let fullText = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map((it) => it.str).join(' ') + '\n';
  }
  return fullText;
}
