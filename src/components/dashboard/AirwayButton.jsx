// --- Datei: src/components/dashboard/AirwayButton.jsx ---
import React, { useContext } from 'react';
import { CprContext } from '../../context/CprContext.jsx';
import { useAirwayEngine } from '../../hooks/useAirwayEngine.js';

export default function AirwayButton() {
  const { state } = useContext(CprContext);
  const {
    glowRef, badgeRef, isBreathCue, handleClick,
    btnClass, icon, labelTop, labelBottom, isPill, staticBadge, iconClass, textClass
  } = useAirwayEngine();

  const cleanBtnClass = btnClass
    .replace(/border-amber-\d+/g, 'border-[#E3000F]')
    .replace(/bg-amber-\d+/g, 'bg-white');
  const cleanIconClass = iconClass.replace(/text-amber-\d+/g, 'text-[#E3000F]');
  const cleanTextClass = textClass.replace(/text-amber-\d+/g, 'text-[#E3000F]');
  const cleanBadgeBg = staticBadge?.bg?.includes('amber') ? 'bg-[#E3000F]' : staticBadge?.bg;

  return (
    <div className="relative pointer-events-auto z-50 w-[85px] h-[85px] shrink-0">
      <div className={`absolute inset-0 rounded-full bg-white border-[3px] transition-colors ${cleanBtnClass}`}></div>

      <div
        ref={glowRef}
        className="absolute inset-0 rounded-full"
        style={{ opacity: 0, transform: 'scale(1)', pointerEvents: 'none', zIndex: 10 }}
      ></div>

      <button
        type="button"
        onClick={handleClick}
        className="absolute inset-0 w-full h-full rounded-full flex flex-col items-center justify-center pt-1 pb-0 active:scale-95 transition-transform z-20 bg-transparent cursor-pointer"
      >
        <div className="flex flex-col items-center justify-center pointer-events-none w-full px-1">
          <i className={`fa-solid ${isBreathCue ? 'fa-lungs text-white' : `${icon} ${cleanIconClass}`} text-[28px] mb-0.5 transition-colors`}></i>
          <span className={`font-black uppercase leading-tight text-center transition-colors ${isBreathCue ? 'text-[10px] tracking-widest text-white' : `text-[9px] tracking-wider ${cleanTextClass}`}`}>
            {isBreathCue ? 'BEATMEN' : labelTop}
          </span>
          {!isBreathCue && labelBottom && (
            <span className={`text-[8px] font-black uppercase tracking-wider leading-none text-center px-1.5 py-0.5 mt-0.5 rounded-sm ${isPill ? 'bg-[#E3000F] text-white' : ''}`}>
              {labelBottom}
            </span>
          )}
        </div>
      </button>

      <div
        ref={badgeRef}
        className="absolute -top-1 -right-1 w-[28px] h-[28px] text-[12px] font-black bg-slate-700 text-white rounded-full flex items-center justify-center shadow-md border-[2px] border-white pointer-events-none z-30"
        style={{ opacity: 0, display: 'none' }}
      ></div>

      {staticBadge && !state.airwayEstablished && (
        <div className={`absolute -top-1 -right-1 text-white text-[12px] font-black w-7 h-7 rounded-full flex items-center justify-center shadow-md border-[2px] border-white pointer-events-none z-30 ${cleanBadgeBg}`}>
          {staticBadge.text}
        </div>
      )}
    </div>
  );
}
