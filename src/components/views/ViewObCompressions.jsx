// --- Datei: src/components/views/ViewObCompressions.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewObCompressions() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const handleConfirmCompressions = () => {
    if (!window.CPR_AudioCtx) {
      window.CPR_AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (window.CPR_AudioCtx.state === 'suspended') {
      window.CPR_AudioCtx.resume();
    }
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Reanimation offiziell gestartet');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.OB_ANALYZE });
  };

  const handleBack = () => {
    if (state.isPediatric) {
      dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.OB_INITIAL_BREATHS });
    } else {
      dispatch({ type: 'RESET_ALL' });
    }
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 pt-10 pb-6 text-center">
      <button
        type="button"
        onClick={handleBack}
        title="Zurück"
        className="absolute top-[8%] left-[19%] w-9 h-9 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className="fa-solid fa-arrow-left text-xs pointer-events-none"></i>
      </button>

      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 text-[#E3000F] flex items-center justify-center mb-3.5 shadow-xs">
        <i className="fa-solid fa-heart-pulse text-2xl"></i>
      </div>

      <h2 className="text-[21px] font-black text-slate-800 uppercase tracking-[0.12em] leading-snug mb-1.5">
        Kompression<br />gestartet?
      </h2>
      <p className="text-[12px] font-semibold text-slate-400 mb-6">
        Startet Metronom &amp; CCF-Messung
      </p>

      <button
        type="button"
        onClick={handleConfirmCompressions}
        className="w-full max-w-[270px] h-[60px] bg-[#E3000F] text-white rounded-full font-black uppercase tracking-[0.12em] text-[14px] shadow-[0_10px_24px_rgba(227,0,15,0.28)] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer hover:bg-red-700"
      >
        <i className="fa-solid fa-play text-sm pointer-events-none"></i>
        <span className="pointer-events-none">Kompression starten</span>
      </button>
    </div>
  );
}
