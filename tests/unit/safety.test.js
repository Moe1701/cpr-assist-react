import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  calculatePediatricVitals,
  getBroselowZone,
  calculatePediatricMeds,
  calculatePediatricRoscVitals
} from '../../src/config/broselowData.js';
import { cprReducer, initialState } from '../../src/context/cprReducer.js';
import { CPR_CONFIG } from '../../src/config/cprConfig.js';
import { parseMissionData } from '../../src/utils/pdf/pdfDataParser.js';

describe('Pädiatrie & Broselow Fuzzing (fast-check)', () => {
  it('liefert für alle Körpergrößen 50-145 cm monotone Gewichte ohne NaN', () => {
    fc.assert(
      fc.property(fc.integer({ min: 50, max: 144 }), (cm) => {
        const a = calculatePediatricVitals('cm', cm);
        const b = calculatePediatricVitals('cm', cm + 1);
        expect(Number.isFinite(a.kg)).toBe(true);
        expect(Number.isFinite(b.kg)).toBe(true);
        expect(b.kg).toBeGreaterThanOrEqual(a.kg);
        expect(a.kg).toBeGreaterThanOrEqual(3);
        expect(a.kg).toBeLessThanOrEqual(36);
      }),
      { numRuns: 200 }
    );
  });

  it('berechnet gültige Broselow-Zonen, Meds & ROSC-Werte für 3-36 kg', () => {
    fc.assert(
      fc.property(fc.double({ min: 3, max: 36, noNaN: true }), (kg) => {
        const zone = getBroselowZone(kg);
        const meds = calculatePediatricMeds(kg);
        const rosc = calculatePediatricRoscVitals(kg);
        expect(zone).not.toBeNull();
        expect(meds.adrenalin).toMatch(/^\d+ µg$/);
        expect(meds.amiodaron).toMatch(/^\d+ mg$/);
        expect(rosc.vt).toMatch(/^\d+ ml$/);
      }),
      { numRuns: 200 }
    );
  });

  it('fällt bei fehlendem Gewicht niemals still auf Standardwerte zurück', () => {
    expect(getBroselowZone(null)).toBeNull();
    expect(calculatePediatricMeds(null)).toBeNull();
    expect(calculatePediatricRoscVitals(null)).toBeNull();
  });
});

describe('cprReducer Safety & Invarianten', () => {
  it('hält CCF bei beliebigen Delta-Ticks immer zwischen 0 und 100', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            seconds: fc.integer({ min: 1, max: 60 }),
            isCompressing: fc.boolean(),
            isVentilationPhase: fc.boolean()
          }),
          { minLength: 1, maxLength: 50 }
        ),
        (ticks) => {
          let s = { ...initialState, appPhase: CPR_CONFIG.PHASES.RUNNING };
          for (const t of ticks) {
            s = cprReducer(s, { type: 'TICK_CCF', payload: t });
            expect(s.currentCcfPercent).toBeGreaterThanOrEqual(0);
            expect(s.currentCcfPercent).toBeLessThanOrEqual(100);
            expect(Number.isNaN(s.currentCcfPercent)).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('stoppt Kompression, Beatmung und Adrenalin-Timer bei ROSC/TERMINATION/DEBRIEFING', () => {
    const running = {
      ...initialState,
      appPhase: CPR_CONFIG.PHASES.RUNNING,
      isCompressing: true,
      isVentilationPhase: true,
      compressionCount: 14,
      adrSeconds: 120
    };
    for (const phase of [CPR_CONFIG.PHASES.ROSC, CPR_CONFIG.PHASES.TERMINATION, CPR_CONFIG.PHASES.DEBRIEFING]) {
      const next = cprReducer(running, { type: 'SET_PHASE', payload: phase });
      expect(next.isCompressing).toBe(false);
      expect(next.isVentilationPhase).toBe(false);
      expect(next.compressionCount).toBe(0);
      expect(next.adrSeconds).toBe(0);
    }
  });
});

describe('pdfDataParser KPI- & Pausen-Logik', () => {
  it('erkennt Direktstart als 1. Kompression und schließt offene Pausen bei ROSC', () => {
    const mockState = {
      ...initialState,
      appPhase: CPR_CONFIG.PHASES.ROSC,
      missionSeconds: 300,
      arrestSeconds: 200,
      compressingSeconds: 180,
      events: [
        { missionTime: 0, fullEntry: '[12:00:00] (00:00) Phase: Direktstart: Erwachsener | CPR läuft' },
        { missionTime: 100, fullEntry: '[12:01:40] (01:40) Pause: Rhythmusanalyse gestartet' },
        { missionTime: 112, fullEntry: '[12:01:52] (01:52) Fortsetzen: Analyse abgebrochen – Kompression fortgesetzt' },
        { missionTime: 180, fullEntry: '[12:03:00] (03:00) Pause: Kompression PAUSE' },
        { missionTime: 190, fullEntry: '[12:03:10] (03:10) ROSC: ROSC eingetreten' }
      ]
    };
    const parsed = parseMissionData(mockState);
    expect(parsed.firstCPR).toBe(0);
    expect(parsed.maxPause).toBe(12);
    expect(parsed.timeToRosc).toBe(190);
  });
});
