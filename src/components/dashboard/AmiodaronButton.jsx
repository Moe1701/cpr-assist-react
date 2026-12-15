// --- Datei: src/components/dashboard/AmiodaronButton.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function AmiodaronButton() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const handleUndo = (e) => {
    e.stopPropagation();
    if (window.confirm('Letztes Ereignis (Amiodaron) aus Protokoll löschen?')) {
      dispatch({ type: 'UNDO_AMIODARON' });
    }
  };

  if (state.amioCount >= 2) {
    return (
      <div className="relative pointer-events-auto w-[74px] h-[74px]">
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.MEDS_MENU })}
          className="w-full h-full rounded-full shadow-sm border-[3px] flex flex-col items-center justify-center gap-1 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer bg-white text-indigo-600 border-indigo-400"
        >
          <i className="fa-solid fa-suitcase-medical text-[20px] mb-0.5 pointer-events-none"></i>
          <span className="text-[8px] font-black uppercase tracking-wider leading-tight text-center px-1 pointer-events-none">
            Weitere<br />Meds
          </span>
        </button>

        <button
          type="button"
          onClick={handleUndo}
          className="absolute -top-1 -left-1 bg-slate-100 text-slate-500 w-6 h-6 flex items-center justify-center rounded-full shadow-sm border-2 border-white z-40 active:scale-90 hover:bg-slate-200 cursor-pointer"
        >
          <i className="fa-solid fa-rotate-left text-[9px] pointer-events-none"></i>
        </button>
      </div>
    );
  }

  const missingWeight = state.isPediatric && !state.patientWeight;
  const dose = state.isPediatric
    ? (state.patientWeight ? `${Math.round(state.patientWeight * 5)} mg` : '?? mg')
    : (state.amioCount === 0 ? '300 mg' : '150 mg');

  const handleClick = () => {
    if (missingWeight) {
      dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true });
      return;
    }
    logEvent(CPR_CONFIG.EVENTS.DRUG, `Amiodaron ${dose} gegeben`);
    dispatch({ type: 'GIVE_AMIODARON' });
  };

  return (
    <div className="relative pointer-events-auto w-[74px] h-[74px]">
      <button
        type="button"
        onClick={handleClick}
        className={`w-full h-full rounded-full shadow-sm border-[3px] flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all cursor-pointer hover:bg-slate-50 ${missingWeight ? 'bg-red-50 border-[#E3000F] text-[#E3000F]' : 'bg-white border-purple-400 text-purple-700'}`}
      >
        <i className="fa-solid fa-syringe text-[20px] mb-0.5 pointer-events-none"></i>
        <span className="text-[8px] font-black uppercase tracking-widest leading-none opacity-80 pointer-events-none">
          Amio
        </span>
        <span className="text-[9.5px] font-black tracking-tight leading-none pointer-events-none">
          {dose}
        </span>
      </button>

      {state.amioCount > 0 && (
        <button
          type="button"
          onClick={handleUndo}
          className="absolute -top-1 -left-1 bg-slate-100 text-slate-500 w-6 h-6 flex items-center justify-center rounded-full shadow-sm border-2 border-white z-40 active:scale-90 hover:bg-slate-200 cursor-pointer"
        >
          <i className="fa-solid fa-rotate-left text-[9px] pointer-events-none"></i>
        </button>
      )}

      {state.amioCount > 0 && (
        <div className="absolute -top-2 -right-2 bg-[#E3000F] text-white text-[11px] font-black px-1.5 min-w-[24px] h-6 flex items-center justify-center rounded-full shadow-md border-2 border-white z-40 pointer-events-none">
          {state.amioCount}
        </div>
      )}
    </div>
  );
}
