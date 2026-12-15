// --- Datei: src/hooks/useCenterEngine.js ---
import { useContext, useEffect } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';
import { unlockAudioContext, playAlarmSound } from '../utils/audioEngine.js';

export function useCenterEngine() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const isSmallCircle = state.appPhase === CPR_CONFIG.PHASES.RUNNING;
  const circleSize = isSmallCircle ? '250px' : 'min(82vw, 330px)';

  const formatCprTime = (seconds) => {
    if (isNaN(seconds) || seconds === null) return '00:00';
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleManualAnalyze = () => {
    dispatch({ type: 'TOGGLE_COMPRESSION', payload: false });
    logEvent(CPR_CONFIG.EVENTS.PAUSE, 'Rhythmusanalyse gestartet');
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DECISION });
  };

  const handleQuickSkip = () => {
    unlockAudioContext();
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

  const remaining = Math.max(0, 120 - (state.cycleSeconds || 0));

  let ringColor = 'text-cyan-500';
  let warningText = 'BEI ANALYSE DRÜCKEN';
  let textColor = 'text-slate-400';
  let isPulsing = false;
  let isEscalated = false;

  if (remaining === 0) {
    ringColor = 'text-[#E3000F]';
    warningText = 'ANALYSE FÄLLIG!';
    textColor = 'text-red-600';
    isEscalated = true;
  } else if (remaining <= 15) {
    ringColor = 'text-amber-500';
    warningText = 'PULS TASTEN, DEFI LADEN';
    textColor = 'text-amber-600';
    isPulsing = true;
  } else if (remaining <= 30) {
    ringColor = 'text-emerald-500';
    warningText = 'ANALYSE VORBEREITEN';
    textColor = 'text-emerald-600';
  }

  useEffect(() => {
    let alarmInterval;
    if (remaining === 0 && state.appPhase === CPR_CONFIG.PHASES.RUNNING && !state.isMuted && !state.isSessionExpired) {
      playAlarmSound(state.isMuted);
      alarmInterval = setInterval(() => playAlarmSound(state.isMuted), 1000);
    }
    return () => clearInterval(alarmInterval);
  }, [remaining, state.appPhase, state.isMuted, state.isSessionExpired]);

  const strokeWidth = 4;
  const radius = 50 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (120 - remaining) / 120;
  const strokeDasharray = `${circumference * progress} ${circumference}`;

  const defaultJoule = state.isPediatric
    ? (state.patientWeight ? Math.round(state.patientWeight * 4) : '??')
    : 150;
  const displayJoule = state.lastJoule || defaultJoule;

  return {
    state, circleSize, formatCprTime, handleManualAnalyze, handleQuickSkip,
    remaining, ringColor, warningText, textColor, isPulsing, isEscalated,
    radius, strokeDasharray, strokeWidth, displayJoule
  };
}
