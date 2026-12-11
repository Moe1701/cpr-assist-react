// --- Datei: src/components/views/ViewCprResume.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewCprResume() {
  const { dispatch, logEvent } = useContext(CprContext);

  const handleResumeCpr = () => {
    if (!window.CPR_AudioCtx) {
      window.CPR_AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (window.CPR_AudioCtx.state === 'suspended') {
      window.CPR_AudioCtx.resume();
    }
    logEvent(CPR_CONFIG.EVENTS.RESUME, 'Reanimation gestartet / fortgesetzt');
    dispatch({ type: 'RESET_CYCLE' });
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.RUNNING });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 py-7 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 text-[#E3000F] flex items-center justify-center mb-3.5 shadow-xs">
        <i className="fa-solid fa-heart-pulse text-2xl"></i>
      </div>

      <h2 className="text-[21px] font-black text-slate-800 uppercase tracking-[0.12em] mb-1.5">
        CPR fortsetzen
      </h2>
      <p className="text-[12px] font-semibold text-slate-400 mb-6">
        Startet neuen 2-Minuten-Zyklus
      </p>

      <button
        type="button"
        onClick={handleResumeCpr}
        className="w-full max-w-[260px] h-[60px] bg-[#E3000F] text-white rounded-full font-black uppercase tracking-[0.14em] text-[15px] shadow-[0_10px_24px_rgba(227,0,15,0.28)] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer hover:bg-red-700"
      >
        <i className="fa-solid fa-play text-sm pointer-events-none"></i>
        <span className="pointer-events-none">Bestätigen</span>
      </button>
    </div>
  );
}
