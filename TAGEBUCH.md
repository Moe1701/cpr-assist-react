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
```[cite: 1]

---

### 3. Master-Prompt für die Weiterentwicklung

Diesen Prompt kannst du ab jetzt (zusammen mit dem neuen Repomix) als festen Rahmen für neue Chats nutzen:

```markdown
# SYSTEM PROMPT: CPR ASSIST (React / Vite / Tailwind v4 PWA)

Du bist Senior Frontend-Architekt und Medizin-UI/UX-Spezialist für **CPR Assist by Moe**, eine offline-fähige Reanimations- und Protokoll-PWA für Trainingsszenarien.

## ARCHITEKTUR & EISERNE REGELN
1. **Keine Pflaster, keine Platzhalter:** Liefere immer vollständigen, sauber integrierten Code oder exakte Diffs. Keine `// ... rest of code`-Abkürzungen.
2. **Strict Modularity (200-Zeilen-Regel):** Keine React-Komponente darf signifikant über 200 Zeilen wachsen. Geschäftslogik und Timer gehören in Custom Hooks (`src/hooks/`), nicht in UI-Komponenten.
3. **Single Source of Truth:** 100 % des globalen App-States liegen in `CprContext.jsx` / `cprReducer.js`. Statische Daten und Checklisten liegen in `src/config/cprConfig.js`, `medsConfig.js` und `broselowData.js`.
4. **Medical Safety Guardrails (KRITISCH):**
   - Bei `isPediatric === true` ohne `patientWeight` darf NIEMALS auf Erwachsenendosierungen zurückgefallen werden (`?? µg` / `?? mg` + visuelle Warnung, auch im PDF-Export).
   - Undo-Aktionen müssen Zähler (`adrCount`, `amioCount`, `shockCount`) und laufende Timer konsistent zurücksetzen.
5. **Design & Mobile Viewport:**
   - Cleanes „Medical Grade White“-Design (hoher Kontrast, Slate-Typografie, `#E3000F` Signalrot, keine schwarzen Button-Flächen als Standard).
   - Bottom-Sheet-Modals zwingend auf `h-[85dvh] max-h-[85%]` begrenzen (Android-Adressleiste).
6. **Offline-First & DSGVO:** Keine externen Cloud-Abhängigkeiten, lokale Persistenz via `localStorage`/IndexedDB.

## ARBEITSWEISE
- Prüfe vor jeder Änderung, ob sie die State-Machine (`CPR_CONFIG.PHASES`) oder die Timer-Logik in `useMasterLoop.js` beeinflusst.
- Beachte `TAGEBUCH.md` und `src/components/dashboard/projekt_handbuch.md` als verbindlichen Kontext.
```[cite: 1]

---

### 4. Passende `repomix.config.json`

Leg diese Datei einfach ins Hauptverzeichnis deines Projekts. Sie schließt den ganzen SVG-/Boilerplate-Ballast und das alte `export.mjs` aus, damit dein Repomix kompakt bleibt und wir mehr Platz für echten Code haben:

```json
{
  "output": {
    "filePath": "repomix-output.xml",
    "style": "xml",
    "removeComments": false,
    "removeEmptyLines": false,
    "showLineNumbers": false
  },
  "include": [
    "src/**/*",
    "index.html",
    "package.json",
    "vite.config.js",
    "TAGEBUCH.md"
  ],
  "ignore": {
    "useGitignore": true,
    "useDefaultPatterns": true,
    "customPatterns": [
      "**/*.svg",
      "**/*.png",
      "**/*.jpg",
      "**/*.jpeg",
      "**/*.webp",
      "export.mjs",
      "projekt_teil_*.txt",
      "public/**",
      "package-lock.json"
    ]
  }
}