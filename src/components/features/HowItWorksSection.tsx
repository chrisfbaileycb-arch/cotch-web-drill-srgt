import { useScrollReveal } from '@/hooks/useScrollReveal';
import {
  Bot,
  Calendar,
  CheckCircle2,
  Mic,
  Smartphone,
  Target,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: Bot,
    title: 'Select or Engineer Your Coach',
    description:
      'Start with our 4 standard AI personalities ($5 Pro) or open the Agent Studio ($10 Max) to build 4 custom persona & accountability coaches tailored to your workouts, goals, or deep work.',
    color: '#F59E0B',
    shadowColor: '#78350f',
    detail: '8 total coach slots available',
  },
  {
    step: '02',
    icon: Target,
    title: 'Define Non-Negotiable Goals',
    description:
      'Create daily, weekly, or monthly targets across 6 life areas (Work, Health, Learning, Finance, Creative, Relationships). Unscheduled goals are immediately flagged.',
    color: '#EF4444',
    shadowColor: '#7f1d1d',
    detail: 'Zero unscheduled drift',
  },
  {
    step: '03',
    icon: Calendar,
    title: 'Lock Blocks onto the 7-Day Grid',
    description:
      'Assign specific hours on the weekly time grid and pair each execution block with the exact standard or custom coach best suited to hold you accountable.',
    color: '#8B5CF6',
    shadowColor: '#3b0764',
    detail: 'The calendar is truth',
  },
  {
    step: '04',
    icon: Smartphone,
    title: 'Get the Buzz in Your Pocket',
    description:
      'When an execution block starts or a goal drifts, the Service Worker fires an actionable push notification with hardware vibration calibrated to your Intensity Level (1–5).',
    color: '#10B981',
    shadowColor: '#064e3b',
    detail: 'Actionable Complete / Snooze push',
  },
  {
    step: '05',
    icon: Mic,
    title: 'Check In by Voice or Text',
    description:
      'Speak naturally to your coach hands-free. Receive immediate spoken briefings and protocol audits synthesized in your active coach’s distinct vocal cadence.',
    color: '#06B6D4',
    shadowColor: '#164e63',
    detail: 'Hands-free voice dispatch',
  },
  {
    step: '06',
    icon: CheckCircle2,
    title: 'Compound Daily Execution',
    description:
      'Complete blocks directly from your pocket notification or workspace dashboard. Every completed session updates your real-time Firestore goal progress.',
    color: '#F97316',
    shadowColor: '#7c2d12',
    detail: 'Real-time Firebase sync',
  },
];

function StepCard({ step, index }: { step: (typeof STEPS)[0]; index: number }) {
  const ref = useScrollReveal();
  const Icon = step.icon;

  return (
    <div
      ref={ref}
      className="fade-in-section relative rounded-2xl p-6 bg-[#141420] group hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
      style={{
        border: `2px solid ${step.color}38`,
        boxShadow: `5px 5px 0 ${step.color}22`,
        animationDelay: `${index * 0.08}s`,
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
            style={{
              background: `${step.color}18`,
              border: `1.5px solid ${step.color}55`,
              color: step.color,
            }}
          >
            <Icon className="w-5 h-5" />
          </div>
          <span
            className="text-xs font-black tracking-widest uppercase tabular-nums px-2.5 py-1 rounded-md"
            style={{
              background: `${step.color}15`,
              color: step.color,
              border: `1px solid ${step.color}40`,
            }}
          >
            STEP {step.step}
          </span>
        </div>

        <h3
          className="text-lg font-black text-white mb-2"
          style={{ fontFamily: 'Nunito, sans-serif' }}
        >
          {step.title}
        </h3>

        <p
          className="text-sm text-gray-400 leading-relaxed mb-5"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
        >
          {step.description}
        </p>
      </div>

      <div
        className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold"
        style={{ color: step.color }}
      >
        <span>{step.detail}</span>
        <span>→</span>
      </div>
    </div>
  );
}

export default function HowItWorksSection() {
  const titleRef = useScrollReveal();

  return (
    <section id="how-it-works" className="py-24 px-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(245,158,11,0.6) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="max-w-7xl mx-auto relative">
        <div ref={titleRef} className="fade-in-section text-center mb-16">
          <p
            className="text-xs font-black uppercase tracking-[0.2em] text-amber-400 mb-3"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            Closed-Loop Accountability Architecture · Calendar + Voice + Pocket Push
          </p>
          <h2
            className="text-4xl sm:text-5xl font-black text-white mb-4"
            style={{ fontFamily: 'Nunito, sans-serif' }}
          >
            How HeyCoach{' '}
            <span className="text-amber-400">Eliminates Drift</span>
          </h2>
          <p
            className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            From engineering your custom coach to receiving an actionable pocket buzz at the exact minute a block begins.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STEPS.map((step, i) => (
            <StepCard key={step.step} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
