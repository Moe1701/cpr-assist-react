// --- Datei: src/components/views/ViewDecision.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewDecision() {
  const { dispatch, logEvent } = useContext(CprContext);

  const handleShockable = () => {
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Analyse: Schockbar gewählt');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.JOULE });
  };

  const handleNonShockable = () => {
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Analyse: Nicht Schockbar gewählt');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.WAITING_CPR_RESUME });
  };

  const handleBack = () => {
    logEvent(CPR_CONFIG.EVENTS.RESUME, 'Analyse abgebrochen – Kompression fortgesetzt');
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.RUNNING });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-between px-7 py-7">
      <div className="text-center mt-1">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-0.5">
          Rhythmusanalyse
        </span>
        <h2 className="text-[16px] font-black text-slate-800 uppercase tracking-[0.16em]">
          Rhythmus ist:
        </h2>
      </div>

      <div className="w-full max-w-[245px] flex flex-col gap-3">
        <button
          type="button"
          onClick={handleShockable}
          className="w-full bg-red-50/70 border-2 border-[#E3000F] text-[#E3000F] rounded-2xl px-3.5 py-3 shadow-xs active:scale-95 transition-all flex items-center gap-3 cursor-pointer hover:bg-red-50"
        >
          <div className="w-9 h-9 rounded-full bg-[#E3000F] text-white flex items-center justify-center shrink-0 pointer-events-none">
            <i className="fa-solid fa-bolt text-sm"></i>
          </div>
          <div className="flex flex-col items-start leading-tight pointer-events-none">
            <span className="text-[13px] font-black uppercase tracking-wider">Schockbar</span>
            <span className="text-[10px] font-bold text-red-500/80">VF / pulslose VT</span>
          </div>
        </button>

        <button
          type="button"
          onClick={handleNonShockable}
          className="w-full bg-white border-2 border-slate-300 text-slate-800 rounded-2xl px-3.5 py-3 shadow-xs active:scale-95 transition-all flex items-center gap-3 cursor-pointer hover:bg-slate-50"
        >
          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 pointer-events-none">
            <i className="fa-solid fa-wave-square text-sm"></i>
          </div>
          <div className="flex flex-col items-start leading-tight pointer-events-none">
            <span className="text-[13px] font-black uppercase tracking-wider">Nicht schockbar</span>
            <span className="text-[10px] font-bold text-slate-400">Asystolie / PEA</span>
          </div>
        </button>
      </div>

      <button
        type="button"
        onClick={handleBack}
        className="px-7 py-2 bg-white text-slate-400 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] border border-slate-200 active:scale-95 transition-all cursor-pointer hover:bg-slate-50"
      >
        Zurück
      </button>
    </div>
  );
}
