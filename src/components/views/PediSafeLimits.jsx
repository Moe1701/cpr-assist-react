// --- Datei: src/components/views/PediSafeLimits.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { calculatePediatricRoscVitals } from '../../config/broselowData.js';

export default function PediSafeLimits() {
  const { state } = useContext(CprContext);

  if (!state.isPediatric || !state.patientWeight) return null;

  const vitals = calculatePediatricRoscVitals(state.patientWeight);
  if (!vitals) return null;

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 mb-3 shrink-0 shadow-sm">
      <h3 className="text-[10px] font-black text-indigo-800 uppercase tracking-widest text-center mb-2">Pädiatrische Zielwerte (ROSC)</h3>
      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center bg-white p-2 rounded-xl border border-indigo-50"><span className="text-[8px] font-bold text-slate-400 uppercase">Systole / MAP</span><span className="text-[11px] font-black text-indigo-600 mt-0.5">{vitals.rr}</span></div>
        <div className="flex flex-col items-center bg-white p-2 rounded-xl border border-indigo-50"><span className="text-[8px] font-bold text-slate-400 uppercase">Herzfrequenz</span><span className="text-[11px] font-black text-indigo-600 mt-0.5">{vitals.hr}</span></div>
        <div className="flex flex-col items-center bg-white p-2 rounded-xl border border-indigo-50"><span className="text-[8px] font-bold text-slate-400 uppercase">Tidalvolumen</span><span className="text-[11px] font-black text-indigo-600 mt-0.5">{vitals.vt}</span></div>
      </div>
    </div>
  );
}
