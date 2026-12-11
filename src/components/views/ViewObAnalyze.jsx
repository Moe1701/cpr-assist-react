// --- Datei: src/components/views/ViewObAnalyze.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewObAnalyze() {
  const { dispatch, logEvent } = useContext(CprContext);

  const handleAnalyseClick = () => {
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: false });
    logEvent(CPR_CONFIG.EVENTS.PAUSE, 'Rhythmusanalyse: Kompression PAUSE');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DECISION });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 py-7 text-center">
      <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3 py-1 rounded-full mb-4">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="text-[10px] font-black uppercase tracking-widest">CPR läuft</span>
      </div>

      <h2 className="text-[17px] font-black text-slate-800 uppercase tracking-[0.16em] leading-snug mb-1.5">
        1. Rhythmuscheck
      </h2>
      <p className="text-[11px] font-semibold text-slate-400 leading-snug max-w-[220px] mb-6">
        Drücken, sobald Defi bereit ist.<br />Pausiert Kompression zur Analyse.
      </p>

      <button
        type="button"
        onClick={handleAnalyseClick}
        className="w-full max-w-[235px] h-[54px] bg-slate-900 text-white rounded-full font-black uppercase tracking-[0.14em] text-[13px] shadow-[0_8px_22px_rgba(15,23,42,0.22)] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer hover:bg-slate-800"
      >
        <i className="fa-solid fa-wave-square text-base text-red-400 pointer-events-none"></i>
        <span className="pointer-events-none">Analyse starten</span>
      </button>
    </div>
  );
}
