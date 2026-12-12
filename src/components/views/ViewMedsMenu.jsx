// --- Datei: src/components/views/ViewMedsMenu.jsx ---
import React, { useContext, useState } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { CPR_CONFIG } from '../../config/cprConfig.js';
import { MED_DATABASE } from '../../config/medsConfig.js';

export default function ViewMedsMenu() {
  const { state, dispatch, logEvent } = useContext(CprContext);
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const returnPhase = state.previousAppPhase || CPR_CONFIG.PHASES.RUNNING;

  const handleBack = () => {
    if (activeCategoryId) {
      setActiveCategoryId(null);
    } else {
      dispatch({ type: 'SET_PHASE', payload: returnPhase });
    }
  };

  const activeCategory = MED_DATABASE.find(c => c.categoryId === activeCategoryId);

  const handleMedClick = (med) => {
    let doseToGive = '';
    if (state.isPediatric) {
      doseToGive = state.patientWeight ? med.getPedDose(state) : '?? (Gewicht fehlt)';
    } else {
      doseToGive = med.getAdultDose(state);
    }

    logEvent(CPR_CONFIG.EVENTS.DRUG, `${med.label} ${doseToGive} gegeben`);
    if (med.actionType) {
      dispatch({ type: med.actionType });
    }
    dispatch({ type: 'SET_PHASE', payload: returnPhase });
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-start pt-14 pb-6 px-6 animate-in zoom-in-95 duration-200">
      <button
        type="button"
        onClick={handleBack}
        title={activeCategoryId ? 'Zurück' : 'Schließen'}
        className="absolute top-3.5 left-1/2 -translate-x-1/2 w-9 h-9 bg-slate-50 border border-slate-200 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center active:scale-90 transition-all z-20 cursor-pointer shadow-xs"
      >
        <i className={`fa-solid ${activeCategoryId ? 'fa-arrow-left' : 'fa-xmark'} text-sm pointer-events-none`}></i>
      </button>

      {activeCategory && (
        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.18em] text-center mb-2.5 pointer-events-none">
          {activeCategory.categoryName}
        </span>
      )}

      <div className="w-full max-w-[250px] flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 pb-2">
        {!activeCategoryId ? (
          MED_DATABASE.map(cat => (
            <button
              key={cat.categoryId}
              type="button"
              onClick={() => setActiveCategoryId(cat.categoryId)}
              className="w-full py-3.5 px-4 rounded-2xl font-bold uppercase tracking-wider text-[10.5px] bg-white border-2 border-slate-200 hover:border-indigo-400 text-slate-700 shadow-2xs flex items-center justify-between active:scale-95 transition-all hover:bg-indigo-50/40 cursor-pointer"
            >
              <span className="text-left pointer-events-none leading-tight">{cat.categoryName}</span>
              <div className="flex items-center gap-2 pointer-events-none">
                <span className="text-[9.5px] text-indigo-500 font-black bg-indigo-50 px-2 py-0.5 rounded-full">{cat.meds.length}</span>
                <i className="fa-solid fa-chevron-right text-slate-300 text-xs"></i>
              </div>
            </button>
          ))
        ) : (
          activeCategory.meds.length > 0 ? (
            activeCategory.meds.map(med => {
              let displayDose = '';
              if (state.isPediatric) {
                displayDose = state.patientWeight ? med.getPedDose(state) : 'Fehlt!';
              } else {
                displayDose = med.getAdultDose(state);
              }

              return (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => handleMedClick(med)}
                  className="w-full py-3 px-3 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col items-center justify-center gap-1 active:scale-95 transition-all hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider pointer-events-none">{med.label}</span>
                  <span className={`text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-md pointer-events-none ${displayDose === 'Fehlt!' ? 'bg-red-50 text-[#E3000F]' : 'bg-emerald-50 text-emerald-700'}`}>
                    {displayDose}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="text-center text-[10px] font-bold text-slate-400 mt-6 uppercase tracking-widest">
              Noch keine<br />Einträge
            </div>
          )
        )}
      </div>
    </div>
  );
}
