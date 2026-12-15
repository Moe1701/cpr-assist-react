// --- Datei: src/hooks/useAndroidBackGuard.js ---
import { useEffect, useRef, useState } from 'react';
import { CPR_CONFIG } from '../config/cprConfig.js';

export function useAndroidBackGuard(state, dispatch, logEvent) {
  const [backGuardToast, setBackGuardToast] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;
  const guardActiveRef = useRef(false);
  const toastTimerRef = useRef(null);

  const hasOpenModal =
    state.isPatientModalOpen ||
    state.isHitsModalOpen ||
    state.isLogModalOpen ||
    state.isOutcomeModalOpen;

  const shouldGuardBack = state.appPhase !== CPR_CONFIG.PHASES.ONBOARDING || hasOpenModal;

  useEffect(() => {
    if (shouldGuardBack && !guardActiveRef.current) {
      window.history.pushState({ cprGuard: true }, '');
      guardActiveRef.current = true;
    } else if (!shouldGuardBack) {
      guardActiveRef.current = false;
    }
  }, [shouldGuardBack]);

  useEffect(() => {
    const handlePopState = () => {
      const s = stateRef.current;
      const keepGuard = () => {
        window.history.pushState({ cprGuard: true }, '');
        guardActiveRef.current = true;
      };

      if (s.isPatientModalOpen) {
        dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: false });
        keepGuard();
        return;
      }
      if (s.isHitsModalOpen) {
        dispatch({ type: 'TOGGLE_HITS_MODAL', payload: false });
        keepGuard();
        return;
      }
      if (s.isLogModalOpen) {
        dispatch({ type: 'TOGGLE_LOG_MODAL', payload: false });
        keepGuard();
        return;
      }
      if (s.isOutcomeModalOpen) {
        dispatch({ type: 'TOGGLE_OUTCOME_MODAL', payload: false });
        keepGuard();
        return;
      }

      if (s.appPhase === CPR_CONFIG.PHASES.AIRWAY_DOC) {
        dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_MENU });
        keepGuard();
        return;
      }
      if (s.appPhase === CPR_CONFIG.PHASES.JOULE) {
        dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DECISION });
        keepGuard();
        return;
      }
      if ([CPR_CONFIG.PHASES.AIRWAY_MENU, CPR_CONFIG.PHASES.ZUGANG, CPR_CONFIG.PHASES.MEDS_MENU].includes(s.appPhase)) {
        dispatch({ type: 'SET_PHASE', payload: s.previousAppPhase || CPR_CONFIG.PHASES.RUNNING });
        keepGuard();
        return;
      }
      if (s.appPhase === CPR_CONFIG.PHASES.DECISION) {
        logEvent(CPR_CONFIG.EVENTS.RESUME, 'Analyse per Zurück abgebrochen – Kompression fortgesetzt');
        dispatch({ type: 'TOGGLE_COMPRESSION', payload: true });
        const target = s.previousAppPhase === CPR_CONFIG.PHASES.OB_ANALYZE
          ? CPR_CONFIG.PHASES.OB_ANALYZE
          : CPR_CONFIG.PHASES.RUNNING;
        dispatch({ type: 'SET_PHASE', payload: target });
        keepGuard();
        return;
      }
      if (s.appPhase === CPR_CONFIG.PHASES.OB_COMPRESSIONS) {
        if (s.isPediatric) {
          dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.OB_INITIAL_BREATHS });
          keepGuard();
        } else {
          dispatch({ type: 'RESET_ALL' });
          guardActiveRef.current = false;
        }
        return;
      }
      if (s.appPhase === CPR_CONFIG.PHASES.OB_INITIAL_BREATHS) {
        dispatch({ type: 'RESET_ALL' });
        guardActiveRef.current = false;
        return;
      }

      if (s.appPhase !== CPR_CONFIG.PHASES.ONBOARDING) {
        keepGuard();
        setBackGuardToast(true);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setBackGuardToast(false), 2600);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [dispatch, logEvent]);

  return { backGuardToast };
}
