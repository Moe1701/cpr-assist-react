// --- Datei: src/components/views/ViewJoule.jsx ---
import React, { useContext, useState } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';

export default function ViewJoule() {
  const { state, dispatch, logEvent } = useContext(CprContext);
  const [customJoule, setCustomJoule] = useState('');

  const handleJouleSelect = (joule) => {
    logEvent(CPR_CONFIG.EVENTS.SHOCK, `Schock abgegeben: ${joule}J`);
    dispatch({ type: 'RECORD_SHOCK', payload: joule });
    dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.WAITING_CPR_RESUME });
  };

  const parsedCustom = parseInt(customJoule, 10);
  const isCustomValid = !isNaN(parsedCustom) && parsedCustom > 0 && parsedCustom <= 400;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (isCustomValid) handleJouleSelect(parsedCustom);
  };

  const hasWeight = Boolean(state.patientWeight);
  const jouleLow = hasWeight ? Math.round(state.patientWeight * 4) : null;
  const jouleHigh = hasWeight ? Math.round(state.patientWeight * 8) : null;

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-8 pt-12 pb-6">
      <button
        type="button"
        onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DECISION })}
        title="Zurück zur Rhythmuswahl"
        className="absolute top-[8%] left-[19%] w-9 h-9 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className="fa-solid fa-arrow-left text-xs pointer-events-none"></i>
      </button>

      <div className="text-center mb-5">
        <span className="text-[11px] font-black text-[#E3000F] uppercase tracking-[0.2em] block mb-0.5">
          Defibrillation
        </span>
        <h2 className="text-[20px] font-black text-slate-800 uppercase tracking-[0.12em]">
          Energie wählen
        </h2>
      </div>

      <div className="w-full max-w-[270px] flex flex-col items-center gap-3">
        {state.isPediatric ? (
          hasWeight ? (
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => handleJouleSelect(jouleLow)}
                className="h-[68px] bg-white text-slate-900 rounded-2xl shadow-xs border-2 border-slate-200 hover:border-[#E3000F] hover:bg-red-50/30 active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer"
              >
                <span className="font-black text-[22px] leading-none tabular-nums">{jouleLow} J</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">4 J/kg</span>
              </button>
              <button
                type="button"
                onClick={() => handleJouleSelect(jouleHigh)}
                className="h-[68px] bg-white text-slate-900 rounded-2xl shadow-xs border-2 border-slate-200 hover:border-[#E3000F] hover:bg-red-50/30 active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer"
              >
                <span className="font-black text-[22px] leading-none tabular-nums">{jouleHigh} J</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">8 J/kg</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
              className="w-full py-3 px-3 bg-red-50 border border-red-200 text-[#E3000F] rounded-2xl text-center active:scale-95 transition-all cursor-pointer"
            >
              <div className="text-[11px] font-black uppercase tracking-wider">Gewicht fehlt – hier nachtragen</div>
              <div className="text-[10px] font-bold text-red-500/80 mt-0.5">oder Energie unten manuell erfassen</div>
            </button>
          )
        ) : (
          <div className="grid grid-cols-3 gap-2.5 w-full">
            {[150, 200, 360].map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => handleJouleSelect(j)}
                className="h-[60px] bg-white text-slate-900 rounded-2xl font-black text-[18px] tabular-nums shadow-xs border-2 border-slate-200 hover:border-[#E3000F] hover:bg-red-50/30 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              >
                {j} J
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleCustomSubmit} className="flex items-center gap-2 w-full mt-0.5">
          <div className="relative flex-1">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="400"
              value={customJoule}
              onChange={(e) => setCustomJoule(e.target.value)}
              placeholder="Andere Energie"
              className="w-full h-[46px] bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-8 text-center font-black text-slate-800 text-sm placeholder:text-slate-400 placeholder:font-semibold focus:outline-none focus:border-[#E3000F] focus:bg-white transition-colors"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-black text-slate-400 pointer-events-none">
              J
            </span>
          </div>
          <button
            type="submit"
            disabled={!isCustomValid}
            className={`h-[46px] px-4 rounded-xl font-black uppercase text-[12px] tracking-wider flex items-center justify-center gap-1.5 transition-all ${
              isCustomValid
                ? 'bg-[#E3000F] text-white shadow-xs active:scale-95 cursor-pointer'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            }`}
          >
            <i className="fa-solid fa-bolt text-xs pointer-events-none"></i>
            <span>OK</span>
          </button>
        </form>

        <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5 mt-1">
          <i className="fa-solid fa-bolt text-[#E3000F] text-[10px]"></i>
          Nach Schockabgabe bestätigen
        </span>
      </div>
    </div>
  );
}
