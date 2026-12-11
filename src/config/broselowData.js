// --- Datei: src/config/broselowData.js ---
export const BROSELOW_DATA = [
  { color: 'grau',   label: 'Grau',   minKg: 3,  maxKg: 5,  avgKg: 4,    cm: 55,  ageStr: '< 1 J.',   airway: { tubus: '3.0-3.5', tiefe: '9-10',  sga: '1',       guedel: '000', wendel: '12 CH' } },
  { color: 'rosa',   label: 'Rosa',   minKg: 6,  maxKg: 7,  avgKg: 6.5,  cm: 65,  ageStr: '< 1 J.',   airway: { tubus: '3.5',     tiefe: '10-11', sga: '1.5',     guedel: '00',  wendel: '14 CH' } },
  { color: 'rot',    label: 'Rot',    minKg: 8,  maxKg: 9,  avgKg: 8.5,  cm: 70,  ageStr: '< 1 J.',   airway: { tubus: '3.5-4.0', tiefe: '11-12', sga: '1.5',     guedel: '0',   wendel: '16 CH' } },
  { color: 'lila',   label: 'Lila',   minKg: 10, maxKg: 11, avgKg: 10.5, cm: 80,  ageStr: '1-2 J.',   airway: { tubus: '4.0',     tiefe: '12',    sga: '1.5-2.0', guedel: '1',   wendel: '18 CH' } },
  { color: 'gelb',   label: 'Gelb',   minKg: 12, maxKg: 14, avgKg: 13,   cm: 90,  ageStr: '2-3 J.',   airway: { tubus: '4.0-4.5', tiefe: '13',    sga: '2.0',     guedel: '1',   wendel: '20 CH' } },
  { color: 'weiss',  label: 'Weiß',   minKg: 15, maxKg: 18, avgKg: 16.5, cm: 100, ageStr: '4-5 J.',   airway: { tubus: '4.5',     tiefe: '14',    sga: '2.0',     guedel: '2',   wendel: '22 CH' } },
  { color: 'blau',   label: 'Blau',   minKg: 19, maxKg: 23, avgKg: 21,   cm: 110, ageStr: '6-7 J.',   airway: { tubus: '5.0',     tiefe: '15',    sga: '2.0-2.5', guedel: '2',   wendel: '24 CH' } },
  { color: 'orange', label: 'Orange', minKg: 24, maxKg: 29, avgKg: 26.5, cm: 120, ageStr: '8-9 J.',   airway: { tubus: '5.5',     tiefe: '16-17', sga: '2.5',     guedel: '2-3', wendel: '26 CH' } },
  { color: 'gruen',  label: 'Grün',   minKg: 30, maxKg: 36, avgKg: 33,   cm: 135, ageStr: '10-12 J.', airway: { tubus: '6.0',     tiefe: '18',    sga: '3.0',     guedel: '3',   wendel: '28 CH' } }
];

// Stützpunkte [cm, kg] für lineare Broselow-Interpolation
const CM_KG_ANCHORS = [
  [50, 3],
  ...BROSELOW_DATA.map((z) => [z.cm, z.avgKg]),
  [145, 36]
];

const interpolate = (val, fromIdx, toIdx) => {
  if (val <= CM_KG_ANCHORS[0][fromIdx]) return CM_KG_ANCHORS[0][toIdx];
  const last = CM_KG_ANCHORS[CM_KG_ANCHORS.length - 1];
  if (val >= last[fromIdx]) return last[toIdx];

  for (let i = 0; i < CM_KG_ANCHORS.length - 1; i++) {
    const [x1, y1] = [CM_KG_ANCHORS[i][fromIdx], CM_KG_ANCHORS[i][toIdx]];
    const [x2, y2] = [CM_KG_ANCHORS[i + 1][fromIdx], CM_KG_ANCHORS[i + 1][toIdx]];
    if (val >= x1 && val <= x2) {
      const ratio = (val - x1) / (x2 - x1);
      return y1 + ratio * (y2 - y1);
    }
  }
  return last[toIdx];
};

const kgToCm = (kg) => Math.round(interpolate(kg, 1, 0));
const cmToKg = (cm) => Math.round(interpolate(cm, 0, 1) * 2) / 2;
const kgToAge = (kg) => (kg < 10 ? 0 : Math.min(12, Math.max(1, Math.round(kg / 2 - 4))));

export function calculatePediatricVitals(source, value) {
  let age = 0;
  let kg = 4;
  let cm = 55;

  if (source === 'age') {
    age = Math.max(0, Math.min(12, Math.round(value)));
    kg = age === 0 ? 6 : Math.min(36, 2 * (age + 4));
    cm = kgToCm(kg);
  } else if (source === 'kg') {
    kg = Math.max(3, Math.min(36, Math.round(value * 2) / 2));
    age = kgToAge(kg);
    cm = kgToCm(kg);
  } else if (source === 'cm') {
    cm = Math.max(50, Math.min(145, Math.round(value)));
    kg = cmToKg(cm);
    age = kgToAge(kg);
  }
  return { age, kg, cm };
}

export function getBroselowZone(kg) {
  if (!BROSELOW_DATA || !kg) return null;
  const exact = BROSELOW_DATA.find((z) => kg >= z.minKg && kg <= z.maxKg);
  if (exact) return exact;
  if (kg < BROSELOW_DATA[0].minKg) return BROSELOW_DATA[0];
  return BROSELOW_DATA.reduce(
    (best, z) => (Math.abs(z.avgKg - kg) < Math.abs(best.avgKg - kg) ? z : best),
    BROSELOW_DATA[0]
  );
}

export function calculatePediatricMeds(kg) {
  if (!kg) return null;
  return {
    adrenalin: Math.round(kg * 10) + ' µg',
    amiodaron: Math.round(kg * 5) + ' mg'
  };
}

export function calculatePediatricRoscVitals(kg) {
  if (!kg) return null;
  const age = kgToAge(kg);

  let rr = '> 70 mmHg';
  if (age >= 1 && age <= 10) rr = `> ${70 + 2 * age} mmHg`;
  else if (age > 10) rr = '> 90 mmHg';

  let hr = '110 - 160 /min';
  if (age >= 1 && age < 2) hr = '100 - 150 /min';
  else if (age >= 2 && age < 5) hr = '90 - 140 /min';
  else if (age >= 5 && age <= 12) hr = '80 - 120 /min';
  else if (age > 12) hr = '60 - 100 /min';

  const vt = Math.round(kg * 6) + ' ml';
  return { age, rr, hr, vt };
}
