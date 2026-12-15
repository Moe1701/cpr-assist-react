// --- Datei: src/context/cprReducer.js ---
import { CPR_CONFIG } from '../config/cprConfig.js';

export const initialState = {
  appPhase: CPR_CONFIG.PHASES.ONBOARDING,
  previousAppPhase: null,
  isPediatric: false,
  patientWeight: null,
  cprMode: 'continuous',

  bpm: 110,
  isMuted: false,
  shockCount: 0,
  lastJoule: null,

  startTime: null,
  isPatientModalOpen: false,
  isHitsModalOpen: false,
  isLogModalOpen: false,
  isOutcomeModalOpen: false,
  isSessionExpired: false,
  abbruchReason: null,

  missionSeconds: 0,
  cprSeconds: 0,
  cycleSeconds: 0,
  roscSeconds: 0,

  isCompressing: false,
  pauseSeconds: 0,
  isVentilationPhase: false,
  compressionCount: 0,

  airwayEstablished: false,
  airwayType: null,
  airwaySize: null,
  airwayDepth: null,
  zugang: null,

  adrSeconds: 0,
  adrCount: 0,
  amioCount: 0,

  compressingSeconds: 0,
  arrestSeconds: 0,
  currentCcfPercent: 100,
  events: [],

  hitsStatus: {},
  roscChecklist: {},
  anamneseData: {
    alter: '', gewicht: '',
    beobachtet: null, laienrea: null, brustschmerz: null, therapie: null,
    sampler: { s: '', a: '', m: '', p: '', l: '', e: '', r: '' }
  }
};

const STOP_PHASES = [
  CPR_CONFIG.PHASES.ROSC,
  CPR_CONFIG.PHASES.TERMINATION,
  CPR_CONFIG.PHASES.DEBRIEFING
];

export function cprReducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE': {
      const overlays = [
        CPR_CONFIG.PHASES.AIRWAY_MENU,
        CPR_CONFIG.PHASES.AIRWAY_DOC,
        CPR_CONFIG.PHASES.ZUGANG,
        CPR_CONFIG.PHASES.MEDS_MENU
      ];
      const isGoingToOverlay = overlays.includes(action.payload);
      const isComingFromOverlay = overlays.includes(state.appPhase);
      const prevPhase = (isGoingToOverlay && !isComingFromOverlay) ? state.appPhase : state.previousAppPhase;
      const shouldStop = STOP_PHASES.includes(action.payload);

      return {
        ...state,
        appPhase: action.payload,
        previousAppPhase: prevPhase,
        ...(shouldStop ? { isCompressing: false, isVentilationPhase: false, compressionCount: 0, adrSeconds: 0 } : {})
      };
    }
    case 'LOAD_DEMO_STATE':
      return {
        ...initialState,
        ...action.payload,
        anamneseData: action.payload?.anamneseData || initialState.anamneseData,
        hitsStatus: action.payload?.hitsStatus || {},
        roscChecklist: action.payload?.roscChecklist || {},
        events: Array.isArray(action.payload?.events) ? action.payload.events : []
      };
    case 'PATCH_DEV_STATE':
      return { ...state, ...action.payload };
    case 'SET_BPM': return { ...state, bpm: action.payload };
    case 'TOGGLE_MUTE': return { ...state, isMuted: !state.isMuted };
    case 'RECORD_SHOCK': return { ...state, shockCount: state.shockCount + 1, lastJoule: action.payload };
    case 'SET_PEDIATRIC_DATA': return {
      ...state,
      isPediatric: action.payload.isPediatric,
      patientWeight: action.payload.patientWeight,
      cprMode: state.startTime ? state.cprMode : 'continuous',
      startTime: state.startTime || new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
      anamneseData: { ...state.anamneseData, gewicht: action.payload.patientWeight || '' }
    };
    case 'SET_CPR_MODE': return { ...state, cprMode: action.payload };
    case 'TOGGLE_PATIENT_MODAL': return { ...state, isPatientModalOpen: action.payload };
    case 'TOGGLE_HITS_MODAL': return { ...state, isHitsModalOpen: action.payload };
    case 'TOGGLE_LOG_MODAL': return { ...state, isLogModalOpen: action.payload };
    case 'TOGGLE_OUTCOME_MODAL': return { ...state, isOutcomeModalOpen: action.payload };
    case 'SET_SESSION_EXPIRED':
      return {
        ...state,
        isSessionExpired: action.payload,
        isCompressing: action.payload ? false : state.isCompressing,
        isVentilationPhase: action.payload ? false : state.isVentilationPhase
      };
    case 'SET_ABBRUCH_REASON': return { ...state, abbruchReason: action.payload };
    case 'LOG_EVENT': return { ...state, events: [...state.events, action.payload] };

    case 'UNDO_LAST_EVENT': {
      if (state.events.length === 0) return state;
      const lastEvent = state.events[state.events.length - 1];
      const newEvents = state.events.slice(0, -1);

      let newAdr = state.adrCount;
      let newAmio = state.amioCount;
      let newShock = state.shockCount;
      let newAdrSecs = state.adrSeconds;

      const txt = lastEvent.fullEntry.toLowerCase();
      if (txt.includes('adrenalin')) {
        newAdr = Math.max(0, newAdr - 1);
        newAdrSecs = 0;
      }
      if (txt.includes('amiodaron') || txt.includes('amio')) newAmio = Math.max(0, newAmio - 1);
      if (txt.includes('schock abgegeben')) newShock = Math.max(0, newShock - 1);

      return { ...state, events: newEvents, adrCount: newAdr, amioCount: newAmio, shockCount: newShock, adrSeconds: newAdrSecs };
    }

    case 'UNDO_AMIODARON': {
      const reversedIndex = [...state.events].reverse().findIndex(e => e.fullEntry.toLowerCase().includes('amio'));
      if (reversedIndex === -1) return state;

      const actualIndex = state.events.length - 1 - reversedIndex;
      const newEvents = state.events.filter((_, i) => i !== actualIndex);

      return { ...state, events: newEvents, amioCount: Math.max(0, state.amioCount - 1) };
    }

    case 'CLEANUP_RE_ARREST':
      return {
        ...state,
        roscSeconds: 0,
        cycleSeconds: 0,
        roscChecklist: {},
        isCompressing: false,
        isVentilationPhase: false,
        appPhase: CPR_CONFIG.PHASES.RUNNING
      };
    case 'TOGGLE_COMPRESSION': return { ...state, isCompressing: action.payload, pauseSeconds: action.payload ? 0 : state.pauseSeconds };
    case 'SET_COMPRESSION_COUNT': return { ...state, compressionCount: action.payload };
    case 'SET_VENTILATION_PHASE': return { ...state, isVentilationPhase: action.payload };
    case 'SET_AIRWAY':
      if (typeof action.payload === 'boolean') return { ...state, airwayEstablished: action.payload };
      return { ...state, airwayEstablished: action.payload.established, airwayType: action.payload.type || null, airwaySize: action.payload.size || null, airwayDepth: action.payload.depth || null };
    case 'SET_AIRWAY_TYPE': return { ...state, airwayType: action.payload };
    case 'SET_ZUGANG': return { ...state, zugang: action.payload };
    case 'GIVE_ADRENALIN': return { ...state, adrCount: state.adrCount + 1, adrSeconds: 1 };
    case 'RESET_ADR_TIMER': return { ...state, adrSeconds: 0 };
    case 'GIVE_AMIODARON': return { ...state, amioCount: state.amioCount + 1 };
    case 'TOGGLE_HITS_ITEM': return { ...state, hitsStatus: { ...state.hitsStatus, [action.payload.id]: action.payload.value } };
    case 'SAVE_ANAMNESE': {
      const parsedWeight = parseFloat(action.payload.gewicht);
      const nextWeight = (state.isPediatric && !isNaN(parsedWeight) && parsedWeight > 0) ? parsedWeight : state.patientWeight;
      return { ...state, anamneseData: action.payload, patientWeight: nextWeight };
    }
    case 'TOGGLE_ROSC_ITEM': return { ...state, roscChecklist: { ...state.roscChecklist, [action.payload]: !state.roscChecklist[action.payload] } };
    case 'TICK_ROSC': return { ...state, roscSeconds: state.roscSeconds + (action.payload ?? 1) };
    case 'RESET_ROSC_TIMER': return { ...state, roscSeconds: 0 };
    case 'TICK_ADR': {
      if (state.adrSeconds > 0) {
        const nextAdr = state.adrSeconds + (action.payload ?? 1);
        if (nextAdr >= 240) return { ...state, adrSeconds: 0 };
        return { ...state, adrSeconds: nextAdr };
      }
      return state;
    }
    case 'TICK_MISSION': return { ...state, missionSeconds: state.missionSeconds + (action.payload ?? 1) };
    case 'TICK_CYCLE': return { ...state, cycleSeconds: state.cycleSeconds + (action.payload ?? 1) };
    case 'RESET_CYCLE': return { ...state, cycleSeconds: 0 };
    case 'TICK_CCF': {
      const step = action.payload.seconds ?? 1;
      const newArrest = state.arrestSeconds + step;
      const newComp = action.payload.isCompressing ? state.compressingSeconds + step : state.compressingSeconds;
      const newCpr = action.payload.isCompressing ? state.cprSeconds + step : state.cprSeconds;
      const newPause = (!action.payload.isCompressing && !action.payload.isVentilationPhase) ? state.pauseSeconds + step : state.pauseSeconds;
      return {
        ...state,
        arrestSeconds: newArrest,
        compressingSeconds: newComp,
        cprSeconds: newCpr,
        pauseSeconds: newPause,
        currentCcfPercent: Math.min(100, Math.round((newComp / newArrest) * 100))
      };
    }
    case 'RESET_ALL': return { ...initialState };
    default: return state;
  }
}
