import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Smartphone,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';

interface HeroCoachPreview {
  id: string;
  name: string;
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
    id: 'core',
    name: 'Coach Core',
    role: 'Championship Accountability Mentor',
    tierBadge: '$0 Starter · Standard',
    color: '#F59E0B',
    shadowColor: '#78350f',
    intensity: 3,
    briefing:
      'Good morning. Your 9:00 AM Deep Work block is locked in, and 4 of 6 daily targets are on pace. Let us assign a slot for Q4 Architecture before noon.',
    activeBlockTitle: 'Deep Work: Core Product Sprint',
    activeBlockTime: '09:00 AM · 90m Block',
    driftWarning: '1 active goal needs a calendar slot today',
    speechRate: 1.02,
  },
  {
    id: 'drill',
    name: 'Drill Sergeant',
    role: 'Tactical Execution Commander',
    tierBadge: '$5 Pro · Standard',
    color: '#EF4444',
    shadowColor: '#7f1d1d',
    intensity: 5,
    briefing:
      'Eyes up. Clock is running. Zero snoozes permitted on your 9:00 AM block. Ship the deliverable or clear the distraction now.',
    activeBlockTitle: 'Zero-Drift Execution Sprint',
    activeBlockTime: '09:00 AM · Locked',
    driftWarning: 'Snooze guardrail armed · Level 5 Pocket Alarm',
    speechRate: 1.14,
  },
  {
    id: 'builder',
    name: 'Builder',
    role: 'Systems & Deep-Work Architect',
    tierBadge: '$5 Pro · Standard',
    color: '#8B5CF6',
    shadowColor: '#3b0764',
    intensity: 4,
    briefing:
      'Every calendar block is a production commit. Cut 30% of the non-essential scope on today’s sprint and merge the core milestone.',
    activeBlockTitle: 'Systems Architecture & Ship Block',
    activeBlockTime: '10:30 AM · 90m Maker Block',
    driftWarning: 'Maker-time protected · 0 context switches',
    speechRate: 1.08,
  },
  {
    id: 'zen',
    name: 'Zen Guide',
    role: 'Mindful Clarity & Focus Specialist',
    tierBadge: '$5 Pro · Standard',
    color: '#10B981',
    shadowColor: '#064e3b',
    intensity: 2,
    briefing:
      'Breathe in. Release the noise of ten competing tabs and give your undivided presence to one meaningful block this morning.',
    activeBlockTitle: 'Single-Task Deep Focus Session',
    activeBlockTime: '11:00 AM · 60m Flow',
    driftWarning: 'Evening recovery cutoff protected at 8:00 PM',
    speechRate: 0.92,
  },
  {
    id: 'custom_slot_1',
    name: 'Iron Rep Coach',
    role: 'Custom Agent Slot #1 · Workout & Fitness',
    tierBadge: '$10 Max · Custom Built',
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
  const [selectedCoachId, setSelectedCoachId] = useState<string>('core');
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
    window.setTimeout(() => setPocketBuzzed(false), 1400);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden noise-bg pt-28 pb-20">
      {/* Dynamic Coach-Tinted Atmospheric Canvas */}
      <div
        className="absolute inset-0 transition-all duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(65% 55% at 72% 45%, ${activeCoach.color}1c 0%, rgba(18, 14, 28, 0.85) 48%, #0c0c14 100%)`,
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
        {/* Left Column — Editorial Value Proposition (7 cols) */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[0.18em] text-amber-400">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: activeCoach.color }}
            />
            <span>4 Standard Coaches · 4 Custom-Built Agents · Pocket Push Loop</span>
          </div>

          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[0.96] tracking-tight text-white"
            style={{ fontFamily: 'Nunito, sans-serif', textWrap: 'balance' }}
          >
            Your Goals Need A{' '}
            <span
              className="block mt-1"
              style={{
                background: `linear-gradient(90deg, ${activeCoach.color}, #F59E0B, #EF4444, #10B981)`,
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
            HeyCoach pairs an AI accountability coach who owns your 7-day calendar with hands-free voice briefings and intensity-calibrated pocket notifications. Start free with Coach Core, unlock all 4 standard personas at $5/mo, or build 4 custom persona & accountability agents at $10/mo ($100/yr saves $20).
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => navigate('/app')}
              className="chunky-btn bg-amber-400 text-[#0c0c14] px-7 py-4 rounded-2xl text-base sm:text-lg font-black flex items-center gap-2.5 whitespace-nowrap"
              style={{ borderColor: '#92400e', boxShadow: '5px 5px 0 #92400e' }}
            >
              <span>Launch Coaching Workspace</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate('/app?tab=studio')}
              className="px-6 py-4 rounded-2xl border-2 border-white/15 hover:border-amber-400/70 bg-white/[0.03] text-white font-black text-sm sm:text-base transition-all flex items-center gap-2 whitespace-nowrap"
              style={{ fontFamily: 'Nunito, sans-serif' }}
            >
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>Build Your Own Agent</span>
            </button>
          </div>

          {/* Architectural Capability Strip (Replaces generic emoji pills) */}
          <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Standard Roster</div>
              <div className="text-white font-black text-sm mt-0.5">4 Core Personas ($5)</div>
            </div>
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Agent Studio</div>
              <div className="text-amber-400 font-black text-sm mt-0.5">+4 Custom Slots ($10)</div>
            </div>
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Pocket Loop</div>
              <div className="text-white font-black text-sm mt-0.5">Web Push + Haptics</div>
            </div>
            <div>
              <div className="text-gray-500 font-semibold uppercase tracking-wider">Annual Discount</div>
              <div className="text-emerald-400 font-black text-sm mt-0.5">$100/yr (Save $20)</div>
            </div>
          </div>
        </div>

        {/* Right Column — Interactive Live Coach Command Console (6 cols) */}
        <div className="lg:col-span-6">
          <div
            className="relative rounded-3xl p-6 sm:p-7 transition-all duration-300"
            style={{
              background: identity.surfaceGradient,
              border: `2px solid ${activeCoach.color}`,
              boxShadow: `0 25px 70px -15px ${activeCoach.color}35, 8px 8px 0 ${activeCoach.shadowColor}`,
            }}
          >
            {/* Console Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: activeCoach.color }}
                />
                <span className="text-xs font-black tracking-wider uppercase text-white">
                  Interactive Coach Console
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
                {activeCoach.tierBadge}
              </span>
            </div>

            {/* Coach Switcher Tabs inside Hero Console */}
            <div className="mb-5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                Select a Coach to Inspect Voice, Aesthetic & Protocol:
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
                      className={`p-2 rounded-xl border text-left transition-all flex flex-col items-center sm:items-start gap-1.5 ${
                        selected ? 'bg-white/10' : 'bg-[#0c0c14]/60 hover:bg-white/5'
                      }`}
                      style={{
                        borderColor: selected ? c.color : 'rgba(255,255,255,0.1)',
                      }}
                    >
                      <CoachAvatar
                        personaId={c.id}
                        specialty={c.specialty}
                        accentColor={c.color}
                        size="sm"
                        active={selected}
                      />
                      <div className="w-full truncate text-[11px] font-black text-white text-center sm:text-left">
                        {c.name.split(' ')[0]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Coach Portrait Dossier Row */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#0c0c14]/75 border border-white/10 mb-4">
              <div className="flex items-center gap-4 min-w-0">
                <CoachAvatar
                  personaId={activeCoach.id}
                  specialty={activeCoach.specialty}
                  accentColor={activeCoach.color}
                  size="xl"
                  active
                  speaking={isSpeaking}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wider" style={{ color: activeCoach.color }}>
                    {activeCoach.role}
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-black text-white truncate"
                    style={{ fontFamily: 'Nunito, sans-serif' }}
                  >
                    {activeCoach.name}
                  </h2>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400 tabular-nums">
                    <span>Level {activeCoach.intensity} Intensity</span>
                    <span>·</span>
                    <span>{identity.cadenceLabel.split('·')[0]}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleSpeech}
                className="px-3.5 py-2.5 rounded-xl font-black text-xs transition-all hover:brightness-110 flex items-center gap-1.5 shrink-0"
                style={{
                  background: isSpeaking ? '#ffffff' : activeCoach.color,
                  color: '#0c0c14',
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
                background: 'rgba(12, 12, 20, 0.85)',
                borderLeftColor: activeCoach.color,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: activeCoach.color }}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Live Morning Dispatch</span>
                </span>
                <CoachWaveformMeter color={activeCoach.color} active={isSpeaking} bars={14} />
              </div>
              <p className="text-sm text-gray-100 leading-relaxed font-medium">
                “{activeCoach.briefing}”
              </p>
            </div>

            {/* Linked Calendar Block + Pocket Buzz Action Bar */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#0c0c14]/80 border border-white/10 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-semibold">
                    <Calendar className="w-3.5 h-3.5" style={{ color: activeCoach.color }} />
                    <span>{activeCoach.activeBlockTime}</span>
                  </div>
                  <div className="text-xs font-black text-white truncate mt-0.5">
                    {activeCoach.activeBlockTitle}
                  </div>
                </div>
                <span
                  className="px-2 py-1 rounded-md text-[11px] font-black shrink-0 flex items-center gap-1"
                  style={{
                    background: `${activeCoach.color}20`,
                    color: activeCoach.color,
                  }}
                >
                  <Check className="w-3 h-3" />
                  <span>Locked</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleSimulatePocketBuzz}
                className={`rounded-xl border p-3.5 text-left transition-all flex items-center justify-between gap-3 ${
                  pocketBuzzed ? 'scale-[1.02]' : 'hover:border-white/30'
                }`}
                style={{
                  background: pocketBuzzed ? `${activeCoach.color}25` : 'rgba(12, 12, 20, 0.8)',
                  borderColor: pocketBuzzed ? activeCoach.color : 'rgba(255,255,255,0.1)',
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: activeCoach.color }}>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{pocketBuzzed ? 'Pocket Buzzing Now!' : 'Test Pocket Buzz Loop'}</span>
                  </div>
                  <div className="text-[11px] text-gray-300 font-mono truncate mt-0.5">
                    {identity.vibrationPreview}
                  </div>
                </div>
                <BellRing
                  className={`w-4 h-4 shrink-0 ${pocketBuzzed ? 'animate-bounce' : ''}`}
                  style={{ color: activeCoach.color }}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
