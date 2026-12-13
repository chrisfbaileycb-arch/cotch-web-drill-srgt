import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { useFirebase } from '@/contexts/FirebaseContext';
import {
  CUSTOM_AGENT_PRESETS,
  CUSTOM_TIER_STANDARD_COPY,
  type BuiltInPersonaId,
} from '@/lib/membership';
import {
  CoachAvatar,
  CoachWaveformMeter,
  getCoachVisualIdentity,
} from '@/components/ui/CoachAvatar';
import { Volume2, VolumeX, Smartphone, ShieldCheck, ArrowUpRight, Wrench } from 'lucide-react';

interface StandardPersonaSpec {
  id: BuiltInPersonaId;
  name: string;
  roleTitle: string;
  tagline: string;
  color: string;
  borderColor: string;
  shadowColor: string;
  intensityLabel: string;
  defaultLevel: number;
  quote: string;
  protocolSummary: string;
  traits: string[];
  speechRate: number;
  speechPitch: number;
}

const PERSONAS: StandardPersonaSpec[] = [
  {
    id: 'core',
    name: 'Coach Core',
    roleTitle: 'Athletic Techwear Mentor',
    tagline: 'Firm, approachable, and relentlessly consistent.',
    color: '#F59E0B',
    borderColor: '#F59E0B',
    shadowColor: '#78350f',
    intensityLabel: 'LEVEL 3 · BALANCED',
    defaultLevel: 3,
    quote: 'The day is already moving. Let us lock your top priority onto the calendar before reactive noise takes over.',
    protocolSummary: 'Balances steady encouragement with clear daily commitments across all six life areas.',
    traits: [
      'Structured morning & evening briefings',
      'Amber badge comms & calm leadership',
      'Included free on Starter tier',
    ],
    speechRate: 1.02,
    speechPitch: 1.0,
  },
  {
    id: 'drift',
    name: 'Drift Breaker',
    roleTitle: 'The Donkey · Schedule Enforcer',
    tagline: 'Stubborn, no-nonsense refusal of excuses.',
    color: '#FF9900',
    borderColor: '#F59E0B',
    shadowColor: '#78350f',
    intensityLabel: 'LEVEL 4 · LOCKED IN',
    defaultLevel: 4,
    quote: 'No excuses. Let us lock it in — your calendar does not negotiate with procrastination or second snoozes.',
    protocolSummary: 'Plants his heels against schedule drift and keeps you pinned to every committed block until done.',
    traits: [
      'Zero negotiation with skipped blocks',
      'Smartwatch & headset live check-ins',
      'Stubborn drift-prevention guardrails',
    ],
    speechRate: 1.06,
    speechPitch: 0.94,
  },
  {
    id: 'drill',
    name: 'Iron Rule',
    roleTitle: 'The Alligator · Discipline Commander',
    tagline: 'High-discipline Level 4–5 accountability.',
    color: '#EF4444',
    borderColor: '#EF4444',
    shadowColor: '#7f1d1d',
    intensityLabel: 'LEVEL 5 · MAXIMUM',
    defaultLevel: 5,
    quote: 'Whistle is up. Clock is running. Your morning block is live — what concrete output are we shipping before noon?',
    protocolSummary: 'Flags any snoozed block immediately and enforces Level 4–5 zero-tolerance execution rules.',
    traits: [
      'Zero tolerance for unscheduled goals',
      'Direct whistle & time-box countdowns',
      'Immediate snooze intervention',
    ],
    speechRate: 1.14,
    speechPitch: 0.88,
  },
  {
    id: 'builder',
    name: 'Builder',
    roleTitle: 'The Furry Mentor · Sprint Lead',
    tagline: 'Creative sprints & deep-work execution.',
    color: '#8B5CF6',
    borderColor: '#8B5CF6',
    shadowColor: '#3b0764',
    intensityLabel: 'LEVEL 4 · FOCUSED',
    defaultLevel: 4,
    quote: 'Every block on your grid is a creative commit. Cut the low-leverage scope and ship the core artifact first.',
    protocolSummary: 'Audits your 7-day calendar for maker-time fragmentation and drives 90-minute deep-work sprints.',
    traits: [
      'Systems-first creative sprint pacing',
      'Aggressive scope-cutting prompts',
      'Output-per-block velocity tracking',
    ],
    speechRate: 1.08,
    speechPitch: 0.98,
  },
];

function PersonaDossierCard({
  persona,
  index,
  isCurrentActive,
  isSpeaking,
  bypassBilling,
  onPreviewVoice,
  onSelect,
}: {
  persona: StandardPersonaSpec;
  index: number;
  isCurrentActive: boolean;
  isSpeaking: boolean;
  bypassBilling: boolean;
  onPreviewVoice: (persona: StandardPersonaSpec) => void;
  onSelect: (id: BuiltInPersonaId) => void;
}) {
  const identity = getCoachVisualIdentity(persona.id, persona.color);

  return (
    <article
      className="relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 group overflow-hidden"
      style={{
        background: identity.surfaceGradient,
        border: `2px solid ${isCurrentActive ? '#F59E0B' : `${persona.color}55`}`,
        boxShadow: isCurrentActive
          ? `0 20px 50px -15px ${persona.color}40, 6px 6px 0 ${persona.shadowColor}`
          : `6px 6px 0 ${persona.shadowColor}`,
        animationDelay: `${index * 0.08}s`,
      }}
    >
      {/* Top ambient highlight line */}
      <div
        className="absolute top-0 left-6 right-6 h-px pointer-events-none"
        style={{
          background: `linear-gradient(90deg, transparent, #F59E0B, transparent)`,
        }}
      />

      <div>
        {/* Telemetry Callsign Row */}
        <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/10">
          <span
            className="text-[11px] font-bold tracking-widest uppercase tabular-nums truncate"
            style={{ color: persona.color }}
          >
            {identity.callsign}
          </span>
          <span
            className="text-[11px] font-black px-2 py-0.5 rounded-md border tabular-nums shrink-0"
            style={{
              background: `${persona.color}18`,
              color: persona.color,
              borderColor: `${persona.color}45`,
            }}
          >
            {persona.intensityLabel}
          </span>
        </div>

        {/* Muse-Style 3D Character Portrait + Identity Header */}
        <div className="flex flex-col items-center text-center gap-3 mb-4">
          <CoachAvatar
            personaId={persona.id}
            avatarPreset={persona.id}
            accentColor={persona.color}
            size="stage"
            variant="card"
            active={isCurrentActive || isSpeaking}
            speaking={isSpeaking}
          />
          <div className="min-w-0 w-full">
            <div className="text-[11px] font-semibold text-amber-400/90 uppercase tracking-wider truncate">
              {persona.roleTitle}
            </div>
            <h3
              className="text-2xl font-black text-white leading-tight mt-0.5"
              style={{ fontFamily: 'Nunito, sans-serif' }}
            >
              {persona.name}
            </h3>
            <p
              className="text-xs font-semibold mt-0.5 leading-snug"
              style={{ color: persona.color }}
            >
              {persona.tagline}
            </p>
          </div>
        </div>

        {/* Interactive Voice Sample & Waveform Bar */}
        <div
          className="rounded-2xl p-3.5 mb-4 border transition-colors"
          style={{
            background: 'rgba(11, 11, 13, 0.78)',
            borderColor: isSpeaking ? '#F59E0B' : 'rgba(255, 255, 255, 0.1)',
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <CoachWaveformMeter color={persona.color} active={isSpeaking} bars={10} />
              <span className="text-[11px] font-bold text-gray-300 tabular-nums">
                {identity.cadenceLabel.split('·')[0]}
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPreviewVoice(persona);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all hover:brightness-110"
              style={{
                background: isSpeaking ? persona.color : `${persona.color}22`,
                color: isSpeaking ? '#0B0B0D' : persona.color,
                border: `1px solid ${persona.color}55`,
              }}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-3 h-3" />
                  <span>Stop Audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3" />
                  <span>Voice Sample</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-200 italic leading-relaxed">
            “{persona.quote}”
          </p>
        </div>

        {/* Operating Protocol & Pocket Buzz Signature */}
        <div className="space-y-2.5 mb-5">
          <div className="text-xs text-gray-300 leading-relaxed">
            <span className="font-bold text-white">Directive: </span>
            {persona.protocolSummary}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-white/10">
            {persona.traits.map((trait) => (
              <div key={trait} className="flex items-center gap-2 text-xs text-gray-300">
                <ShieldCheck
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: persona.color }}
                />
                <span>{trait}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] text-gray-400 border-t border-white/10 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Smartphone className="w-3 h-3" style={{ color: persona.color }} />
              <span>Pocket Buzz</span>
            </span>
            <span className="font-mono text-gray-300">{identity.vibrationPreview}</span>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={() => onSelect(persona.id)}
        className="w-full py-3 rounded-xl font-black text-sm transition-all hover:brightness-110 flex items-center justify-center gap-1.5"
        style={{
          background: persona.color,
          color: '#0B0B0D',
          fontFamily: 'Nunito, sans-serif',
          border: `2px solid ${persona.borderColor}`,
          boxShadow: `3px 3px 0 ${persona.shadowColor}`,
        }}
      >
        <span>
          {isCurrentActive
            ? `Active Coach: ${persona.name} ✓`
            : bypassBilling
            ? `Deploy ${persona.name}`
            : persona.id === 'core'
            ? `Deploy ${persona.name} (Free)`
            : `Deploy ${persona.name} ($5 Pro)`}
        </span>
        <ArrowUpRight className="w-4 h-4" />
      </button>
    </article>
  );
}

export default function PersonasSection() {
  const titleRef = useScrollReveal();
  const navigate = useNavigate();
  const {
    user,
    profile,
    privateOwnerMode,
    entitlements,
    updateCoachSettings,
    openCheckoutModal,
  } = useFirebase();
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const activePersonaId = profile?.selectedPersona ?? 'core';

  const handlePreviewVoice = (spec: {
    id: string;
    quote: string;
    speechRate?: number;
    speechPitch?: number;
  }) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (speakingId === spec.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spec.quote);
      utterance.rate = spec.speechRate ?? 1.04;
      utterance.pitch = spec.speechPitch ?? 1.0;
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(spec.id);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
    }
  };

  const handlePickPersona = async (personaId: BuiltInPersonaId) => {
    if (privateOwnerMode || entitlements.bypassBilling) {
      if (user) {
        await updateCoachSettings({ selectedPersona: personaId });
      }
      navigate('/app');
      return;
    }
    if (!user) {
      if (personaId === 'core') {
        navigate('/app');
      } else {
        openCheckoutModal('pro', 'annual');
      }
      return;
    }
    if (!entitlements.allowedPersonas.includes(personaId)) {
      openCheckoutModal('pro', 'annual');
      return;
    }
    await updateCoachSettings({ selectedPersona: personaId });
    navigate('/app');
  };

  return (
    <section id="personas" className="py-24 px-6 relative overflow-hidden">
      {/* Top hairline divider */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />

      <div className="max-w-7xl mx-auto">
        {/* Editorial Section Header */}
        <div ref={titleRef} className="fade-in-section text-center mb-16">
          <p
            className="text-xs font-black uppercase tracking-[0.2em] text-amber-400 mb-3"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            Interactive 3D Coach Roster · Distinct Voice, Amber Rim Presence & Haptic Cadence
          </p>
          <h2
            className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-4"
            style={{ fontFamily: 'Nunito, sans-serif', textWrap: 'balance' }}
          >
            4 Built-In 3D Coaches.{' '}
            <span
              style={{
                background: 'linear-gradient(90deg, #F59E0B, #FF9900, #EF4444, #8B5CF6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {CUSTOM_TIER_STANDARD_COPY}.
            </span>
          </h2>
          <p
            className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Every built-in coach features an interactive 3D-shaded presence with warm amber rim lighting, live voice-waveform response, and calibrated pocket vibration patterns.
          </p>
        </div>

        {/* 4 Built-In 3D Coach Dossier Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PERSONAS.map((persona, i) => (
            <PersonaDossierCard
              key={persona.id}
              persona={persona}
              index={i}
              isCurrentActive={Boolean(user && activePersonaId === persona.id)}
              isSpeaking={speakingId === persona.id}
              bypassBilling={privateOwnerMode || entitlements.bypassBilling}
              onPreviewVoice={handlePreviewVoice}
              onSelect={(id) => void handlePickPersona(id)}
            />
          ))}
        </div>

        {/* Max Tier ($10/mo · $100/yr Save $20): Agent Studio Showcase */}
        <div
          className="mt-14 rounded-3xl p-6 sm:p-8 lg:p-10 relative overflow-hidden"
          style={{
            background:
              'radial-gradient(120% 120% at 90% 0%, rgba(239, 68, 68, 0.16) 0%, rgba(245, 158, 11, 0.10) 45%, rgba(20, 20, 23, 0.98) 100%)',
            border: '2px solid rgba(245, 158, 11, 0.45)',
            boxShadow: '8px 8px 0 #78350f',
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-8 border-b border-white/10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-400 mb-2">
                <Wrench className="w-3.5 h-3.5" />
                <span>
                  {privateOwnerMode
                    ? `Private Owner Instance · ${CUSTOM_TIER_STANDARD_COPY}`
                    : `Agent Studio · $10/mo or $100/yr Upfront (Save $20)`}
                </span>
              </div>
              <h3
                className="text-2xl sm:text-4xl font-black text-white mb-2"
                style={{ fontFamily: 'Nunito, sans-serif', textWrap: 'balance' }}
              >
                {CUSTOM_TIER_STANDARD_COPY}
              </h3>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                Alongside the 4 built-in 3D coaches above, Agent Studio gives you {CUSTOM_TIER_STANDARD_COPY}. Pick any 3D character preset or upload your own custom character portrait with matching amber rim lighting and live voice-reactive pulse ring.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/app?tab=studio')}
                className="px-6 py-3.5 rounded-xl font-black text-sm text-[#0B0B0D] bg-amber-400 hover:bg-amber-300 transition-all flex items-center gap-2 whitespace-nowrap"
                style={{
                  fontFamily: 'Nunito, sans-serif',
                  boxShadow: '4px 4px 0 #78350f',
                }}
              >
                <span>Open Agent Studio · {CUSTOM_TIER_STANDARD_COPY}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              {!privateOwnerMode && !entitlements.bypassBilling && (
                <button
                  type="button"
                  onClick={() => openCheckoutModal('max', 'annual')}
                  className="px-5 py-3.5 rounded-xl font-bold text-xs text-white bg-white/10 hover:bg-white/15 border border-white/15 transition-colors whitespace-nowrap"
                >
                  Unlock {CUSTOM_TIER_STANDARD_COPY}
                </button>
              )}
            </div>
          </div>

          {/* 4 Custom Blueprint Dossier Previews */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CUSTOM_AGENT_PRESETS.map((preset, idx) => {
              const slotNum = idx + 1;
              const customIdentity = getCoachVisualIdentity(
                `custom_slot_${slotNum}`,
                preset.accentColor,
                preset.specialty,
                slotNum
              );
              const isPresetSpeaking = speakingId === preset.id;

              return (
                <div
                  key={preset.id}
                  className="rounded-2xl p-5 flex flex-col justify-between border transition-all duration-200 hover:-translate-y-1"
                  style={{
                    background: customIdentity.surfaceGradient,
                    borderColor: `${preset.accentColor}50`,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-white/10 text-[11px] tabular-nums">
                      <span className="font-bold tracking-wider uppercase" style={{ color: preset.accentColor }}>
                        SLOT #0{slotNum} // {preset.specialty.split(' ')[0].toUpperCase()}
                      </span>
                      <span className="text-gray-400 font-semibold">
                        L{preset.defaultIntensity} Default
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 mb-3">
                      <CoachAvatar
                        personaId={`custom_slot_${slotNum}`}
                        avatarPreset={preset.avatarPreset}
                        specialty={preset.specialty}
                        accentColor={preset.accentColor}
                        size="md"
                        variant="circle"
                        active={isPresetSpeaking}
                        speaking={isPresetSpeaking}
                      />
                      <div className="min-w-0">
                        <div className="text-[11px] text-gray-400 font-semibold truncate">
                          {preset.label}
                        </div>
                        <h4 className="text-lg font-black text-white truncate" style={{ fontFamily: 'Nunito, sans-serif' }}>
                          {preset.name}
                        </h4>
                      </div>
                    </div>

                    <p className="text-xs text-gray-300 leading-relaxed mb-3">
                      {preset.accountabilityProtocol}
                    </p>

                    <div className="rounded-xl bg-[#0B0B0D]/80 border border-white/10 p-2.5 mb-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <CoachWaveformMeter
                          color={preset.accentColor}
                          active={isPresetSpeaking}
                          bars={8}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handlePreviewVoice({
                              id: preset.id,
                              quote: preset.signaturePhrase,
                              speechRate: 1.05,
                            })
                          }
                          className="text-[11px] font-bold px-2 py-0.5 rounded border transition-colors"
                          style={{
                            color: preset.accentColor,
                            borderColor: `${preset.accentColor}45`,
                            background: `${preset.accentColor}15`,
                          }}
                        >
                          {isPresetSpeaking ? 'Stop' : 'Hear Voice'}
                        </button>
                      </div>
                      <p className="text-[11px] text-gray-300 italic line-clamp-2">
                        “{preset.signaturePhrase}”
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/app?tab=studio')}
                    className="w-full py-2.5 rounded-xl text-xs font-black transition-all hover:brightness-110 flex items-center justify-center gap-1"
                    style={{
                      background: `${preset.accentColor}22`,
                      color: preset.accentColor,
                      border: `1.5px solid ${preset.accentColor}66`,
                    }}
                  >
                    <span>Customize Slot #{slotNum}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
