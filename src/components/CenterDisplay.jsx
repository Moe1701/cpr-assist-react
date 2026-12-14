// --- Datei: src/components/CenterDisplay.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';
import { useCenterEngine } from '../hooks/useCenterEngine.js';

import PatientSelection from './PatientSelection.jsx';
import ViewAirwayMenu from './views/ViewAirwayMenu.jsx';
import ViewAirwayDoc from './views/ViewAirwayDoc.jsx';
import ViewDecision from './views/ViewDecision.jsx';
import ViewJoule from './views/ViewJoule.jsx';
import ViewCprResume from './views/ViewCprResume.jsx';
import ViewZugang from './views/ViewZugang.jsx';
import ViewMedsMenu from './views/ViewMedsMenu.jsx';

const getPhaseTitle = (state) => {
  switch (state.appPhase) {
    case CPR_CONFIG.PHASES.ONBOARDING: return 'Einsatz Starten';
    case CPR_CONFIG.PHASES.OB_INITIAL_BREATHS: return '5 Initiale Beatmungen';
    case CPR_CONFIG.PHASES.OB_COMPRESSIONS: return 'Kompression gestartet?';
    case CPR_CONFIG.PHASES.OB_ANALYZE: return '1. Rhythmuscheck';
    case CPR_CONFIG.PHASES.DECISION: return 'Rhythmusanalyse';
    case CPR_CONFIG.PHASES.JOULE: return 'Defibrillation';
    case CPR_CONFIG.PHASES.WAITING_CPR_RESUME: return 'CPR fortsetzen';
    case CPR_CONFIG.PHASES.AIRWAY_MENU: return 'Atemweg sichern';
    case CPR_CONFIG.PHASES.AIRWAY_DOC: return state.airwayType || 'Atemwegs-Doku';
    case CPR_CONFIG.PHASES.ZUGANG: return 'Zugang legen';
    case CPR_CONFIG.PHASES.MEDS_MENU: return 'Medikamente';
    default: return null;
  }
};

export default function CenterDisplay() {
  const { dispatch, logEvent } = useContext(CprContext);
  const {
    state, formatCprTime, handleManualAnalyze,
    remaining, ringColor, warningText, textColor, isPulsing, isEscalated,
    radius, strokeDasharray, strokeWidth, displayJoule
  } = useCenterEngine();

  const isSmallCircle = state.appPhase === CPR_CONFIG.PHASES.RUNNING;
  const circleSize = isSmallCircle ? '250px' : 'min(82vw, 330px)';
  const phaseTitle = getPhaseTitle(state);

  const isOnboardingStep = [
    CPR_CONFIG.PHASES.ONBOARDING,
    CPR_CONFIG.PHASES.OB_INITIAL_BREATHS,
    CPR_CONFIG.PHASES.OB_COMPRESSIONS,
    CPR_CONFIG.PHASES.OB_ANALYZE
  ].includes(state.appPhase);

  const handleQuickSkip = () => {
    if (!window.CPR_AudioCtx) {
      window.CPR_AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (window.CPR_AudioCtx.state === 'suspended') {
      window.CPR_AudioCtx.resume();
    }

    if (state.appPhase === CPR_CONFIG.PHASES.ONBOARDING) {
      dispatch({ type: 'SET_PEDIATRIC_DATA', payload: { isPediatric: false, patientWeight: null } });
      logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Direktstart: Erwachsener | CPR läuft');
    } else {
      logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, 'Onboarding übersprungen – Direkt ins Dashboard');
    }

    dispatch({ type: 'RESET_CYCLE' });
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.RUNNING });
  };

  const renderPhase = () => {
    switch (state.appPhase) {
      case CPR_CONFIG.PHASES.RUNNING:
        return (
          <button
            type="button"
            onClick={handleManualAnalyze}
            className={`w-full h-full flex flex-col items-center justify-center p-6 rounded-full transition-all relative overflow-hidden cursor-pointer ${isEscalated ? 'bg-red-50 shadow-[inset_0_0_40px_rgba(227,0,15,0.15)]' : 'bg-white shadow-[inset_0_0_20px_rgba(0,0,0,0.02)] hover:bg-slate-50 active:scale-95'}`}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r={radius} fill="none" stroke={isEscalated ? '#fee2e2' : '#f8fafc'} strokeWidth={strokeWidth} transform="rotate(-90 50 50)" className="transition-colors duration-500" />
              <circle
                cx="50" cy="50" r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
                className={`transition-all duration-1000 ease-linear ${ringColor}`}
              />
            </svg>

            <div className={`text-[66px] font-black tracking-tighter leading-none font-mono tabular-nums z-10 transition-colors duration-500 ${isEscalated ? 'text-[#E3000F]' : 'text-[#1e293b]'}`}>
              {formatCprTime(remaining)}
            </div>

            <div className="h-[28px] mt-2.5 mb-1 flex items-center justify-center z-10 w-full">
              {isEscalated ? (
                <div className="bg-[#E3000F] text-white px-4 py-1.5 rounded-full text-[12px] font-black tracking-widest animate-pulse shadow-lg scale-105">
                  {warningText}
                </div>
              ) : (
                <div className={`text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${textColor} ${isPulsing ? 'animate-pulse scale-105' : ''} text-center leading-tight`}>
                  {warningText}
                </div>
              )}
            </div>

            <div className={`flex items-center justify-center gap-3 text-[15px] font-black tracking-widest z-10 w-full mt-1 ${isEscalated ? 'opacity-50' : 'opacity-100'} transition-opacity`}>
              <span className="text-amber-500 flex items-center gap-1.5">
                <i className="fa-solid fa-bolt"></i> {state.shockCount || 0}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-[#E3000F]">
                {displayJoule} J
              </span>
            </div>
          </button>
        );

      case CPR_CONFIG.PHASES.AIRWAY_MENU: return <ViewAirwayMenu />;
      case CPR_CONFIG.PHASES.AIRWAY_DOC: return <ViewAirwayDoc />;
      case CPR_CONFIG.PHASES.DECISION: return <ViewDecision />;
      case CPR_CONFIG.PHASES.JOULE: return <ViewJoule />;
      case CPR_CONFIG.PHASES.WAITING_CPR_RESUME: return <ViewCprResume />;
      case CPR_CONFIG.PHASES.ZUGANG: return <ViewZugang />;
      case CPR_CONFIG.PHASES.MEDS_MENU: return <ViewMedsMenu />;
      default: return <PatientSelection />;
    }
  };

  return (
    <div className={`relative flex flex-col items-center justify-center transition-all duration-500 ${phaseTitle ? 'mt-3' : ''}`}>
      {phaseTitle && (
        <div className="absolute -top-[48px] left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-300 z-10 pointer-events-none">
          <h1 className="text-[18px] min-[390px]:text-[20px] font-black text-slate-800 uppercase tracking-[0.11em] drop-shadow-xs leading-none">
            {phaseTitle}
          </h1>
          <div className="w-10 h-[3px] bg-[#E3000F] rounded-full opacity-90 mt-2"></div>
        </div>
      )}

      <div
        style={{ width: circleSize, height: circleSize }}
        className={`rounded-full border-4 flex items-center justify-center relative overflow-hidden shrink-0 transition-all duration-500 mx-auto z-20 ${state.appPhase === CPR_CONFIG.PHASES.RUNNING && isEscalated ? 'shadow-[0_0_50px_rgba(227,0,15,0.4)] border-red-200 bg-red-50' : 'shadow-[0_15px_40px_rgba(0,0,0,0.08)] border-slate-100 bg-white'}`}
      >
        {renderPhase()}
      </div>

      {isOnboardingStep && (
        <button
          type="button"
          onClick={handleQuickSkip}
          className="absolute -bottom-[54px] left-1/2 -translate-x-1/2 whitespace-nowrap bg-white/90 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-700 px-4 py-2 rounded-full text-[10.5px] font-black uppercase tracking-widest shadow-xs active:scale-95 transition-all flex items-center gap-2 cursor-pointer z-20"
        >
          <i className={`fa-solid ${state.appPhase === CPR_CONFIG.PHASES.ONBOARDING ? 'fa-bolt text-[#E3000F]' : 'fa-forward-fast text-slate-400'} text-[10px] pointer-events-none`}></i>
          <span className="pointer-events-none">
            {state.appPhase === CPR_CONFIG.PHASES.ONBOARDING
              ? 'Direktstart (Erw. · CPR läuft)'
              : 'Onboarding überspringen'}
          </span>
        </button>
      )}
    </div>
  );
}
