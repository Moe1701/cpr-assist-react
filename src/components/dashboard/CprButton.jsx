// --- Datei: src/components/dashboard/CprButton.jsx ---
import React, { useContext, useEffect, useState } from 'react';
import { CprContext } from '../../context/CprContext.jsx';

export default function CprButton({ toggleCpr }) {
  const { state } = useContext(CprContext);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (state?.isCompressing && state?.compressionCount > 0) {
      setIsFlashing(true);
      const timer = setTimeout(() => setIsFlashing(false), 150);
      return () => clearTimeout(timer);
    }
  }, [state?.compressionCount, state?.isCompressing]);

  if (!state) return null;
  const pauseSecs = state.pauseSeconds || 0;

  if (state.isVentilationPhase) {
    return (
      <div className="relative pointer-events-auto shrink-0">
        <button
          type="button"
          onClick={toggleCpr}
          className="w-[85px] h-[85px] rounded-full border-2 flex flex-col items-center justify-center gap-1.5 transition-all bg-cyan-500 text-white border-cyan-300 shadow-[0_0_28px_rgba(6,182,212,0.55)] active:scale-95 cursor-pointer"
        >
          <i className="fa-solid fa-lungs text-[28px] animate-pulse"></i>
          <span className="text-[10px] font-black uppercase tracking-widest leading-none text-center px-1">Beatmen</span>
        </button>
      </div>
    );
  }

  if (!state.isCompressing) {
    const isCritical = pauseSecs >= 10;
    const hasStarted = state.arrestSeconds > 0;

    let btnClass = 'bg-white border-slate-200 shadow-[0_10px_25px_rgba(0,0,0,0.05)] text-slate-600';
    let iconClass = 'text-emerald-500';
    let badgeClass = 'bg-slate-700 text-white border-white';

    if (isCritical) {
      btnClass = 'bg-red-50 border-[#E3000F] text-[#E3000F] shadow-[0_0_36px_rgba(227,0,15,0.65)] animate-pulse scale-105';
      iconClass = 'text-[#E3000F]';
      badgeClass = 'bg-[#E3000F] text-white border-white';
    }

    return (
      <div className="relative pointer-events-auto shrink-0">
        <button
          type="button"
          onClick={toggleCpr}
          className={`w-[85px] h-[85px] rounded-full border-2 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${btnClass}`}
        >
          <i className={`fa-solid fa-play text-[28px] ${iconClass}`}></i>
          <span className="text-[10px] font-black uppercase tracking-widest leading-none text-center px-1">
            {hasStarted ? 'CPR Fortsetzen' : 'CPR Starten'}
          </span>
        </button>

        {pauseSecs > 0 && (
          <div className={`absolute -top-2 -right-3 text-[11px] font-black px-2.5 h-7 rounded-full flex items-center justify-center shadow-md border-[3px] z-10 ${badgeClass}`}>
            {pauseSecs}s
          </div>
        )}
      </div>
    );
  }

  const flashClass = isFlashing
    ? 'bg-red-50 border-[#E3000F] shadow-[0_0_38px_rgba(227,0,15,0.65)]'
    : 'bg-white border-slate-100 shadow-[0_10px_25px_rgba(0,0,0,0.05)]';

  return (
    <div className="relative pointer-events-auto shrink-0">
      <button
        type="button"
        onClick={toggleCpr}
        className={`w-[85px] h-[85px] rounded-full border-2 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 text-slate-600 cursor-pointer ${flashClass}`}
      >
        <i className="fa-solid fa-pause text-[28px] text-slate-400"></i>
        <span className="text-[10px] font-black uppercase tracking-widest leading-none text-center px-1">CPR Pausieren</span>
      </button>

      {state.cprMode !== 'continuous' && state.compressionCount > 0 && (
        <div className="absolute -top-1 -right-1 w-[28px] h-[28px] text-[12px] font-black bg-slate-700 text-white rounded-full flex items-center justify-center shadow-md border-[2px] border-white z-10">
          {state.compressionCount}
        </div>
      )}
    </div>
  );
}
