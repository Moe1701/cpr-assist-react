// --- Datei: src/components/dashboard/BottomStatusDock.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function BottomStatusDock() {
  const { state, dispatch } = useContext(CprContext);

  const hasStartedCpr = ![
    CPR_CONFIG.PHASES.ONBOARDING,
    CPR_CONFIG.PHASES.OB_INITIAL_BREATHS,
    CPR_CONFIG.PHASES.OB_COMPRESSIONS
  ].includes(state.appPhase);

  const needsWeight = state.isPediatric && !state.patientWeight;
  const needsAirway = hasStartedCpr && !state.airwayEstablished;
  const isAirwayCritical = needsAirway && state.missionSeconds >= 60;
  const showBoth = needsWeight && needsAirway;

  if (!needsWeight && !needsAirway) {
    if (state.isPediatric && state.patientWeight) {
      return (
        <div className="flex-1 mx-2 flex items-center justify-center pointer-events-auto">
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
            className="bg-white/95 border border-indigo-200 text-indigo-700 rounded-full px-3.5 py-2 shadow-sm flex items-center gap-1.5 active:scale-95 transition-transform cursor-pointer"
          >
            <i className="fa-solid fa-child text-xs text-indigo-400 pointer-events-none"></i>
            <span className="text-[10px] font-black tracking-wider pointer-events-none">
              Kind · {state.patientWeight} kg
            </span>
          </button>
        </div>
      );
    }
    return <div className="flex-1" />;
  }

  return (
    <div className="flex-1 mx-2 flex flex-col items-center justify-center gap-1.5 pointer-events-auto min-w-0">
      {needsWeight && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
          className={`w-full max-w-[190px] bg-red-50 border-2 border-[#E3000F] text-[#E3000F] rounded-2xl shadow-sm active:scale-95 transition-transform cursor-pointer flex items-center justify-center gap-1.5 ${
            showBoth ? 'py-1.5 px-2.5' : 'py-2.5 px-3 flex-col gap-0.5'
          }`}
        >
          <div className="flex items-center gap-1.5 pointer-events-none">
            <i className="fa-solid fa-scale-unbalanced text-[11px] animate-pulse"></i>
            <span className="text-[10px] font-black uppercase tracking-wider leading-tight">
              Gewicht fehlt
            </span>
          </div>
          {!showBoth && (
            <span className="text-[8px] font-bold uppercase tracking-wider text-red-500 pointer-events-none">
              Tippen zum Nachtragen
            </span>
          )}
        </button>
      )}

      {needsAirway && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_MENU })}
          className={`w-full max-w-[190px] rounded-2xl border-2 shadow-sm active:scale-95 transition-transform cursor-pointer flex items-center justify-center ${
            isAirwayCritical
              ? 'bg-red-50 border-[#E3000F] text-[#E3000F] animate-pulse'
              : 'bg-amber-50 border-amber-400 text-amber-700'
          } ${showBoth ? 'py-1.5 px-2.5 gap-1.5' : 'py-2.5 px-3 flex-col gap-0.5'}`}
        >
          <div className="flex items-center gap-1.5 pointer-events-none">
            <i className="fa-solid fa-arrow-left text-[10px]"></i>
            <span className="text-[10px] font-black uppercase tracking-wider leading-tight">
              {isAirwayCritical ? 'Beatmung fehlt!' : 'Beatmung dok.'}
            </span>
          </div>
          {!showBoth && (
            <span className={`text-[8px] font-bold uppercase tracking-wider pointer-events-none ${isAirwayCritical ? 'text-red-500' : 'text-amber-600'}`}>
              Atemweg hier starten
            </span>
          )}
        </button>
      )}
    </div>
  );
}
