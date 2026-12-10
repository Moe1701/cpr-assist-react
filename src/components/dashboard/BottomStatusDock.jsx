// --- Datei: src/components/dashboard/BottomStatusDock.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';
import { calculatePediatricVitals } from '../../config/broselowData.js';

export default function BottomStatusDock() {
  const { state, dispatch } = useContext(CprContext);

  const hasStartedCpr = ![
    CPR_CONFIG.PHASES.ONBOARDING,
    CPR_CONFIG.PHASES.OB_INITIAL_BREATHS,
    CPR_CONFIG.PHASES.OB_COMPRESSIONS
  ].includes(state.appPhase);

  const needsWeight = state.isPediatric && !state.patientWeight;
  const hasWeight = state.isPediatric && Boolean(state.patientWeight);
  const needsAirway = hasStartedCpr && !state.airwayEstablished;
  const isAirwayCritical = needsAirway && state.missionSeconds >= 60;

  const estVitals = hasWeight ? calculatePediatricVitals('kg', state.patientWeight) : null;
  const ageText = estVitals
    ? (estVitals.age === 0 ? 'Säugling' : `ca. ${estVitals.age} J.`)
    : '';
  const compactAgeText = estVitals
    ? (estVitals.age === 0 ? 'Säugl.' : `~${estVitals.age} J.`)
    : '';

  const showTwoPills = needsAirway && (needsWeight || hasWeight);

  if (!needsAirway && !needsWeight && !hasWeight) {
    return <div className="flex-1" />;
  }

  return (
    <div className="flex-1 mx-1.5 flex flex-row flex-wrap items-center justify-center gap-1.5 pointer-events-auto min-w-0">
      {needsAirway && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_MENU })}
          className={`rounded-full border-2 shadow-sm active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1 ${
            showTwoPills ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
          } ${
            isAirwayCritical
              ? 'bg-red-50 border-[#E3000F] text-[#E3000F] animate-pulse'
              : 'bg-amber-50 border-amber-400 text-amber-700'
          }`}
        >
          <i className="fa-solid fa-arrow-left text-[9px] pointer-events-none"></i>
          <span className="text-[9px] font-black uppercase tracking-wider leading-none whitespace-nowrap pointer-events-none">
            {isAirwayCritical ? 'Beatmung!' : 'Beatmung'}
          </span>
        </button>
      )}

      {needsWeight && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
          className={`rounded-full bg-red-50 border-2 border-[#E3000F] text-[#E3000F] shadow-sm active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1 ${
            showTwoPills ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
          }`}
        >
          <i className="fa-solid fa-scale-unbalanced text-[9px] animate-pulse pointer-events-none"></i>
          <span className="text-[9px] font-black uppercase tracking-wider leading-none whitespace-nowrap pointer-events-none">
            {showTwoPills ? 'Gewicht!' : 'Gewicht fehlt'}
          </span>
        </button>
      )}

      {hasWeight && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
          className={`rounded-full bg-white/95 border border-indigo-200 text-indigo-700 shadow-sm active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1 ${
            showTwoPills ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
          }`}
        >
          <i className="fa-solid fa-child text-[10px] text-indigo-400 pointer-events-none"></i>
          <span className="text-[9.5px] font-black tracking-wide leading-none whitespace-nowrap pointer-events-none">
            {state.patientWeight} kg · {showTwoPills ? compactAgeText : ageText}
          </span>
        </button>
      )}
    </div>
  );
}
