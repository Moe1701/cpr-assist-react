// --- Datei: src/hooks/useAirwayEngine.js ---
import { useContext, useEffect, useRef, useState } from 'react';
import { CprContext } from '../context/CprContext.jsx';
import { CPR_CONFIG } from '../config/cprConfig.js';

const playBreathSound = (isMuted) => {
  if (isMuted || !window.CPR_AudioCtx) return;
  try {
    const ctx = window.CPR_AudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const bufferSize = ctx.sampleRate * 1.0;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.4, ctx.currentTime + 0.8);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.0);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  } catch (e) {
    console.warn("Audio Context failed:", e);
  }
};

export function useAirwayEngine() {
  const { state, dispatch } = useContext(CprContext);
  const glowRef = useRef(null);
  const badgeRef = useRef(null);
  const [isBreathCue, setIsBreathCue] = useState(false);

  const handleClick = () => dispatch({ type: 'SET_PHASE', payload: CPR_CONFIG.PHASES.AIRWAY_MENU });

  const hideBadge = () => {
    if (badgeRef.current) {
      badgeRef.current.style.opacity = '0';
      badgeRef.current.style.display = 'none';
      badgeRef.current.innerText = '';
    }
  };

  const showBadge = (text, isPulsing = false) => {
    if (badgeRef.current) {
      badgeRef.current.innerText = String(text);
      badgeRef.current.className = `absolute -top-1 -right-1 w-[28px] h-[28px] text-[12px] font-black bg-slate-700 text-white rounded-full flex items-center justify-center shadow-md border-[2px] border-white pointer-events-none z-30 ${isPulsing ? 'animate-pulse' : ''}`;
      badgeRef.current.style.display = 'flex';
      badgeRef.current.style.opacity = '1';
    }
  };

  const hasStartedCpr = ![
    CPR_CONFIG.PHASES.ONBOARDING,
    CPR_CONFIG.PHASES.OB_INITIAL_BREATHS,
    CPR_CONFIG.PHASES.OB_COMPRESSIONS
  ].includes(state.appPhase);

  let btnClass = "border-slate-200 shadow-sm";
  let iconClass = "text-slate-400";
  let textClass = "text-slate-500";
  let icon = "fa-lungs";
  let labelTop = "ATEMWEG";
  let labelBottom = null;
  let isPill = false;
  let staticBadge = null;

  if (state.airwayEstablished) {
    iconClass = "text-cyan-600";
    textClass = "text-slate-600";
    if (state.airwayType === 'Beutel-Maske') { labelTop = "BEUTEL-MASKE"; icon = "fa-mask-ventilator"; }
    else if (state.airwayType === 'ET-Tubus') { labelTop = "TUBUS"; }
    else if (state.airwayType === 'Larynxmaske') { labelTop = "LAMA"; }
    else if (state.airwayType === 'Larynxtubus') { labelTop = "LTS"; }
    else { labelTop = state.airwayType ? state.airwayType.toUpperCase() : "ATEMWEG"; }
  } else if (hasStartedCpr) {
    isPill = true;
    if (state.missionSeconds >= 60) {
      btnClass = "border-red-500 shadow-[0_0_25px_rgba(227,0,15,0.35)] animate-pulse";
      iconClass = "text-[#E3000F]"; textClass = "text-[#E3000F]";
      labelTop = "BEATMUNG"; labelBottom = "ETABLIEREN!";
      staticBadge = { text: "!", bg: "bg-[#E3000F]" };
    } else {
      btnClass = "border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] animate-pulse";
      iconClass = "text-amber-500"; textClass = "text-amber-600";
      labelTop = "BEATMUNG"; labelBottom = "STARTEN";
      staticBadge = { text: "!", bg: "bg-amber-500" };
    }
  }

  // 1. KONT-MODUS (60-FPS Glow-Loop ohne React-DOM-Konflikt)
  useEffect(() => {
    const resetGlow = () => {
      if (glowRef.current) {
        glowRef.current.style.opacity = '0';
        glowRef.current.style.transform = 'scale(1)';
        glowRef.current.style.boxShadow = 'none';
      }
      hideBadge();
      setIsBreathCue(false);
    };

    if (!state.airwayEstablished || state.cprMode !== 'continuous' || !state.isCompressing) {
      resetGlow();
      return;
    }

    const intervalMs = state.isPediatric ? 2400 : 6000;
    const fillDuration = intervalMs - 1000;
    let cycleStart = Date.now() - fillDuration;
    let rafId;
    let hasBreathed = false;
    let lastSecs = -1;

    const loop = () => {
      if (!glowRef.current) return;
      const now = Date.now();
      const elapsed = now - cycleStart;
      if (elapsed >= intervalMs) {
        cycleStart = now;
        hasBreathed = false;
        setIsBreathCue(false);
      }
      const timeInCycle = now - cycleStart;
      glowRef.current.style.transitionDuration = '0ms';

      if (timeInCycle < fillDuration) {
        const progress = timeInCycle / fillDuration;
        glowRef.current.style.backgroundColor = '#67e8f9';
        glowRef.current.style.opacity = (0.1 + 0.55 * progress).toString();
        glowRef.current.style.transform = `scale(${1.0 + 0.05 * progress})`;
        glowRef.current.style.boxShadow = 'none';

        const remainingSecs = Math.ceil((fillDuration - timeInCycle) / 1000);
        if (remainingSecs !== lastSecs) {
          lastSecs = remainingSecs;
          showBadge(remainingSecs, false);
        }
      } else {
        if (!hasBreathed) {
          playBreathSound(state.isMuted);
          if (navigator.vibrate) navigator.vibrate(30);
          hasBreathed = true;
          lastSecs = -1;
          hideBadge();
          setIsBreathCue(true);
        }
        glowRef.current.style.backgroundColor = '#06b6d4';
        glowRef.current.style.opacity = '1';
        glowRef.current.style.transform = 'scale(1.12)';
        glowRef.current.style.boxShadow = '0 0 25px rgba(6,182,212,0.6)';
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(rafId); resetGlow(); };
  }, [state.airwayEstablished, state.cprMode, state.isCompressing, state.isPediatric, state.isMuted]);

  // 2. 30:2 / 15:2 VORWARNUNG
  useEffect(() => {
    if (!state.airwayEstablished || state.cprMode === 'continuous') {
      if (!state.airwayEstablished) hideBadge();
      return;
    }
    const limit = state.isPediatric ? 15 : 30;
    const remaining = limit - state.compressionCount;

    if (state.isCompressing && !state.isVentilationPhase && remaining > 0 && remaining <= 5) {
      showBadge(remaining, true);
      if (remaining <= 3 && navigator.vibrate) navigator.vibrate(20);
    } else if (!state.isVentilationPhase) {
      hideBadge();
    }
  }, [state.compressionCount, state.cprMode, state.isCompressing, state.isVentilationPhase, state.isPediatric, state.airwayEstablished]);

  // 3. 30:2 / 15:2 DOPPELFLASH
  useEffect(() => {
    if (!state.airwayEstablished || state.cprMode === 'continuous' || !state.isVentilationPhase) return;
    hideBadge();
    if (glowRef.current) glowRef.current.style.transitionDuration = '300ms';

    const triggerFlash = () => {
      if (navigator.vibrate) navigator.vibrate(30);
      setIsBreathCue(true);
      if (glowRef.current) {
        glowRef.current.style.backgroundColor = '#06b6d4';
        glowRef.current.style.opacity = '1';
        glowRef.current.style.transform = 'scale(1.12)';
        glowRef.current.style.boxShadow = '0 0 30px rgba(6,182,212,0.6)';
      }
    };
    const resetFlash = () => {
      if (glowRef.current) {
        glowRef.current.style.transform = 'scale(1)';
        glowRef.current.style.boxShadow = '0 0 10px rgba(6,182,212,0.3)';
      }
    };
    const endVent = () => {
      setIsBreathCue(false);
      if (glowRef.current) {
        glowRef.current.style.opacity = '0';
        glowRef.current.style.transform = 'scale(1)';
        glowRef.current.style.boxShadow = 'none';
      }
    };

    triggerFlash();
    const t1 = setTimeout(resetFlash, 1000);
    const t2 = setTimeout(triggerFlash, 1500);
    const t3 = setTimeout(endVent, 2500);

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      endVent();
    };
  }, [state.isVentilationPhase, state.cprMode, state.airwayEstablished]);

  return { glowRef, badgeRef, isBreathCue, handleClick, btnClass, icon, labelTop, labelBottom, isPill, staticBadge, iconClass, textClass };
}
