// --- Datei: src/components/views/ViewObPatient.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { usePatientLogic } from '../../hooks/usePatientLogic.js';

export default function ViewObPatient() {
  const { dispatch } = useContext(CprContext);
  const { setAdult } = usePatientLogic();

  return (
    <div className="absolute inset-0 w-full h-full bg-white flex flex-col items-center justify-center px-6 py-6 animate-in fade-in duration-300">
      <h2 className="text-[17px] min-[390px]:text-[19px] font-black text-slate-700 uppercase tracking-[0.18em] mb-5 text-center">
        Patient wählen
      </h2>

      <div className="w-full max-w-[238px] flex flex-col gap-3">
        <button
          type="button"
          onClick={setAdult}
          className="w-full h-[56px] bg-white text-slate-700 rounded-full font-black uppercase tracking-[0.15em] text-[15px] shadow-[0_8px_24px_rgba(0,0,0,0.05)] border border-slate-200 active:scale-95 transition-all flex items-center justify-center gap-3.5 hover:bg-slate-50 cursor-pointer"
        >
          <i className="fa-solid fa-person text-2xl text-slate-400 pointer-events-none"></i>
          <span className="pointer-events-none">Erwachsener</span>
        </button>

        <button
          type="button"
          onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: true })}
          className="w-full h-[56px] bg-indigo-50/80 text-indigo-700 rounded-full font-black uppercase tracking-[0.15em] text-[15px] shadow-[0_8px_24px_rgba(79,70,229,0.06)] border border-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-3.5 hover:bg-indigo-100/70 cursor-pointer"
        >
          <i className="fa-solid fa-child text-2xl text-indigo-400 pointer-events-none"></i>
          <span className="pointer-events-none">Kind</span>
        </button>
      </div>
    </div>
  );
}
