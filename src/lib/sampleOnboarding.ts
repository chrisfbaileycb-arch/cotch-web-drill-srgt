import type { GoalHorizon, LifeArea } from './membership';

export interface SampleGoalTemplate {
  key: 'mobility' | 'deep_work' | 'wind_down';
  title: string;
  pillarLabel: string;
  notes: string;
  lifeArea: LifeArea;
  horizon: GoalHorizon;
  targetSessions: number;
}

export interface SampleSessionTemplate {
  goalKey: SampleGoalTemplate['key'];
  title: string;
  scheduledDate: string;
  startHour: number;
  durationMinutes: number;
  armedForImmediatePocketBuzz: boolean;
}

export interface SampleOnboardingBundle {
  goals: SampleGoalTemplate[];
  sessions: SampleSessionTemplate[];
  armedSessionTitle: string;
  armedSessionHour: number;
}

/**
 * Generates the deterministic one-click onboarding sample goals and today's
 * corresponding 7-day Calendar Planner blocks, ensuring at least one block
 * is scheduled for the current hour and armed for an immediate Pocket Buzz test.
 */
export function buildSampleOnboardingBundle(
  todayStr: string,
  nowHour: number = new Date().getHours()
): SampleOnboardingBundle {
  const clampedNow = Math.max(6, Math.min(22, Math.round(nowHour)));

  const goals: SampleGoalTemplate[] = [
    {
      key: 'mobility',
      title: 'Morning Mobility & Workout',
      pillarLabel: 'Physical Discipline',
      notes: 'Physical Discipline — 45-minute mobility flow, warm-up, and strength training.',
      lifeArea: 'Health',
      horizon: 'daily',
      targetSessions: 3,
    },
    {
      key: 'deep_work',
      title: '90-Minute Deep Work Block',
      pillarLabel: 'Execution Focus',
      notes: 'Execution Focus — Uninterrupted single-task sprint on your highest-leverage milestone.',
      lifeArea: 'Work',
      horizon: 'daily',
      targetSessions: 4,
    },
    {
      key: 'wind_down',
      title: 'Evening Wind-Down & Device Cutoff',
      pillarLabel: 'Recovery',
      notes: 'Recovery — Screens off, next-day calendar review, and restorative sleep cutoff.',
      lifeArea: 'Health',
      horizon: 'daily',
      targetSessions: 2,
    },
  ];

  // Pick non-colliding hours across today's grid, with the Deep Work block (or current-window block)
  // pinned right to the user's current hour so Pocket Buzz is immediately armed and testable.
  let morningHour = 7;
  const deepWorkHour = clampedNow;
  let eveningHour = 21;

  if (deepWorkHour === morningHour) {
    morningHour = 6;
  } else if (deepWorkHour < morningHour) {
    morningHour = 8;
  }

  if (deepWorkHour === eveningHour) {
    eveningHour = 22;
  } else if (deepWorkHour > eveningHour) {
    eveningHour = 20;
  }

  // Final collision guard
  if (morningHour === deepWorkHour) morningHour = Math.max(5, deepWorkHour - 1);
  if (eveningHour === deepWorkHour) eveningHour = Math.min(23, deepWorkHour + 1);
  if (eveningHour === morningHour) eveningHour = Math.min(23, morningHour + 2);

  const sessions: SampleSessionTemplate[] = [
    {
      goalKey: 'mobility',
      title: 'Morning Mobility & Workout',
      scheduledDate: todayStr,
      startHour: morningHour,
      durationMinutes: 45,
      armedForImmediatePocketBuzz: false,
    },
    {
      goalKey: 'deep_work',
      title: '90-Minute Deep Work Block',
      scheduledDate: todayStr,
      startHour: deepWorkHour,
      durationMinutes: 90,
      armedForImmediatePocketBuzz: true,
    },
    {
      goalKey: 'wind_down',
      title: 'Evening Wind-Down & Device Cutoff',
      scheduledDate: todayStr,
      startHour: eveningHour,
      durationMinutes: 30,
      armedForImmediatePocketBuzz: false,
    },
  ];

  sessions.sort((a, b) => a.startHour - b.startHour);

  return {
    goals,
    sessions,
    armedSessionTitle: '90-Minute Deep Work Block',
    armedSessionHour: deepWorkHour,
  };
}
