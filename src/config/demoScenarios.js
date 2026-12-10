// --- Datei: src/config/demoScenarios.js ---
import { CPR_CONFIG } from './cprConfig.js';

const P = CPR_CONFIG.PHASES;
const E = CPR_CONFIG.EVENTS;

const fmtMin = (sec) => {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const mkEvents = (label, items) => {
  const baseMs = Date.now() - ((items[items.length - 1]?.t || 0) * 1000);
  const all = [{ t: 0, type: E.INFO, detail: `[DEMO] ${label} – keine realen Einsatzdaten` }, ...items];
  return all.map((ev, idx) => {
    const rt = new Date(baseMs + ev.t * 1000).toLocaleTimeString('de-DE', { hour12: false });
    return {
      id: `demo_${idx}_${ev.t}`,
      realTime: rt,
      missionTime: ev.t,
      type: ev.type,
      detail: ev.detail,
      fullEntry: `[${rt}] (${fmtMin(ev.t)}) ${ev.type}: ${ev.detail}`
    };
  });
};

const startClock = (minusSec) =>
  new Date(Date.now() - minusSec * 1000).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

export const DEMO_SCENARIOS = [
  {
    id: 'adult_vf',
    title: '1. Erw. Standard (VF)',
    sub: '08:30 · Tubus · 2× Schock · 2× Adr',
    build: () => ({
      appPhase: P.RUNNING, isPediatric: false, patientWeight: null, cprMode: 'continuous',
      startTime: startClock(510), missionSeconds: 510, cprSeconds: 452, cycleSeconds: 45,
      isCompressing: true, airwayEstablished: true, airwayType: 'ET-Tubus', airwaySize: '7.5', airwayDepth: '21',
      zugang: 'i.v.', shockCount: 2, lastJoule: 200, adrCount: 2, adrSeconds: 110, amioCount: 1,
      arrestSeconds: 500, compressingSeconds: 452, currentCcfPercent: 90,
      hitsStatus: { hypoxie: true, thrombose: true },
      anamneseData: { alter: '64', gewicht: '85', beobachtet: 'ja', laienrea: 'ja', brustschmerz: 'ja', therapie: 'nein', sampler: { s: 'Akuter Brustschmerz vor Kollaps', a: 'Keine bekannt', m: 'ASS 100, Ramipril', p: 'KHK, art. Hypertonie', l: 'Frühstück 08:00', e: 'Beim Treppensteigen kollabiert', r: 'Nikotin' } },
      events: mkEvents('Erwachsener VF', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Erwachsener | Modus: KONT' },
        { t: 10, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 35, type: E.PAUSE, detail: 'Rhythmusanalyse: Kompression PAUSE' },
        { t: 38, type: E.PHASE_CHANGE, detail: 'Analyse: Schockbar gewählt' },
        { t: 42, type: E.SHOCK, detail: 'Schock abgegeben: 150J' },
        { t: 44, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' },
        { t: 95, type: E.ZUGANG, detail: 'Zugang i.v. Grün 18G Ellenbeuge' },
        { t: 165, type: E.PAUSE, detail: 'Rhythmusanalyse gestartet' },
        { t: 168, type: E.PHASE_CHANGE, detail: 'Analyse: Schockbar gewählt' },
        { t: 172, type: E.SHOCK, detail: 'Schock abgegeben: 200J' },
        { t: 174, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' },
        { t: 190, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 240, type: E.AIRWAY, detail: 'ET-Tubus etabliert (Gr. 7.5, Tiefe: 21cm)' },
        { t: 310, type: E.DRUG, detail: 'Amiodaron 300 mg gegeben' },
        { t: 400, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' }
      ])
    })
  },
  {
    id: 'adult_pea',
    title: '2. Erw. PEA / 30:2',
    sub: '05:10 · Beutel-Maske · 0 Schocks',
    build: () => ({
      appPhase: P.RUNNING, isPediatric: false, patientWeight: null, cprMode: '30:2',
      startTime: startClock(310), missionSeconds: 310, cprSeconds: 268, cycleSeconds: 60,
      isCompressing: true, airwayEstablished: true, airwayType: 'Beutel-Maske',
      zugang: 'i.v.', shockCount: 0, lastJoule: null, adrCount: 1, adrSeconds: 150, amioCount: 0,
      arrestSeconds: 300, compressingSeconds: 268, currentCcfPercent: 89,
      events: mkEvents('Erwachsener PEA 30:2', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Erwachsener | Modus: KONT' },
        { t: 10, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 30, type: E.PAUSE, detail: 'Rhythmusanalyse: Kompression PAUSE' },
        { t: 34, type: E.PHASE_CHANGE, detail: 'Analyse: Nicht Schockbar gewählt' },
        { t: 37, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' },
        { t: 55, type: E.AIRWAY, detail: 'Beutel-Maske etabliert' },
        { t: 100, type: E.ZUGANG, detail: 'Zugang i.v. Rosa 20G Unterarm' },
        { t: 160, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 245, type: E.PAUSE, detail: 'Rhythmusanalyse gestartet' },
        { t: 248, type: E.PHASE_CHANGE, detail: 'Analyse: Nicht Schockbar gewählt' },
        { t: 250, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' }
      ])
    })
  },
  {
    id: 'adult_meds',
    title: '3. Eskaliert – Weitere Meds',
    sub: '12:40 · 2× Amio + 4H/HITS-Meds',
    build: () => ({
      appPhase: P.RUNNING, isPediatric: false, patientWeight: null, cprMode: 'continuous',
      startTime: startClock(760), missionSeconds: 760, cprSeconds: 680, cycleSeconds: 70,
      isCompressing: true, airwayEstablished: true, airwayType: 'ET-Tubus', airwaySize: '8.0', airwayDepth: '22',
      zugang: 'i.v.', shockCount: 4, lastJoule: 360, adrCount: 3, adrSeconds: 85, amioCount: 2,
      arrestSeconds: 750, compressingSeconds: 680, currentCcfPercent: 91,
      hitsStatus: { hypo_hyperkali: true, hypoxie: true },
      events: mkEvents('Weitere Meds', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Erwachsener | Modus: KONT' },
        { t: 10, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 120, type: E.SHOCK, detail: 'Schock abgegeben: 200J' },
        { t: 300, type: E.DRUG, detail: 'Amiodaron 300 mg gegeben' },
        { t: 510, type: E.DRUG, detail: 'Amiodaron 150 mg gegeben' },
        { t: 600, type: E.DRUG, detail: 'Calcium 1 g gegeben' },
        { t: 640, type: E.DRUG, detail: 'Bicarbonat (8,4%) 50 mmol gegeben' }
      ])
    })
  },
  {
    id: 'ped_no_weight',
    title: '4. Kind – Ohne Gewicht',
    sub: '01:05 · Safety-Check · beide Pills rot',
    build: () => ({
      appPhase: P.RUNNING, isPediatric: true, patientWeight: null, cprMode: 'continuous',
      startTime: startClock(65), missionSeconds: 65, cprSeconds: 52, cycleSeconds: 30,
      isCompressing: true, airwayEstablished: false, airwayType: null,
      zugang: null, shockCount: 0, lastJoule: null, adrCount: 0, adrSeconds: 0, amioCount: 0,
      arrestSeconds: 58, compressingSeconds: 52, currentCcfPercent: 90,
      events: mkEvents('Kind ohne Gewicht', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Kind (Gewicht später ermitteln) | Modus: KONT' },
        { t: 7, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' }
      ])
    })
  },
  {
    id: 'ped_infant',
    title: '5. Säugling (6 kg, 15:2)',
    sub: '03:45 · Broselow Rosa · 24 J · 60 µg',
    build: () => ({
      appPhase: P.RUNNING, isPediatric: true, patientWeight: 6, cprMode: '15:2',
      startTime: startClock(225), missionSeconds: 225, cprSeconds: 192, cycleSeconds: 40,
      isCompressing: true, airwayEstablished: true, airwayType: 'Beutel-Maske',
      zugang: 'i.o.', shockCount: 1, lastJoule: 24, adrCount: 1, adrSeconds: 95, amioCount: 0,
      arrestSeconds: 215, compressingSeconds: 192, currentCcfPercent: 89,
      anamneseData: { alter: '0', gewicht: '6', beobachtet: 'ja', laienrea: 'ja', brustschmerz: '?', therapie: 'nein', sampler: { s: 'Zyanose, Apnoe', a: '', m: '', p: 'Frühgeborenes', l: '', e: '', r: '' } },
      events: mkEvents('Säugling 6 kg', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Kind (6kg) | Modus: KONT' },
        { t: 8, type: E.PHASE_CHANGE, detail: '5 Initiale Beatmungen DURCHGEFÜHRT' },
        { t: 10, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 30, type: E.AIRWAY, detail: 'Beutel-Maske etabliert' },
        { t: 65, type: E.SHOCK, detail: 'Schock abgegeben: 24J' },
        { t: 110, type: E.ZUGANG, detail: 'Zugang i.o. EZ-IO Pink Tibia prox.' },
        { t: 130, type: E.DRUG, detail: 'Adrenalin 60 µg gegeben' }
      ])
    })
  },
  {
    id: 'ped_intubated',
    title: '6. Kind Intubiert (14 kg)',
    sub: '06:15 · KONT 2,4s-Takt · Tubus 4.5',
    build: () => ({
      appPhase: P.RUNNING, isPediatric: true, patientWeight: 14, cprMode: 'continuous',
      startTime: startClock(375), missionSeconds: 375, cprSeconds: 330, cycleSeconds: 50,
      isCompressing: true, airwayEstablished: true, airwayType: 'ET-Tubus', airwaySize: '4.5', airwayDepth: '13',
      zugang: 'i.o.', shockCount: 1, lastJoule: 56, adrCount: 2, adrSeconds: 70, amioCount: 1,
      arrestSeconds: 365, compressingSeconds: 330, currentCcfPercent: 90,
      anamneseData: { alter: '3', gewicht: '14', beobachtet: 'ja', laienrea: 'nein', brustschmerz: '?', therapie: 'nein', sampler: { s: 'Ertrinkungsunfall', a: '', m: '', p: '', l: '', e: 'Gartenteich', r: '' } },
      events: mkEvents('Kind 14 kg intubiert', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Kind (14kg) | Modus: KONT' },
        { t: 10, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 60, type: E.SHOCK, detail: 'Schock abgegeben: 56J' },
        { t: 90, type: E.ZUGANG, detail: 'Zugang i.o. EZ-IO Pink Tibia prox.' },
        { t: 105, type: E.DRUG, detail: 'Adrenalin 140 µg gegeben' },
        { t: 180, type: E.AIRWAY, detail: 'ET-Tubus etabliert (Gr. 4.5, Tiefe: 13cm)' },
        { t: 250, type: E.DRUG, detail: 'Amiodaron 70 mg gegeben' },
        { t: 305, type: E.DRUG, detail: 'Adrenalin 140 µg gegeben' }
      ])
    })
  },
  {
    id: 'stress_pdf',
    title: '7. Langzeit & PDF-Stress',
    sub: '24:30 · ROSC · alle HITS/SAMPLER · 5× Schock',
    build: () => ({
      appPhase: P.ROSC, isPediatric: false, patientWeight: null, cprMode: 'continuous',
      startTime: startClock(1470), missionSeconds: 1470, cprSeconds: 1120, cycleSeconds: 0, roscSeconds: 135,
      isCompressing: false, airwayEstablished: true, airwayType: 'ET-Tubus', airwaySize: '7.5', airwayDepth: '21',
      zugang: 'i.v.', shockCount: 5, lastJoule: 120, adrCount: 6, adrSeconds: 0, amioCount: 3,
      arrestSeconds: 1335, compressingSeconds: 1120, currentCcfPercent: 84,
      hitsStatus: { hypoxie: true, hypovolaemie: true, hypo_hyperkali: true, hypothermie: true, herzbeutel: true, toxine: true, thrombose: true, tension: true },
      roscChecklist: { '12-Kanal EKG': true, 'Normoventilation': true, 'Atemweg & Cuffdruck (20-30 cmH2O)': true },
      anamneseData: {
        alter: '71', gewicht: '92', beobachtet: 'ja', laienrea: 'ja', brustschmerz: 'ja', therapie: 'nein',
        sampler: {
          s: 'Starke retrosternale Schmerzen mit Ausstrahlung in den linken Arm und Dyspnoe seit ca. 30 Minuten vor Kreislaufstillstand.',
          a: 'Penicillin (Exanthem), Kontrastmittel-Unverträglichkeit anamnestisch bekannt.',
          m: 'Metoprolol 47,5 mg, ASS 100 mg, Atorvastatin 40 mg, Metformin 1000 mg, Apixaban 5 mg.',
          p: 'Z.n. NSTEMI 2021 mit 2× DES in LAD, Diabetes mellitus Typ 2, art. Hypertonie, COPD Gold II.',
          l: 'Mittagessen gegen 13:00 Uhr, danach Spaziergang.',
          e: 'Plötzlicher Kollaps auf dem Gehweg, sofortige Laien-CPR durch Ersthelfer nach 1 Minute.',
          r: '40 Packyears Nikotin, familiäre Disposition für KHK.'
        }
      },
      events: mkEvents('Langzeit PDF-Stresstest', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Erwachsener | Modus: KONT' },
        { t: 12, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 50, type: E.PAUSE, detail: 'Rhythmusanalyse gestartet' },
        { t: 54, type: E.PHASE_CHANGE, detail: 'Analyse: Schockbar gewählt' },
        { t: 58, type: E.SHOCK, detail: 'Schock abgegeben: 150J' },
        { t: 62, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' },
        { t: 110, type: E.ZUGANG, detail: 'Zugang i.v. Grün 18G Ellenbeuge' },
        { t: 180, type: E.PAUSE, detail: 'Rhythmusanalyse gestartet' },
        { t: 185, type: E.SHOCK, detail: 'Schock abgegeben: 200J' },
        { t: 192, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' },
        { t: 210, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 260, type: E.AIRWAY, detail: 'ET-Tubus etabliert (Gr. 7.5, Tiefe: 21cm)' },
        { t: 330, type: E.PAUSE, detail: 'Rhythmusanalyse gestartet' },
        { t: 336, type: E.SHOCK, detail: 'Schock abgegeben: 200J' },
        { t: 344, type: E.RESUME, detail: 'Reanimation gestartet / fortgesetzt' },
        { t: 355, type: E.DRUG, detail: 'Amiodaron 300 mg gegeben' },
        { t: 450, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 620, type: E.PAUSE, detail: 'Kompression PAUSE' },
        { t: 634, type: E.RESUME, detail: 'Kompression FORTGESETZT' },
        { t: 690, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 740, type: E.SHOCK, detail: 'Schock abgegeben: 360J' },
        { t: 760, type: E.DRUG, detail: 'Amiodaron 150 mg gegeben' },
        { t: 930, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 1080, type: E.SHOCK, detail: 'Schock abgegeben: 120J' },
        { t: 1120, type: E.DRUG, detail: 'Amiodaron 150 mg gegeben' },
        { t: 1170, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 1320, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 1335, type: 'ROSC', detail: 'ROSC eingetreten' }
      ])
    })
  },
  {
    id: 'termination_dnr',
    title: '8. Abbruch (DNR)',
    sub: '18:00 · Abbruch-Screen & Widerruf',
    build: () => ({
      appPhase: P.TERMINATION, isPediatric: false, patientWeight: null, cprMode: 'continuous',
      startTime: startClock(1080), missionSeconds: 1080, cprSeconds: 920, cycleSeconds: 0,
      abbruchReason: 'Patientenverfügung / DNR',
      isCompressing: false, airwayEstablished: true, airwayType: 'Larynxtubus',
      zugang: 'i.v.', shockCount: 0, lastJoule: null, adrCount: 4, adrSeconds: 0, amioCount: 0,
      arrestSeconds: 1070, compressingSeconds: 920, currentCcfPercent: 86,
      events: mkEvents('Abbruch DNR', [
        { t: 0, type: E.PHASE_CHANGE, detail: 'Einsatz Start: Erwachsener | Modus: KONT' },
        { t: 10, type: E.PHASE_CHANGE, detail: 'Reanimation offiziell gestartet' },
        { t: 240, type: E.DRUG, detail: 'Adrenalin 1 mg gegeben' },
        { t: 1080, type: 'EINSATZ BEENDET', detail: 'Abbruchgrund: Patientenverfügung / DNR' }
      ])
    })
  }
];
