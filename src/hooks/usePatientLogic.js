// --- Datei: src/hooks/usePatientLogic.js ---
import { useContext, useCallback } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';
import { calculatePediatricVitals, getBroselowZone } from '../config/broselowData.js';

export function usePatientLogic() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const setAdult = useCallback(() => {
    dispatch({ type: 'SET_PEDIATRIC_DATA', payload: { isPediatric: false, patientWeight: null } });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.OB_COMPRESSIONS });
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, "Einsatz Start: Erwachsener | Modus: KONT");
  }, [dispatch, logEvent]);

  const setChild = useCallback((weight) => {
    const isInitialSetup = state.appPhase === CPR_CONFIG.PHASES.ONBOARDING;
    dispatch({ type: 'SET_PEDIATRIC_DATA', payload: { isPediatric: true, patientWeight: weight } });
    dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: false });
    
    const weightInfo = weight ? `${weight}kg` : 'Gewicht später ermitteln';
    if (isInitialSetup) {
      dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.OB_INITIAL_BREATHS });
      logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Einsatz Start: Kind (${weightInfo}) | Modus: KONT`);
    } else if (weight) {
      logEvent(CPR_CONFIG.EVENTS.INFO, `Patientengewicht nachgetragen: ${weight} kg`);
    }
  }, [state.appPhase, dispatch, logEvent]);

  const toggleCprMode = useCallback(() => {
    if (state.cprMode === 'continuous' && !state.airwayEstablished) {
      dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_MENU });
      return;
    }
    const newMode = state.cprMode === 'continuous'
      ? (state.isPediatric ? '15:2' : '30:2')
      : 'continuous';
    dispatch({ type: 'SET_CPR_MODE', payload: newMode });
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Modus gewechselt auf: ${newMode}`);
  }, [state.cprMode, state.isPediatric, state.airwayEstablished, dispatch, logEvent]);

  return { setAdult, setChild, calculateVitals: calculatePediatricVitals, getBroselowZone, toggleCprMode };
}
