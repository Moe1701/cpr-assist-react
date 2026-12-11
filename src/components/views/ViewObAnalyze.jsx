// --- Datei: src/components/views/ViewObAnalyze.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

const EcgIcon = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 20" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M1 11h6.5l1.8-2.2 1.7 2.2h3.2l2.3 3.5 3.1-12 3.2 15 2.2-6.5h3.2l1.8-2 1.8 2H35" />
  </svg>
);

export default function ViewObAnalyze() {
  const { dispatch, logEvent } = useContext(CprContext);

  const handleAnalyseClick = () => {
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: false });
    logEvent(CPR_CONFIG.EVENTS.PAUSE, 'Rhythmusanalyse: Kompression PAUSE');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DECISION });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 py-7 text-center">
      <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-3.5 py-1 rounded-full mb-4">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="text-[11px] font-black uppercase tracking-widest">CPR läuft</span>
      </div>

      <h2 className="text-[21px] font-black text-slate-800 uppercase tracking-[0.12em] leading-snug mb-2">
        1. Rhythmuscheck
      </h2>
      <p className="text-[12px] font-semibold text-slate-400 leading-snug max-w-[245px] mb-6">
        Drücken, sobald Defi bereit ist.<br />Pausiert Kompression zur Analyse.
      </p>

      <button
        type="button"
        onClick={handleAnalyseClick}
        className="w-full max-w-[260px] h-[60px] bg-[#E3000F] text-white rounded-full font-black uppercase tracking-[0.12em] text-[14px] shadow-[0_10px_24px_rgba(227,0,15,0.28)] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer hover:bg-red-700"
      >
        <EcgIcon className="w-7 h-5 text-white shrink-0 pointer-events-none" />
        <span className="pointer-events-none">Analyse starten</span>
      </button>
    </div>
  );
}
