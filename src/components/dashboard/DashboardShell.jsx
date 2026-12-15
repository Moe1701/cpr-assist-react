// --- Datei: src/components/dashboard/DashboardShell.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

import CenterDisplay from '../CenterDisplay.jsx';
import PatientSetupModal from '../PatientSetupModal.jsx';
import HitsModal from '../views/HitsModal.jsx';
import ViewLogbook from '../views/ViewLogbook.jsx';
import SessionTimeoutModal from '../views/SessionTimeoutModal.jsx';

import OutcomeModal from '../views/OutcomeModal.jsx';
import ViewTermination from '../views/ViewTermination.jsx';
import ViewRosc from '../views/ViewRosc.jsx';
import ViewDebriefing from '../views/ViewDebriefing.jsx';

import CprButton from './CprButton.jsx';
import AirwayButton from './AirwayButton.jsx';
import AdrenalinButton from './AdrenalinButton.jsx';
import AmiodaronButton from './AmiodaronButton.jsx';
import BottomStatusDock from './BottomStatusDock.jsx';
import { usePatientLogic } from '../../hooks/usePatientLogic.js';
import { useMasterLoop } from '../../hooks/useMasterLoop.js';
import { useAndroidBackGuard } from '../../hooks/useAndroidBackGuard.js';

const SatelliteBtn = ({ icon, label, colorClass = 'bg-white text-slate-500 border-slate-200', onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-[74px] h-[74px] rounded-full shadow-sm border-[3px] flex flex-col items-center justify-center gap-1 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer ${colorClass}`}
  >
    <i className={`fa-solid ${icon} text-[21px] mb-0.5 pointer-events-none`}></i>
    <span className="text-[8px] font-black uppercase tracking-wider leading-tight text-center px-1 pointer-events-none">
      {label}
    </span>
  </button>
);

const OrbitPosition = ({ x, y, children, zIndex = 20 }) => (
  <div
    className="absolute pointer-events-none"
    style={{ zIndex, top: '50%', left: '50%', marginLeft: `${x}px`, marginTop: `${y}px`, transform: 'translate(-50%, -50%)' }}
  >
    <div className="pointer-events-auto">{children}</div>
  </div>
);

export default function DashboardShell() {
  const { state, dispatch, logEvent } = useContext(CprContext);
  const { toggleCprMode } = usePatientLogic();
  const { toggleCpr } = useMasterLoop();
  const { backGuardToast } = useAndroidBackGuard(state, dispatch, logEvent);

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds === null) return '00:00';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isRunning = state.appPhase === CPR_CONFIG.PHASES.RUNNING;
  const isSetup = state.appPhase === CPR_CONFIG.PHASES.ONBOARDING || state.appPhase === CPR_CONFIG.PHASES.OB_INITIAL_BREATHS;
  const isPreCompression = isSetup || state.appPhase === CPR_CONFIG.PHASES.OB_COMPRESSIONS;

  const showTopStats = !isSetup;
  const showSatellites = isRunning;
  const showBottomButtons = !isPreCompression;
  const ccfVal = state.currentCcfPercent ?? 100;

  return (
    <div className="absolute inset-0 w-full h-full flex flex-col bg-slate-50 animate-in fade-in duration-500 overflow-hidden">
      <div className={`flex items-stretch justify-between gap-2 px-3 py-2 shrink-0 z-40 relative transition-opacity duration-300 ${!showTopStats ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className="bg-white rounded-[14px] px-3 py-2 shadow-sm border border-slate-200 flex-[0.85] flex flex-col justify-between">
          <div className="w-full mb-1">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight">Einsatzzeit</span>
              <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest mt-0.5">Start: {state.startTime || '--:--'}</span>
            </div>
          </div>
          <div className="text-[32px] font-black text-slate-800 leading-none font-mono tracking-tighter mt-1">{formatTime(state.missionSeconds)}</div>
        </div>

        <div className="bg-white rounded-[14px] p-2.5 shadow-sm border border-slate-200 flex-[1.15] flex justify-between items-center">
          <div className="flex flex-col items-start justify-center h-full">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">CPR Modus</span>
            <button type="button" onClick={toggleCprMode} className="flex rounded-full border border-amber-300 overflow-hidden shadow-sm active:scale-95 transition-transform cursor-pointer">
              <span className={`text-[11px] font-black px-3 py-1 uppercase ${state.cprMode !== 'continuous' ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-400 pointer-events-none'}`}>{state.isPediatric ? '15:2' : '30:2'}</span>
              <span className={`text-[11px] font-black px-3 py-1 uppercase border-l border-amber-200 ${state.cprMode === 'continuous' ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-400 pointer-events-none'}`}>KONT</span>
            </button>
          </div>

          <div className="flex flex-col items-end justify-center h-full pl-3 border-l border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">CCF Ratio</span>
            <div className={`text-[26px] font-black leading-none tracking-tighter mt-0.5 ${ccfVal < 80 ? 'text-[#E3000F]' : 'text-emerald-500'}`}>{ccfVal}<span className="text-sm ml-0.5">%</span></div>
          </div>
        </div>
      </div>

      <div className={`flex-1 min-h-0 relative w-full flex items-center justify-center z-30 overflow-visible transition-transform ${isRunning ? 'scale-[0.90] min-[380px]:scale-100' : 'scale-100'}`}>
        <OrbitPosition x={0} y={0} zIndex={10}>
          <CenterDisplay />
        </OrbitPosition>

        {showSatellites && (
          <>
            <OrbitPosition x={0} y={-170}>
              <AdrenalinButton />
            </OrbitPosition>

            <OrbitPosition x={147} y={-85}>
              <AmiodaronButton />
            </OrbitPosition>

            <OrbitPosition x={147} y={85}>
              <SatelliteBtn
                icon="fa-clipboard-list"
                label="Hits Anamnese"
                colorClass="bg-white text-slate-600 border-slate-300"
                onClick={() => dispatch({ type: 'TOGGLE_HITS_MODAL', payload: true })}
              />
            </OrbitPosition>

            <OrbitPosition x={0} y={170}>
              <SatelliteBtn
                icon="fa-flag-checkered"
                label="ROSC / Abbruch"
                colorClass="bg-white text-slate-700 border-slate-300"
                onClick={() => dispatch({ type: 'TOGGLE_OUTCOME_MODAL', payload: true })}
              />
            </OrbitPosition>

            <OrbitPosition x={-147} y={85}>
              <SatelliteBtn
                icon="fa-file-lines"
                label="Log"
                colorClass="bg-white text-slate-500 border-slate-300"
                onClick={() => dispatch({ type: 'TOGGLE_LOG_MODAL', payload: true })}
              />
            </OrbitPosition>

            <OrbitPosition x={-147} y={-85}>
              <SatelliteBtn
                icon="fa-droplet"
                label={state.zugang || 'Zugang'}
                colorClass={state.zugang ? 'bg-cyan-50 border-cyan-500 text-cyan-700' : 'bg-white text-slate-500 border-slate-300'}
                onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.ZUGANG })}
              />
            </OrbitPosition>
          </>
        )}
      </div>

      {backGuardToast && (
        <div className="fixed bottom-32 left-1/2 -translate-x-1/2 z-[120] bg-slate-800/95 text-white text-[11px] font-bold px-4 py-2 rounded-full shadow-lg whitespace-nowrap animate-in fade-in duration-200 pointer-events-none">
          Einsatz läuft – zum Beenden „ROSC / Abbruch“ nutzen
        </div>
      )}

      <div className="absolute bottom-0 w-full h-36 bg-gradient-to-t from-slate-200/90 to-transparent z-10 pointer-events-none"></div>

      <div className={`shrink-0 w-full flex justify-between items-center px-3 pt-1 pb-[max(2.5rem,env(safe-area-inset-bottom))] z-50 transition-opacity duration-300 pointer-events-none ${!showBottomButtons ? 'opacity-0' : 'opacity-100'}`}>
        <AirwayButton />
        <BottomStatusDock />
        <CprButton toggleCpr={toggleCpr} />
      </div>

      {state.isPatientModalOpen && <PatientSetupModal />}
      {state.isHitsModalOpen && <HitsModal />}
      {state.isLogModalOpen && <ViewLogbook />}
      <SessionTimeoutModal />

      <OutcomeModal />
      <ViewRosc />
      <ViewTermination />
      <ViewDebriefing />
    </div>
  );
}
