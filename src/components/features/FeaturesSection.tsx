import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { CoachAvatar, CoachWaveformMeter } from '@/components/ui/CoachAvatar';
import { ArrowUpRight, Check } from 'lucide-react';

const TABS = [
  {
    id: 'today',
    label: 'Today Command',
    headline: 'Your Day Framed by Your Active Coach',
    color: '#F59E0B',
    description:
      'Wake up to an individualized morning dispatch from your active standard or custom-built coach, paired with a real-time execution block checklist and unscheduled drift alerts.',
    points: [
      'Bespoke Coach Dossier banner with live spoken audio briefing',
      'One-tap Complete or Snooze (+1h) synced to Firebase Firestore',
      'Automatic unscheduled goal placement alerts so zero goals drift',
      'Integrated Pocket Buzz & Service Worker push controls',
    ],
    mockup: (
      <div className="rounded-3xl bg-[#141420] border-2 border-amber-500/40 p-5 space-y-3.5 shadow-[6px_6px_0_#78350f]">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <CoachAvatar personaId="core" accentColor="#F59E0B" size="md" active />
            <div>
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                CORE-02 // MENTOR · LEVEL 3
              </div>
              <div className="text-lg font-black text-white" style={{ fontFamily: 'Nunito, sans-serif' }}>
                Coach Core Briefing
              </div>
            </div>
          </div>
          <CoachWaveformMeter color="#F59E0B" active bars={10} />
        </div>
        <div className="bg-[#0c0c14] border border-amber-500/30 rounded-xl p-3.5 border-l-4 border-l-amber-500">
          <div className="text-xs text-gray-200 leading-relaxed font-medium">
            “Deep Work is your anchor block today. 4 of 6 sessions are complete — lock in your 2:00 PM sprint before checking messages.”
          </div>
        </div>
        {[
          { time: '09:00 AM', title: 'Core Architecture Sprint', coach: 'Builder', done: true },
          { time: '02:00 PM', title: 'Customer Onboarding Review', coach: 'Coach Core', done: false },
          { time: '05:30 PM', title: 'Upper Body Strength Protocol', coach: 'Iron Rep Coach', done: false },
        ].map((s) => (
          <div
            key={s.title}
            className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
              s.done ? 'opacity-60 border-white/5 bg-[#0c0c14]/60' : 'border-white/10 bg-[#181826]'
            }`}
          >
            <div className="min-w-0">
              <div className={`text-xs font-black ${s.done ? 'line-through text-gray-500' : 'text-white'}`}>
                {s.title}
              </div>
              <div className="text-[11px] text-gray-400">
                {s.time} · Coach: <span className="text-amber-300 font-semibold">{s.coach}</span>
              </div>
            </div>
            {s.done ? (
              <span className="text-emerald-400 text-xs font-black">Done ✓</span>
            ) : (
              <span className="text-[11px] bg-amber-400 text-[#0c0c14] px-2.5 py-1 rounded-lg font-black">
                Mark Done
              </span>
            )}
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'studio',
    label: 'Agent Studio ($10)',
    headline: '4 Custom Coach Slots (8 Total Coaches)',
    color: '#EF4444',
    description:
      'On the $10/mo ($100/yr Save $20) Max tier, unlock 4 Custom Coach Slots (8 Total Coaches). Pick from our 4 built-in 3D character presets or upload a custom portrait with matching amber rim lighting.',
    points: [
      '4 Custom Coach Slots (8 Total Coaches) — custom_slot_1 through custom_slot_4',
      '1-click archetypes: Workout Coach, Goal Strategist, Deep Work Lead, Recovery Guard',
      '3D Avatar Selector + custom character portrait upload with voice-reactive pulse ring',
      'Assign specific calendar blocks to specific custom agents',
    ],
    mockup: (
      <div className="rounded-3xl bg-[#141417] border-2 border-amber-500/40 p-5 space-y-3.5 shadow-[6px_6px_0_#78350f]">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <span className="text-xs font-black uppercase tracking-wider text-amber-400">
            Agent Studio
          </span>
          <span className="text-xs font-bold text-emerald-400">4 Custom Coach Slots (8 Total Coaches)</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { slot: 1, name: 'Iron Rep Coach', spec: 'Workout & Fitness', preset: 'drill', color: '#EF4444', lvl: 4 },
            { slot: 2, name: 'North Star Architect', spec: 'Goal Setting & Strategy', preset: 'drift', color: '#F59E0B', lvl: 3 },
            { slot: 3, name: 'Zero-Context Switcher', spec: 'Deep Work & Output', preset: 'builder', color: '#8B5CF6', lvl: 5 },
            { slot: 4, name: 'Metabolic & Sleep Guard', spec: 'Nutrition & Recovery', preset: 'core', color: '#10B981', lvl: 2 },
          ].map((a) => (
            <div
              key={a.slot}
              className="rounded-2xl p-3 bg-[#0B0B0D] border flex items-center gap-3"
              style={{ borderColor: `${a.color}55` }}
            >
              <CoachAvatar
                personaId={`custom_slot_${a.slot}`}
                avatarPreset={a.preset}
                specialty={a.spec}
                accentColor={a.color}
                size="sm"
                active
              />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: a.color }}>
                  Slot #{a.slot} · L{a.lvl}
                </div>
                <div className="text-xs font-black text-white truncate">{a.name}</div>
                <div className="text-[11px] text-gray-400 truncate">{a.spec}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'planner',
    label: '7-Day Planner',
    headline: 'The Calendar Is Truth',
    color: '#8B5CF6',
    description:
      'A structured 7-day time-grid planner with one-click hour scheduling. Link every block to an active goal and assign either a standard coach or one of your 4 custom agents.',
    points: [
      '7-day week strip with per-day completion counters',
      'Tap any hour slot (6:00 AM – 9:00 PM) to schedule an execution block',
      'Link sessions directly to active goals to prevent drift warnings',
      'Automatic Service Worker timer sync for upcoming blocks',
    ],
    mockup: (
      <div className="rounded-3xl bg-[#141420] border-2 border-purple-500/40 p-5 space-y-3.5 shadow-[6px_6px_0_#3b0764]">
        <div className="grid grid-cols-7 gap-1.5">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
            <div
              key={d}
              className={`p-2 rounded-xl text-center border ${
                i === 2 ? 'bg-purple-500/20 border-purple-400 text-white' : 'bg-[#0c0c14] border-white/10 text-gray-400'
              }`}
            >
              <div className="text-[10px] font-bold">{d}</div>
              <div className="text-xs font-black mt-0.5">{16 + i}</div>
            </div>
          ))}
        </div>
        <div className="space-y-2 pt-2">
          {[
            { time: '09:00 AM', title: 'Product Architecture Block', coach: 'Builder', color: '#8B5CF6' },
            { time: '12:00 PM', title: 'Zone 2 Conditioning Run', coach: 'Iron Rep Coach', color: '#EF4444' },
            { time: '03:00 PM', title: 'Q4 Milestone Audit', coach: 'North Star Architect', color: '#F59E0B' },
          ].map((b) => (
            <div
              key={b.time}
              className="flex items-center justify-between p-3 rounded-xl bg-[#0c0c14] border-l-4"
              style={{ borderLeftColor: b.color }}
            >
              <div>
                <div className="text-xs font-black text-white">{b.title}</div>
                <div className="text-[11px] text-gray-400">{b.time} · Assigned to {b.coach}</div>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{ background: `${b.color}20`, color: b.color }}>
                Armed
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'voice',
    label: 'Voice & Pocket Buzz',
    headline: 'Spoken Briefings + Actionable Pocket Push',
    color: '#06B6D4',
    description:
      'Accountability does not stop when you close the tab. HeyCoach combines hands-free live voice coaching with a Web Push Service Worker and intensity-calibrated pocket vibration.',
    points: [
      'Service Worker push notifications with ✓ Complete and ⏳ Snooze actions',
      'Hardware vibration patterns scaled from Level 1 (120ms) to Level 5 (Maximum Alarm)',
      'Hands-free microphone capture + spoken Web Speech dispatch',
      'Immutable Firestore coaching dispatch history',
    ],
    mockup: (
      <div className="rounded-3xl bg-[#141420] border-2 border-cyan-500/40 p-5 space-y-3.5 shadow-[6px_6px_0_#164e63]">
        <div className="rounded-2xl bg-[#0c0c14] border border-cyan-500/40 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-black text-cyan-400 uppercase tracking-wider">
              OS Push Notification · Pocket Buzz [320-90-320-90-420ms]
            </span>
            <span className="text-gray-400">now</span>
          </div>
          <div className="text-xs font-black text-white">
            Iron Rule (The Alligator) · Block Starting Now (09:00 AM)
          </div>
          <div className="text-xs text-gray-300">
            “90-Minute Deep Work Block” is active. Lock in or tap below to update Firestore.
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
              ✓ Mark Block Done
            </span>
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-gray-300 text-[11px] font-bold">
              ⏳ Snooze +1h
            </span>
          </div>
        </div>
        <div className="rounded-2xl bg-[#0c0c14] border border-white/10 p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CoachAvatar personaId="drill" accentColor="#EF4444" size="sm" active speaking />
            <div>
              <div className="text-xs font-black text-white">Live Voice Dispatch Active</div>
              <div className="text-[11px] text-gray-400">Tap microphone to speak check-in</div>
            </div>
          </div>
          <CoachWaveformMeter color="#06B6D4" active bars={12} />
        </div>
      </div>
    ),
  },
];

export default function FeaturesSection() {
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const navigate = useNavigate();
  const titleRef = useScrollReveal();
  const active = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <section id="features" className="py-24 px-6 relative overflow-hidden bg-[#0e0e1a]">
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(139,92,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.3) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="max-w-7xl mx-auto relative">
        <div ref={titleRef} className="fade-in-section text-center mb-12">
          <p
            className="text-xs font-black uppercase tracking-[0.2em] text-amber-400 mb-3"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            Platform Architecture · Real-Time Firestore + Service Worker Push
          </p>
          <h2
            className="text-4xl sm:text-5xl font-black text-white mb-4"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            Built to Keep You{' '}
            <span style={{ color: active.color, transition: 'color 0.25s' }}>
              Locked In
            </span>
          </h2>
        </div>

        {/* Architectural Segmented Tab Bar */}
        <div className="flex flex-wrap gap-2.5 justify-center mb-12">
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all duration-200"
                style={{
                  fontFamily: 'Nunito, sans-serif',
                  background: isSelected ? tab.color : '#141420',
                  color: isSelected ? '#0c0c14' : '#d1d5db',
                  border: `2px solid ${isSelected ? tab.color : 'rgba(255,255,255,0.12)'}`,
                  boxShadow: isSelected ? `4px 4px 0 ${tab.color}45` : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h3
              className="text-3xl sm:text-4xl font-black mb-4"
              style={{ fontFamily: 'Nunito, sans-serif', color: active.color }}
            >
              {active.headline}
            </h3>
            <p
              className="text-base text-gray-300 mb-6 leading-relaxed"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            >
              {active.description}
            </p>
            <ul className="space-y-3">
              {active.points.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span
                    className="w-5 h-5 rounded-md flex items-center justify-center text-xs flex-shrink-0 mt-0.5 font-black"
                    style={{ background: `${active.color}20`, color: active.color }}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className="text-sm text-gray-200"
                    style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                  >
                    {point}
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() =>
                navigate(`/app?tab=${active.id === 'voice' ? 'coach' : active.id}`)
              }
              className="mt-8 px-6 py-3.5 rounded-xl font-black text-sm transition-all hover:brightness-110 inline-flex items-center gap-2"
              style={{
                background: active.color,
                color: '#0c0c14',
                fontFamily: 'Nunito, sans-serif',
                border: `2px solid ${active.color}`,
                boxShadow: `4px 4px 0 ${active.color}50`,
              }}
            >
              <span>Open {active.label} in Workspace</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="transition-all duration-300">{active.mockup}</div>
        </div>
      </div>
    </section>
  );
}
