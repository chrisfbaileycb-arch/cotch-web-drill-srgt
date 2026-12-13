import React from 'react';

export type AvatarPresetKey = 'core' | 'drift' | 'drill' | 'builder';

export interface AvatarPresetMeta {
  key: AvatarPresetKey;
  label: string;
  subtitle: string;
  accentColor: string;
}

export const AVATAR_PRESETS: AvatarPresetMeta[] = [
  {
    key: 'core',
    label: 'Coach Core',
    subtitle: 'Athletic Techwear Mentor',
    accentColor: '#F59E0B',
  },
  {
    key: 'drift',
    label: 'Drift Breaker',
    subtitle: 'The Donkey · Zero Excuses',
    accentColor: '#F59E0B',
  },
  {
    key: 'drill',
    label: 'Iron Rule',
    subtitle: 'The Alligator · L4–5 Discipline',
    accentColor: '#EF4444',
  },
  {
    key: 'builder',
    label: 'Builder',
    subtitle: 'Furry Mentor · Deep Work',
    accentColor: '#8B5CF6',
  },
];

export function resolveAvatarPresetKey(
  personaId: string,
  avatarPreset?: string,
  specialty?: string
): AvatarPresetKey {
  if (
    avatarPreset === 'core' ||
    avatarPreset === 'drift' ||
    avatarPreset === 'drill' ||
    avatarPreset === 'builder'
  ) {
    return avatarPreset;
  }
  if (personaId === 'core') return 'core';
  if (personaId === 'drift' || personaId === 'zen') return 'drift';
  if (personaId === 'drill') return 'drill';
  if (personaId === 'builder') return 'builder';

  // Sensible preset defaults for custom slots based on specialty
  if (specialty === 'Workout & Fitness') return 'drill';
  if (specialty === 'Deep Work & Output') return 'builder';
  if (specialty === 'Goal Setting & Strategy') return 'core';
  if (specialty === 'Nutrition & Recovery') return 'drift';
  return 'drift';
}

interface CharacterSvgProps {
  uid: string;
}

/**
 * 1. COACH CORE — Crisp, approachable 3D mentor in dark athletic techwear,
 *    amber chest badge, and sleek comms headset with warm #F59E0B rim lighting.
 */
const CoachCoreSvg: React.FC<CharacterSvgProps> = ({ uid }) => (
  <svg viewBox="0 0 160 160" className="w-full h-full block" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id={`core-bg-${uid}`} cx="50%" cy="42%" r="60%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
        <stop offset="55%" stopColor="#1B1A22" stopOpacity="0.96" />
        <stop offset="100%" stopColor="#0B0B0D" />
      </radialGradient>
      <radialGradient id={`core-skin-${uid}`} cx="42%" cy="35%" r="62%">
        <stop offset="0%" stopColor="#F6C8A0" />
        <stop offset="55%" stopColor="#D6996E" />
        <stop offset="100%" stopColor="#8E593A" />
      </radialGradient>
      <linearGradient id={`core-hair-${uid}`} x1="25%" y1="10%" x2="80%" y2="95%">
        <stop offset="0%" stopColor="#464A5B" />
        <stop offset="45%" stopColor="#232530" />
        <stop offset="100%" stopColor="#101118" />
      </linearGradient>
      <linearGradient id={`core-jacket-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#353846" />
        <stop offset="50%" stopColor="#1C1E26" />
        <stop offset="100%" stopColor="#0E0F14" />
      </linearGradient>
      <linearGradient id={`core-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" stopOpacity="0.35" />
      </linearGradient>
    </defs>

    {/* Ambient Studio Backdrop + Warm Amber Halo */}
    <rect width="160" height="160" fill={`url(#core-bg-${uid})`} />
    <circle cx="80" cy="78" r="56" stroke="#F59E0B" strokeOpacity="0.28" strokeWidth="1.2" />
    <circle cx="80" cy="78" r="64" stroke="#F59E0B" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="4 6" />
    <ellipse cx="80" cy="148" rx="56" ry="14" fill="#000000" fillOpacity="0.45" />

    <g>
      {/* Athletic Techwear Torso & Collar */}
      <path
        d="M24 162 C27 124, 46 108, 80 108 C114 108, 133 124, 136 162 Z"
        fill={`url(#core-jacket-${uid})`}
        stroke={`url(#core-rim-${uid})`}
        strokeWidth="1.8"
      />
      {/* Sculpted Shoulder Panels & Amber Piping */}
      <path d="M40 120 C54 114, 65 113, 76 116 L68 160 L30 160 Z" fill="#2A2D39" fillOpacity="0.6" />
      <path d="M120 120 C106 114, 95 113, 84 116 L92 160 L130 160 Z" fill="#14161D" fillOpacity="0.7" />
      <path d="M46 117 Q56 135 55 160" stroke="#F59E0B" strokeWidth="2" strokeOpacity="0.85" strokeLinecap="round" />
      <path d="M114 117 Q104 135 105 160" stroke="#F59E0B" strokeWidth="2" strokeOpacity="0.65" strokeLinecap="round" />

      {/* High Techwear Collar & Center Zipper */}
      <path
        d="M60 105 L80 124 L100 105 L106 116 L80 133 L54 116 Z"
        fill="#161820"
        stroke="#F59E0B"
        strokeWidth="1.4"
        strokeOpacity="0.8"
      />
      <line x1="80" y1="125" x2="80" y2="160" stroke="#F59E0B" strokeWidth="2" strokeOpacity="0.75" />
      <rect x="78" y="127" width="4" height="7" rx="1.5" fill="#FBBF24" />

      {/* Amber HeyCoach Chest Badge */}
      <g transform="translate(94, 128)">
        <rect width="16" height="16" rx="4" fill="#F59E0B" />
        <rect x="0.8" y="0.8" width="14.4" height="14.4" rx="3.2" stroke="#FEF3C7" strokeOpacity="0.55" strokeWidth="1" />
        <path d="M4.5 4.2 V11.8 M11.5 4.2 V11.8 M4.5 8 H11.5" stroke="#0B0B0D" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Neck with 3D Shading */}
      <path d="M68 92 L68 112 Q80 119 92 112 L92 92 Z" fill={`url(#core-skin-${uid})`} />
      <path d="M68 96 Q80 105 92 96 L92 103 Q80 110 68 103 Z" fill="#6B3D24" fillOpacity="0.45" />

      {/* Ears */}
      <ellipse cx="48" cy="67" rx="5.5" ry="9" fill="#C78A61" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="1" />
      <ellipse cx="112" cy="67" rx="5.5" ry="9" fill="#A96E49" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1" />

      {/* 3D Sculpted Head */}
      <path
        d="M50 56 C50 32, 110 32, 110 56 C110 78, 102 96, 80 100 C58 96, 50 78, 50 56 Z"
        fill={`url(#core-skin-${uid})`}
        stroke={`url(#core-rim-${uid})`}
        strokeWidth="1.5"
      />
      {/* Specular Forehead & Cheek Highlights */}
      <ellipse cx="70" cy="48" rx="14" ry="7" fill="#FFF3E4" fillOpacity="0.24" />
      <ellipse cx="64" cy="72" rx="7" ry="4" fill="#FFE8D0" fillOpacity="0.18" />

      {/* Styled Athletic Hair with 3D Depth */}
      <path
        d="M48 56 C46 31, 63 19, 82 20 C102 21, 114 34, 112 56 C108 45, 101 38, 90 36 C77 34, 65 40, 56 44 C51 47, 50 52, 48 56 Z"
        fill={`url(#core-hair-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <path d="M63 26 Q80 22 96 29" stroke="#8C93AD" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />

      {/* Expressive Confident Eyebrows */}
      <path d="M59 56 Q67 52 74 55" stroke="#1C1D24" strokeWidth="3" strokeLinecap="round" />
      <path d="M86 55 Q93 52 101 56" stroke="#1C1D24" strokeWidth="3" strokeLinecap="round" />

      {/* Eyes with Specular Catchlights */}
      <ellipse cx="67" cy="64" rx="5.5" ry="4.2" fill="#FFFFFF" />
      <circle cx="67.5" cy="64" r="3" fill="#2A1F18" />
      <circle cx="66.2" cy="62.7" r="1.2" fill="#FFFFFF" />

      <ellipse cx="93" cy="64" rx="5.5" ry="4.2" fill="#FFFFFF" />
      <circle cx="92.5" cy="64" r="3" fill="#2A1F18" />
      <circle cx="91.2" cy="62.7" r="1.2" fill="#FFFFFF" />

      {/* Sculpted Nose & Confident Warm Mentor Smile */}
      <path d="M80 63 L78 74 Q80 76 83 74" stroke="#9A6040" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M69 83 Q80 90 91 83" stroke="#5A2F1C" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M72 84 Q80 88.5 88 84" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.9" />

      {/* Sleek Comms Headset & Boom Mic */}
      <path d="M48 56 C48 27, 112 27, 112 56" stroke="#1F222C" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M51 54 C51 30, 109 30, 109 54" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round" />
      <rect x="106" y="57" width="10" height="19" rx="5" fill="#181A22" stroke="#F59E0B" strokeWidth="1.4" />
      <circle cx="111" cy="66.5" r="2.5" fill="#F59E0B" />
      <path d="M111 74 C109 86, 98 90, 88 89" stroke="#181A22" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="86" cy="89" rx="4" ry="2.6" fill="#272A36" stroke="#F59E0B" strokeWidth="1" />
      <circle cx="84.8" cy="89" r="1" fill="#FBBF24" />
    </g>
  </svg>
);

/**
 * 2. DRIFT BREAKER (THE DONKEY) — Stubborn, no-nonsense 3D grey donkey coach
 *    in dark hoodie with amber trim, smartwatch, crossed arms & comms headset.
 */
const DriftBreakerDonkeySvg: React.FC<CharacterSvgProps> = ({ uid }) => (
  <svg viewBox="0 0 160 160" className="w-full h-full block" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id={`dnk-bg-${uid}`} cx="50%" cy="46%" r="60%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.38" />
        <stop offset="52%" stopColor="#1D1A18" stopOpacity="0.96" />
        <stop offset="100%" stopColor="#0B0B0D" />
      </radialGradient>
      <radialGradient id={`dnk-fur-${uid}`} cx="40%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#A69D95" />
        <stop offset="52%" stopColor="#726A64" />
        <stop offset="100%" stopColor="#3B3633" />
      </radialGradient>
      <radialGradient id={`dnk-muzzle-${uid}`} cx="42%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#F3EEE8" />
        <stop offset="60%" stopColor="#CEC6BC" />
        <stop offset="100%" stopColor="#898179" />
      </radialGradient>
      <linearGradient id={`dnk-hoodie-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#343742" />
        <stop offset="52%" stopColor="#1E2027" />
        <stop offset="100%" stopColor="#0F1015" />
      </linearGradient>
    </defs>

    {/* Warm Amber Studio Halo */}
    <rect width="160" height="160" fill={`url(#dnk-bg-${uid})`} />
    <circle cx="80" cy="84" r="56" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1.5" />
    <ellipse cx="80" cy="148" rx="58" ry="14" fill="#000000" fillOpacity="0.48" />

    <g>
      {/* Iconic Tall Sculpted Donkey Ears */}
      <g>
        {/* Left Ear */}
        <path
          d="M66 44 C56 26, 48 10, 56 6 C64 4, 73 20, 76 38 Z"
          fill={`url(#dnk-fur-${uid})`}
          stroke="#F59E0B"
          strokeOpacity="0.7"
          strokeWidth="1.4"
        />
        <path d="M65 37 C59 25, 55 15, 58 12 C62 11, 67 22, 70 35 Z" fill="#C9BEB5" fillOpacity="0.7" />
        {/* Right Ear */}
        <path
          d="M94 44 C104 26, 112 10, 104 6 C96 4, 87 20, 84 38 Z"
          fill={`url(#dnk-fur-${uid})`}
          stroke="#F59E0B"
          strokeOpacity="0.8"
          strokeWidth="1.4"
        />
        <path d="M95 37 C101 25, 105 15, 102 12 C98 11, 93 22, 90 35 Z" fill="#B5A9A0" fillOpacity="0.65" />
      </g>

      {/* Dark Athletic Hoodie with Amber Piping & Crossed Arms */}
      <path
        d="M22 162 C25 123, 44 107, 80 107 C116 107, 135 123, 138 162 Z"
        fill={`url(#dnk-hoodie-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.8"
        strokeWidth="1.8"
      />
      {/* Hood Collar Fold */}
      <path
        d="M46 110 C56 101, 104 101, 114 110 C105 123, 94 128, 80 128 C66 128, 55 123, 46 110 Z"
        fill="#272A33"
        stroke="#F59E0B"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      {/* Amber Shoulder Trim & Drawstrings */}
      <path d="M40 122 Q54 115 62 125" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M120 122 Q106 115 98 125" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M72 124 L70 139 M88 124 L90 139" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />

      {/* HeyCoach Amber Chest Emblem */}
      <path d="M84 132 V141 M92 132 V141 M84 136.5 H92" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />

      {/* Crossed Forearms + Smartwatch on Wrist */}
      <path
        d="M34 146 C48 136, 92 135, 118 144 C124 146, 122 158, 112 160 L40 160 C32 158, 30 150, 34 146 Z"
        fill="#252831"
        stroke="#F59E0B"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />
      {/* Smartwatch Face with Amber Pulse */}
      <g transform="translate(56, 138) rotate(-8)">
        <rect width="15" height="12" rx="3" fill="#0B0B0D" stroke="#F59E0B" strokeWidth="1.4" />
        <path d="M3 7 L6 5 L8.5 8 L12 4" stroke="#FBBF24" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Neck & Tufted Mane Forelock */}
      <path d="M64 96 L64 118 Q80 124 96 118 L96 96 Z" fill={`url(#dnk-fur-${uid})`} />
      <path d="M72 34 L77 22 L82 31 L87 23 L89 35 Z" fill="#2A2421" />

      {/* Donkey Head Cranium */}
      <path
        d="M54 58 C54 37, 106 37, 106 58 C106 76, 100 94, 80 99 C60 94, 54 76, 54 58 Z"
        fill={`url(#dnk-fur-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />

      {/* Sculpted Velvety Light-Grey Muzzle */}
      <path
        d="M57 78 C57 67, 103 67, 103 78 C103 94, 94 105, 80 105 C66 105, 57 94, 57 78 Z"
        fill={`url(#dnk-muzzle-${uid})`}
        stroke="#E5DFD7"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      {/* Specular Nose Bridge Highlight */}
      <ellipse cx="75" cy="76" rx="11" ry="5" fill="#FFFFFF" fillOpacity="0.35" />

      {/* Nostrils & Stubborn Confident Smirk */}
      <ellipse cx="70" cy="83" rx="3.4" ry="2.2" transform="rotate(-18 70 83)" fill="#3F3835" />
      <ellipse cx="90" cy="83" rx="3.4" ry="2.2" transform="rotate(18 90 83)" fill="#3F3835" />
      <path d="M67 94 Q80 100 94 92" stroke="#3B3330" strokeWidth="2.6" strokeLinecap="round" />

      {/* Stubborn No-Nonsense Eyebrows */}
      <path d="M58 53 L74 56" stroke="#26211F" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M102 53 L86 56" stroke="#26211F" strokeWidth="3.5" strokeLinecap="round" />

      {/* Expressive 3D Eyes */}
      <ellipse cx="67" cy="61" rx="6" ry="4.5" fill="#FFFDF9" />
      <circle cx="67.5" cy="61" r="3.2" fill="#4A2E1B" />
      <circle cx="67.5" cy="61" r="1.6" fill="#120C08" />
      <circle cx="66" cy="59.6" r="1.2" fill="#FFFFFF" />

      <ellipse cx="93" cy="61" rx="6" ry="4.5" fill="#FFFDF9" />
      <circle cx="92.5" cy="61" r="3.2" fill="#4A2E1B" />
      <circle cx="92.5" cy="61" r="1.6" fill="#120C08" />
      <circle cx="91" cy="59.6" r="1.2" fill="#FFFFFF" />

      {/* Comms Headset + Boom Mic */}
      <ellipse cx="107" cy="63" rx="5.5" ry="9.5" fill="#191B22" stroke="#F59E0B" strokeWidth="1.5" />
      <circle cx="107" cy="63" r="2.4" fill="#F59E0B" />
      <path d="M107 72 C105 86, 97 92, 87 92" stroke="#181A22" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="85" cy="92" rx="4.2" ry="2.6" fill="#2A2D38" stroke="#F59E0B" strokeWidth="1" />
    </g>
  </svg>
);

/**
 * 3. IRON RULE (THE ALLIGATOR) — Intense, high-discipline 3D alligator coach
 *    in dark coaching vest with whistle, amber emblem, and warm amber rim light.
 */
const IronRuleAlligatorSvg: React.FC<CharacterSvgProps> = ({ uid }) => (
  <svg viewBox="0 0 160 160" className="w-full h-full block" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id={`gator-bg-${uid}`} cx="50%" cy="45%" r="60%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.34" />
        <stop offset="52%" stopColor="#171E18" stopOpacity="0.96" />
        <stop offset="100%" stopColor="#0B0B0D" />
      </radialGradient>
      <radialGradient id={`gator-scale-${uid}`} cx="38%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#8EB85C" />
        <stop offset="50%" stopColor="#4F7A32" />
        <stop offset="100%" stopColor="#223A18" />
      </radialGradient>
      <linearGradient id={`gator-belly-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#D7DE9C" />
        <stop offset="100%" stopColor="#899C54" />
      </linearGradient>
      <linearGradient id={`gator-vest-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#323540" />
        <stop offset="55%" stopColor="#1B1D24" />
        <stop offset="100%" stopColor="#0E0F14" />
      </linearGradient>
    </defs>

    <rect width="160" height="160" fill={`url(#gator-bg-${uid})`} />
    <circle cx="80" cy="82" r="56" stroke="#F59E0B" strokeOpacity="0.32" strokeWidth="1.4" />
    <ellipse cx="80" cy="148" rx="58" ry="14" fill="#000000" fillOpacity="0.48" />

    <g>
      {/* Muscular Scaled Shoulders */}
      <path
        d="M20 162 C22 122, 42 106, 80 106 C118 106, 138 122, 140 162 Z"
        fill={`url(#gator-scale-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.7"
        strokeWidth="1.6"
      />

      {/* Dark Coaching Vest with Amber Piping */}
      <path
        d="M42 108 L64 106 L80 120 L96 106 L118 108 L124 162 L36 162 Z"
        fill={`url(#gator-vest-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.75"
        strokeWidth="1.5"
      />
      <path d="M52 109 L56 160 M108 109 L104 160" stroke="#F59E0B" strokeWidth="2.2" strokeOpacity="0.85" />

      {/* Amber HeyCoach Vest Emblem */}
      <path d="M95 124 V134 M103 124 V134 M95 129 H103" stroke="#F59E0B" strokeWidth="2.3" strokeLinecap="round" />

      {/* Coaching Whistle on Lanyard */}
      <path d="M64 106 L80 135 L96 106" stroke="#0F1016" strokeWidth="2.4" strokeLinecap="round" />
      <g transform="translate(74, 134)">
        <rect x="0" y="0" width="12" height="15" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
        <rect x="3" y="2" width="3" height="11" rx="1.5" fill="#F8FAFC" fillOpacity="0.85" />
        <circle cx="6" cy="11" r="2.2" fill="#334155" />
      </g>

      {/* Reptilian Ridged Neck & Jaw Base */}
      <path d="M58 84 L58 112 Q80 122 102 112 L102 84 Z" fill={`url(#gator-belly-${uid})`} />
      <path d="M62 96 Q80 102 98 96 M64 104 Q80 110 96 104" stroke="#687C3B" strokeWidth="1.4" strokeOpacity="0.6" />

      {/* Dorsal Head Ridges */}
      <path
        d="M54 46 C58 29, 70 25, 80 28 C90 25, 102 29, 106 46 C113 54, 118 66, 114 78 C108 92, 92 98, 80 98 C68 98, 52 92, 46 78 C42 66, 47 54, 54 46 Z"
        fill={`url(#gator-scale-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.75"
        strokeWidth="1.5"
      />

      {/* Sculpted Alligator Snout & Determined Grin */}
      <path
        d="M47 68 C52 57, 108 57, 113 68 C116 78, 107 90, 80 91 C53 90, 44 78, 47 68 Z"
        fill={`url(#gator-scale-${uid})`}
        stroke="#A3CF6D"
        strokeOpacity="0.35"
        strokeWidth="1.1"
      />
      {/* Snout Nostrils */}
      <ellipse cx="68" cy="67" rx="3.2" ry="2" fill="#1C2E13" />
      <ellipse cx="92" cy="67" rx="3.2" ry="2" fill="#1C2E13" />

      {/* Intense Motivating Grin + Crisp Ivory Teeth */}
      <path
        d="M52 77 Q80 88 108 77 Q94 92 80 92 Q66 92 52 77 Z"
        fill="#3B1519"
        stroke="#1C2E13"
        strokeWidth="1.4"
      />
      <path d="M58 79 L61 84 L64 80 L68 85 L72 81 L76 86 L80 81 L84 86 L88 81 L92 85 L96 80 L99 84 L102 79" fill="#FFFBEB" />

      {/* Intense Brow Ridges & Golden-Amber Eyes */}
      <path d="M55 44 Q64 36 74 44" fill="#3B6123" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="1.2" />
      <path d="M86 44 Q96 36 105 44" fill="#3B6123" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="1.2" />

      <ellipse cx="65" cy="48" rx="6.2" ry="4.5" fill="#FBBF24" stroke="#1E3014" strokeWidth="1.2" />
      <ellipse cx="65.5" cy="48" rx="1.8" ry="3.8" fill="#0B0B0D" />
      <circle cx="63.8" cy="46.5" r="1.2" fill="#FFFFFF" />

      <ellipse cx="95" cy="48" rx="6.2" ry="4.5" fill="#FBBF24" stroke="#1E3014" strokeWidth="1.2" />
      <ellipse cx="94.5" cy="48" rx="1.8" ry="3.8" fill="#0B0B0D" />
      <circle cx="93.2" cy="46.5" r="1.2" fill="#FFFFFF" />

      {/* Subtle Scale Texture Highlights */}
      <circle cx="80" cy="54" r="2.2" fill="#B5DF7D" fillOpacity="0.35" />
      <circle cx="75" cy="60" r="1.8" fill="#B5DF7D" fillOpacity="0.3" />
      <circle cx="85" cy="60" r="1.8" fill="#B5DF7D" fillOpacity="0.3" />
    </g>
  </svg>
);

/**
 * 4. BUILDER (THE FURRY MENTOR) — Energetic, sharp-eyed 3D woodland fox-style
 *    mentor wearing a studio comms headset and HeyCoach amber lanyard badge.
 */
const BuilderFurryMentorSvg: React.FC<CharacterSvgProps> = ({ uid }) => (
  <svg viewBox="0 0 160 160" className="w-full h-full block" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id={`fox-bg-${uid}`} cx="50%" cy="46%" r="60%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.36" />
        <stop offset="52%" stopColor="#1D1824" stopOpacity="0.96" />
        <stop offset="100%" stopColor="#0B0B0D" />
      </radialGradient>
      <radialGradient id={`fox-fur-${uid}`} cx="40%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#E6B27C" />
        <stop offset="52%" stopColor="#B87E4C" />
        <stop offset="100%" stopColor="#6D4424" />
      </radialGradient>
      <radialGradient id={`fox-cream-${uid}`} cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFF7EC" />
        <stop offset="65%" stopColor="#E7D4BE" />
        <stop offset="100%" stopColor="#B89B7C" />
      </radialGradient>
    </defs>

    <rect width="160" height="160" fill={`url(#fox-bg-${uid})`} />
    <circle cx="80" cy="82" r="56" stroke="#F59E0B" strokeOpacity="0.34" strokeWidth="1.4" />
    <ellipse cx="80" cy="148" rx="56" ry="14" fill="#000000" fillOpacity="0.46" />

    <g>
      {/* Fluffy Woodland Tail Peeking Right */}
      <path
        d="M114 146 C132 140, 144 124, 140 108 C132 112, 124 122, 112 130 Z"
        fill={`url(#fox-fur-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />

      {/* Torso + Cream Chest Fur */}
      <path
        d="M36 162 C38 124, 52 106, 80 106 C108 106, 122 124, 124 162 Z"
        fill={`url(#fox-fur-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.7"
        strokeWidth="1.6"
      />
      <path d="M56 112 C62 108, 98 108, 104 112 C106 135, 98 160, 80 162 C62 160, 54 135, 56 112 Z" fill={`url(#fox-cream-${uid})`} />

      {/* Lanyard & Amber HeyCoach Badge */}
      <path d="M62 107 L80 137 L98 107" stroke="#181A22" strokeWidth="2.8" strokeLinecap="round" />
      <g transform="translate(71, 134)">
        <rect width="18" height="22" rx="3.5" fill="#1C1E26" stroke="#F59E0B" strokeWidth="1.4" />
        <rect x="3" y="3" width="12" height="4" rx="1" fill="#F59E0B" />
        <path d="M6 11 V18 M12 11 V18 M6 14.5 H12" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Rounded Perky Woodland Ears */}
      <ellipse cx="48" cy="46" rx="12" ry="15" transform="rotate(-18 48 46)" fill={`url(#fox-fur-${uid})`} stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="1.3" />
      <ellipse cx="49" cy="47" rx="6.5" ry="9" transform="rotate(-18 49 47)" fill="#F0D4BE" />

      <ellipse cx="112" cy="46" rx="12" ry="15" transform="rotate(18 112 46)" fill={`url(#fox-fur-${uid})`} stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="1.3" />
      <ellipse cx="111" cy="47" rx="6.5" ry="9" transform="rotate(18 111 47)" fill="#F0D4BE" />

      {/* Studio Over-Ear Headset Band */}
      <path d="M40 68 C40 24, 120 24, 120 68" stroke="#1B1D26" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M43 66 C43 28, 117 28, 117 66" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round" />

      {/* 3D Sculpted Furry Head */}
      <path
        d="M44 68 C44 40, 116 40, 116 68 C116 90, 102 106, 80 106 C58 106, 44 90, 44 68 Z"
        fill={`url(#fox-fur-${uid})`}
        stroke="#F59E0B"
        strokeOpacity="0.7"
        strokeWidth="1.4"
      />
      {/* Warm Cream Cheek Fluff & Muzzle */}
      <path
        d="M46 78 C54 68, 106 68, 114 78 C111 96, 98 106, 80 106 C62 106, 49 96, 46 78 Z"
        fill={`url(#fox-cream-${uid})`}
      />

      {/* Big Expressive Sharp-Eyed Glossy Eyes */}
      <g>
        <circle cx="64" cy="68" r="9" fill="#FFFFFF" stroke="#6E4627" strokeWidth="1" />
        <circle cx="65" cy="68.5" r="6" fill="#4E2A14" />
        <circle cx="65.5" cy="68.5" r="3.4" fill="#120A05" />
        <circle cx="62.8" cy="65.8" r="2.1" fill="#FFFFFF" />
        <circle cx="67.2" cy="70.8" r="0.9" fill="#FFFFFF" fillOpacity="0.8" />

        <circle cx="96" cy="68" r="9" fill="#FFFFFF" stroke="#6E4627" strokeWidth="1" />
        <circle cx="95" cy="68.5" r="6" fill="#4E2A14" />
        <circle cx="94.5" cy="68.5" r="3.4" fill="#120A05" />
        <circle cx="92.8" cy="65.8" r="2.1" fill="#FFFFFF" />
        <circle cx="97.2" cy="70.8" r="0.9" fill="#FFFFFF" fillOpacity="0.8" />
      </g>

      {/* Friendly Focused Eyebrows */}
      <path d="M55 56 Q64 52 72 56" stroke="#5A361A" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M88 56 Q96 52 105 56" stroke="#5A361A" strokeWidth="2.4" strokeLinecap="round" />

      {/* Cute Sculpted Nose & Energetic Smile */}
      <ellipse cx="80" cy="80" rx="5.5" ry="3.8" fill="#2A1D18" />
      <ellipse cx="78.8" cy="78.8" rx="1.8" ry="1" fill="#FFFFFF" fillOpacity="0.55" />
      <path d="M71 88 Q80 94 89 88" stroke="#4D2F1D" strokeWidth="2.3" strokeLinecap="round" />

      {/* Over-Ear Cups with Amber Ring + Curved Boom Mic */}
      <rect x="34" y="57" width="12" height="24" rx="6" fill="#1A1C24" stroke="#F59E0B" strokeWidth="1.5" />
      <rect x="114" y="57" width="12" height="24" rx="6" fill="#1A1C24" stroke="#F59E0B" strokeWidth="1.5" />
      <circle cx="120" cy="69" r="2.8" fill="#F59E0B" />
      <path d="M118 79 C114 91, 102 95, 91 93" stroke="#181A22" strokeWidth="2.8" strokeLinecap="round" />
      <ellipse cx="89" cy="93" rx="4.2" ry="2.6" fill="#262934" stroke="#F59E0B" strokeWidth="1" />
    </g>
  </svg>
);

export const CoachCharacterIllustration: React.FC<{
  preset: AvatarPresetKey;
  uid: string;
}> = ({ preset, uid }) => {
  if (preset === 'drift') return <DriftBreakerDonkeySvg uid={uid} />;
  if (preset === 'drill') return <IronRuleAlligatorSvg uid={uid} />;
  if (preset === 'builder') return <BuilderFurryMentorSvg uid={uid} />;
  return <CoachCoreSvg uid={uid} />;
};
