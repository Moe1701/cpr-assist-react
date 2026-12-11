// --- Datei: src/components/PatientSetupModal.jsx ---
import React, { useContext, useState } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';
import { usePatientLogic } from '../hooks/usePatientLogic.js';
import { BROSELOW_DATA, calculatePediatricVitals, getBroselowZone } from '../config/broselowData.js';

const VitalSliderBlock = ({ label, valueText, min, max, value, step = 1, onChange }) => (
  <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 mb-2.5">
    <div className="flex items-center justify-between mb-1.5">
      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest pointer-events-none">
        {label}
      </span>
      <span className="bg-white text-slate-800 border border-slate-200 font-black text-[11px] tracking-wide rounded-lg px-2.5 py-0.5 shadow-xs tabular-nums pointer-events-none">
        {valueText}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full h-2 bg-slate-200 rounded-full accent-[#E3000F] cursor-pointer"
    />
  </div>
);

const BROSELOW_STYLES = {
  grau:   { bg: '#64748b', text: '#ffffff' },
  rosa:   { bg: '#ec4899', text: '#ffffff' },
  rot:    { bg: '#dc2626', text: '#ffffff' },
  lila:   { bg: '#9333ea', text: '#ffffff' },
  gelb:   { bg: '#facc15', text: '#1e293b' },
  weiss:  { bg: '#ffffff', text: '#1e293b', extraClass: 'border border-slate-300' },
  blau:   { bg: '#2563eb', text: '#ffffff' },
  orange: { bg: '#f97316', text: '#ffffff' },
  gruen:  { bg: '#16a34a', text: '#ffffff' }
};

export default function PatientSetupModal() {
  const { state, dispatch } = useContext(CprContext);
  const { setChild } = usePatientLogic();
  const isInitialSetup = state.appPhase === CPR_CONFIG.PHASES.ONBOARDING;

  const [vitals, setVitals] = useState(() =>
    state.patientWeight
      ? calculatePediatricVitals('kg', state.patientWeight)
      : { age: 0, kg: 4, cm: 55 }
  );

  const handleSync = (source, value) => {
    setVitals(calculatePediatricVitals(source, parseFloat(value)));
  };

  const activeZone = getBroselowZone(vitals.kg);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-3.5">
      <div className="relative bg-white w-full max-w-[400px] max-h-[92dvh] rounded-[28px] border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        
        {/* Kopfzeile */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100 shrink-0">
          <div>
            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] block">
              Pädiatrie
            </span>
            <h2 className="text-[16px] font-black text-slate-800 tracking-tight">
              Gewicht & Maßband
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_PATIENT_MODAL', payload: false })}
            className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-sm pointer-events-none"></i>
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 custom-scrollbar">
          
          {/* Broselow-Farb-Schnellwahl */}
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2 pointer-events-none">
            Broselow-Zone wählen
          </span>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {BROSELOW_DATA.map((zone) => {
              const styleDef = BROSELOW_STYLES[zone.color] || BROSELOW_STYLES.weiss;
              const isActive = activeZone?.color === zone.color;

              return (
                <button
                  key={zone.color}
                  type="button"
                  onClick={() => handleSync('kg', zone.avgKg)}
                  style={{ backgroundColor: styleDef.bg, color: styleDef.text }}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all duration-150 cursor-pointer ${styleDef.extraClass || ''} ${
                    isActive
                      ? 'ring-2 ring-slate-900 ring-offset-2 scale-[1.03] shadow-md opacity-100'
                      : 'opacity-80 hover:opacity-100 shadow-xs'
                  }`}
                >
                  <span className="text-[12px] font-black tracking-wide uppercase leading-tight pointer-events-none">
                    {zone.label}
                  </span>
                  <span className="text-[9px] font-bold opacity-90 mt-0.5 tabular-nums pointer-events-none">
                    {zone.avgKg} kg · {zone.cm} cm
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3 aktive, synchronisierte Slider */}
          <VitalSliderBlock
            label="Körpergröße (Lineal)"
            value={vitals.cm}
            min="50"
            max="145"
            step="1"
            onChange={(val) => handleSync('cm', val)}
            valueText={`${vitals.cm} cm`}
          />
          <VitalSliderBlock
            label="Gewicht"
            value={vitals.kg}
            min="3"
            max="36"
            step="0.5"
            onChange={(val) => handleSync('kg', val)}
            valueText={`${vitals.kg} kg`}
          />
          <VitalSliderBlock
            label="Alter (geschätzt)"
            value={vitals.age}
            min="0"
            max="12"
            step="1"
            onChange={(val) => handleSync('age', val)}
            valueText={vitals.age === 0 ? 'Säugling' : `${vitals.age} J.`}
          />

          {/* Summary-Pill */}
          {activeZone && (
            <div className="flex justify-center mt-1 mb-4 pointer-events-none">
              <div className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-full flex items-center gap-2 tabular-nums">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: BROSELOW_STYLES[activeZone.color]?.bg }}
                ></span>
                {activeZone.label} · {vitals.kg} kg · {vitals.cm} cm
              </div>
            </div>
          )}

          {/* Aktions-Buttons */}
          <div className="flex gap-2.5">
            {isInitialSetup && (
              <button
                type="button"
                onClick={() => setChild(null)}
                className="flex-1 bg-white border border-slate-200 text-slate-500 rounded-2xl py-3 font-bold uppercase text-[9px] tracking-widest flex flex-col items-center justify-center active:scale-95 transition-transform hover:bg-slate-50 cursor-pointer"
              >
                <i className="fa-solid fa-scale-unbalanced text-slate-400 text-xs mb-1 pointer-events-none"></i>
                <span className="pointer-events-none">Später</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setChild(vitals.kg)}
              className="flex-[1.8] bg-[#E3000F] text-white rounded-2xl py-3.5 font-black uppercase text-[11px] tracking-widest shadow-[0_6px_18px_rgba(227,0,15,0.25)] active:scale-95 transition-transform flex items-center justify-center gap-2 hover:bg-red-700 cursor-pointer"
            >
              <span className="pointer-events-none">{isInitialSetup ? 'Starten' : 'Übernehmen'}</span>
              <i className={`fa-solid ${isInitialSetup ? 'fa-play' : 'fa-check'} text-[10px] pointer-events-none`}></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
