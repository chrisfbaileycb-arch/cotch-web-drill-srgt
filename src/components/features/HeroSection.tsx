import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFirebase } from '@/contexts/FirebaseContext';
import { CUSTOM_TIER_STANDARD_COPY } from '@/lib/membership';
import {
  CoachAvatar,
  CoachWaveformMeter,
  getCoachVisualIdentity,
} from '@/components/ui/CoachAvatar';
import {
  ArrowRight,
  BellRing,
  Calendar,
  Check,
  Mic,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';

interface HeroCoachPreview {
  id: string;
  avatarPreset: 'core' | 'drift' | 'drill' | 'builder';
  name: string;
  shortLabel: string;
  role: string;
  tierBadge: string;
  color: string;
  shadowColor: string;
  intensity: number;
  specialty?: string;
  briefing: string;
  activeBlockTitle: string;
  activeBlockTime: string;
  driftWarning: string;
  speechRate: number;
}

const HERO_COACH_PREVIEWS: HeroCoachPreview[] = [
  {
    id: 'drift',
    avatarPreset: 'drift',
    name: 'Drift Breaker',
    shortLabel: 'Drift',
    role: 'The Donkey · Zero-Excuse Schedule Enforcer',
    tierBadge: '$5 Pro · Built-In 3D',
    color: '#F59E0B',
    shadowColor: '#78350f',
    intensity: 4,
    briefing:
      'No excuses. Let us lock it in. Your 90-Minute Deep Work Block is armed on today’s schedule — clear every distraction before the pocket buzz hits.',
    activeBlockTitle: '90-Minute Deep Work Block',
    activeBlockTime: '09:00 AM · Armed',
    driftWarning: 'Zero excuses · Pocket Buzz loop armed',
    speechRate: 1.06,
  },
  {
    id: 'core',
    avatarPreset: 'core',
    name: 'Coach Core',
    shortLabel: 'Core',
    role: 'Athletic Techwear Mentor & Daily Anchor',
    tierBadge: '$0 Starter · Built-In 3D',
    color: '#F59E0B',
    shadowColor: '#78350f',
    intensity: 3,
    briefing:
      'Good morning. Your Morning Mobility & Workout is checked in and your execution blocks are lined up. Let us stay composed and own the clock.',
    activeBlockTitle: 'Morning Mobility & Workout',
    activeBlockTime: '07:00 AM · 45m Block',
    driftWarning: 'Balanced daily rhythm · Comms online',
    speechRate: 1.02,
  },
  {
    id: 'drill',
    avatarPreset: 'drill',
    name: 'Iron Rule',
    shortLabel: 'Iron Rule',
    role: 'The Alligator · Level 4–5 Discipline Commander',
    tierBadge: '$5 Pro · Built-In 3D',
    color: '#EF4444',
    shadowColor: '#7f1d1d',
    intensity: 5,
    briefing:
      'Whistle is up. Clock is running. Zero snoozes permitted on today’s anchor sprint. Ship the deliverable or clear the distraction right now.',
    activeBlockTitle: 'Zero-Drift Execution Sprint',
    activeBlockTime: '10:00 AM · Locked',
    driftWarning: 'Snooze guardrail armed · Level 5 Pocket Alarm',
    speechRate: 1.14,
  },
  {
    id: 'builder',
    avatarPreset: 'builder',
    name: 'Builder',
    shortLabel: 'Builder',
    role: 'The Furry Mentor · Creative Sprints & Deep Work',
    tierBadge: '$5 Pro · Built-In 3D',
    color: '#8B5CF6',
    shadowColor: '#3b0764',
    intensity: 4,
    briefing:
      'Every calendar block is a creative commit. Cut the low-leverage noise on today’s sprint and ship a finished artifact before noon.',
    activeBlockTitle: 'Creative Sprint & Ship Block',
    activeBlockTime: '11:00 AM · 90m Maker Block',
    driftWarning: 'Maker-time protected · 0 context switches',
    speechRate: 1.08,
  },
  {
    id: 'custom_slot_1',
    avatarPreset: 'drill',
    name: 'Iron Rep Coach',
    shortLabel: 'Custom #1',
    role: 'Agent Studio Slot #1 · Workout & Fitness',
    tierBadge: '$10 Max · Custom Slot',
    color: '#06B6D4',
    shadowColor: '#164e63',
    intensity: 4,
    specialty: 'Workout & Fitness',
    briefing:
      'Custom Protocol Active: The bar is loaded and your 5:00 PM conditioning block is non-negotiable. Log warm-up sets and compound lifts to clear today’s check-in.',
    activeBlockTitle: 'Strength & Conditioning Protocol',
    activeBlockTime: '05:00 PM · 60m Training',
    driftWarning: '4/4 weekly training blocks scheduled on grid',
    speechRate: 1.06,
  },
];

export default function HeroSection() {
  const navigate = useNavigate();
  const { privateOwnerMode } = useFirebase();
  const [selectedCoachId, setSelectedCoachId] = useState<string>('drift');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [pocketBuzzed, setPocketBuzzed] = useState(false);

  const activeCoach =
    HERO_COACH_PREVIEWS.find((c) => c.id === selectedCoachId) || HERO_COACH_PREVIEWS[0];
  const identity = getCoachVisualIdentity(
    activeCoach.id,
    activeCoach.color,
    activeCoach.specialty,
    1
  );

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeCoach.briefing);
      utterance.rate = activeCoach.speechRate;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const handleSimulatePocketBuzz = () => {
    setPocketBuzzed(true);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([240, 90, 240]);
      } catch {
        // Ignore if unsupported
      }
    }
    window.setTimeout(() => setPocketBuzzed(false), 1600);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden noise-bg pt-28 pb-20">
      {/* Dynamic Coach-Tinted Atmospheric Canvas */}
      <div
        className="absolute inset-0 transition-all duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(65% 55% at 72% 45%, ${activeCoach.color}1e 0%, rgba(18, 14, 28, 0.88) 48%, #0B0B0D 100%)`,
        }}
      />

      {/* Architectural 60px Precision Grid */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${activeCoach.color}66 1px, transparent 1px), linear-gradient(90deg, ${activeCoach.color}66 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-center">
        {/* Left Column — Editorial Value Proposition */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2.5 text-xs font-black uppercase tracking-[0.16em] text-amber-400">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: activeCoach.color }}
            />
            <span>3D Coach Roster · {CUSTOM_TIER_STANDARD_COPY} · Pocket Buzz Loop</span>
            {privateOwnerMode && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 tracking-normal normal-case font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Private Owner Instance
              </span>
            )}
          </div>

          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[0.96] tracking-tight text-white"
            style={{ fontFamily: 'Nunito, sans-serif', textWrap: 'balance' }}
          >
            Your Goals Need A{' '}
            <span
              className="block mt-1"
              style={{
                background: `linear-gradient(90deg, #F59E0B, #FF9900, #EF4444, #8B5CF6)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Real Coach.
            </span>
          </h1>

          <p
            className="text-base sm:text-lg text-gray-300 max-w-xl leading-relaxed"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            HeyCoach pairs an expressive 3D AI accountability coach who owns your 7-day calendar with hands-free voice briefings and intensity-calibrated pocket notifications. Start free with Coach Core, unlock all 4 built-in 3D coaches at $5/mo, or unlock {CUSTOM_TIER_STANDARD_COPY} at $10/mo ($100/yr saves $20).
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => navigate('/app')}
              className="chunky-btn bg-amber-400 text-[#0B0B0D] px-7 py-4 rounded-2xl text-base sm:text-lg font-black flex items-center gap-2.5 whitespace-nowrap"
              style={{ borderColor: '#92400e', boxShadow: '5px 5px 0 #92400e' }}
            >
              <span>{privateOwnerMode ? 'Open Owner Workspace' : 'Launch Coaching Workspace'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate('/app?tab=studio')}
              className="px-6 py-4 rounded-2xl border-2 border-white/15 hover:border-amber-400/70 bg-white/[0.03] text-white font-black text-sm sm:text-base transition-all flex items-center gap-2 whitespace-nowrap"
              style={{ fontFamily: 'Nunito, sans-serif' }}
            >
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>Agent Studio</span>
            </button>
          </div>

          {/* Architectural Capability Strip */}
          <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Built-In 3D</div>
              <div className="text-white font-black text-sm mt-0.5">4 Core Personas</div>
            </div>
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Agent Studio</div>
              <div className="text-amber-400 font-black text-sm mt-0.5 whitespace-nowrap">4 Custom · 8 Total</div>
            </div>
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Pocket Loop</div>
              <div className="text-white font-black text-sm mt-0.5">Web Push + Haptics</div>
            </div>
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">
                {privateOwnerMode ? 'Access Mode' : 'Annual Discount'}
              </div>
              <div className="text-emerald-400 font-black text-sm mt-0.5">
                {privateOwnerMode ? 'Owner Unlocked' : '$100/yr (Save $20)'}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column — Interactive Live 3D Coach Command Console */}
        <div className="lg:col-span-6">
          <div
            className="relative rounded-3xl p-6 sm:p-7 transition-all duration-300 backdrop-blur-md"
            style={{
              background: identity.surfaceGradient,
              border: `2px solid ${activeCoach.color === '#F59E0B' ? '#F59E0B' : activeCoach.color}`,
              boxShadow: `0 25px 70px -15px rgba(245, 158, 11, 0.28), 8px 8px 0 ${activeCoach.shadowColor}`,
            }}
          >
            {/* Console Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: '#F59E0B' }}
                />
                <span className="text-xs font-black tracking-wider uppercase text-white">
                  3D Coach Roster Console
                </span>
                <span className="text-xs text-gray-500">·</span>
                <span
                  className="text-[11px] font-bold uppercase tracking-widest tabular-nums"
                  style={{ color: activeCoach.color }}
                >
                  {identity.callsign}
                </span>
              </div>
              <span
                className="text-[11px] font-black px-2.5 py-0.5 rounded-md border"
                style={{
                  background: `${activeCoach.color}18`,
                  color: activeCoach.color,
                  borderColor: `${activeCoach.color}45`,
                }}
              >
                {privateOwnerMode ? 'Owner Unlocked' : activeCoach.tierBadge}
              </span>
            </div>

            {/* Coach Switcher Tabs inside Hero Console */}
            <div className="mb-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                Switch 3D Coach to Preview Presence, Voice & Protocol:
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {HERO_COACH_PREVIEWS.map((c) => {
                  const selected = c.id === activeCoach.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        if (isSpeaking && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                          window.speechSynthesis.cancel();
                          setIsSpeaking(false);
                        }
                        setSelectedCoachId(c.id);
                      }}
                      className={`p-2 rounded-xl border text-left transition-all flex flex-col items-center gap-1.5 ${
                        selected ? 'bg-amber-500/15' : 'bg-[#0B0B0D]/70 hover:bg-white/5'
                      }`}
                      style={{
                        borderColor: selected ? '#F59E0B' : 'rgba(255,255,255,0.1)',
                      }}
                    >
                      <CoachAvatar
                        personaId={c.id}
                        avatarPreset={c.avatarPreset}
                        specialty={c.specialty}
                        accentColor={c.color}
                        size="sm"
                        variant="circle"
                        active={selected}
                      />
                      <div className="w-full truncate text-[11px] font-black text-white text-center">
                        {c.shortLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active 3D Coach Muse-Style Portrait Stage */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#141417]/90 border border-amber-500/30 mb-4">
              <div className="flex items-center gap-4 min-w-0">
                <CoachAvatar
                  personaId={activeCoach.id}
                  avatarPreset={activeCoach.avatarPreset}
                  specialty={activeCoach.specialty}
                  accentColor={activeCoach.color}
                  size="stage"
                  variant="card"
                  active
                  speaking={isSpeaking || pocketBuzzed}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {activeCoach.role}
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-black text-white truncate mt-0.5"
                    style={{ fontFamily: 'Nunito, sans-serif' }}
                  >
                    {activeCoach.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gray-300 tabular-nums">
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold border border-amber-500/30">
                      Level {activeCoach.intensity} Intensity
                    </span>
                    <span className="text-gray-400">{identity.cadenceLabel.split('·')[0]}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleSpeech}
                className="px-3.5 py-2.5 rounded-xl font-black text-xs transition-all hover:brightness-110 flex items-center justify-center gap-1.5 shrink-0"
                style={{
                  background: isSpeaking ? '#ffffff' : '#F59E0B',
                  color: '#0B0B0D',
                }}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Hear Coach</span>
                  </>
                )}
              </button>
            </div>

            {/* Live Spoken Briefing Box */}
            <div
              className="rounded-2xl p-4 mb-4 border-l-4"
              style={{
                background: 'rgba(11, 11, 13, 0.88)',
                borderLeftColor: '#F59E0B',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 text-amber-400">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Live Audio Briefing</span>
                </span>
                <CoachWaveformMeter color="#F59E0B" active={isSpeaking || pocketBuzzed} bars={14} />
              </div>
              <p className="text-sm text-gray-100 leading-relaxed font-medium">
                “{activeCoach.briefing}”
              </p>
            </div>

            {/* Linked Calendar Block + Pocket Buzz Action Bar */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#0B0B0D]/85 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    <span>{activeCoach.activeBlockTime}</span>
                  </div>
                  <div className="text-xs font-black text-white truncate mt-0.5">
                    {activeCoach.activeBlockTitle}
                  </div>
                </div>
                <span className="px-2 py-1 rounded-md text-[11px] font-black shrink-0 flex items-center gap-1 bg-amber-500/20 text-amber-300">
                  <Check className="w-3 h-3" />
                  <span>Locked</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleSimulatePocketBuzz}
                className={`rounded-xl border p-3.5 text-left transition-all flex items-center justify-between gap-3 ${
                  pocketBuzzed ? 'scale-[1.02]' : 'hover:border-amber-400/50'
                }`}
                style={{
                  background: pocketBuzzed ? 'rgba(245, 158, 11, 0.22)' : 'rgba(11, 11, 13, 0.85)',
                  borderColor: pocketBuzzed ? '#F59E0B' : 'rgba(255,255,255,0.1)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{pocketBuzzed ? 'Pocket Buzzing Now!' : 'Test Pocket Buzz Loop'}</span>
                  </div>
                  <div className="text-[11px] text-gray-300 font-mono truncate mt-0.5">
                    {identity.vibrationPreview}
                  </div>
                </div>
                <BellRing
                  className={`w-4 h-4 shrink-0 text-amber-400 ${pocketBuzzed ? 'animate-bounce' : ''}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
