// --- Datei: src/hooks/useMasterLoop.js ---
import { useEffect, useContext, useRef, useCallback } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';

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
    if (!window.CPR_AudioCtx) {
        window.CPR_AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (window.CPR_AudioCtx.state === 'suspended') window.CPR_AudioCtx.resume();

    if (stateRef.current.isVentilationPhase) {
      clearVentTimers();
      dispatch({ type: 'SET_VENTILATION_PHASE', payload: false });
      dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
      dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });
      logEvent(CPR_CONFIG.EVENTS.RESUME, "Beatmungsphase manuell beendet, Kompression FORTGESETZT");
      return;
    }

    const isComp = !stateRef.current.isCompressing;
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: isComp });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 }); 
    logEvent(isComp ? CPR_CONFIG.EVENTS.RESUME : CPR_CONFIG.EVENTS.PAUSE, isComp ? "Kompression FORTGESETZT" : "Kompression PAUSE");
  }, [dispatch, logEvent, clearVentTimers]);

  const setAirway = useCallback((airwayType) => {
    dispatch({ type: 'SET_AIRWAY', payload: !!airwayType });
    dispatch({ type: 'SET_AIRWAY_TYPE', payload: airwayType });
    logEvent(CPR_CONFIG.EVENTS.AIRWAY, airwayType ? `Atemweg gesichert: ${airwayType}` : "Atemweg entfernt");

    if (airwayType === 'Beutel-Maske') {
      const mode = stateRef.current.isPediatric ? '15:2' : '30:2';
      dispatch({ type: 'SET_CPR_MODE', payload: mode });
      logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Modus: ${mode} (Beutel-Maske)`);
    } else if (airwayType === 'Invasiv') {
      dispatch({ type: 'SET_CPR_MODE', payload: 'continuous' });
      logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Modus: KONT (Invasiv)`);
    }
  }, [dispatch, logEvent]);

  const playVentSound = useCallback(() => {
    if (stateRef.current.isMuted || !window.CPR_AudioCtx) return;
    
    const ctx = window.CPR_AudioCtx;
    const bufferSize = ctx.sampleRate * 1.0;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.6, ctx.currentTime + 0.7);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.0);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + 1.0);
  }, []);

  const triggerVentilationPhase = useCallback(() => {
    clearVentTimers();
    dispatch({ type: 'SET_VENTILATION_PHASE', payload: true });
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: false });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });

    playVentSound();
    const t1 = setTimeout(() => {
      playVentSound();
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
  }, [dispatch, playVentSound, clearVentTimers]);

  // Bei ROSC / Abbruch / Debriefing offene Beatmungs-Timeouts sofort abbrechen
  useEffect(() => {
    if ([CPR_CONFIG.PHASES.ROSC, CPR_CONFIG.PHASES.TERMINATION, CPR_CONFIG.PHASES.DEBRIEFING].includes(state.appPhase)) {
      clearVentTimers();
    }
  }, [state.appPhase, clearVentTimers]);

  // Screen Wake Lock
  useEffect(() => {
    let wakeLock = null;
    const isActive = ![CPR_CONFIG.PHASES.ONBOARDING, CPR_CONFIG.PHASES.DEBRIEFING].includes(state.appPhase);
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
  }, [state.appPhase]);

  useEffect(() => () => clearVentTimers(), [clearVentTimers]);

  // MASTER-TIMER (mit Delta-Sekunden gegen Standby-Drift)
  useEffect(() => {
    let lastTick = Date.now();
    const masterTimer = setInterval(() => {
      if (stateRef.current.appPhase === CPR_CONFIG.PHASES.ONBOARDING) {
        lastTick = Date.now();
        return;
      }
      
      const now = Date.now();
      const delta = Math.floor((now - lastTick) / 1000);
      if (delta >= 1) {
        lastTick += delta * 1000;
        const phase = stateRef.current.appPhase;
        
        const isEnded = [CPR_CONFIG.PHASES.TERMINATION, CPR_CONFIG.PHASES.DEBRIEFING].includes(phase);
        if (!isEnded) dispatch({ type: 'TICK_MISSION', payload: delta });

        if (phase === CPR_CONFIG.PHASES.ROSC) dispatch({ type: 'TICK_ROSC', payload: delta });

        const isResuscitating = ![
          CPR_CONFIG.PHASES.ONBOARDING, 
          CPR_CONFIG.PHASES.OB_INITIAL_BREATHS, 
          CPR_CONFIG.PHASES.OB_COMPRESSIONS,
          CPR_CONFIG.PHASES.ROSC, 
          CPR_CONFIG.PHASES.TERMINATION, 
          CPR_CONFIG.PHASES.DEBRIEFING
        ].includes(phase);

        if (isResuscitating) {
          if (stateRef.current.adrSeconds > 0) dispatch({ type: 'TICK_ADR', payload: delta });
          dispatch({
            type: 'TICK_CCF',
            payload: {
              delta,
              isCompressing: stateRef.current.isCompressing,
              isVentilationPhase: stateRef.current.isVentilationPhase
            }
          });
        }

        if (phase === CPR_CONFIG.PHASES.RUNNING) dispatch({ type: 'TICK_CYCLE', payload: delta });
      }
    }, 100);
    return () => clearInterval(masterTimer);
  }, [dispatch]);

  // METRONOM SCHEDULER
  useEffect(() => {
    if (!state.isCompressing) return;

    if (!window.CPR_AudioCtx) {
        window.CPR_AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (window.CPR_AudioCtx.state === 'suspended') window.CPR_AudioCtx.resume();

    const ctx = window.CPR_AudioCtx;
    let nextNoteTime = ctx.currentTime + 0.05;
    let timerID;

    const scheduler = () => {
        while (nextNoteTime < ctx.currentTime + 0.1) {
            if (!stateRef.current.isMuted) {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(800, nextNoteTime);
                gain.gain.setValueAtTime(0, nextNoteTime);
                gain.gain.linearRampToValueAtTime(1.0, nextNoteTime + 0.01);
                gain.gain.exponentialRampToValueAtTime(0.001, nextNoteTime + 0.05);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(nextNoteTime);
                osc.stop(nextNoteTime + 0.05);
            }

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

            const secondsPerBeat = 60.0 / (stateRef.current.bpm || 110);
            nextNoteTime += secondsPerBeat;
        }
        timerID = setTimeout(scheduler, 25);
    };

    scheduler();
    return () => {
      clearTimeout(timerID);
      noteTimersRef.current.forEach(id => clearTimeout(id));
      noteTimersRef.current = [];
    };
  }, [state.isCompressing, triggerVentilationPhase, dispatch]);

  return { toggleCpr, setAirway };
}
