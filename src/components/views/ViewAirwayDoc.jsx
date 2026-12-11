// --- Datei: src/components/views/ViewAirwayDoc.jsx ---
import React, { useContext, useState } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';
import { getBroselowZone } from '../../config/broselowData.js';

export default function ViewAirwayDoc() {
  const { state, dispatch, logEvent } = useContext(CprContext);
  const activeZone = (state.isPediatric && state.patientWeight) ? getBroselowZone(state.patientWeight) : null;

  const [size, setSize] = useState('');
  const [depth, setDepth] = useState('');

  const returnPhase = state.previousAppPhase || CPR_CONFIG.PHASES.RUNNING;
  const isTube = state.airwayType === 'ET-Tubus';

  const handleSave = () => {
    const finalSize = size || '?';
    const finalDepth = depth || '?';

    dispatch({
      type: 'SET_AIRWAY',
      payload: { established: true, type: state.airwayType, size: finalSize, depth: finalDepth }
    });

    dispatch({ type: 'SET_CPR_MODE', payload: 'continuous' });
    dispatch({ type: 'SET_COMPRESSION_COUNT', payload: 0 });

    logEvent(CPR_CONFIG.EVENTS.AIRWAY, `${state.airwayType} etabliert (Gr. ${finalSize}, Tiefe: ${finalDepth}cm)`);
    logEvent(CPR_CONFIG.EVENTS.PHASE_CHANGE, `Modus: continuous (Auto-Switch durch Invasiv)`);

    dispatch({ type: 'SET_PHASE', payload: returnPhase });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 pt-12 pb-6 animate-in slide-in-from-right-8 duration-200">
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_MENU })}
        title="Zurück zur Atemwegswahl"
        className="absolute top-[8%] left-[19%] w-9 h-9 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className="fa-solid fa-arrow-left text-xs pointer-events-none"></i>
      </button>

      <span className="text-[10px] font-black text-cyan-600 uppercase tracking-[0.2em] mb-0.5">
        Atemwegs-Doku
      </span>
      <h2 className="text-[20px] font-black text-slate-800 uppercase tracking-[0.12em] text-center mb-1">
        {state.airwayType || 'Invasiv'}
      </h2>

      <div className="flex items-center gap-1.5 text-slate-400 mb-4">
        <i className="fa-solid fa-circle-info text-[10px]"></i>
        <span className="text-[9.5px] font-bold uppercase tracking-wider">etCO2 &amp; Cuffdruck prüfen</span>
      </div>

      <div className="w-full max-w-[245px] flex flex-col gap-2.5 mb-5">
        <div>
          <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">
            {isTube ? 'Größe (mm ID)' : 'Größe'}
          </label>
          <input
            type="text"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder={
              isTube
                ? (activeZone?.airway?.tubus || (state.isPediatric ? 'Gewicht fehlt' : 'z.B. 7.5'))
                : (activeZone?.airway?.sga || (state.isPediatric ? 'Gewicht fehlt' : 'z.B. 4'))
            }
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center font-black text-slate-800 text-sm placeholder:text-slate-300 placeholder:font-bold focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
          />
        </div>
        <div>
          <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1 block">
            Tiefe (cm)
          </label>
          <input
            type="text"
            value={depth}
            onChange={(e) => setDepth(e.target.value)}
            placeholder={activeZone?.airway?.tiefe || (state.isPediatric ? 'Gewicht fehlt' : 'z.B. 21')}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center font-black text-slate-800 text-sm placeholder:text-slate-300 placeholder:font-bold focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="w-full max-w-[245px] h-[52px] rounded-full font-black uppercase tracking-[0.14em] text-[13px] bg-emerald-600 text-white shadow-sm hover:bg-emerald-500 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <i className="fa-solid fa-check pointer-events-none"></i>
        <span className="pointer-events-none">Speichern</span>
      </button>
    </div>
  );
}

