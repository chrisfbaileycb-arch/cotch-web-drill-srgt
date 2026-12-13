import React, { useId } from 'react';
import type { CustomAgentSpecialty } from '@/lib/membership';
import { isSafeCustomAvatarDataUrl } from '@/lib/ownerMode';
import {
  CoachCharacterIllustration,
  resolveAvatarPresetKey,
  type AvatarPresetKey,
} from './CoachCharacterSvgs';

export type { AvatarPresetKey };
export { AVATAR_PRESETS, resolveAvatarPresetKey } from './CoachCharacterSvgs';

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
  core: {
    callsign: 'CORE-01 // MENTOR',
    archetypeLabel: 'Athletic Techwear Mentor & Composure',
    cadenceLabel: '140 WPM · Balanced & Direct',
    vocalStyle: 'Warm, grounded, high-conviction leadership',
    primaryColor: '#F59E0B',
    secondaryColor: '#FBBF24',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(245, 158, 11, 0.22) 0%, rgba(22, 19, 15, 0.96) 55%, rgba(11, 11, 13, 1) 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.5)',
    vibrationPreview: '[240 · 100 · 240 · 100 · 240 ms]',
  },
  drift: {
    callsign: 'DRIFT-02 // DONKEY COACH',
    archetypeLabel: 'Zero-Excuse Schedule Enforcer',
    cadenceLabel: '152 WPM · Stubborn & Locked-In',
    vocalStyle: 'Blunt, immovable, refuses procrastination',
    primaryColor: '#F59E0B',
    secondaryColor: '#FF9900',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(245, 158, 11, 0.26) 0%, rgba(24, 20, 17, 0.96) 55%, rgba(11, 11, 13, 1) 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.55)',
    vibrationPreview: '[320 · 90 · 320 · 90 · 420 ms]',
  },
  zen: {
    callsign: 'DRIFT-02 // DONKEY COACH',
    archetypeLabel: 'Zero-Excuse Schedule Enforcer',
    cadenceLabel: '152 WPM · Stubborn & Locked-In',
    vocalStyle: 'Blunt, immovable, refuses procrastination',
    primaryColor: '#F59E0B',
    secondaryColor: '#FF9900',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(245, 158, 11, 0.26) 0%, rgba(24, 20, 17, 0.96) 55%, rgba(11, 11, 13, 1) 100%)',
    borderGlow: 'rgba(245, 158, 11, 0.55)',
    vibrationPreview: '[320 · 90 · 320 · 90 · 420 ms]',
  },
  drill: {
    callsign: 'IRON-03 // ALLIGATOR COACH',
    archetypeLabel: 'Level 4–5 High-Discipline Commander',
    cadenceLabel: '165 WPM · High-Pressure Command',
    vocalStyle: 'Intense, clipped, zero-tolerance accountability',
    primaryColor: '#EF4444',
    secondaryColor: '#F59E0B',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(239, 68, 68, 0.22) 0%, rgba(20, 22, 18, 0.96) 55%, rgba(11, 11, 13, 1) 100%)',
    borderGlow: 'rgba(239, 68, 68, 0.5)',
    vibrationPreview: '[450 · 80 · 450 · 80 · 650 ms]',
  },
  builder: {
    callsign: 'BLD-04 // FURRY MENTOR',
    archetypeLabel: 'Creative Sprints & Deep-Work Output',
    cadenceLabel: '150 WPM · Sharp & Ship-Focused',
    vocalStyle: 'Energetic, scope-cutting, artifact-oriented',
    primaryColor: '#8B5CF6',
    secondaryColor: '#F59E0B',
    surfaceGradient:
      'radial-gradient(120% 120% at 15% 10%, rgba(139, 92, 246, 0.24) 0%, rgba(20, 18, 26, 0.96) 55%, rgba(11, 11, 13, 1) 100%)',
    borderGlow: 'rgba(139, 92, 246, 0.5)',
    vibrationPreview: '[320 · 90 · 320 · 90 · 420 ms]',
  },
};

export function getCoachVisualIdentity(
  personaId: string | undefined | null,
  accentColor = '#F59E0B',
  specialty?: CustomAgentSpecialty | string,
  slotIndex?: number
): CoachVisualIdentity {
  const safeId = typeof personaId === 'string' && personaId.trim() ? personaId.trim() : 'core';
  if (COACH_VISUAL_IDENTITIES[safeId]) {
    return COACH_VISUAL_IDENTITIES[safeId];
  }

  const slotLabel = slotIndex ? `0${slotIndex}` : safeId.replace(/\D/g, '') || '01';
  const specUpper = (specialty || 'CUSTOM').split(' ')[0].toUpperCase();

  return {
    callsign: `AGT-${slotLabel} // ${specUpper}`,
    archetypeLabel: specialty || 'Custom Accountability Agent',
    cadenceLabel: 'Custom Protocol · Adaptive Cadence',
    vocalStyle: 'Bespoke user-engineered accountability rules',
    primaryColor: accentColor,
    secondaryColor: '#F59E0B',
    surfaceGradient: `radial-gradient(120% 120% at 15% 10%, ${accentColor}30 0%, rgba(20, 20, 23, 0.96) 58%, rgba(11, 11, 13, 1) 100%)`,
    borderGlow: `${accentColor}73`,
    vibrationPreview: '[320 · 90 · 320 · 90 · 420 ms]',
  };
}

interface CoachAvatarProps {
  personaId: string;
  avatarPreset?: string;
  customAvatarUrl?: string | null;
  specialty?: CustomAgentSpecialty | string;
  accentColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'stage';
  variant?: 'circle' | 'card';
  active?: boolean;
  speaking?: boolean;
  interactive?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CoachAvatarProps['size']>, string> = {
  sm: 'w-9 h-9',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
  xl: 'w-24 h-24',
  stage: 'w-32 h-32 sm:w-36 sm:h-36',
};

/**
 * Muse-style interactive 3D-shaded coach avatar viewport featuring:
 * - Layered 3D SVG character illustration or safe custom uploaded portrait
 * - Warm amber (#F59E0B) rim lighting around silhouette & frame
 * - Subtle CSS idle breathing + interactive 3D hover tilt
 * - Dynamic active voice-waveform pulse ring during audio briefings & Pocket Buzz
 */
export const CoachAvatar: React.FC<CoachAvatarProps> = ({
  personaId,
  avatarPreset,
  customAvatarUrl,
  specialty,
  accentColor,
  size = 'md',
  variant = 'circle',
  active = false,
  speaking = false,
  interactive = true,
  className = '',
}) => {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const identity = getCoachVisualIdentity(personaId, accentColor, specialty);
  const rimColor = '#F59E0B';
  const activeColor = accentColor || identity.primaryColor;
  const presetKey: AvatarPresetKey = resolveAvatarPresetKey(personaId, avatarPreset, specialty);
  const hasValidCustomImage = isSafeCustomAvatarDataUrl(customAvatarUrl);

  const shapeClass = variant === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const showInteractiveMotion = interactive && size !== 'sm';

  return (
    <div
      className={`coach-avatar-viewport group relative inline-flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
      data-avatar-preset={hasValidCustomImage ? 'custom' : presetKey}
      data-speaking={speaking ? 'true' : 'false'}
    >
      {/* Dynamic Active Voice-Waveform Ring (pulses during live audio or Pocket Buzz) */}
      {speaking && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-1.5 ${shapeClass} coach-voice-ring`}
            style={{
              border: `2px solid ${rimColor}`,
              boxShadow: `0 0 22px ${rimColor}88`,
            }}
          />
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2.5 w-[calc(100%+20px)] h-[calc(100%+20px)] coach-waveform-orbit"
          >
            <circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke={rimColor}
              strokeWidth="2"
              strokeDasharray="6 5 14 5 4 6"
              strokeLinecap="round"
              strokeOpacity="0.9"
            />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={activeColor}
              strokeWidth="1.5"
              strokeDasharray="10 8 4 8"
              strokeLinecap="round"
              strokeOpacity="0.7"
            />
          </svg>
        </>
      )}

      {/* Subtle Warm Amber Rim Halo */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[2px] ${shapeClass} transition-opacity duration-300 ${
          active || speaking ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
        }`}
        style={{
          background: `conic-gradient(from 210deg at 50% 50%, ${rimColor}CC 0deg, ${activeColor}66 120deg, rgba(245,158,11,0.18) 220deg, ${rimColor}E6 360deg)`,
        }}
      />

      {/* Interactive 3D Viewport Frame */}
      <div
        className={`relative w-full h-full overflow-hidden bg-[#141417] ${shapeClass} ${
          showInteractiveMotion ? 'coach-avatar-tilt' : ''
        }`}
        style={{
          border: `1.5px solid ${speaking ? '#FBBF24' : active ? `${rimColor}CC` : `${rimColor}70`}`,
          boxShadow: speaking
            ? `0 0 28px ${rimColor}66, inset 0 0 18px ${rimColor}45`
            : active
            ? `0 10px 26px -8px ${rimColor}55, inset 0 0 14px ${rimColor}28`
            : `inset 0 0 12px ${rimColor}22`,
        }}
      >
        <div className={`w-full h-full ${showInteractiveMotion ? 'coach-idle-breathe' : ''}`}>
          {hasValidCustomImage ? (
            <img
              src={customAvatarUrl as string}
              alt="Custom coach portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <CoachCharacterIllustration preset={presetKey} uid={reactId} />
          )}
        </div>

        {/* Amber Rim Vignette & Specular Glass Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: `inset 0 0 14px rgba(245, 158, 11, 0.35), inset 0 1px 0 rgba(254, 243, 199, 0.35)`,
          }}
        />
      </div>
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
