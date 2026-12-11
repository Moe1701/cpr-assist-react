// --- Datei: src/components/views/ViewObInitialBreaths.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewObInitialBreaths() {
  const { dispatch, logEvent } = useContext(CprContext);

  const handleAction = (performed) => {
    const detail = performed
      ? '5 Initiale Beatmungen DURCHGEFÜHRT'
      : '5 Initiale Beatmungen ÜBERSPRUNGEN';
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, detail);
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.OB_COMPRESSIONS });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 pt-10 pb-6 text-center">
      <button
        type="button"
        onClick={() => dispatch({ type: 'RESET_ALL' })}
        title="Zurück zur Patientenwahl"
        className="absolute top-[8%] left-[19%] w-9 h-9 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className="fa-solid fa-arrow-left text-xs pointer-events-none"></i>
      </button>

      <span className="text-[11px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-1">
        Pädiatrie
      </span>
      <h2 className="text-[21px] font-black text-slate-800 uppercase tracking-[0.12em] leading-snug mb-1.5">
        5 Initiale<br />Beatmungen
      </h2>
      <p className="text-[11px] font-semibold text-slate-400 mb-6">
        Vor Beginn der Kompression dokumentieren
      </p>

      <div className="w-full max-w-[260px] flex flex-col gap-3">
        <button
          type="button"
          onClick={() => handleAction(true)}
          className="w-full h-[58px] rounded-full bg-cyan-50/90 border-2 border-cyan-400 text-cyan-800 shadow-[0_6px_18px_rgba(6,182,212,0.14)] font-black uppercase tracking-[0.14em] text-[14px] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer hover:bg-cyan-100/80"
        >
          <i className="fa-solid fa-lungs text-lg text-cyan-600 pointer-events-none"></i>
          <span className="pointer-events-none">Durchgeführt</span>
        </button>

        <button
          type="button"
          onClick={() => handleAction(false)}
          className="w-full h-[48px] rounded-full bg-white border border-slate-200 text-slate-500 font-bold uppercase tracking-[0.16em] text-[12px] active:scale-95 transition-all cursor-pointer hover:bg-slate-50"
        >
          Überspringen
        </button>
      </div>
    </div>
  );
}
