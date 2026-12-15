// --- Datei: src/hooks/useMasterLoop.js ---
import { useEffect, useContext, useRef, useCallback } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';
import { unlockAudioContext, playMetronomeTick, playVentSound } from '../utils/audioEngine.js';

const MAX_MISSION_SECONDS = 4 * 60 * 60;

export function useMasterLoop() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const stateRef = useRef(state);
  stateRef.current = state;
  const ventTimersRef = useRef([]);
  const noteTimersRef = useRef([]);

  const clearVentTimers = useCallback(() => {
    ventTimersRef.current.forEach(id => clearTimeout(id));
    ventTimersRef.current = [];
  }, []);

  const toggleCpr = useCallback(() => {
    unlockAudioContext();

    if (stateRef.current.isVentilationPhase) {
      clearVentTimers();
      dispatch({ type: 'SET_VENTILATION_PHASE', payload: false });
      dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
      dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });
      logEvent(CPR_CONFIG.EVENTS.RESUME, 'Beatmungsphase manuell beendet, Kompression FORTGESETZT');
      return;
    }

    const isComp = !stateRef.current.isCompressing;
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: isComp });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });
    logEvent(isComp ? CPR_CONFIG.EVENTS.RESUME : CPR_CONFIG.EVENTS.PAUSE, isComp ? 'Kompression FORTGESETZT' : 'Kompression PAUSE');
  }, [dispatch, logEvent, clearVentTimers]);

  const triggerVentilationPhase = useCallback(() => {
    clearVentTimers();
    dispatch({ type: 'SET_VENTILATION_PHASE', payload: true });
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: false });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });

    playVentSound(stateRef.current.isMuted);
    const t1 = setTimeout(() => {
      if (!stateRef.current.isVentilationPhase) return;
      playVentSound(stateRef.current.isMuted);
      const t2 = setTimeout(() => {
        dispatch({ type: 'SET_VENTILATION_PHASE', payload: false });
        const activePhases = [
          CPR_CONFIG.PHASES.RUNNING,
          CPR_CONFIG.PHASES.ZUGANG,
          CPR_CONFIG.PHASES.AIRWAY_MENU,
          CPR_CONFIG.PHASES.AIRWAY_DOC,
          CPR_CONFIG.PHASES.MEDS_MENU
        ];
        if (activePhases.includes(stateRef.current.appPhase)) {
          dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
        }
        ventTimersRef.current = [];
      }, 1500);
      ventTimersRef.current.push(t2);
    }, 1500);
    ventTimersRef.current.push(t1);
  }, [dispatch, clearVentTimers]);

  // Sofortiges Bereinigen laufender Beatmungs-Timeouts bei Phasenwechsel / ROSC / Abbruch
  useEffect(() => {
    const stopPhases = [
      CPR_CONFIG.PHASES.ONBOARDING,
      CPR_CONFIG.PHASES.ROSC,
      CPR_CONFIG.PHASES.TERMINATION,
      CPR_CONFIG.PHASES.DEBRIEFING
    ];
    if (stopPhases.includes(state.appPhase) || state.isSessionExpired || !state.isVentilationPhase) {
      clearVentTimers();
    }
  }, [state.appPhase, state.isSessionExpired, state.isVentilationPhase, clearVentTimers]);

  // Screen Wake Lock
  useEffect(() => {
    let wakeLock = null;
    const isActive = ![CPR_CONFIG.PHASES.ONBOARDING, CPR_CONFIG.PHASES.DEBRIEFING].includes(state.appPhase) && !state.isSessionExpired;
    const requestLock = async () => {
      if (!isActive || !('wakeLock' in navigator)) return;
      try { wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
    };
    const handleVis = () => { if (document.visibilityState === 'visible') requestLock(); };
    requestLock();
    document.addEventListener('visibilitychange', handleVis);
    return () => {
      document.removeEventListener('visibilitychange', handleVis);
      if (wakeLock) wakeLock.release().catch(() => {});
    };
  }, [state.appPhase, state.isSessionExpired]);

  useEffect(() => () => clearVentTimers(), [clearVentTimers]);

  // MASTER-TIMER mit Delta-Sekunden gegen Standby-Drift
  useEffect(() => {
    let lastTick = Date.now();
    const masterTimer = setInterval(() => {
      if (stateRef.current.appPhase === CPR_CONFIG.PHASES.ONBOARDING || stateRef.current.isSessionExpired) {
        lastTick = Date.now();
        return;
      }

      const now = Date.now();
      const elapsedSec = Math.floor((now - lastTick) / 1000);
      if (elapsedSec >= 1) {
        lastTick += elapsedSec * 1000;
        const phase = stateRef.current.appPhase;
        const isEnded = [CPR_CONFIG.PHASES.TERMINATION, CPR_CONFIG.PHASES.DEBRIEFING].includes(phase);
        const isPostOrEnded = isEnded || phase === CPR_CONFIG.PHASES.ROSC;

        if (!isEnded && stateRef.current.missionSeconds + elapsedSec >= MAX_MISSION_SECONDS) {
          const toCap = Math.max(0, MAX_MISSION_SECONDS - stateRef.current.missionSeconds);
          if (toCap > 0) dispatch({ type: 'TICK_MISSION', payload: toCap });
          dispatch({ type: 'SET_SESSION_EXPIRED', payload: true });
          logEvent(CPR_CONFIG.EVENTS.INFO, 'Einsatz nach 4 Std. automatisch gesichert & pausiert');
          return;
        }

        if (!isEnded) dispatch({ type: 'TICK_MISSION', payload: elapsedSec });
        if (!isPostOrEnded && stateRef.current.adrSeconds > 0) dispatch({ type: 'TICK_ADR', payload: elapsedSec });
        if (phase === CPR_CONFIG.PHASES.ROSC) dispatch({ type: 'TICK_ROSC', payload: elapsedSec });

        const isResuscitating = ![
          CPR_CONFIG.PHASES.ONBOARDING,
          CPR_CONFIG.PHASES.OB_INITIAL_BREATHS,
          CPR_CONFIG.PHASES.OB_COMPRESSIONS,
          CPR_CONFIG.PHASES.ROSC,
          CPR_CONFIG.PHASES.TERMINATION,
          CPR_CONFIG.PHASES.DEBRIEFING
        ].includes(phase);

        if (isResuscitating) {
          dispatch({
            type: 'TICK_CCF',
            payload: {
              seconds: elapsedSec,
              isCompressing: stateRef.current.isCompressing,
              isVentilationPhase: stateRef.current.isVentilationPhase
            }
          });
        }

        if (phase === CPR_CONFIG.PHASES.RUNNING) dispatch({ type: 'TICK_CYCLE', payload: elapsedSec });
      }
    }, 200);
    return () => clearInterval(masterTimer);
  }, [dispatch, logEvent]);

  // METRONOM SCHEDULER
  useEffect(() => {
    if (!state.isCompressing || state.isSessionExpired) return;
    const ctx = unlockAudioContext();
    if (!ctx) return;

    let nextNoteTime = ctx.currentTime + 0.05;
    let timerID;

    const scheduler = () => {
      while (nextNoteTime < ctx.currentTime + 0.1) {
        if (!stateRef.current.isMuted) playMetronomeTick(ctx, nextNoteTime);

        const timeUntilNote = Math.max(0, (nextNoteTime - ctx.currentTime) * 1000);
        const noteId = setTimeout(() => {
          if (!stateRef.current.isCompressing) return;
          const currentCount = stateRef.current.compressionCount;
          if (stateRef.current.cprMode === 'continuous') {
            dispatch({ type: 'SET_COMPRESSION_COUNT', payload: currentCount === 99 ? 1 : currentCount + 1 });
          } else {
            const limit = stateRef.current.isPediatric ? 15 : 30;
            const nextCount = currentCount + 1;
            dispatch({ type: 'SET_COMPRESSION_COUNT', payload: nextCount });
            if (nextCount >= limit) {
              const ventTrigger = setTimeout(() => triggerVentilationPhase(), 200);
              noteTimersRef.current.push(ventTrigger);
            }
          }
        }, timeUntilNote);
        noteTimersRef.current.push(noteId);

        nextNoteTime += 60.0 / (stateRef.current.bpm || 110);
      }
      timerID = setTimeout(scheduler, 25);
    };

    scheduler();
    return () => {
      clearTimeout(timerID);
      noteTimersRef.current.forEach(id => clearTimeout(id));
      noteTimersRef.current = [];
    };
  }, [state.isCompressing, state.isSessionExpired, triggerVentilationPhase, dispatch]);

  return { toggleCpr };
}
