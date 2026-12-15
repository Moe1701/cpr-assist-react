// --- Datei: src/components/views/ViewAirwayMenu.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';
import { getBroselowZone } from '../../config/broselowData.js';

export default function ViewAirwayMenu() {
  const { state, dispatch, logEvent } = useContext(CprContext);

  const activeZone = (state.isPediatric && state.patientWeight) ? getBroselowZone(state.patientWeight) : null;
  const returnPhase = state.previousAppPhase || CPR_CONFIG.PHASES.RUNNING;
  const bvmRatio = state.isPediatric ? '15:2' : '30:2';

  const handleBvm = () => {
    dispatch({ type: 'SET_AIRWAY', payload: { established: true, type: 'Beutel-Maske', size: null, depth: null } });
    dispatch({ type: 'SET_CPR_MODE', payload: bvmRatio });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });
    logEvent(CPR_CONFIG.EVENTS.AIRWAY, 'Beutel-Maske etabliert');
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Modus: ${bvmRatio} (Beutel-Maske)`);
    dispatch({ type: 'SET_PHASE', payload: returnPhase });
  };

  const handleInvasive = (type) => {
    dispatch({ type: 'SET_AIRWAY_TYPE', payload: type });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_DOC });
  };

  const handleRemove = () => {
    dispatch({ type: 'SET_AIRWAY', payload: { established: false, type: null, size: null, depth: null } });
    dispatch({ type: 'SET_CPR_MODE', payload: bvmRatio });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });
    logEvent(CPR_CONFIG.EVENTS.AIRWAY, 'Atemweg entfernt');
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Modus: ${bvmRatio} (Auto-Switch)`);
    dispatch({ type: 'SET_PHASE', payload: returnPhase });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-6 pt-12 pb-5 animate-in zoom-in-95 duration-200">
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_PHASE', payload: returnPhase })}
        title="Schließen"
        className="absolute top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className="fa-solid fa-xmark text-xs pointer-events-none"></i>
      </button>

      {state.isPediatric && (
        activeZone ? (
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-2.5 py-1 w-full max-w-[238px] mb-2 text-center">
            <span className="text-[9.5px] font-black text-slate-600 tabular-nums">
              Tubus {activeZone.airway?.tubus || '?'} mm · {activeZone.airway?.tiefe || '?'} cm · SGA {activeZone.airway?.sga || '?'}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
            className="bg-red-50 border border-red-200 rounded-xl py-1 px-2.5 w-full max-w-[238px] mb-2 text-center cursor-pointer active:scale-95"
          >
            <span className="text-[9.5px] font-black text-[#E3000F] uppercase tracking-wider block">
              Gewicht fehlt – hier nachtragen
            </span>
          </button>
        )
      )}

      <div className="w-full max-w-[238px] flex flex-col gap-2">
        <button
          type="button"
          onClick={handleBvm}
          className="w-full py-2.5 px-3.5 rounded-2xl bg-cyan-50/85 border-2 border-cyan-500 text-cyan-900 shadow-[0_6px_16px_rgba(6,182,212,0.14)] active:scale-95 transition-all flex items-center justify-center gap-2.5 hover:bg-cyan-100/80 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-cyan-600 text-white flex items-center justify-center shrink-0 pointer-events-none">
            <i className="fa-solid fa-mask-ventilator text-sm"></i>
          </div>
          <div className="flex flex-col items-start leading-tight pointer-events-none">
            <span className="text-[13px] font-black uppercase tracking-wider">Beutel-Maske</span>
            <span className="text-[9.5px] font-bold text-cyan-700/80">Initial · Modus {bvmRatio}</span>
          </div>
        </button>

        <div>
          <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-[0.16em] block text-center mb-1">
            Supraglottisch (SGA)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'i-gel', label: 'i-gel' },
              { id: 'Larynxmaske', label: 'LMA' },
              { id: 'Larynxtubus', label: 'LT' }
            ].map((sga) => (
              <button
                key={sga.id}
                type="button"
                onClick={() => handleInvasive(sga.id)}
                className="py-2 px-1 rounded-xl bg-white border-2 border-slate-200 hover:border-cyan-500 hover:bg-slate-50 text-slate-700 font-black uppercase tracking-wider text-[10.5px] active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer shadow-2xs"
              >
                <span className="pointer-events-none">{sga.label}</span>
                <span className="text-[7.5px] font-bold text-slate-400 normal-case tracking-normal mt-0.5 pointer-events-none truncate max-w-full">
                  {sga.id === 'i-gel' ? 'Maske' : sga.id}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleInvasive('ET-Tubus')}
          className="w-full py-2 px-3.5 rounded-2xl bg-white border-2 border-slate-300 hover:border-slate-700 hover:bg-slate-50 text-slate-800 active:scale-95 transition-all flex items-center justify-between cursor-pointer shadow-2xs"
        >
          <span className="text-[12px] font-black uppercase tracking-wider pointer-events-none">
            ET-Tubus
          </span>
          <span className="text-[9.5px] font-bold text-slate-400 pointer-events-none">
            Größe &amp; Tiefe →
          </span>
        </button>
      </div>

      {state.airwayEstablished && (
        <button
          type="button"
          onClick={handleRemove}
          className="mt-2 px-3.5 py-1 font-bold uppercase tracking-widest text-[9px] text-[#E3000F] bg-red-50 rounded-full border border-red-100 active:scale-95 transition-transform cursor-pointer"
        >
          Atemweg entfernen
        </button>
      )}
    </div>
  );
}
