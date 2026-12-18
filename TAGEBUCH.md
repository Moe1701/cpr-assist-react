# 📓 CPR Assist – Projekt-Tagebuch

## Aktueller Stand (2026-12-10)
- **Stack:** React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), `vite-plugin-pwa`, lokales `@fortawesome/fontawesome-free`, `jspdf`
- **Workflow:** Single-Branch (`main`), lokales Testen via VS Code Dev Tunnel / `--host`, Vercel-Deployment bei `git push origin main`.
- **Status:** 100 % offline-fähige, auf Android installierbare PWA ohne externe CDNs. Kernlogik, Pädiatrie-Guardrails, manuelle Joule-Eingabe, KPI-Parser, PDF-Engine und kritische Ablauf-Bugs sind bereinigt.

## ✅ Abgeschlossene Meilensteine
- **2026-12-08 – Repo-Setup & PWA-Install-Fix:** `.gitignore`, `vercel.json` und `repomix.config.json` eingerichtet, doppelten `/manifest.json`-Link entfernt, `id`/`start_url`/`scope` im Manifest gesetzt (Android-Installation funktioniert).
- **2026-12-08 – Paket 1 (Safety & Core-Engine):** `CPR_CONFIG.EVENTS` vervollständigt, stille Pädiatrie-Fallbacks (4 kg / 10 kg / 150 J) entfernt, nachträgliche Gewichtseingabe eingebaut, CCF-Start & Off-by-One (`TICK_CCF`) korrigiert, Beatmungs-/Metronom-Timeouts gecleart, Screen Wake Lock ergänzt, manuelle Joule-Eingabe (1–400 J) umgesetzt.
- **2026-12-10 – Paket 2 (Protokoll, KPIs & Persistenz):** Pädiatrie-Warnbanner ergänzt, `localStorage`-Persistenz vervollständigt & entprellt (inkl. `generateId`-Fallback), `1. Schock`-/`1. Kompression`- & Falsy-`00:00`-Bugs behoben, `Letzter Rhythmus` in SBAR dynamisch, SBAR-PDF-Seitenumbruch eingebaut.
- **2026-12-10 – Paket 3 (Offline-First & Cleanup):** Tailwind- & FontAwesome-CDN entfernt, FontAwesome lokal gebündelt, 5 tote Dateien gelöscht, Broselow-Duplikate entfernt.
- **2026-12-10 – Paket 4 (UI-Fixes):** `HelpOverlay` verkabelt, `HitsModal` auf `85dvh`, `PatientSetupModal`-Badge korrigiert, tote `SettingsModal`-Buttons entfernt, RAF-Null-Checks & Orbit-Scaling ergänzt.
- **2026-12-10 – Paket 5 (Ablauf-, Timer- & Safety-Fixes):** Metronom/Beatmung/Adrenalin stoppen sauber bei ROSC & Abbruch, `currentCcfPercent ?? 100` (0 %-Bug behoben), `ViewDecision`-Zurück loggt `RESUME` statt `PAUSE`, offene Pausen schließen bei Abbruch, `ViewDebriefing`-Undo kehrt sauber zu `ROSC`/`TERMINATION` zurück, synchroner iOS-Audio-Unlock, Delta-Sekunden gegen Standby-Drift, CSS-`uppercase` von Medikamenten-Einheiten entfernt (`µg` bleibt `µg` statt `ΜG`), veraltetes `projekt_handbuch.md` entfernt.

## 🎯 Nächste Schritte (Paket 6 – UI/UX-Redesign & Hygiene)
- [ ] **Gewichts-Hinweis neu platzieren:** Weg aus dem Orbit-Bereich (z. B. kompakte Pill im Header + Tipp auf `?? µg`/`?? mg` öffnet Gewichts-Modal).
- [ ] **Atemweg & CPR-Zusammenspiel (unten) intuitiv machen:** Klare Rollenverteilung links (Beatmung/Atemweg) vs. rechts (Kompression), sinnvoller Startmodus & verständliche Beschriftung statt „Doku fehlt“.
- [ ] **UI- & Bundle-Hygiene:** `useAirwayEngine.js` flackerfrei + unter 200 Zeilen, `tw-animate-css` / `.custom-scrollbar`, Amiodaron-Summe bei ≥ 3 Gaben, `ExportModal`-Clipboard-Fallback, `ViewLogbook`-Header auf schmalen Screens, FontAwesome auf Solid+Regular schlank ziehen.
- [ ] **Später:** `medsConfig.js` um Katecholamine (Perfusor) und Narkotika/Sedativa erweitern.

---

## 2026-12-10 – Paket 6: Bottom-Hinweis-Dock, flackerfreie Airway-Engine & Hygiene abgeschlossen
- **Neuer Hinweis-Slot unten (`BottomStatusDock.jsx`, `DashboardShell.jsx`):** Platz zwischen Atemwegs- und CPR-Button zeigt jetzt klar und antippbar „Gewicht fehlt“ und/oder „← Beatmung dok.“ (ab 60 s „Beatmung fehlt!“) bzw. eine dezente „Kind · XX kg“-Pill. Das störende Banner über dem Orbit wurde entfernt; der Header bleibt sauber.
- **Intuitive Beatmungs-Doku (`usePatientLogic.js`):** Startmodus bleibt bewusst `KONT` (reale Doku der Zeit bis Beatmung). Ein Tipp auf `30:2`/`15:2` ohne etablierten Atemweg öffnet automatisch das Atemwegs-Menü.
- **Airway-Engine (`useAirwayEngine.js`, `AirwayButton.jsx`):** DOM-/React-Konflikt behoben (kein Icon-Flackern/Schrumpfen mehr) und Hook unter 200 Zeilen verschlankt; Ping-Pong-Verhalten des CPR-Buttons unverändert.
- **Hygiene & Bundle:** Amiodaron-Gesamtdosis ab 3 Gaben korrigiert, Clipboard-Fallback + Pädiatrie-Dosen im Text-Export (`ExportModal.jsx`), `ViewLogbook`-Tab-Leiste auf schmalen Screens gesichert, `.custom-scrollbar` ergänzt, tote Context-Keys entfernt und FontAwesome auf `solid` + `regular` verschlankt.
- **UI-Feinschliff (`BottomStatusDock.jsx`, `ViewLogbook.jsx`):** Hinweise unten nebeneinander als kompakte Pills angeordnet; Kinder-Gewichts-Pill zeigt jetzt auch das geschätzte Alter (`ca. X J.` / `Säugling`) aus `broselowData.js`. Logbuch-Tab-Leiste für schmale Screens sauber umgesetzt.
- **Timer-Fix (`CenterDisplay.jsx`):** Zentrale Zyklus-Anzeige von `72px` auf `54px` (`tabular-nums`) und Eskalations-Badge angepasst, damit die Zeit auf Android sauber im 224px-Ring sitzt.

---

## 2026-12-10 – Versteckter Test- & Demo-Modus eingebaut
- **8 Demo-Szenarien (`src/config/demoScenarios.js`):** 1-Klick-Presets für Erwachsene (VF, PEA/30:2, Weitere Meds), Kinder (ohne Gewicht, Säugling 6 kg/15:2, 14 kg intubiert), Langzeit-PDF-Stresstest (24:30 Min ROSC mit allen HITS/SAMPLER) und Abbruch (DNR) – alle mit `[DEMO]`-Marker im Protokoll.
- **Entwickler-Panel (`DevToolsPanel.jsx`, `SettingsModal.jsx`, `cprReducer.js`):** Versteckt hinter 2s Long-Press auf `CPR ASSIST V2.0` oder URL-Parameter `?dev=1` (`sessionStorage`); inkl. Live-Triggern (Zyklus 00:18 / 00:05, Adrenalin 00:05, 3 Kompressionen vor Beatmung, 0 % CCF / 11 s Pause, Atemweg >60 s) und Phasen-Direktsprüngen.
- **Session-Disclaimer (`MedicalDisclaimer.jsx`):** Bestätigung wird pro Browser-Session in `sessionStorage` gemerkt.

---

## 2026-12-11 – Startscreen-Redesign, Modal-Stacking-Fix & aktiver Broselow-Größenslider
- **Broselow-Slider (`broselowData.js`, `PatientSetupModal.jsx`):** Körpergröße (50–145 cm) als voll bedienbaren Slider aktiviert mit linearer Broselow-Interpolation (`cm <-> kg`); `getBroselowZone()` für halbe Zwischenwerte abgesichert; Modal-Design mit sauberen Kontrasten und echten Umlauten veredelt.
- **Stacking-Fix (`App.jsx`):** `z-20` von `<main>` entfernt, damit `PatientSetupModal` und weitere Overlays nicht mehr vom Header oben abgeschnitten werden.
- **Startscreens im Medical-Grade-White-Design (`ViewObInitialBreaths`, `ViewObCompressions`, `ViewObAnalyze`, `ViewDecision`, `ViewJoule`, `ViewCprResume`, `CprButton`):** Gestreiften CSS-Blitz, statische `00:00`, doppelte Icons und Gelb-auf-Gelb-Kontraste entfernt; `1. Rhythmuscheck` zeigt jetzt klar `● CPR läuft` + `Analyse starten` (EKG-Icon) mit Pausen-Hinweis.

---

## 2026-12-11 – UI-Konsolidierung, Orbit-Proportionen, Atemweg-Stufenschema & Android-Zurück-Schutz
- **Großdisplay-Skalierung & Typo:** Zentraler Flow-Kreis dynamisch auf `min(90vw, 385px)` vergrößert; Überschriften auf allen Start-/Flow-Screens auf `20–31px` angehoben; doppelten Start-Button auf `Kompression gestartet?` entfernt.
- **Medical-Grade Farbkonzept & echtes EKG-SVG:** Schwarze Fläche auf `1. Rhythmuscheck` durch Signalrot `#E3000F` ersetzt und eigenes P-QRS-T Inline-SVG eingebaut; Gelb in `ViewJoule`, `BottomStatusDock`, `CprButton` und `AirwayButton` gestrichen (Gelb im `CPR Modus`-Schalter oben beibehalten).
- **Atemweg-Stufenschema (`ViewAirwayMenu`, `ViewAirwayDoc`):** `Beutel-Maske` als Hero-Pill oben, SGA-Gruppe (`i-gel`, `LMA`, `LT`) und `ET-Tubus` fachlich getrennt; platzsparende `×` / `←` Buttons im Kreisbogen (2 Uhr / 10 Uhr).
- **Orbit-Dashboard (`DashboardShell`, `AdrenalinButton`, `AmiodaronButton`):** Zentrum `240px`, alle 6 Satelliten `84px` auf `176px` Radius; zweizeiliges `AMIO`-Label.
- **Android Hardware-Zurück-Schutz:** `popstate`-Handler schließt Overlays/Modale sauber schrittweise und verhindert versehentliches Beenden während einer laufenden Reanimation.

---

## 2026-12-11 – Layout-Fix (Orbit 250/74/170, Flow-Kreis, Bottom-Dock) & 4h-Auto-Archiv
- **Kreis- & Orbit-Proportionen (`CenterDisplay.jsx`, `DashboardShell.jsx`, `AdrenalinButton.jsx`, `AmiodaronButton.jsx`):** Zentrum im Live-Dashboard auf `250px` vergrößert, 6 Satelliten auf `74px` bei `170px` Radius zurückskaliert; Flow-Kreis direkt über Inline-Style auf `min(90vw, 385px)` gesetzt; `Einsatz Starten` einzeilig fixiert.
- **Kollisionsfreie `×`/`←`-Buttons & Reset-Fix:** Buttons in den oberen Kreisbogen (`top-[8%] left/right-[19%]`) verschoben, `RESET_APP` auf `RESET_ALL` korrigiert.
- **Android Bottom-Dock:** `min-h-0` auf `<main>` + Orbit-Container und `pb-[max(2.5rem,env(safe-area-inset-bottom))]` gegen Abschneiden über der System-Navigationsleiste.
- **4-Stunden-Grenze & Auto-Archiv (`CprContext.jsx`, `cprReducer.js`, `useMasterLoop.js`, `SessionTimeoutModal.jsx`):** Automatisches Einfrieren ab 4 Std. Einsatzzeit oder Inaktivität mit Abfrage zum PDF-Export oder sofortigen Löschen; stiller DSGVO-Reset nach 24 Std.

---

## 2026-12-11 – Tagesabschluss: Medical-Grade UI, Orbit 250/74/170, Android-UX & 4h-Auto-Archiv
- **Farb- & Designsystem („Medical Grade White“):** Weiß/Slate als Basis, Signalrot `#E3000F` für kritische Aktionen/Alarme, Smaragdgrün für aktiv/stabil, Cyan für Atemweg/Beatmung, Indigo für Pädiatrie. Gelbe Zwischen-Warnstufen entfernt (`ViewJoule`, `BottomStatusDock`, `CprButton`, `AirwayButton`); Gelb nur noch im `CPR Modus`-Schalter oben.
- **Start-, Flow- & EKG-Screens:** Flow-Kreise dynamisch auf `min(90vw, 385px)` (`CenterDisplay.jsx`, `ViewObPatient.jsx`); einzeiliges `Einsatz Starten`; doppelter Start-Button auf `Kompression gestartet?` entfernt; schwarzer Button auf `1. Rhythmuscheck` durch `#E3000F` + eigenes P-QRS-T EKG-SVG ersetzt.
- **Atemweg-Stufenschema (`ViewAirwayMenu.jsx`, `ViewAirwayDoc.jsx`):** Fachlich gegliedert in Stufe 1 `Beutel-Maske` (Hero-Pill, `Initial · 30:2/15:2`), Stufe 2 SGA (`i-gel`, `LMA`, `LT`) und Stufe 3 `ET-Tubus` – volle Einzeldokumentation inkl. Größen-/Tiefen-Menü erhalten.
- **Dashboard-Orbit & Android-Safe-Area (`DashboardShell.jsx`, `App.jsx`):** Zentrum `250px`, 6 Satelliten `74px` (inkl. zweizeiligem `AMIO / 300 mg`), Radius `170px`. Kollisionsfreie `×`/`←`-Buttons im oberen Kreisbogen (`top-[8%] left/right-[19%]`), `RESET_ALL`-Fix, `min-h-0` + `env(safe-area-inset-bottom)` gegen abgeschnittenes Bottom-Dock.
- **Android Zurück-Schutz & 4h-Auto-Archiv:** `popstate`-Handler schließt Modale/Overlays schrittweise und schützt laufende Reanimationen vor versehentlichem Beenden. `CprContext.jsx`, `useMasterLoop.js` und `SessionTimeoutModal.jsx` frieren Einsätze nach 4 Std. Laufzeit/Inaktivität automatisch ein (Export/Debriefing oder Löschen & Neu starten; stiller DSGVO-Reset nach 24 Std.).
- **Offen / Nächste Schritte:**
  - Live-Check der aktuellen Vercel-Version auf großem Android-Display (Orbit 250/74/170, `×`/`←`-Position, Bottom-Dock, Android-Zurück).
  - Restliche Kreis-Overlays (`ViewZugang.jsx`, `ViewMedsMenu.jsx`) optisch an `top-[8%]` `×`/`←` und Medical-Grade-White anpassen.
  - Optional: Leere Medikamenten-Kategorien in `src/config/medsConfig.js` (*Katecholamine*, *Narkotika/Sedativa*) befüllen.

---

## 2026-12-12 – Flow-Kreis-Skalierung & ViewDecision-Kollisionsfix
- **Orbit-Scaling (DashboardShell.jsx):** scale-[0.90] auf Displays < 380px nur noch im laufenden Orbit (isRunning) aktiv, damit die großen Flow-Kreise im Onboarding und in der Rhythmusanalyse volle Breite behalten.
- **Rhythmusanalyse (ViewDecision.jsx):** ×-Button kollisionsfrei auf 12 Uhr (top-3.5 left-1/2 -translate-x-1/2) gesetzt und Button-Abstände gestrafft, sodass NICHT SCHOCKBAR nicht mehr am unteren Kreisbogen anschneidet.

---

## 2026-12-12 – Überschriften einheitlich über den Kreis gezogen
- **Zentrale Phasen-Überschrift (CenterDisplay.jsx):** Alle Nicht-RUNNING-Phasen zeigen ihren Titel mit rotem Akzentstrich jetzt einheitlich über dem Kreis (-top-[58px]).
- **Kreis-Views entschlackt (ViewObInitialBreaths, ViewObCompressions, ViewObAnalyze, ViewDecision, ViewJoule, ViewCprResume, ViewAirwayMenu, ViewAirwayDoc, ViewZugang, ViewMedsMenu):** Redundante <h2>-Überschriften im Kreis entfernt und ×/←-Buttons kollisionsfrei auf 12 Uhr vereinheitlicht.

---

## 2026-12-14 – Typo- & Abstands-Feinschliff der Phasen-Überschriften
- **CenterDisplay (CenterDisplay.jsx):** Überschriften über dem Flow-Kreis auf 18px/20px (tracking-[0.11em]) reduziert und vertikal mittig zwischen oberen Stat-Karten und Kreis (mt-5 + -top-[48px]) ausgerichtet, damit auch lange Titel wie „KOMPRESSION GESTARTET?“ sauber Luft zu den Rändern haben.

---

## 2026-12-14 – Kompakterer Flow-Kreis (330 px) & Onboarding-Direktstart
- **Flow-Kreis-Proportion (CenterDisplay.jsx):** Durchmesser der Onboarding-/Overlay-Kreise von min(90vw, 385px) auf min(82vw, 330px) reduziert für einen ruhigeren Übergang ins 250px-Dashboard.
- **Onboarding überspringen (CenterDisplay.jsx):** Neue Pill unter dem Kreis erlaubt auf dem Startscreen einen 1-Klick-Direktstart (Direktstart (Erw. · CPR läuft)) inkl. synchronem Audio-Unlock und in allen Onboarding-Zwischenschritten ein direktes Überspringen ins laufende Dashboard.


---

## 2026-12-15 – Großer Code-Audit: Safety-Fixes, Standby-Drift, Demo-Modus & Modularisierung (< 200 Zeilen)
- **Kritische Bugfixes & Safety:** `LOAD_DEMO_STATE`/`PATCH_DEV_STATE` im Reducer ergänzt (Demo-Modus & Live-Trigger wieder aktiv); Delta-Sekunden im Master-Loop gegen Android-Standby-Drift eingebaut; Beatmungs-Timeouts und Adrenalin-Timer stoppen jetzt zuverlässig bei ROSC/Abbruch/Debriefing; `<main>`-Stacking-Context (`z-20`) entfernt, damit Modale/Overlays über dem Header liegen; Tipp auf `?? µg`/`?? mg` in `AdrenalinButton`, `AmiodaronButton` und `ViewMedsMenu` öffnet direkt das Gewichts-Modal statt eine unberechnete Gabe zu loggen.
- **KPI- & PDF-Fixes (`pdfDataParser.js`, `pdfRenderers.js`, `pdfCanvasTimeline.js`, `TabStatistik.jsx`):** Direktstart/Onboarding-Skip als `1. Kompression` erkannt; Analyse-Abbruch schließt Pausen korrekt statt sie zu öffnen; offene Pausen schließen bei ROSC/Abbruch; HITS erscheinen mit lesbaren Klarnamen im PDF; keine Doppel-Zeichnung mehr an 4-Minuten-Grenzen.
- **Architektur & Hygiene:** `useAndroidBackGuard.js` aus `DashboardShell.jsx` und `src/utils/audioEngine.js` aus den Hooks ausgelagert (alle Dateien unter 200 Zeilen); `HITS_ITEMS`/`HITS_LABELS` zentral in `cprConfig.js` vereinheitlicht; `AirwayButton`-Amber-Replace-Hack, tote Reducer-Keys und doppelte `PatientSelection`-Cases entfernt; `ViewObPatient` & `ViewAirwayMenu` für 360-px-Displays abgesichert.

---

## 2026-12-17 – Vollständige Testpyramide (Vitest + fast-check + Playwright + Audit-Protokoll)
- **Unit & Fuzzing (`tests/unit/safety.test.js`):** Property-Based Fuzzing mit `fast-check` auf Broselow-Interpolation, Pädiatrie-Dosen, CCF-Invarianten (`0–100 %`), Safety-Stopp bei ROSC/Abbruch und `pdfDataParser`.
- **E2E, Geometrie, WebAudio-Spion & PDF-Inhalt (`tests/e2e/cpr-full-audit.spec.js`):** Prüft komplette Erwachsenen-/Kinder-Flows, 360-px-Geometrie, echten WebAudio-Takt & Stille nach ROSC, Text-Extraktion aus dem erzeugten PDF (`pdfjs-dist`), Corrupt-Storage-Reload, Offline-Flugmodus und 40-Klick-Chaos-Test.
- **1-Klick-Audit (`npm run test:audit`):** Führt Build + Unit + E2E aus und erzeugt automatisch `TEST_PROTOKOLL.md` sowie den Playwright-HTML-Report.
