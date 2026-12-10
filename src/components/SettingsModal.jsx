// --- Datei: src/components/SettingsModal.jsx ---
import React, { useContext, useEffect, useRef, useState } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import DevToolsPanel from './DevToolsPanel.jsx';

const isInitialDevEnabled = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('dev') === '1') {
      sessionStorage.setItem('cprAssist_dev_mode', '1');
      return true;
    }
    return sessionStorage.getItem('cprAssist_dev_mode') === '1';
  } catch (_) {
    return false;
  }
};

export default function SettingsModal({ isOpen, onClose }) {
  const { state, dispatch } = useContext(CprContext);
  const [devUnlocked, setDevUnlocked] = useState(isInitialDevEnabled);
  const [isHoldingVersion, setIsHoldingVersion] = useState(false);
  const holdTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(holdTimerRef.current), []);

  if (!isOpen) return null;

  const handleVersionDown = () => {
    if (devUnlocked) return;
    setIsHoldingVersion(true);
    holdTimerRef.current = setTimeout(() => {
      setIsHoldingVersion(false);
      setDevUnlocked(true);
      try { sessionStorage.setItem('cprAssist_dev_mode', '1'); } catch (_) {}
      if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
    }, 2000);
  };

  const handleVersionUp = () => {
    clearTimeout(holdTimerRef.current);
    setIsHoldingVersion(false);
  };

  const handleLockDev = () => {
    setDevUnlocked(false);
    try { sessionStorage.removeItem('cprAssist_dev_mode'); } catch (_) {}
  };

  const handleHardReset = () => {
    if (window.confirm("WARNUNG: Möchtest du wirklich alle Einsatzdaten löschen und die App zurücksetzen?")) {
      localStorage.removeItem('cprAssist_db');
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-h-[85dvh] overflow-y-auto custom-scrollbar rounded-t-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-8 duration-300">
        
        <div className="flex items-center justify-center gap-2 mb-6">
          <i className="fa-solid fa-sliders text-slate-400"></i>
          <h2 className="text-sm font-black text-slate-800 tracking-widest uppercase">
            Einstellungen
          </h2>
        </div>

        <div className="mb-6">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-3">
            Metronom Geschwindigkeit (BPM)
          </p>
          <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {[100, 110, 120].map((bpm) => (
              <button 
                key={bpm}
                type="button"
                onClick={() => dispatch({ type: 'SET_BPM', payload: bpm })}
                className={`flex-1 py-3 font-bold text-lg rounded-xl transition-all cursor-pointer ${state.bpm === bpm ? 'bg-white text-slate-800 font-black shadow-sm border border-slate-200' : 'text-slate-400 hover:bg-slate-100'}`}
              >
                {bpm}
              </button>
            ))}
          </div>
        </div>

        {devUnlocked && (
          <DevToolsPanel onCloseModal={onClose} onLockDev={handleLockDev} />
        )}

        <div className="mb-6">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center mb-3">
            Einsatz zurücksetzen
          </p>
          <button 
            type="button"
            onClick={handleHardReset}
            className="w-full bg-[#E3000F] border border-red-700 py-3.5 rounded-xl font-bold text-white shadow-md shadow-red-600/20 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-triangle-exclamation pointer-events-none"></i> 
            <span className="pointer-events-none">Hard Reset (Daten löschen)</span>
          </button>
        </div>

        <div className="text-center mb-5">
          <p
            onPointerDown={handleVersionDown}
            onPointerUp={handleVersionUp}
            onPointerLeave={handleVersionUp}
            onPointerCancel={handleVersionUp}
            className={`inline-block px-3 py-1 rounded-lg font-bold text-slate-800 tracking-widest text-xs select-none touch-none transition-opacity ${isHoldingVersion ? 'opacity-40' : 'opacity-100'}`}
          >
            CPR ASSIST <span className="text-[#E3000F]">V2.0</span>
          </p>
        </div>

        <button 
          type="button"
          onClick={onClose}
          className="w-full bg-slate-100 border border-slate-200 py-4 rounded-2xl font-bold text-slate-600 uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
        >
          <i className="fa-solid fa-rotate-left pointer-events-none"></i> 
          <span className="pointer-events-none">Zurück zum Einsatz</span>
        </button>

      </div>
    </div>
  );
}
