// --- Datei: src/components/views/ViewDecision.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

const EcgFlatIcon = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 16" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 8h8l2-4 2.5 8 2-4H26" />
  </svg>
);

export default function ViewDecision() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const handleShockable = () => {
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Analyse: Schockbar gewählt');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.JOULE });
  };

  const handleNonShockable = () => {
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Analyse: Nicht Schockbar gewählt');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.WAITING_CPR_RESUME });
  };

  const handleClose = () => {
    logEvent(CPR_CONFIG.EVENTS.RESUME, 'Analyse abgebrochen – Kompression fortgesetzt');
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
    const target = state.previousAppPhase === CPR_CONFIG.PHASES.OB_ANALYZE
      ? CPR_CONFIG.PHASES.OB_ANALYZE
      : CPR_CONFIG.PHASES.RUNNING;
    dispatch({ type: 'SET_PHASE', payload: target });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-7 pt-14 pb-6">
      <button
        type="button"
        onClick={handleClose}
        title="Schließen"
        className="absolute top-3.5 left-1/2 -translate-x-1/2 w-9 h-9 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className="fa-solid fa-xmark text-sm pointer-events-none"></i>
      </button>

      <div className="text-center mb-3.5">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-0.5">
          Rhythmusanalyse
        </span>
        <h2 className="text-[19px] font-black text-slate-800 uppercase tracking-[0.12em]">
          Rhythmus ist:
        </h2>
      </div>

      <div className="w-full max-w-[260px] flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleShockable}
          className="w-full bg-red-50/70 border-2 border-[#E3000F] text-[#E3000F] rounded-2xl px-4 py-3 shadow-xs active:scale-95 transition-all flex items-center gap-3 cursor-pointer hover:bg-red-50"
        >
          <div className="w-9 h-9 rounded-full bg-[#E3000F] text-white flex items-center justify-center shrink-0 pointer-events-none">
            <i className="fa-solid fa-bolt text-sm"></i>
          </div>
          <div className="flex flex-col items-start leading-tight pointer-events-none">
            <span className="text-[14px] font-black uppercase tracking-wider">Schockbar</span>
            <span className="text-[10.5px] font-bold text-red-500/80">VF / pulslose VT</span>
          </div>
        </button>

        <button
          type="button"
          onClick={handleNonShockable}
          className="w-full bg-white border-2 border-emerald-500 text-slate-800 rounded-2xl px-4 py-3 shadow-xs active:scale-95 transition-all flex items-center gap-3 cursor-pointer hover:bg-emerald-50/40"
        >
          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 pointer-events-none">
            <EcgFlatIcon className="w-5 h-4 text-white" />
          </div>
          <div className="flex flex-col items-start leading-tight pointer-events-none">
            <span className="text-[14px] font-black uppercase tracking-wider">Nicht schockbar</span>
            <span className="text-[10.5px] font-bold text-slate-400">Asystolie / PEA</span>
          </div>
        </button>
      </div>
    </div>
  );
}
