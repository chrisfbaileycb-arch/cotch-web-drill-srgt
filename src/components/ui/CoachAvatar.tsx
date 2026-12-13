import React from 'react';
import type { CustomAgentSpecialty } from '@/lib/membership';

export interface CoachVisualIdentity {
  callsign: string;
  archetypeLabel: string;
  cadenceLabel: string;
  vocalStyle: string;
  primaryColor: string;
  secondaryColor: string;
  surfaceGradient: string;
  borderGlow: string;
  vibrationPreview: string;
}

export const COACH_VISUAL_IDENTITIES: Record<string, CoachVisualIdentity> = {
  drill: {
    callsign: 'SGT-01 // TACTICAL',
    archetypeLabel: 'Military Precision & Zero Drift',
    cadenceLabel: '165 WPM · High-Pressure Command',
    vocalStyle: 'Clipped, urgent, zero-excuse accountability',
    primaryColor: '#EF4444',
    secondaryColor: '#F97316',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(239, 68, 68, 0.22) 0%, rgba(24, 14, 18, 0.96) 55%, rgba(12, 12, 20, 1) 100%)',
    borderGlow: 'rgba(239, 68, 68, 0.45)',
    vibrationPreview: '[450 · 80 · 450 · 80 · 650 ms]',
  },
  core: {
    callsign: 'CORE-02 // MENTOR',
    archetypeLabel: 'Championship Rhythm & Composure',
    cadenceLabel: '140 WPM · Balanced & Direct',
    vocalStyle: 'Warm, grounded, high-conviction leadership',
    primaryColor: '#F59E0B',
    secondaryColor: '#FBBF24',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(245, 158, 11, 0.22) 0%, rgba(24, 20, 14, 0.96) 55%, rgba(12, 12, 20, 1) 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.45)',
    vibrationPreview: '[240 · 100 · 240 · 100 · 240 ms]',
  },
  builder: {
    callsign: 'BLD-03 // SYSTEMS',
    archetypeLabel: 'Engineering Velocity & Output',
    cadenceLabel: '150 WPM · Analytical & Ship-Focused',
    vocalStyle: 'Structured, scope-cutting, artifact-oriented',
    primaryColor: '#8B5CF6',
    secondaryColor: '#06B6D4',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(139, 92, 246, 0.24) 0%, rgba(18, 15, 28, 0.96) 55%, rgba(12, 12, 20, 1) 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.45)',
    vibrationPreview: '[320 · 90 · 320 · 90 · 420 ms]',
  },
  zen: {
    callsign: 'ZEN-04 // CLARITY',
    archetypeLabel: 'Deep Focus & Intentional Stillness',
    cadenceLabel: '115 WPM · Unhurried & Mindful',
    vocalStyle: 'Calm, spacious, single-task presence',
    primaryColor: '#10B981',
    secondaryColor: '#34D399',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(16, 185, 129, 0.22) 0%, rgba(13, 24, 20, 0.96) 55%, rgba(12, 12, 20, 1) 100%)',
    borderGlow: 'rgba(16, 185, 129, 0.45)',
    vibrationPreview: '[180 · 90 · 180 ms]',
  },
};

export function getCoachVisualIdentity(
  personaId: string,
  accentColor = '#F59E0B',
  specialty?: CustomAgentSpecialty | string,
  slotIndex?: number
): CoachVisualIdentity {
  if (COACH_VISUAL_IDENTITIES[personaId]) {
    return COACH_VISUAL_IDENTITIES[personaId];
  }

  const slotLabel = slotIndex ? `0${slotIndex}` : personaId.replace(/\D/g, '') || '01';
  const specUpper = (specialty || 'CUSTOM').split(' ')[0].toUpperCase();

  return {
    callsign: `AGT-${slotLabel} // ${specUpper}`,
    archetypeLabel: specialty || 'Custom Accountability Agent',
    cadenceLabel: 'Custom Protocol · Adaptive Cadence',
    vocalStyle: 'Bespoke user-engineered accountability rules',
    primaryColor: accentColor,
    secondaryColor: accentColor,
    surfaceGradient: `radial-gradient(120% 120% at 15% 10%, ${accentColor}33 0%, rgba(18, 18, 28, 0.96) 58%, rgba(12, 12, 20, 1) 100%)`,
    borderGlow: `${accentColor}73`,
    vibrationPreview: '[320 · 90 · 320 · 90 · 420 ms]',
  };
}

interface CoachAvatarProps {
  personaId: string;
  specialty?: CustomAgentSpecialty | string;
  accentColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  active?: boolean;
  speaking?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CoachAvatarProps['size']>, string> = {
  sm: 'w-9 h-9 rounded-xl',
  md: 'w-12 h-12 rounded-2xl',
  lg: 'w-16 h-16 rounded-2xl',
  xl: 'w-20 h-20 rounded-3xl',
};

/**
 * Bespoke vector portrait crest for each individual coach persona and custom agent specialty.
 */
export const CoachAvatar: React.FC<CoachAvatarProps> = ({
  personaId,
  specialty,
  accentColor,
  size = 'md',
  active = false,
  speaking = false,
  className = '',
}) => {
  const identity = getCoachVisualIdentity(personaId, accentColor, specialty);
  const color = accentColor || identity.primaryColor;

  const renderCrestSvg = () => {
    // 1. DRILL SERGEANT: Tactical Angular Command Visor + Radar Reticle + Chevron Rank
    if (personaId === 'drill') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <circle cx="32" cy="32" r="27" stroke={color} strokeOpacity="0.25" strokeWidth="1.2" strokeDasharray="4 3" />
          <path d="M32 6L52 16V33C52 46 43.2 54.5 32 58C20.8 54.5 12 46 12 33V16L32 6Z" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" />
          {/* Tactical Visor */}
          <path d="M18 24H46L42 32H22L18 24Z" fill={color} fillOpacity="0.85" />
          <path d="M25 27H39" stroke="#0c0c14" strokeWidth="2" strokeLinecap="round" />
          {/* Command Chevrons */}
          <path d="M23 39L32 34L41 39" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 45L32 40L41 45" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="32" cy="15" r="2" fill={color} />
        </svg>
      );
    }

    // 2. COACH CORE: Championship Chronometer Crown + Precision Compass Star
    if (personaId === 'core') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <circle cx="32" cy="32" r="26" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="2" />
          <circle cx="32" cy="32" r="20" stroke={color} strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="2 3" />
          {/* Crown / Torch Pillar */}
          <path d="M20 42L17 24L26 30L32 18L38 30L47 24L44 42H20Z" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M21 47H43" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="18" r="2.2" fill={color} />
          <circle cx="17" cy="24" r="1.8" fill={color} />
          <circle cx="47" cy="24" r="1.8" fill={color} />
        </svg>
      );
    }

    // 3. BUILDER: Isometric Systems Architecture Cube + Circuit Nodes
    if (personaId === 'builder') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <rect x="8" y="8" width="48" height="48" rx="12" stroke={color} strokeOpacity="0.25" strokeWidth="1.2" />
          {/* Isometric Hexagon Cube */}
          <path d="M32 11L50 21.5V42.5L32 53L14 42.5V21.5L32 11Z" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 21.5L32 32L50 21.5" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 32V53" stroke={color} strokeWidth="2" strokeLinecap="round" />
          {/* Inner Core Node */}
          <circle cx="32" cy="32" r="4" fill={color} />
          <circle cx="32" cy="11" r="2.2" fill={color} />
          <circle cx="50" cy="21.5" r="2.2" fill={color} />
          <circle cx="14" cy="21.5" r="2.2" fill={color} />
        </svg>
      );
    }

    // 4. ZEN GUIDE: Harmonic Enso Circle + Balanced Lotus / Horizon Wave
    if (personaId === 'zen') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          {/* Open Enso Brush Ring */}
          <path
            d="M49 19C45 13 38.8 10 32 10C19.8 10 10 19.8 10 32C10 44.2 19.8 54 32 54C43.2 54 52.4 45.6 53.8 34.8"
            stroke={color}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="14" fill={color} fillOpacity="0.12" stroke={color} strokeOpacity="0.4" strokeWidth="1.4" />
          {/* Center Lotus Geometry */}
          <path d="M32 19C35.5 24.5 36.5 30 32 37C27.5 30 28.5 24.5 32 19Z" fill={color} fillOpacity="0.7" />
          <path d="M21 37C25 36 28.5 36.2 32 37C35.5 36.2 39 36 43 37" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 42H40" stroke={color} strokeOpacity="0.7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }

    // 5. CUSTOM AGENT SPECIALTIES
    if (specialty === 'Workout & Fitness') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <circle cx="32" cy="32" r="26" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1.8" />
          {/* Precision Barbell & Biometric Pulse */}
          <path d="M13 24V40M18 20V44M46 20V44M51 24V40" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M18 32H25L28.5 24L35 40L38.5 32H46" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }

    if (specialty === 'Goal Setting & Strategy') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <circle cx="32" cy="32" r="25" stroke={color} strokeWidth="1.8" strokeOpacity="0.4" />
          <circle cx="32" cy="32" r="16" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" />
          {/* North Star Compass */}
          <path d="M32 10L36.5 27.5L54 32L36.5 36.5L32 54L27.5 36.5L10 32L27.5 27.5L32 10Z" fill={color} fillOpacity="0.28" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="3.5" fill={color} />
        </svg>
      );
    }

    if (specialty === 'Deep Work & Output') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <polygon points="32,9 53,21 53,43 32,55 11,43 11,21" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" />
          <path d="M35 16L22 34H33L29 48L42 30H31L35 16Z" fill={color} fillOpacity="0.8" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    }

    if (specialty === 'Nutrition & Recovery') {
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
          <circle cx="32" cy="32" r="25" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1.8" />
          <path d="M32 14C42 18 46 28 42 39C38 48 26 48 22 39C18 28 22 18 32 14Z" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="2.2" />
          <path d="M32 22V44" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M32 31L39 26M32 36L25 31" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }

    // Default Custom Agent Forge Crest
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" fill="none">
        <rect x="10" y="10" width="44" height="44" rx="12" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" />
        <circle cx="32" cy="28" r="8" stroke={color} strokeWidth="2.2" />
        <path d="M20 46C22.5 40.5 26.8 38 32 38C37.2 38 41.5 40.5 44 46" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="32" cy="28" r="2.5" fill={color} />
      </svg>
    );
  };

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 overflow-hidden select-none transition-transform duration-300 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${color}2e 0%, #0d0d16 78%)`,
        border: `1.5px solid ${active ? color : `${color}66`}`,
        boxShadow: active ? `0 0 24px ${color}40, inset 0 0 12px ${color}25` : `inset 0 0 10px ${color}18`,
      }}
    >
      {/* Corner tactical micro-ticks */}
      <span
        className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l pointer-events-none"
        style={{ borderColor: `${color}88` }}
      />
      <span
        className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r pointer-events-none"
        style={{ borderColor: `${color}88` }}
      />

      {renderCrestSvg()}

      {/* Live Speaking Indicator Dot */}
      {speaking && (
        <span
          className="absolute bottom-1 left-1 w-2 h-2 rounded-full animate-ping"
          style={{ backgroundColor: color }}
        />
      )}
    </div>
  );
};

/**
 * Animated or static vocal waveform bar meter tailored to each coach's color & cadence.
 */
export const CoachWaveformMeter: React.FC<{
  color: string;
  active?: boolean;
  bars?: number;
}> = ({ color, active = false, bars = 12 }) => {
  const heights = [35, 65, 90, 50, 80, 100, 60, 85, 45, 75, 95, 55, 70, 40];
  return (
    <div className="flex items-center gap-0.5 h-4" aria-hidden="true">
      {Array.from({ length: bars }).map((_, idx) => {
        const h = heights[idx % heights.length];
        return (
          <span
            key={idx}
            className={`w-0.5 rounded-full transition-all duration-300 ${
              active ? 'animate-pulse' : ''
            }`}
            style={{
              height: active ? `${h}%` : `${Math.max(25, Math.round(h * 0.45))}%`,
              backgroundColor: color,
              opacity: active ? 0.95 : 0.45,
              animationDelay: `${idx * 70}ms`,
            }}
          />
        );
      })}
    </div>
  );
};
