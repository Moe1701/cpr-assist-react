// --- Datei: src/components/views/SessionTimeoutModal.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function SessionTimeoutModal() {
  const { state, dispatch } = useContext(CprContext);

  if (!state.isSessionExpired) return null;

  const formatTime = (seconds) => {
    const m = Math.floor((seconds || 0) / 60).toString().padStart(2, '0');
    const s = ((seconds || 0) % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleOpenProtocol = () => {
    dispatch({ type: 'SET_SESSION_EXPIRED', payload: false });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DEBRIEFING });
  };

  const handleDeleteAndReset = () => {
    localStorage.removeItem('cprAssist_db');
    dispatch({ type: 'RESET_ALL' });
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm px-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-[350px] rounded-3xl p-6 shadow-2xl border border-slate-200 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mb-3.5">
          <i className="fa-solid fa-clock-rotate-left text-2xl"></i>
        </div>

        <h2 className="text-[17px] font-black text-slate-800 uppercase tracking-wider mb-1">
          Offenes Protokoll gesichert
        </h2>
        <p className="text-[12px] font-semibold text-slate-500 leading-snug mb-5">
          Der Einsatz von <span className="font-black text-slate-700">{state.startTime || '--:--'} Uhr</span> wurde nach 4 Stunden automatisch pausiert.
        </p>

        <div className="w-full grid grid-cols-3 gap-2 mb-6">
          <div className="bg-slate-50 border border-slate-100 rounded-2xl py-2.5 px-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Dauer</span>
            <span className="text-[15px] font-black text-slate-800 tabular-nums">{formatTime(state.missionSeconds)}</span>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-2xl py-2.5 px-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">CCF</span>
            <span className="text-[15px] font-black text-slate-800 tabular-nums">{state.currentCcfPercent ?? 100}%</span>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-2xl py-2.5 px-2">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Schocks</span>
            <span className="text-[15px] font-black text-slate-800 tabular-nums">{state.shockCount || 0}</span>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleOpenProtocol}
            className="w-full py-3.5 rounded-2xl bg-[#E3000F] text-white font-black uppercase tracking-widest text-[11px] shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-red-700"
          >
            <i className="fa-solid fa-file-pdf"></i>
            <span>Protokoll / PDF ansehen</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteAndReset}
            className="w-full py-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 font-black uppercase tracking-widest text-[11px] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-200"
          >
            <i className="fa-solid fa-trash-can text-slate-500"></i>
            <span>Löschen &amp; Neu starten</span>
          </button>
        </div>
      </div>
    </div>
  );
}
