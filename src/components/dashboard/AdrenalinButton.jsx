// --- Datei: src/components/dashboard/AdrenalinButton.jsx ---
import React, { useContext, useEffect, useRef } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';
import { playAdrAlarm } from '../../utils/audioEngine.js';

export default function AdrenalinButton() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const missingWeight = state.isPediatric && !state.patientWeight;
  const dose = state.isPediatric
    ? (state.patientWeight ? `${Math.round(state.patientWeight * 10)} µg` : '?? µg')
    : '1 mg';

  const isActive = state.adrSeconds > 0;
  const remaining = isActive ? Math.max(0, 240 - state.adrSeconds) : 0;
  const isWarning = isActive && remaining <= 30;

  const prevAdrRef = useRef(state.adrSeconds);
  const prevCountRef = useRef(state.adrCount);

  useEffect(() => {
    const isLivePhase = ![
      CPR_CONFIG.PHASES.ONBOARDING,
      CPR_CONFIG.PHASES.ROSC,
      CPR_CONFIG.PHASES.TERMINATION,
      CPR_CONFIG.PHASES.DEBRIEFING
    ].includes(state.appPhase);

    if (
      isLivePhase &&
      !state.isSessionExpired &&
      prevAdrRef.current > 0 &&
      state.adrSeconds === 0 &&
      state.adrCount >= prevCountRef.current
    ) {
      if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
      playAdrAlarm(state.isMuted);
    }
    prevAdrRef.current = state.adrSeconds;
    prevCountRef.current = state.adrCount;
  }, [state.adrSeconds, state.adrCount, state.isMuted, state.appPhase, state.isSessionExpired]);

  const handleClick = () => {
    if (missingWeight) {
      dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true });
      return;
    }
    logEvent(CPR_CONFIG.EVENTS.DRUG, `Adrenalin ${dose} gegeben`);
    dispatch({ type: 'GIVE_ADRENALIN' });
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const strokeWidth = 4;
  const radius = 37 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = isActive ? state.adrSeconds / 240 : 0;
  const strokeDasharray = `${circumference * progress} ${circumference}`;

  return (
    <div className="relative pointer-events-auto w-[74px] h-[74px]">
      <button
        type="button"
        onClick={handleClick}
        className={`w-full h-full rounded-full shadow-sm border-[3px] flex flex-col items-center justify-center gap-1 active:scale-95 transition-all overflow-hidden relative cursor-pointer ${
          isActive
            ? 'bg-white border-slate-100'
            : missingWeight
              ? 'bg-red-50 border-[#E3000F]'
              : 'bg-white border-emerald-500 hover:bg-slate-50'
        }`}
      >
        {isActive && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 74 74">
            <circle cx="37" cy="37" r={radius} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} transform="rotate(-90 37 37)" />
            <circle
              cx="37" cy="37" r={radius} fill="none" stroke="#E3000F" strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray} strokeLinecap="round" transform="rotate(-90 37 37)"
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
        )}

        <div className={`absolute inset-0 flex flex-col items-center justify-center w-full h-full transition-opacity duration-200 pointer-events-none ${isActive ? 'opacity-0' : 'opacity-100'}`}>
          <i className={`fa-solid fa-syringe text-[21px] mb-0.5 ${missingWeight ? 'text-[#E3000F]' : 'text-emerald-600'}`}></i>
          <span className={`text-[9.5px] font-black tracking-wider leading-none text-center px-1 ${missingWeight ? 'text-[#E3000F]' : 'text-emerald-700'}`}>
            {dose}
          </span>
        </div>

        {isActive && (
          <div className={`absolute inset-0 flex items-center justify-center w-full h-full z-30 rounded-full bg-white/70 backdrop-blur-[1px] text-[15px] font-black tracking-tighter tabular-nums pointer-events-none ${isWarning ? 'text-[#E3000F] animate-pulse' : 'text-slate-700'}`}>
            {formatTime(remaining)}
          </div>
        )}
      </button>

      {state.adrCount > 0 && (
        <div className="absolute -top-2 -right-2 bg-[#E3000F] text-white text-[11px] font-black px-1.5 min-w-[24px] h-6 flex items-center justify-center rounded-full shadow-md border-2 border-white z-40 pointer-events-none">
          {state.adrCount}
        </div>
      )}
    </div>
  );
}
