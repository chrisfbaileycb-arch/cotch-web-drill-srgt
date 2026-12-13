export type PushPermissionState = NotificationPermission | 'unsupported';

export interface PocketBuzzPreferences {
  pushEnabled: boolean;
  hapticVibration: boolean;
  tactileAudioPulse: boolean;
  sessionStartAlerts: boolean;
  unscheduledDriftAlerts: boolean;
}

export interface PocketBuzzDispatchPayload {
  userId: string;
  title: string;
  body: string;
  personaId: string;
  personaName: string;
  intensityLevel: number;
  sessionId?: string | null;
  goalId?: string | null;
  kind?: 'session_start' | 'drift_alert' | 'manual_test' | 'checkin_nudge';
}

export interface PocketBuzzReceipt {
  id: string;
  title: string;
  body: string;
  personaName: string;
  intensityLevel: number;
  vibrationPattern: number[];
  deliveredVia: 'service_worker_push' | 'browser_notification' | 'haptic_audio_fallback';
  timestamp: string;
}

const PREFS_STORAGE_KEY = 'heycoach_pocket_buzz_prefs_v1';

export const INTENSITY_VIBRATION_PATTERNS: Record<number, { pattern: number[]; label: string }> = {
  1: {
    pattern: [120],
    label: 'Single Soft Tap (120ms)',
  },
  2: {
    pattern: [180, 90, 180],
    label: 'Double Steady Pulse (180-90-180ms)',
  },
  3: {
    pattern: [240, 100, 240, 100, 240],
    label: 'Triple Firm Cadence (3x 240ms)',
  },
  4: {
    pattern: [320, 90, 320, 90, 420],
    label: 'Sharp Urgent Double + Hold',
  },
  5: {
    pattern: [450, 80, 450, 80, 450, 80, 650],
    label: 'Maximum Zero-Drift Pocket Alarm',
  },
};

export function loadPocketBuzzPreferences(): PocketBuzzPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PocketBuzzPreferences>;
      return {
        pushEnabled: Boolean(parsed.pushEnabled),
        hapticVibration: parsed.hapticVibration !== false,
        tactileAudioPulse: parsed.tactileAudioPulse !== false,
        sessionStartAlerts: parsed.sessionStartAlerts !== false,
        unscheduledDriftAlerts: parsed.unscheduledDriftAlerts !== false,
      };
    }
  } catch {
    // Fallback to defaults
  }
  return {
    pushEnabled: typeof Notification !== 'undefined' && Notification.permission === 'granted',
    hapticVibration: true,
    tactileAudioPulse: true,
    sessionStartAlerts: true,
    unscheduledDriftAlerts: true,
  };
}

export function savePocketBuzzPreferences(prefs: PocketBuzzPreferences): void {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota issues
  }
}

export function getNotificationPermissionState(): PushPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function ensureServiceWorkerRegistered(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    return registration;
  } catch {
    return null;
  }
}

export async function enablePocketPushSubscription(params: {
  userId: string;
  personaId: string;
  intensityLevel: number;
}): Promise<{
  permission: PushPermissionState;
  swRegistered: boolean;
  endpoint: string | null;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return { permission: 'unsupported', swRegistered: false, endpoint: null };
  }

  let permission: NotificationPermission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  const registration = await ensureServiceWorkerRegistered();
  if (permission !== 'granted') {
    return {
      permission,
      swRegistered: Boolean(registration),
      endpoint: null,
    };
  }

  let subscriptionPayload: { endpoint?: string; keys?: { p256dh?: string; auth?: string } } = {
    endpoint: `sw-local://${params.userId}`,
  };

  if (registration && 'pushManager' in registration) {
    try {
      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        subscriptionPayload = existing.toJSON() as typeof subscriptionPayload;
      } else {
        const keyRes = await fetch('/api/push/public-key');
        if (keyRes.ok) {
          const { vapidPublicKey } = (await keyRes.json()) as { vapidPublicKey?: string };
          if (vapidPublicKey) {
            const sub = await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
            });
            subscriptionPayload = sub.toJSON() as typeof subscriptionPayload;
          }
        }
      }
    } catch {
      // In preview iframes or browsers without background FCM daemon, use sw-local channel
      subscriptionPayload = { endpoint: `sw-local://${params.userId}` };
    }
  }

  try {
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: params.userId,
        subscription: subscriptionPayload,
        personaId: params.personaId,
        intensityLevel: params.intensityLevel,
      }),
    });
  } catch {
    // Non-fatal if offline
  }

  return {
    permission,
    swRegistered: Boolean(registration),
    endpoint: subscriptionPayload.endpoint || null,
  };
}

/**
 * Triggers hardware haptic vibration (`navigator.vibrate`) + a short tactile
 * low-frequency pocket buzz chime via Web Audio API so desktop & iOS devices
 * without vibration motors still deliver a distinct pocket-buzz pulse.
 */
export function triggerHardwarePocketBuzz(
  intensityLevel: number,
  prefs: Pick<PocketBuzzPreferences, 'hapticVibration' | 'tactileAudioPulse'>
): number[] {
  const clamped = Math.min(5, Math.max(1, Math.round(intensityLevel || 3)));
  const pattern =
    INTENSITY_VIBRATION_PATTERNS[clamped]?.pattern || INTENSITY_VIBRATION_PATTERNS[3].pattern;

  if (prefs.hapticVibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if blocked by browser autoplay policy
    }
  }

  if (prefs.tactileAudioPulse && typeof window !== 'undefined') {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const pulses = clamped >= 4 ? 3 : clamped >= 2 ? 2 : 1;
        const baseFreq = clamped >= 5 ? 195 : clamped >= 4 ? 175 : 150;

        for (let i = 0; i < pulses; i++) {
          const start = now + i * 0.16;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, start);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, start + 0.09);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.exponentialRampToValueAtTime(0.14, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.12);
        }
      }
    } catch {
      // Ignore audio context errors when user hasn't interacted yet
    }
  }

  return pattern;
}

/**
 * Dispatches a full Pocket Buzz Notification via backend + Service Worker + hardware vibration.
 */
export async function dispatchPocketBuzzNotification(
  payload: PocketBuzzDispatchPayload,
  prefs: PocketBuzzPreferences
): Promise<PocketBuzzReceipt> {
  const vibrationPattern = triggerHardwarePocketBuzz(payload.intensityLevel, prefs);
  const timestamp = new Date().toISOString();
  let dispatchId = `buzz_${Date.now()}`;

  // 1. Record and enrich via backend push endpoint
  try {
    const res = await fetch('/api/push/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        vibrationPattern,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { dispatchId?: string };
      if (data.dispatchId) dispatchId = data.dispatchId;
    }
  } catch {
    // Continue to local SW dispatch if offline
  }

  // 2. Deliver via Service Worker showNotification (works in background/mobile notification shade)
  const permission = getNotificationPermissionState();
  if (permission === 'granted') {
    const registration = await ensureServiceWorkerRegistered();
    if (registration) {
      try {
        if (registration.active) {
          registration.active.postMessage({
            type: 'TRIGGER_POCKET_BUZZ',
            payload: {
              ...payload,
              vibrationPattern,
              tag: `heycoach-${payload.kind || 'buzz'}-${payload.sessionId || dispatchId}`,
            },
          });
        } else {
          await registration.showNotification(payload.title, {
            body: payload.body,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: `heycoach-${payload.kind || 'buzz'}-${payload.sessionId || dispatchId}`,
          });
        }
        return {
          id: dispatchId,
          title: payload.title,
          body: payload.body,
          personaName: payload.personaName,
          intensityLevel: payload.intensityLevel,
          vibrationPattern,
          deliveredVia: 'service_worker_push',
          timestamp,
        };
      } catch {
        // Fallback to standard Notification constructor below
      }
    }

    try {
      new Notification(payload.title, {
        body: payload.body,
        icon: '/favicon.ico',
        tag: `heycoach-${payload.kind || 'buzz'}-${payload.sessionId || dispatchId}`,
      });
      return {
        id: dispatchId,
        title: payload.title,
        body: payload.body,
        personaName: payload.personaName,
        intensityLevel: payload.intensityLevel,
        vibrationPattern,
        deliveredVia: 'browser_notification',
        timestamp,
      };
    } catch {
      // Fallback to haptic/audio receipt
    }
  }

  return {
    id: dispatchId,
    title: payload.title,
    body: payload.body,
    personaName: payload.personaName,
    intensityLevel: payload.intensityLevel,
    vibrationPattern,
    deliveredVia: 'haptic_audio_fallback',
    timestamp,
  };
}

/**
 * Syncs today's upcoming scheduled sessions with the Service Worker so they trigger
 * a pocket buzz notification right when each execution block begins.
 */
export async function syncScheduledSessionBuzzesWithSW(params: {
  enabled: boolean;
  userId: string;
  todayStr: string;
  sessions: {
    sessionId: string;
    title: string;
    dateStr: string;
    startHour: number;
    status: string;
    goalId?: string | null;
  }[];
  personaId: string;
  personaName: string;
  intensityLevel: number;
}): Promise<number> {
  const registration = await ensureServiceWorkerRegistered();
  if (!registration || !registration.active) return 0;

  registration.active.postMessage({ type: 'CLEAR_SCHEDULED_BUZZ' });

  if (!params.enabled || getNotificationPermissionState() !== 'granted') {
    return 0;
  }

  const now = new Date();
  let scheduledCount = 0;
  const vibrationPattern =
    INTENSITY_VIBRATION_PATTERNS[params.intensityLevel]?.pattern ||
    INTENSITY_VIBRATION_PATTERNS[3].pattern;

  for (const sess of params.sessions) {
    if (sess.dateStr !== params.todayStr || sess.status === 'completed') continue;

    const targetTime = new Date(`${sess.dateStr}T00:00:00`);
    targetTime.setHours(sess.startHour, 0, 0, 0);
    const delayMs = targetTime.getTime() - now.getTime();

    if (delayMs > 0 && delayMs <= 18 * 60 * 60 * 1000) {
      registration.active.postMessage({
        type: 'SCHEDULE_SESSION_BUZZ',
        reminderId: `sess_${sess.sessionId}`,
        delayMs,
        payload: {
          userId: params.userId,
          title: `${params.personaName} · Block Starting (${sess.startHour}:00)`,
          body: `"${sess.title}" starts right now. Lock in or check in with ${params.personaName}.`,
          personaId: params.personaId,
          personaName: params.personaName,
          intensityLevel: params.intensityLevel,
          vibrationPattern,
          sessionId: sess.sessionId,
          goalId: sess.goalId || null,
          kind: 'session_start',
        },
      });
      scheduledCount++;
    }
  }

  return scheduledCount;
}
