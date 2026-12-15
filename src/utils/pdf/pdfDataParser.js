// --- Datei: src/utils/pdf/pdfDataParser.js ---
export const parseMissionData = (state) => {
  const data = state.events || [];
  const totalSec = state.missionSeconds || 0;
  const maxSec = data.length > 0 ? Math.max(totalSec, data[data.length - 1].missionTime) : totalSec;

  let endStatus = 'Laufende CPR';
  if (state.appPhase === 'rosc' || state.roscSeconds > 0) endStatus = 'ROSC';
  if (state.abbruchReason) endStatus = `ABBRUCH\nGrund: ${state.abbruchReason}`;

  let firstCPR = null, firstShock = null, firstAdr = null, firstAccess = null, firstAirway = null, timeToRosc = null;
  const adrTimes = [];
  const amioTimes = [];
  const preShockPauses = [];
  let lastAnalysisTime = null;
  let totalJoule = 0;
  const pausesObj = [];
  let currentStart = null;

  data.forEach(d => {
    const t = d.fullEntry.toLowerCase();
    const sec = d.missionTime;

    const isResumeOrEnd =
      t.includes('rosc') ||
      t.includes('abbruch') ||
      t.includes('beendet') ||
      ((t.includes('kompression') || t.includes('cpr') || t.includes('reanimation')) &&
        (t.includes('fortgesetzt') || t.includes('start') || t.includes('weiter')));

    const isPauseStart =
      !isResumeOrEnd &&
      (((t.includes('kompression') || t.includes('cpr')) && (t.includes('paus') || t.includes('stop') || t.includes('unterbroch'))) ||
        t.includes('analyse') ||
        t.includes('schockbar'));

    if (isResumeOrEnd) {
      if (currentStart !== null) {
        pausesObj.push({ start: currentStart, end: sec, duration: sec - currentStart });
        currentStart = null;
      }
    } else if (isPauseStart) {
      if (currentStart === null) currentStart = sec;
    }

    if (timeToRosc === null && t.includes('rosc')) timeToRosc = sec;
    if (
      firstCPR === null &&
      (t.includes('reanimation offiziell gestartet') ||
        t.includes('start rea') ||
        t.includes('kompression gestartet') ||
        t.includes('kompression fortgesetzt') ||
        t.includes('direktstart') ||
        t.includes('onboarding übersprungen'))
    ) {
      firstCPR = sec;
    }
    if (firstShock === null && t.includes('schock abgegeben')) firstShock = sec;
    if (firstAdr === null && t.includes('adrenalin')) firstAdr = sec;
    if (firstAccess === null && t.includes('zugang')) firstAccess = sec;
    if (firstAirway === null && t.includes('atemweg')) firstAirway = { time: sec, type: d.detail || 'Erfasst' };

    if (t.includes('adrenalin')) adrTimes.push(sec);
    if (t.includes('amiodaron') || t.includes('amio')) amioTimes.push(sec);

    if (!t.includes('abgebrochen') && (t.includes('analyse') || t.includes('schockbar') || t.includes('nicht schockbar'))) {
      lastAnalysisTime = sec;
    }
    if (t.includes('schock abgegeben')) {
      const match = t.match(/(\d+)\s*j/i);
      if (match) totalJoule += parseInt(match[1], 10);
      if (lastAnalysisTime !== null) {
        preShockPauses.push(sec - lastAnalysisTime);
        lastAnalysisTime = null;
      }
    }
  });

  if (currentStart !== null) pausesObj.push({ start: currentStart, end: maxSec, duration: maxSec - currentStart });

  const maxPause = pausesObj.length > 0 ? Math.max(...pausesObj.map(p => p.duration)) : 0;
  const totalHandsOff = Math.max(0, state.arrestSeconds - state.compressingSeconds);

  const adrInt = [];
  for (let i = 1; i < adrTimes.length; i++) adrInt.push(adrTimes[i] - adrTimes[i - 1]);
  const avgAdr = adrInt.length > 0 ? Math.round(adrInt.reduce((a, b) => a + b, 0) / adrInt.length) : null;

  const amioInt = [];
  for (let i = 1; i < amioTimes.length; i++) amioInt.push(amioTimes[i] - amioTimes[i - 1]);
  const avgAmio = amioInt.length > 0 ? Math.round(amioInt.reduce((a, b) => a + b, 0) / amioInt.length) : null;

  const minPreShock = preShockPauses.length > 0 ? Math.min(...preShockPauses) : 0;
  const maxPreShock = preShockPauses.length > 0 ? Math.max(...preShockPauses) : 0;

  return {
    maxSec, endStatus, firstCPR, firstShock, firstAdr, firstAccess, firstAirway, timeToRosc,
    totalJoule, pausesObj, maxPause, totalHandsOff, avgAdr, avgAmio, minPreShock, maxPreShock
  };
};
