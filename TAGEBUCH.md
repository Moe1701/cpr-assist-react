# 📓 CPR Assist – Projekt-Tagebuch

## Aktueller Stand (Baseline aus Repomix)
- **Stack:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `vite-plugin-pwa`, `jspdf`
- **Architektur:** Strict Modularity (200-Zeilen-Regel), zentraler State via `CprContext.jsx` + `cprReducer.js`, ausgelagerte Logik-Hooks (`useMasterLoop.js`, `useCenterEngine.js`, `useAirwayEngine.js`, `usePatientLogic.js`) und modulare PDF-Engine (`src/utils/pdf/`).
- **Vorhandene Referenz:** `src/components/dashboard/projekt_handbuch.md` (Dokumentiert den Abschluss der Kernlogik und den Start des UI-Polishings).

## ✅ Was bereits steht
- **State-Machine & Onboarding:** Erwachsener / Kind (Broselow-Tape + Vitals-Sync), 5 initiale Beatmungen, Start Kompression, Initiale Analyse, Rhythmus-Entscheidung, Joule-Wahl, CPR-Resume.
- **Live-Dashboard:** Zentraler 120s-Zyklus-Ring mit Eskalations-Alarm, 6 Satelliten-Buttons (Adrenalin mit 240s-Timer, Amiodaron mit Undo & Wechsel zu „Weitere Meds“, HITS/SAMPLER, ROSC/Abbruch, Logbuch, Zugang) + Airway- & CPR-Button (Metronom 100/110/120 BPM, 30:2 / 15:2 / KONT, CCF-Berechnung).
- **Post-ROSC & Ende:** ROSC-Screen mit ABCDE-Bündel & pädiatrischen Zielwerten (`PediSafeLimits`), Abbruch-Screen mit Widerruf, Debriefing-Screen.
- **Protokoll & Export:** 4-Tab-Logbuch (Zeitlinie, Liste, SBAR-Übergabe, Statistik) + PDF-Export (Übergabe 1-Seiter vs. Debriefing mit KPIs, Canvas-Zeitlinie & Chronologie).

## ⚠️ Offene Baustellen & Altlasten (im aktuellen Code gefunden)
1. **Tailwind-Doppelung & Offline-Lücke (`index.html`):** Lädt noch `<script src="https://cdn.tailwindcss.com"></script>` obwohl Tailwind v4 lokal über Vite läuft, plus FontAwesome via CDN (nicht 100% offline-fähig).
2. **HelpOverlay ohne Funktion (`App.jsx`):** `<HelpOverlay />` erhält kein `isActive`-Prop und der `?`-Button im Header hat keinen Event-Handler.
3. **Mobile-Viewport-Regel (`HitsModal.jsx`):** Nutzt `h-[85vh]` statt `h-[85dvh] max-h-[85%]` (wie in `ViewLogbook.jsx` und `projekt_handbuch.md` vorgeschrieben).
4. **State-Key-Typo (`CprContext.jsx`):** `loadState()` setzt `parsed.isAbbruchModalOpen = false`, im Reducer heißt der Key aber `isOutcomeModalOpen`.
5. **Toter Code / Altlasten:** `src/components/AirwayModal.jsx`, `src/hooks/useAirwayTimer.js`, `src/hooks/useGlobalTimer.js`, `export.mjs` sowie Vite-Boilerplate-SVGs (`public/icons.svg`, `src/assets/react.svg`, `src/assets/vite.svg`).
6. **Leere Med-Kategorien (`medsConfig.js`):** „Katecholamine (Perfusor)“ und „Narkotika / Sedativa“ sind aktuell noch leer.

## 🎯 Nächste Schritte
- [ ] GitHub-Branches abgleichen & Ziel-Branch festlegen
- [ ] Altlasten & kleine Bugs (Liste oben) bereinigen
- [ ] Entscheidung: Weiter mit UI-Polishing oder neue Features (z. B. Medikamente, Offline-Icons)?

---

## 2026-12-08 – Paket 1: Safety & Core-Engine abgeschlossen
- **Event-Typen (`cprConfig.js`):** `ZUGANG`, `PAUSE`, `RESUME` und `PHASE_CHANGE` ergänzt (behebt `undefined:` im Logbuch und PDF).
- **Pädiatrie-Guardrails:** Stille Fallbacks auf 4 kg (`ViewJoule`), 10 kg (`ViewAirwayMenu`/`ViewAirwayDoc`) und 150 J (`useCenterEngine`) entfernt. Gewicht lässt sich jetzt jederzeit aus `ViewJoule`, `ViewAirwayMenu` oder über `SAMPLER` nachtragen, ohne die aktuelle Phase zu verlieren.
- **CCF & Master-Loop (`cprReducer.js`, `useMasterLoop.js`):** CCF startet erst nach bestätigter Kompression (`OB_COMPRESSIONS` ausgeschlossen), Off-by-One-Bug durch atomaren `TICK_CCF` behoben, Beatmungs- & Metronom-Timeouts sauber gecleart und Screen Wake Lock ergänzt.
- **Defibrillation (`ViewJoule.jsx`):** Manuelle Joule-Eingabe (1–400 J mit `inputMode="numeric"`) direkt unter den Schnellwahl-Buttons ergänzt; funktioniert auch im Pädiatrie-Modus bei noch fehlendem Gewicht.

---

## 2026-12-10 – Paket 2: Protokoll, KPIs, Persistenz & Pädiatrie-Banner abgeschlossen
- **Pädiatrie-Warnbanner (`DashboardShell.jsx`):** Dauerhaft sichtbares, antippbares rotes Banner „Kind – Gewicht fehlt!“ unter den Top-Stats ergänzt (öffnet direkt das Gewichts-Modal); toten `handleRoscTrigger` entfernt.
- **Persistenz (`CprContext.jsx`):** `roscSeconds`, `abbruchReason` und `previousAppPhase` werden jetzt gespeichert, `isOutcomeModalOpen`-Typo behoben, `generateId()`-Fallback für HTTP-Betrieb ergänzt und `localStorage`-Writes um 400 ms entprellt.
- **Statistik & Übergabe (`TabStatistik.jsx`, `TabUebergabe.jsx`):** `1. Schock` matcht nur noch echte Schockabgaben, Falsy-Bug bei `00:00` behoben, `Letzter Rhythmus` wird dynamisch aus den Events ermittelt.
- **PDF-Export (`pdfDataParser.js`, `pdfRenderers.js`):** Erkennung von `1. Kompression` korrigiert, `!== null`-Prüfungen ergänzt und automatischen Seitenumbruch auf der SBAR-Seite eingebaut.

---

## 2026-12-10 – Paket 3: Offline-First, Aufräumen & Banner-Layout
- **100 % Offline-First:** Tailwind-v3-CDN und FontAwesome-CDN aus `index.html` entfernt; `@fortawesome/fontawesome-free` lokal installiert und in `src/main.jsx` gebündelt.
- **Altlasten entfernt:** Tote Dateien (`AirwayModal.jsx`, `useAirwayTimer.js`, `useGlobalTimer.js`, `App.css`, `export.mjs`) gelöscht.
- **Single Source of Truth:** Duplikate in `PediSafeLimits.jsx` und `usePatientLogic.js` auf `src/config/broselowData.js` umgestellt.
- **Layout-Fix:** Pädiatrie-Warnbanner wird nur noch im Live-Dashboard (`RUNNING`) schwebend eingeblendet, damit es keine 330px-Kreise mehr verschiebt oder überlappt.

---

## 2026-12-10 – Paket 4: UI-Fixes & Polishing abgeschlossen
- **Hilfe-Overlay (`App.jsx`, `HelpOverlay.jsx`):** `?`-Button per Gedrückthalten verkabelt und Phasen-Check auf `CPR_CONFIG.PHASES.RUNNING` korrigiert.
- **Mobile Viewport (`HitsModal.jsx`):** Auf `h-[85dvh] max-h-[85%]` begrenzt.
- **Pädiatrie-Setup (`PatientSetupModal.jsx`):** Summary-Badge zeigt jetzt das echte Slider-Gewicht (`vitals.kg`), Größen-Slider bis `155 cm`.
- **Einstellungen (`SettingsModal.jsx`):** Tote Diagnose-Buttons entfernt.
- **Stabilität & Orbit (`useAirwayEngine.js`, `DashboardShell.jsx`):** Null-Checks im RAF-Loop ergänzt und Satelliten-Orbit für kompakte Screens skaliert.
