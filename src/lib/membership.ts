export type MembershipTier = 'starter' | 'pro' | 'max';
export type BillingCycle = 'free' | 'monthly' | 'annual';
export type BuiltInPersonaId = 'core' | 'drift' | 'drill' | 'builder';
export type CustomAgentAvatarPreset = BuiltInPersonaId | 'custom';
export type CoachPersonaId = string; // BuiltInPersonaId (or legacy 'zen') or custom agentId ('custom_*')
export type LifeArea = 'Work' | 'Health' | 'Learning' | 'Finance' | 'Creative' | 'Relationships';
export type GoalHorizon = 'daily' | 'weekly' | 'monthly';
export type DayPart = 'morning' | 'midday' | 'evening';

/**
 * Single source of truth for the custom agent tier copy across the entire app
 * (landing page, pricing matrix, Membership tab, Agent Studio header, unlock buttons, and upgrade modal).
 */
export const CUSTOM_TIER_STANDARD_COPY = '4 Custom Coach Slots (8 Total Coaches)';

export type CustomAgentSpecialty =
  | 'Workout & Fitness'
  | 'Goal Setting & Strategy'
  | 'Deep Work & Output'
  | 'Nutrition & Recovery'
  | 'Finance & Wealth'
  | 'Custom Accountability';

export type CustomAgentStyle =
  | 'Tactical & Direct'
  | 'High-Energy Athletic'
  | 'Socratic & Strategic'
  | 'Calm & Analytical';

export type CustomAgentAccentColor =
  | '#EF4444'
  | '#F59E0B'
  | '#10B981'
  | '#06B6D4'
  | '#8B5CF6'
  | '#EC4899';

export const CUSTOM_AGENT_SPECIALTIES: CustomAgentSpecialty[] = [
  'Workout & Fitness',
  'Goal Setting & Strategy',
  'Deep Work & Output',
  'Nutrition & Recovery',
  'Finance & Wealth',
  'Custom Accountability',
];

export const CUSTOM_AGENT_STYLES: CustomAgentStyle[] = [
  'Tactical & Direct',
  'High-Energy Athletic',
  'Socratic & Strategic',
  'Calm & Analytical',
];

export const CUSTOM_AGENT_COLORS: { hex: CustomAgentAccentColor; label: string }[] = [
  { hex: '#EF4444', label: 'Crimson' },
  { hex: '#F59E0B', label: 'Amber' },
  { hex: '#10B981', label: 'Emerald' },
  { hex: '#06B6D4', label: 'Cyan' },
  { hex: '#8B5CF6', label: 'Violet' },
  { hex: '#EC4899', label: 'Rose' },
];

export interface CustomAgentBlueprintPreset {
  id: string;
  label: string;
  name: string;
  specialty: CustomAgentSpecialty;
  tagline: string;
  coachingStyle: CustomAgentStyle;
  accountabilityProtocol: string;
  signaturePhrase: string;
  accentColor: CustomAgentAccentColor;
  defaultIntensity: number;
  avatarPreset: BuiltInPersonaId;
}

export const CUSTOM_AGENT_PRESETS: CustomAgentBlueprintPreset[] = [
  {
    id: 'workout',
    label: 'Workout & Strength Coach',
    name: 'Iron Rep Coach',
    specialty: 'Workout & Fitness',
    tagline: 'Progressive overload, zero skipped training blocks.',
    coachingStyle: 'High-Energy Athletic',
    accountabilityProtocol:
      'Hold me to 4 training sessions per week. Verify warm-up, main compound lifts, and post-workout mobility before marking any fitness block complete.',
    signaturePhrase: 'The bar is loaded and your training window is open. Let us get the reps in.',
    accentColor: '#EF4444',
    defaultIntensity: 4,
    avatarPreset: 'drill',
  },
  {
    id: 'goal_setting',
    label: 'Goal-Setting Strategist',
    name: 'North Star Architect',
    specialty: 'Goal Setting & Strategy',
    tagline: 'Break 90-day milestones into non-negotiable daily blocks.',
    coachingStyle: 'Socratic & Strategic',
    accountabilityProtocol:
      'Audit every active goal for a clear definition of done and force at least 2 calendar blocks per week for my highest-leverage milestone.',
    signaturePhrase: 'An unscheduled goal is just a wish. Which block moves the needle today?',
    accentColor: '#F59E0B',
    defaultIntensity: 3,
    avatarPreset: 'drift',
  },
  {
    id: 'deep_work',
    label: 'Deep Work Sprint Lead',
    name: 'Zero-Context Switcher',
    specialty: 'Deep Work & Output',
    tagline: 'Protect 90-minute maker blocks from shallow noise.',
    coachingStyle: 'Tactical & Direct',
    accountabilityProtocol:
      'Enforce single-task focus during morning blocks. Flag any session snoozed more than once and demand a shipped artifact before noon.',
    signaturePhrase: 'Close the tabs. Your 90-minute deep work sprint starts right now.',
    accentColor: '#8B5CF6',
    defaultIntensity: 5,
    avatarPreset: 'builder',
  },
  {
    id: 'recovery',
    label: 'Nutrition & Recovery Coach',
    name: 'Metabolic & Sleep Guard',
    specialty: 'Nutrition & Recovery',
    tagline: 'Fuel performance, protect sleep wind-down, prevent burnout.',
    coachingStyle: 'Calm & Analytical',
    accountabilityProtocol:
      'Check hydration, protein targets, and evening wind-down cutoffs so high output stays sustainable across the full week.',
    signaturePhrase: 'Recovery is where adaptation happens. Honor your evening cutoff tonight.',
    accentColor: '#10B981',
    defaultIntensity: 2,
    avatarPreset: 'core',
  },
];

export interface MembershipPlanSpec {
  tier: MembershipTier;
  name: string;
  audience: string;
  tagline: string;
  accentColor: string;
  borderColor: string;
  monthlyPriceDollars: number;
  annualPriceDollars: number;
  annualEffectiveMonthlyDollars: string;
  annualSavingsDollars: number;
  monthlyCents: number;
  annualCents: number;
  annualSavingsCents: number;
  maxActiveGoals: number | null; // null = unlimited
  allowedPersonas: BuiltInPersonaId[];
  maxCustomAgents: number;
  maxIntensityLevel: number;
  voiceCoachingIncluded: boolean;
  driftAlertsIncluded: boolean;
  highlight?: boolean;
  badgeText?: string;
  features: string[];
}

export const MEMBERSHIP_TIERS: MembershipPlanSpec[] = [
  {
    tier: 'starter',
    name: 'Starter',
    audience: 'For daily habit starters',
    tagline: 'Build consistent daily execution with Coach Core and structured goal tracking.',
    accentColor: '#10B981',
    borderColor: '#064e3b',
    monthlyPriceDollars: 0,
    annualPriceDollars: 0,
    annualEffectiveMonthlyDollars: '0.00',
    annualSavingsDollars: 0,
    monthlyCents: 0,
    annualCents: 0,
    annualSavingsCents: 0,
    maxActiveGoals: 5,
    allowedPersonas: ['core'],
    maxCustomAgents: 0,
    maxIntensityLevel: 2,
    voiceCoachingIncluded: false,
    driftAlertsIncluded: false,
    features: [
      '1 Standard Coach Persona (Coach Core)',
      'Up to 5 active goals',
      'Intensity Levels 1–2 (Gentle & Steady)',
      'Today agenda & daily session check-offs',
      'Text coach check-ins',
    ],
  },
  {
    tier: 'pro',
    name: 'Pro Coach',
    audience: 'For all 4 built-in 3D coaches',
    tagline: 'Unlock all 4 built-in 3D Coach Personas, unlimited goals across 6 life areas, and the 7-day planner.',
    accentColor: '#F59E0B',
    borderColor: '#78350f',
    monthlyPriceDollars: 5,
    annualPriceDollars: 50,
    annualEffectiveMonthlyDollars: '4.17',
    annualSavingsDollars: 10,
    monthlyCents: 500,
    annualCents: 5000,
    annualSavingsCents: 1000,
    maxActiveGoals: null,
    allowedPersonas: ['core', 'drift', 'drill', 'builder'],
    maxCustomAgents: 0,
    maxIntensityLevel: 4,
    voiceCoachingIncluded: false,
    driftAlertsIncluded: true,
    features: [
      'All 4 Built-In 3D Coaches (Coach Core, Drift Breaker, Iron Rule, Builder)',
      'Unlimited goals across all 6 life areas',
      'Intensity Levels 1–4 (up to Sharp)',
      'Full 7-day time-grid calendar planner',
      'Unscheduled goal placement alerts',
    ],
  },
  {
    tier: 'max',
    name: 'Max · Build Your Own Agent',
    audience: CUSTOM_TIER_STANDARD_COPY,
    tagline: `${CUSTOM_TIER_STANDARD_COPY} — design Workout, Goal-Setting, Deep Work, or Recovery coaches with custom 3D avatars and protocols. $100/yr saves $20 upfront.`,
    accentColor: '#EF4444',
    borderColor: '#7f1d1d',
    monthlyPriceDollars: 10,
    annualPriceDollars: 100,
    annualEffectiveMonthlyDollars: '8.33',
    annualSavingsDollars: 20,
    monthlyCents: 1000,
    annualCents: 10000,
    annualSavingsCents: 2000,
    maxActiveGoals: null,
    allowedPersonas: ['core', 'drift', 'drill', 'builder'],
    maxCustomAgents: 4,
    maxIntensityLevel: 5,
    voiceCoachingIncluded: true,
    driftAlertsIncluded: true,
    highlight: true,
    badgeText: '4 Custom Coach Slots · Save $20/yr',
    features: [
      'Everything in Pro ($5 tier — all 4 built-in 3D coaches)',
      `${CUSTOM_TIER_STANDARD_COPY} inside Agent Studio`,
      '3D Avatar Selector + custom character portrait uploads with amber rim lighting',
      'Level 5 "Maximum" Zero-Tolerance Intensity & snooze guardrails',
      'Hands-free live Voice Coaching & spoken dispatch in your custom agent’s persona',
      '$100/yr upfront option ($20 annual savings vs $10/mo)',
    ],
  },
];

export function getTierSpec(tier: MembershipTier): MembershipPlanSpec {
  return MEMBERSHIP_TIERS.find((t) => t.tier === tier) ?? MEMBERSHIP_TIERS[0];
}

export function getPricingTuple(
  tier: MembershipTier,
  cycle: 'monthly' | 'annual'
): {
  billingCycle: BillingCycle;
  priceCents: number;
  annualSavingsCents: number;
  displayPrice: string;
  cadenceLabel: string;
} {
  const spec = getTierSpec(tier);
  if (tier === 'starter') {
    return {
      billingCycle: 'free',
      priceCents: 0,
      annualSavingsCents: 0,
      displayPrice: '$0',
      cadenceLabel: 'forever free',
    };
  }
  if (cycle === 'annual') {
    return {
      billingCycle: 'annual',
      priceCents: spec.annualCents,
      annualSavingsCents: spec.annualSavingsCents,
      displayPrice: `$${spec.annualPriceDollars}`,
      cadenceLabel: `per year (save $${spec.annualSavingsDollars})`,
    };
  }
  return {
    billingCycle: 'monthly',
    priceCents: spec.monthlyCents,
    annualSavingsCents: 0,
    displayPrice: `$${spec.monthlyPriceDollars}`,
    cadenceLabel: 'per month',
  };
}

export interface PersonaInfo {
  id: string;
  name: string;
  subtitle: string;
  tagline: string;
  color: string;
  avatarPreset: CustomAgentAvatarPreset;
  defaultGreeting: string;
  isCustom?: boolean;
  specialty?: CustomAgentSpecialty;
  coachingStyle?: CustomAgentStyle;
  accountabilityProtocol?: string;
}

export const PERSONA_MAP: Record<BuiltInPersonaId, PersonaInfo> = {
  core: {
    id: 'core',
    name: 'Coach Core',
    subtitle: 'Athletic Techwear Mentor',
    tagline: 'Firm, warm, and direct execution partner.',
    color: '#F59E0B',
    avatarPreset: 'core',
    defaultGreeting: 'The day is moving. Let us lock your anchor blocks and stay ahead of the clock.',
  },
  drift: {
    id: 'drift',
    name: 'Drift Breaker',
    subtitle: 'The Donkey · Schedule Enforcer',
    tagline: 'No excuses. Stubbornly refuses procrastination.',
    color: '#F59E0B',
    avatarPreset: 'drift',
    defaultGreeting: 'No excuses. Let us lock it in — your schedule does not negotiate with drift.',
  },
  drill: {
    id: 'drill',
    name: 'Iron Rule',
    subtitle: 'The Alligator · Discipline Commander',
    tagline: 'Level 4–5 intensity. Results only.',
    color: '#EF4444',
    avatarPreset: 'drill',
    defaultGreeting: 'Whistle is up. The clock is running — every unscheduled goal is drift.',
  },
  builder: {
    id: 'builder',
    name: 'Builder',
    subtitle: 'The Furry Mentor · Sprint Lead',
    tagline: 'Creative sprints & deep-work execution.',
    color: '#8B5CF6',
    avatarPreset: 'builder',
    defaultGreeting: 'Every calendar block is a commit. Cut scope if needed, but ship output today.',
  },
};

export const BUILTIN_PERSONA_IDS: BuiltInPersonaId[] = ['core', 'drift', 'drill', 'builder'];

export function isBuiltInPersonaId(personaId: string | undefined): boolean {
  if (!personaId) return false;
  return personaId === 'zen' || BUILTIN_PERSONA_IDS.includes(personaId as BuiltInPersonaId);
}

export function normalizeBuiltInPersonaId(personaId: string | undefined): BuiltInPersonaId | null {
  if (!personaId) return null;
  if (personaId === 'zen') return 'drift';
  if (BUILTIN_PERSONA_IDS.includes(personaId as BuiltInPersonaId)) {
    return personaId as BuiltInPersonaId;
  }
  return null;
}

export interface CustomAgentSummary {
  agentId: string;
  slotIndex: number;
  name: string;
  specialty: CustomAgentSpecialty;
  tagline: string;
  coachingStyle: CustomAgentStyle;
  accountabilityProtocol: string;
  signaturePhrase: string;
  accentColor: CustomAgentAccentColor;
  defaultIntensity: number;
  avatarPreset?: CustomAgentAvatarPreset;
}

export function resolvePersonaInfo(
  personaId: string | undefined,
  customAgents: CustomAgentSummary[] = []
): PersonaInfo {
  const normalizedBuiltIn = normalizeBuiltInPersonaId(personaId);
  if (normalizedBuiltIn) {
    return PERSONA_MAP[normalizedBuiltIn];
  }
  const foundCustom = customAgents.find((a) => a.agentId === personaId);
  if (foundCustom) {
    return {
      id: foundCustom.agentId,
      name: foundCustom.name,
      subtitle: foundCustom.specialty,
      tagline: `${foundCustom.specialty} · ${foundCustom.tagline}`,
      color: foundCustom.accentColor,
      avatarPreset: foundCustom.avatarPreset ?? 'core',
      defaultGreeting: `${foundCustom.signaturePhrase} [Protocol: ${foundCustom.accountabilityProtocol}]`,
      isCustom: true,
      specialty: foundCustom.specialty,
      coachingStyle: foundCustom.coachingStyle,
      accountabilityProtocol: foundCustom.accountabilityProtocol,
    };
  }
  return PERSONA_MAP.core;
}

export const INTENSITY_LABELS: Record<number, { label: string; color: string; summary: string }> = {
  1: { label: 'Gentle', color: '#10B981', summary: 'Warm reminders, zero pressure' },
  2: { label: 'Steady', color: '#06B6D4', summary: 'Consistent cadence, calm tone' },
  3: { label: 'Firm', color: '#F59E0B', summary: 'Clear expectations & direct nudges' },
  4: { label: 'Sharp', color: '#F97316', summary: 'High urgency & time-box discipline' },
  5: { label: 'Maximum', color: '#EF4444', summary: 'Zero-tolerance accountability' },
};

export const LIFE_AREAS: { name: LifeArea; color: string }[] = [
  { name: 'Work', color: '#3B82F6' },
  { name: 'Health', color: '#10B981' },
  { name: 'Learning', color: '#F59E0B' },
  { name: 'Finance', color: '#06B6D4' },
  { name: 'Creative', color: '#8B5CF6' },
  { name: 'Relationships', color: '#EC4899' },
];

export function buildCoachReply(params: {
  prompt: string;
  persona: string;
  intensity: number;
  todayTotal: number;
  todayCompleted: number;
  unscheduledGoals: string[];
  nextSessionTitle?: string;
  customAgent?: CustomAgentSummary;
}): string {
  const {
    prompt,
    persona,
    intensity,
    todayTotal,
    todayCompleted,
    unscheduledGoals,
    nextSessionTitle,
    customAgent,
  } = params;
  const lower = prompt.toLowerCase();
  const remaining = Math.max(0, todayTotal - todayCompleted);
  const normalizedPersona = persona === 'zen' ? 'drift' : persona;

  const urgencySuffix =
    intensity >= 5
      ? ' Zero excuses — execute the block now.'
      : intensity === 4
      ? ' Fifteen-minute rule: start immediately.'
      : intensity === 3
      ? ' Keep your calendar honest today.'
      : ' Take it one block at a time.';

  // Custom Build-Your-Own Agent response synthesis
  if (customAgent) {
    const protocolNote = `Mandate (${customAgent.specialty}): ${customAgent.accountabilityProtocol}`;
    if (lower.includes('goal') || lower.includes('drift') || lower.includes('unscheduled')) {
      if (unscheduledGoals.length === 0) {
        return `${customAgent.name} [${customAgent.coachingStyle}]: "${customAgent.signaturePhrase}" All active goals have calendar blocks (${todayCompleted}/${todayTotal} done today). ${protocolNote}${urgencySuffix}`;
      }
      return `${customAgent.name} [${customAgent.specialty}]: "${unscheduledGoals[0]}" (${unscheduledGoals.length} total) has zero calendar blocks. ${protocolNote} Lock a dedicated block on your grid now.${urgencySuffix}`;
    }
    if (lower.includes('agenda') || lower.includes('today') || lower.includes('workout') || lower.includes('schedule')) {
      const nextLine = nextSessionTitle
        ? `Next scheduled block: "${nextSessionTitle}".`
        : 'No remaining blocks on today’s board — schedule your next session now.';
      return `${customAgent.name} (${customAgent.coachingStyle}): ${todayCompleted}/${todayTotal} blocks completed today (${remaining} remaining). ${nextLine} ${protocolNote}${urgencySuffix}`;
    }
    return `${customAgent.name} [${customAgent.specialty}]: "${customAgent.signaturePhrase}" Heard: "${prompt.slice(0, 70)}". Applying your custom rule — ${customAgent.accountabilityProtocol}${urgencySuffix}`;
  }

  if (lower.includes('goal') || lower.includes('drift') || lower.includes('unscheduled')) {
    if (unscheduledGoals.length === 0) {
      if (normalizedPersona === 'drill') return `Iron Rule confirms: all active goals have calendar coverage. ${todayCompleted}/${todayTotal} blocks executed today.${urgencySuffix}`;
      if (normalizedPersona === 'builder') return `Every active goal has a scheduled commit block. Focus on shipping ${nextSessionTitle || 'your next sprint'}.${urgencySuffix}`;
      if (normalizedPersona === 'drift') return `Zero drift detected. Your schedule is locked and ${todayCompleted}/${todayTotal} blocks are cleared. Do not lose momentum on ${nextSessionTitle || 'the next window'}.${urgencySuffix}`;
      return `Strong discipline — zero unscheduled goals right now. You are ${todayCompleted}/${todayTotal} on today's board.${urgencySuffix}`;
    }
    const firstDrift = unscheduledGoals[0];
    if (normalizedPersona === 'drill') {
      return `${unscheduledGoals.length} goal(s) have ZERO calendar time, starting with "${firstDrift}". A goal without a block is wishful thinking. Put it on the grid.${urgencySuffix}`;
    }
    if (normalizedPersona === 'builder') {
      return `Pipeline warning: "${firstDrift}" (${unscheduledGoals.length} total) has no time block allocated. Assign a 45m sprint on the Planner tab.${urgencySuffix}`;
    }
    if (normalizedPersona === 'drift') {
      return `I am not letting "${firstDrift}" slip. ${unscheduledGoals.length} active goal(s) have zero calendar blocks — lock a window on today's grid before you move on.${urgencySuffix}`;
    }
    return `You have ${unscheduledGoals.length} goal(s) needing calendar placement — "${firstDrift}" is top of the list. Let's assign a block before midday.${urgencySuffix}`;
  }

  if (lower.includes('agenda') || lower.includes('today') || lower.includes('schedule') || lower.includes('next')) {
    const nextLine = nextSessionTitle ? `Next up: "${nextSessionTitle}".` : 'No remaining blocks scheduled today.';
    if (normalizedPersona === 'drill') {
      return `Status report: ${todayCompleted} completed, ${remaining} remaining today. ${nextLine}${urgencySuffix}`;
    }
    if (normalizedPersona === 'builder') {
      return `Daily build status: ${todayCompleted}/${todayTotal} blocks shipped. ${nextLine}${urgencySuffix}`;
    }
    if (normalizedPersona === 'drift') {
      return `Schedule check: ${todayCompleted} of ${todayTotal} blocks done, ${remaining} left. ${nextLine} No negotiation — lock in.${urgencySuffix}`;
    }
    return `Today's board sits at ${todayCompleted}/${todayTotal} completed (${remaining} left). ${nextLine}${urgencySuffix}`;
  }

  if (normalizedPersona === 'drill') {
    return `Heard: "${prompt.slice(0, 70)}". You have ${remaining} open block(s) today and ${unscheduledGoals.length} unscheduled goal(s). Action cures hesitation.${urgencySuffix}`;
  }
  if (normalizedPersona === 'builder') {
    return `Logged. Convert "${prompt.slice(0, 70)}" into a concrete 45-minute calendar block and ship the smallest working increment.${urgencySuffix}`;
  }
  if (normalizedPersona === 'drift') {
    return `Noted: "${prompt.slice(0, 60)}". Excuses stall progress — stay locked on ${nextSessionTitle || 'your next scheduled block'} right now.${urgencySuffix}`;
  }
  return `Got it. With ${todayCompleted}/${todayTotal} blocks done today, keep momentum steady${nextSessionTitle ? ` starting with "${nextSessionTitle}"` : ''}.${urgencySuffix}`;
}
