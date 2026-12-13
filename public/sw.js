// HeyCoach Accountability Service Worker
// Handles Web Push events, scheduled pocket buzz alerts, intensity-calibrated
// hardware vibration patterns, and actionable notification click callbacks.

const SW_VERSION = 'heycoach-sw-v1.2.0';

const INTENSITY_VIBRATION_PATTERNS = {
  1: [120],
  2: [180, 90, 180],
  3: [240, 100, 240, 100, 240],
  4: [320, 90, 320, 90, 420],
  5: [450, 80, 450, 80, 450, 80, 650],
};

// Map of scheduled reminder timeout IDs inside the Service Worker isolate
const scheduledTimers = new Map();

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

function buildNotificationOptions(payload) {
  const intensity = Math.min(5, Math.max(1, Number(payload.intensityLevel) || 3));
  const vibrate =
    Array.isArray(payload.vibrationPattern) && payload.vibrationPattern.length > 0
      ? payload.vibrationPattern
      : INTENSITY_VIBRATION_PATTERNS[intensity] || INTENSITY_VIBRATION_PATTERNS[3];

  const actions = payload.sessionId
    ? [
        { action: 'complete', title: '✓ Mark Block Done' },
        { action: 'snooze', title: '⏳ Snooze +1h' },
        { action: 'open', title: 'Open Coach' },
      ]
    : [
        { action: 'checkin', title: '🎙️ Quick Check-In' },
        { action: 'open', title: 'Open Workspace' },
      ];

  return {
    body:
      payload.body ||
      'Your scheduled execution block is active. Stay locked on your target.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: payload.tag || `heycoach-buzz-${payload.sessionId || Date.now()}`,
    renotify: true,
    requireInteraction: intensity >= 4,
    vibrate,
    timestamp: Date.now(),
    actions,
    data: {
      url: payload.url || '/app?tab=today',
      sessionId: payload.sessionId || null,
      goalId: payload.goalId || null,
      personaId: payload.personaId || 'core',
      personaName: payload.personaName || 'Coach Core',
      intensityLevel: intensity,
      kind: payload.kind || 'pocket_buzz',
    },
  };
}

// 1. Native Web Push listener (for server-pushed VAPID payloads)
self.addEventListener('push', (event) => {
  let payload = {
    title: 'HeyCoach · Accountability Dispatch',
    body: 'Time to check in on your active execution block.',
    intensityLevel: 3,
    url: '/app?tab=today',
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = buildNotificationOptions(payload);
  event.waitUntil(self.registration.showNotification(payload.title, options));
});

// 2. Client-to-Service-Worker message bus for immediate Pocket Buzz & scheduled session alerts
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'TRIGGER_POCKET_BUZZ') {
    const payload = data.payload || {};
    const title =
      payload.title ||
      `${payload.personaName || 'HeyCoach'} · L${payload.intensityLevel || 3} Pocket Buzz`;
    const options = buildNotificationOptions(payload);

    event.waitUntil(
      self.registration.showNotification(title, options).then(async () => {
        const allClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of allClients) {
          client.postMessage({
            type: 'POCKET_BUZZ_DELIVERED',
            timestamp: new Date().toISOString(),
            payload,
            swVersion: SW_VERSION,
          });
        }
      })
    );
  }

  if (data.type === 'SCHEDULE_SESSION_BUZZ') {
    const { reminderId, delayMs, payload } = data;
    if (!reminderId || typeof delayMs !== 'number') return;

    if (scheduledTimers.has(reminderId)) {
      clearTimeout(scheduledTimers.get(reminderId));
    }

    const safeDelay = Math.max(250, Math.min(delayMs, 24 * 60 * 60 * 1000));
    const timerId = setTimeout(() => {
      scheduledTimers.delete(reminderId);
      const title =
        payload?.title ||
        `${payload?.personaName || 'HeyCoach'} · Block Starting Now`;
      const options = buildNotificationOptions(payload || {});
      self.registration.showNotification(title, options);
    }, safeDelay);

    scheduledTimers.set(reminderId, timerId);
  }

  if (data.type === 'CLEAR_SCHEDULED_BUZZ') {
    for (const timerId of scheduledTimers.values()) {
      clearTimeout(timerId);
    }
    scheduledTimers.clear();
  }
});

// 3. Actionable Notification Click Handler (Complete Block / Snooze / Open Coach directly from pocket alert)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const notifData = event.notification.data || {};
  const action = event.action || 'open';
  const targetUrl =
    action === 'checkin' ? '/app?tab=coach' : notifData.url || '/app?tab=today';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            await client.focus();
            client.postMessage({
              type: 'NOTIFICATION_ACTION_CLICKED',
              action,
              sessionId: notifData.sessionId || null,
              goalId: notifData.goalId || null,
              personaId: notifData.personaId || null,
            });
            return;
          }
        }
        if (self.clients.openWindow) {
          const actionQuery =
            notifData.sessionId && (action === 'complete' || action === 'snooze')
              ? `&pushAction=${encodeURIComponent(action)}&sessionId=${encodeURIComponent(
                  notifData.sessionId
                )}`
              : '';
          return self.clients.openWindow(`${targetUrl}${actionQuery}`);
        }
      })
  );
});
