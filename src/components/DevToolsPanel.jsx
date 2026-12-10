// --- Datei: src/components/DevToolsPanel.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';
import { DEMO_SCENARIOS } from '../config/demoScenarios.js';

const unlockAudio = () => {
  try {
    if (!window.CPR_AudioCtx) {
      window.CPR_AudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (window.CPR_AudioCtx.state === 'suspended') {
      window.CPR_AudioCtx.resume();
    }
  } catch (_) {}
};

export default function DevToolsPanel({ onCloseModal, onLockDev }) {
  const { state, dispatch } = useContext(CprContext);

  const loadScenario = (scenario) => {
    unlockAudio();
    dispatch({ type: 'LOAD_DEMO_STATE', payload: scenario.build() });
    onCloseModal();
  };

  const patch = (payload, close = true) => {
    unlockAudio();
    dispatch({ type: 'PATCH_DEV_STATE', payload });
    if (close) onCloseModal();
  };

  const jumpPhase = (phase) => {
    const stopCpr = [CPR_CONFIG.PHASES.ROSC, CPR_CONFIG.PHASES.TERMINATION, CPR_CONFIG.PHASES.DEBRIEFING].includes(phase);
    patch({
      appPhase: phase,
      ...(stopCpr ? { isCompressing: false, isVentilationPhase: false } : {})
    });
  };

  return (
    <div className="mb-6 bg-amber-50/70 border-2 border-amber-300 rounded-2xl p-3.5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <i className="fa-solid fa-flask text-amber-600 text-xs"></i>
          <span className="text-[10px] font-black text-amber-800 uppercase tracking-widest">
            Test- & Demo-Modus
          </span>
        </div>
        <button
          type="button"
          onClick={onLockDev}
          className="text-[9px] font-black uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-1 rounded-lg active:scale-95 cursor-pointer"
        >
          Verstecken
        </button>
      </div>

      {/* 8 Presets */}
      <p className="text-[9px] font-bold text-amber-700/80 uppercase tracking-widest mb-1.5">
        Szenario laden (1-Klick)
      </p>
      <div className="grid grid-cols-2 gap-1.5 mb-3.5">
        {DEMO_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => loadScenario(sc)}
            className="bg-white border border-amber-200 rounded-xl p-2 text-left active:scale-95 transition-transform cursor-pointer hover:bg-amber-50"
          >
            <div className="text-[10px] font-black text-slate-800 leading-tight">{sc.title}</div>
            <div className="text-[8px] font-bold text-slate-400 mt-0.5 leading-tight">{sc.sub}</div>
          </button>
        ))}
      </div>

      {/* Live-Trigger */}
      <p className="text-[9px] font-bold text-amber-700/80 uppercase tracking-widest mb-1.5">
        Live-Trigger (Vorspulen)
      </p>
      <div className="grid grid-cols-3 gap-1.5 mb-3">
        <button
          type="button"
          onClick={() => patch({ appPhase: CPR_CONFIG.PHASES.RUNNING, cycleSeconds: 102 })}
          className="bg-white border border-slate-200 rounded-xl py-2 px-1.5 text-[9px] font-black text-slate-700 active:scale-95 cursor-pointer"
        >
          Zyklus 00:18
        </button>
        <button
          type="button"
          onClick={() => patch({ appPhase: CPR_CONFIG.PHASES.RUNNING, cycleSeconds: 115 })}
          className="bg-white border border-red-200 rounded-xl py-2 px-1.5 text-[9px] font-black text-[#E3000F] active:scale-95 cursor-pointer"
        >
          Zyklus 00:05
        </button>
        <button
          type="button"
          onClick={() => patch({ adrSeconds: 235, adrCount: Math.max(1, state.adrCount) })}
          className="bg-white border border-red-200 rounded-xl py-2 px-1.5 text-[9px] font-black text-[#E3000F] active:scale-95 cursor-pointer"
        >
          Adr 00:05
        </button>
        <button
          type="button"
          onClick={() => patch({
            appPhase: CPR_CONFIG.PHASES.RUNNING,
            airwayEstablished: true,
            airwayType: state.airwayType || 'Beutel-Maske',
            cprMode: state.isPediatric ? '15:2' : '30:2',
            isCompressing: true,
            isVentilationPhase: false,
            compressionCount: state.isPediatric ? 12 : 27
          })}
          className="bg-white border border-cyan-200 rounded-xl py-2 px-1.5 text-[9px] font-black text-cyan-700 active:scale-95 cursor-pointer"
        >
          3 vor Beatm.
        </button>
        <button
          type="button"
          onClick={() => patch({
            appPhase: CPR_CONFIG.PHASES.RUNNING,
            isCompressing: false,
            isVentilationPhase: false,
            pauseSeconds: 11,
            arrestSeconds: Math.max(state.arrestSeconds, 20),
            compressingSeconds: 0,
            currentCcfPercent: 0
          })}
          className="bg-white border border-red-300 rounded-xl py-2 px-1.5 text-[9px] font-black text-[#E3000F] active:scale-95 cursor-pointer"
        >
          0% CCF / 11s
        </button>
        <button
          type="button"
          onClick={() => patch({ missionSeconds: Math.max(state.missionSeconds, 62), airwayEstablished: false })}
          className="bg-white border border-amber-300 rounded-xl py-2 px-1.5 text-[9px] font-black text-amber-700 active:scale-95 cursor-pointer"
        >
          Atemweg &gt;60s
        </button>
      </div>

      {/* Phasen-Direktsprung */}
      <p className="text-[9px] font-bold text-amber-700/80 uppercase tracking-widest mb-1.5">
        Phase direkt öffnen
      </p>
      <div className="flex flex-wrap gap-1.5">
        {[
          { label: 'Joule', phase: CPR_CONFIG.PHASES.JOULE },
          { label: 'Atemweg', phase: CPR_CONFIG.PHASES.AIRWAY_MENU },
          { label: 'Meds', phase: CPR_CONFIG.PHASES.MEDS_MENU },
          { label: 'ROSC', phase: CPR_CONFIG.PHASES.ROSC },
          { label: 'Abbruch', phase: CPR_CONFIG.PHASES.TERMINATION },
          { label: 'Debrief', phase: CPR_CONFIG.PHASES.DEBRIEFING }
        ].map((item) => (
          <button
            key={item.phase}
            type="button"
            onClick={() => jumpPhase(item.phase)}
            className="bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-lg active:scale-95 cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
