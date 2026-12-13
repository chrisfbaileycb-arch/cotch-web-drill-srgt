import { useState } from 'react';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { CoachAvatar, CoachWaveformMeter } from '@/components/ui/CoachAvatar';
import {
  INTENSITY_VIBRATION_PATTERNS,
  triggerHardwarePocketBuzz,
} from '@/lib/pushNotifications';
import { Smartphone, Volume2, VolumeX, Zap } from 'lucide-react';

interface IntensityStageSpec {
  level: number;
  label: string;
  tierRequirement: string;
  color: string;
  leadPersonaId: string;
  leadPersonaName: string;
  description: string;
  quote: string;
  energy: string;
  barWidth: string;
  speechRate: number;
}

const LEVELS: IntensityStageSpec[] = [
  {
    level: 1,
    label: 'Gentle',
    tierRequirement: 'Included in Starter ($0)',
    color: '#10B981',
    leadPersonaId: 'core',
    leadPersonaName: 'Coach Core',
    description: 'Low-friction check-ins, single soft pocket tap, spacious delivery.',
    quote: 'Take a breath. What is the single block that deserves your clearest focus today?',
    energy: 'Calm & restorative cadence',
    barWidth: '20%',
    speechRate: 0.92,
  },
  {
    level: 2,
    label: 'Steady',
    tierRequirement: 'Included in Starter ($0)',
    color: '#06B6D4',
    leadPersonaId: 'core',
    leadPersonaName: 'Coach Core',
    description: 'Reliable daily rhythm with a double steady pocket pulse before each block.',
    quote: 'Your 10:00 AM execution block starts in five minutes. Clear your desk and lock in.',
    energy: 'Consistent & grounded',
    barWidth: '40%',
    speechRate: 1.0,
  },
  {
    level: 3,
    label: 'Firm',
    tierRequirement: 'Unlocked in Pro ($5/mo)',
    color: '#F59E0B',
    leadPersonaId: 'drift',
    leadPersonaName: 'Drift Breaker',
    description: 'Direct accountability — flags unscheduled goals and demands calendar ownership.',
    quote: 'No excuses. That active goal still has zero calendar blocks assigned. Put it on the grid before noon.',
    energy: 'Stubborn zero-drift pressure',
    barWidth: '60%',
    speechRate: 1.04,
  },
  {
    level: 4,
    label: 'Sharp',
    tierRequirement: 'Unlocked in Pro ($5/mo)',
    color: '#8B5CF6',
    leadPersonaId: 'builder',
    leadPersonaName: 'Builder',
    description: 'High-velocity focus — enforces scope cuts and triggers persistent OS notifications.',
    quote: '90-minute deep work sprint is live. Close the tabs and ship the core commit now.',
    energy: 'High-conviction output mode',
    barWidth: '80%',
    speechRate: 1.09,
  },
  {
    level: 5,
    label: 'Maximum',
    tierRequirement: 'Max Tier Exclusive ($10/mo · $100/yr)',
    color: '#EF4444',
    leadPersonaId: 'drill',
    leadPersonaName: 'Iron Rule',
    description: 'Zero-tolerance execution — multi-pulse pocket alarm and strict snooze guardrails.',
    quote: 'Second snooze detected. Whistle is up and your target is still unshipped. Lock in and finish now.',
    energy: 'Zero-drift tactical command',
    barWidth: '100%',
    speechRate: 1.15,
  },
];

export default function IntensitySection() {
  const [selected, setSelected] = useState(3);
  const [speaking, setSpeaking] = useState(false);
  const [buzzing, setBuzzing] = useState(false);
  const titleRef = useScrollReveal();
  const activeLevel = LEVELS[selected - 1];
  const vibrationInfo = INTENSITY_VIBRATION_PATTERNS[activeLevel.level];

  const handleTestLevelAudioAndBuzz = () => {
    setBuzzing(true);
    triggerHardwarePocketBuzz(activeLevel.level, {
      hapticVibration: true,
      tactileAudioPulse: true,
    });
    window.setTimeout(() => setBuzzing(false), 1200);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(activeLevel.quote);
        utterance.rate = activeLevel.speechRate;
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        setSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeaking(false);
      }
    }
  };

  return (
    <section id="intensity" className="py-24 px-6 relative overflow-hidden">
      {/* Dynamic radial aura */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(ellipse at center, ${activeLevel.color}12 0%, transparent 70%)`,
        }}
      />

      <div className="max-w-5xl mx-auto relative">
        {/* Header */}
        <div ref={titleRef} className="fade-in-section text-center mb-12">
          <p
            className="text-xs font-black uppercase tracking-[0.2em] mb-3 transition-colors"
            style={{ color: activeLevel.color, fontFamily: 'Nunito, sans-serif' }}
          >
            5-Stage Intensity Dial · Calibrates Vocal Tone & Pocket Haptic Cadence
          </p>
          <h2
            className="text-4xl sm:text-5xl font-black text-white mb-4"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            Accountability on{' '}
            <span style={{ color: activeLevel.color, transition: 'color 0.3s' }}>
              Your Terms
            </span>
          </h2>
          <p
            className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Dial your standard or custom-built coach from a calm Level 1 nudge to a Level 5 zero-tolerance pocket alarm. Adjust anytime as your week’s pressure shifts.
          </p>
        </div>

        {/* 5-Stage Selector Matrix */}
        <div className="grid grid-cols-5 gap-2.5 sm:gap-4 mb-8">
          {LEVELS.map((lvl) => {
            const isSelected = selected === lvl.level;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  if (speaking && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    setSpeaking(false);
                  }
                  setSelected(lvl.level);
                }}
                className="p-3 sm:p-4 rounded-2xl flex flex-col items-center gap-2 transition-all duration-200 text-center"
                style={{
                  background: isSelected ? `${lvl.color}1e` : '#141420',
                  border: `2px solid ${isSelected ? lvl.color : 'rgba(255,255,255,0.1)'}`,
                  boxShadow: isSelected ? `4px 4px 0 ${lvl.color}45` : 'none',
                  transform: isSelected ? 'translateY(-3px)' : 'none',
                }}
              >
                <span
                  className="text-xs font-black uppercase tracking-wider tabular-nums"
                  style={{ color: isSelected ? lvl.color : '#9ca3af' }}
                >
                  LVL 0{lvl.level}
                </span>
                <span
                  className="text-sm sm:text-base font-black text-white"
                  style={{ fontFamily: 'Nunito, sans-serif' }}
                >
                  {lvl.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Level Telemetry & Voice/Buzz Preview Card */}
        <div
          className="rounded-3xl p-6 sm:p-8 transition-all duration-300"
          style={{
            background: `radial-gradient(120% 120% at 15% 10%, ${activeLevel.color}1f 0%, #141420 65%)`,
            border: `2px solid ${activeLevel.color}70`,
            boxShadow: `8px 8px 0 ${activeLevel.color}25`,
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 mb-6 border-b border-white/10">
            <div className="flex items-center gap-4">
              <CoachAvatar
                personaId={activeLevel.leadPersonaId}
                avatarPreset={activeLevel.leadPersonaId}
                accentColor={activeLevel.color}
                size="xl"
                variant="card"
                active
                speaking={speaking || buzzing}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1">
                  <span style={{ color: activeLevel.color }}>
                    Level {activeLevel.level} · {activeLevel.label}
                  </span>
                  <span className="text-gray-500">·</span>
                  <span className="text-gray-300">{activeLevel.tierRequirement}</span>
                </div>
                <h3
                  className="text-2xl sm:text-3xl font-black text-white"
                  style={{ fontFamily: 'Nunito, sans-serif' }}
                >
                  {activeLevel.leadPersonaName} at Level {activeLevel.level}
                </h3>
                <p className="text-sm text-gray-300 mt-1">{activeLevel.description}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestLevelAudioAndBuzz}
              className="px-5 py-3.5 rounded-xl font-black text-xs sm:text-sm transition-all hover:brightness-110 flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
              style={{
                background: activeLevel.color,
                color: '#0c0c14',
                fontFamily: 'Nunito, sans-serif',
              }}
            >
              {speaking ? (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Stop Level {activeLevel.level} Sample</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Test L{activeLevel.level} Voice & Pocket Buzz</span>
                </>
              )}
            </button>
          </div>

          {/* Intensity Bar + Pocket Haptic Pattern */}
          <div className="grid md:grid-cols-2 gap-6 items-center">
            <div
              className="rounded-2xl p-4 border-l-4 bg-[#0c0c14]/80"
              style={{
                borderLeftColor: activeLevel.color,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="text-[11px] font-black uppercase tracking-wider"
                  style={{ color: activeLevel.color }}
                >
                  Spoken Dispatch at Level {activeLevel.level}
                </span>
                <CoachWaveformMeter color={activeLevel.color} active={speaking} bars={12} />
              </div>
              <p className="text-sm text-gray-100 italic leading-relaxed">
                “{activeLevel.quote}”
              </p>
            </div>

            <div className="rounded-2xl p-4 bg-[#0c0c14]/80 border border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" style={{ color: activeLevel.color }} />
                  <span>Pocket Haptic Cadence</span>
                </span>
                <span
                  className="font-mono text-[11px] font-bold"
                  style={{ color: activeLevel.color }}
                >
                  {vibrationInfo?.label}
                </span>
              </div>

              {/* Visual representation of the vibration array */}
              <div className="flex items-center gap-1.5 h-7 px-2 rounded-lg bg-[#141420] border border-white/5">
                {vibrationInfo?.pattern.map((ms, i) => {
                  const isPulse = i % 2 === 0;
                  return (
                    <div
                      key={i}
                      className={`h-3 rounded transition-all ${
                        buzzing && isPulse ? 'scale-y-125 brightness-125' : ''
                      }`}
                      style={{
                        flex: Math.max(1, Math.round(ms / 80)),
                        background: isPulse ? activeLevel.color : 'rgba(255,255,255,0.08)',
                      }}
                      title={`${isPulse ? 'Vibrate' : 'Pause'} ${ms}ms`}
                    />
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-400">
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3" style={{ color: activeLevel.color }} />
                  <span>{activeLevel.energy}</span>
                </span>
                <span className="font-mono text-gray-300">
                  [{vibrationInfo?.pattern.join(' · ')} ms]
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
