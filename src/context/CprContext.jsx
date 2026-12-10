// --- Datei: src/context/CprContext.jsx ---
import React, { createContext, useReducer, useEffect, useCallback } from 'react';
import { cprReducer, initialState } from './cprReducer.js'; 

export const CprContext = createContext();

const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const loadState = () => {
  try {
    const saved = localStorage.getItem('cprAssist_db');
    if (saved) {
       const parsed = JSON.parse(saved);
       return {
         ...initialState,
         ...parsed,
         isGridVisible: false,
         isPatientModalOpen: false,
         isAirwayModalOpen: false,
         isHitsModalOpen: false,
         isLogModalOpen: false,
         isOutcomeModalOpen: false,
         anamneseData: parsed.anamneseData || initialState.anamneseData,
         hitsStatus: parsed.hitsStatus || {},
         roscChecklist: parsed.roscChecklist || {},
         events: Array.isArray(parsed.events) ? parsed.events : []
       };
    }
    return initialState;
  } catch (e) {
    return initialState;
  }
};

export function CprProvider({ children }) {
  const [state, dispatch] = useReducer(cprReducer, initialState, loadState);

  useEffect(() => {
    const timer = setTimeout(() => {
      const stateToSave = {
        appPhase: state.appPhase,
        previousAppPhase: state.previousAppPhase,
        isPediatric: state.isPediatric,
        patientWeight: state.patientWeight,
        cprMode: state.cprMode,
        bpm: state.bpm,                 
        isMuted: state.isMuted,         
        shockCount: state.shockCount,   
        lastJoule: state.lastJoule,     
        startTime: state.startTime,
        abbruchReason: state.abbruchReason,
        missionSeconds: state.missionSeconds,
        cprSeconds: state.cprSeconds,
        cycleSeconds: state.cycleSeconds,
        roscSeconds: state.roscSeconds,
        isCompressing: state.isCompressing,
        airwayEstablished: state.airwayEstablished,
        airwayType: state.airwayType,
        airwaySize: state.airwaySize,   
        airwayDepth: state.airwayDepth, 
        zugang: state.zugang,           
        adrSeconds: state.adrSeconds,
        adrCount: state.adrCount,
        amioCount: state.amioCount, 
        hitsStatus: state.hitsStatus, 
        anamneseData: state.anamneseData, 
        roscChecklist: state.roscChecklist,
        events: state.events,
        reminders: state.reminders,
        currentCcfPercent: state.currentCcfPercent,
        compressingSeconds: state.compressingSeconds,
        arrestSeconds: state.arrestSeconds
      };
      try {
        localStorage.setItem('cprAssist_db', JSON.stringify(stateToSave));
      } catch (_) {}
    }, 400);
    return () => clearTimeout(timer);
  }, [state]);

  const logEvent = useCallback((type, detail = "") => {
    const now = new Date();
    const realTimeStr = now.toLocaleTimeString('de-DE', { hour12: false });
    
    const formatMissionTime = (totalSeconds) => {
      const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
      const s = (totalSeconds % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    };

    const safeType = type || 'Info';
    const formattedEntry = `[${realTimeStr}] (${formatMissionTime(state.missionSeconds)}) ${safeType}: ${detail}`;

    const newEvent = {
      id: generateId(),
      realTime: realTimeStr,
      missionTime: state.missionSeconds,
      type: safeType,
      detail: detail,
      fullEntry: formattedEntry
    };
    
    dispatch({ type: 'LOG_EVENT', payload: newEvent });
  }, [state.missionSeconds]);

  return (
    <CprContext.Provider value={{ state, dispatch, logEvent }}>
      {children}
    </CprContext.Provider>
  );
}
