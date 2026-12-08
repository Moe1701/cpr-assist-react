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
    if (isCustomValid) {
      handleJouleSelect(parsedCustom);
    }
  };

  const hasWeight = Boolean(state.patientWeight);
  const jouleLow = hasWeight ? Math.round(state.patientWeight * 4) : null;
  const jouleHigh = hasWeight ? Math.round(state.patientWeight * 8) : null;

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-between py-6 px-6 animate-in fade-in duration-300">
      <span className="text-[14px] font-black text-slate-700 uppercase tracking-[0.22em] drop-shadow-sm mt-1">
        Energie wählen
      </span>

      <div className="w-full max-w-[235px] flex flex-col items-center gap-2.5">
        {state.isPediatric ? (
          hasWeight ? (
            <div className="grid grid-cols-2 gap-2 w-full">
              <button 
                type="button"
                onClick={() => handleJouleSelect(jouleLow)} 
                className="h-[58px] bg-yellow-50/40 text-yellow-700 rounded-2xl shadow-sm border-2 border-yellow-400 active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer"
              >
                <span className="font-black text-[20px] leading-none">{jouleLow} J</span>
                <span className="text-[9px] font-bold text-yellow-600/70 uppercase tracking-widest mt-1">4 J/kg</span>
              </button>
              <button 
                type="button"
                onClick={() => handleJouleSelect(jouleHigh)} 
                className="h-[58px] bg-yellow-50/40 text-yellow-700 rounded-2xl shadow-sm border-2 border-yellow-400 active:scale-95 transition-all flex flex-col items-center justify-center cursor-pointer"
              >
                <span className="font-black text-[20px] leading-none">{jouleHigh} J</span>
                <span className="text-[9px] font-bold text-yellow-600/70 uppercase tracking-widest mt-1">8 J/kg</span>
              </button>
            </div>
          ) : (
            <button 
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
              className="w-full py-2.5 px-3 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-center active:scale-95 transition-all cursor-pointer"
            >
              <div className="text-[10px] font-black uppercase tracking-wider">Gewicht fehlt – hier nachtragen</div>
              <div className="text-[8px] font-bold text-red-500 mt-0.5">oder Energie unten manuell erfassen</div>
            </button>
          )
        ) : (
          <div className="grid grid-cols-3 gap-2 w-full">
            {[150, 200, 360].map((j) => (
              <button 
                key={j}
                type="button"
                onClick={() => handleJouleSelect(j)} 
                className="h-[52px] bg-yellow-50/40 text-yellow-700 rounded-2xl font-black text-[17px] shadow-sm border-2 border-yellow-400 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              >
                {j} J
              </button>
            ))}
          </div>
        )}

        {/* Freie Joule-Eingabe */}
        <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5 w-full mt-0.5">
          <div className="relative flex-1">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max="400"
              value={customJoule}
              onChange={(e) => setCustomJoule(e.target.value)}
              placeholder="Manuell (J)"
              className="w-full h-[42px] bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-7 text-center font-black text-slate-700 text-sm placeholder:text-slate-400 placeholder:font-bold focus:outline-none focus:border-yellow-400 focus:bg-yellow-50/30 transition-colors"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-black text-slate-400 pointer-events-none">
              J
            </span>
          </div>
          <button
            type="submit"
            disabled={!isCustomValid}
            className={`h-[42px] px-3.5 rounded-xl font-black uppercase text-[11px] tracking-wider flex items-center justify-center gap-1 transition-all ${
              isCustomValid
                ? 'bg-[#E3000F] text-white shadow-sm active:scale-95 cursor-pointer'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed'
            }`}
          >
            <i className="fa-solid fa-bolt text-xs pointer-events-none"></i>
            <span>OK</span>
          </button>
        </form>

        <span className="text-[9px] font-bold text-[#E3000F] uppercase tracking-widest flex items-center gap-1.5 animate-pulse mt-1">
          <i className="fa-solid fa-bolt"></i> Nach Schock bestätigen
        </span>
      </div>

      <button 
        type="button"
        onClick={() => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.DECISION })} 
        className="px-7 h-[32px] bg-white text-slate-400 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] shadow-sm border border-slate-100 active:scale-95 transition-all cursor-pointer"
      >
        Zurück
      </button>
    </div>
  );
}
