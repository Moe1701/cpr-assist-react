// --- Datei: src/components/views/ViewObCompressions.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewObCompressions() {
  const { dispatch, logEvent } = useContext(CprContext);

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

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 py-7 text-center">
      <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-100 text-[#E3000F] flex items-center justify-center mb-3 shadow-xs">
        <i className="fa-solid fa-heart-pulse text-xl"></i>
      </div>

      <h2 className="text-[16px] font-black text-slate-800 uppercase tracking-[0.16em] leading-snug mb-1.5">
        Kompression<br />gestartet?
      </h2>
      <p className="text-[11px] font-semibold text-slate-400 mb-6">
        Startet Metronom &amp; CCF-Messung
      </p>

      <button
        type="button"
        onClick={handleConfirmCompressions}
        className="w-full max-w-[245px] h-[56px] bg-[#E3000F] text-white rounded-full font-black uppercase tracking-[0.14em] text-[13px] shadow-[0_8px_22px_rgba(227,0,15,0.28)] active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer hover:bg-red-700"
      >
        <i className="fa-solid fa-play text-sm pointer-events-none"></i>
        <span className="pointer-events-none">Kompression starten</span>
      </button>
    </div>
  );
}
