# HeyCoach — Your AI Accountability Coach

HeyCoach is a full-stack AI accountability coaching platform built with **React 18, TypeScript, Vite, Express, Firebase (Authentication & Firestore), Web Push / Service Worker notifications, and Stripe Checkout**. It pairs goal tracking across 6 life areas with real-time 7-day calendar ownership, hands-free voice check-ins, pocket push notifications with intensity-calibrated haptic vibration, and a **Build Your Own Agent Studio**.

---

## 3-Tier Membership Platform

| Tier | Billing | Coaches & Roster | Goals & Planner | Intensity & Accountability Loop |
| :--- | :--- | :--- | :--- | :--- |
| **Starter** | **$0 / forever** | **1 Standard Coach** (`Coach Core`) | Up to 5 active goals · Daily agenda | Levels 1–2 (Gentle & Steady) · Text check-ins & Pocket Buzz |
| **Pro Coach** | **$5 / mo** or **$50 / yr** *(Save $10)* | **All 4 Standard Coaches** (`Drill Sergeant`, `Coach Core`, `Builder`, `Zen Guide`) | Unlimited goals across 6 life areas · Full 7-day time-grid planner | Levels 1–4 (up to Sharp) · Unscheduled goal drift alerts |
| **Max · Build Your Own Agent** | **$10 / mo** or **$100 / yr upfront** *(Save $20)* | **4 Standard Coaches + 4 Custom-Built Persona Agents** *(8-Coach Total Roster)* | Everything in Pro + custom specialty & protocol enforcement | All 5 Levels (incl. Level 5 Maximum) · Live Voice Coaching + Actionable Pocket Push Notifications |

---

## Core Capabilities

### 1. 4 Standard Coach Personas + Build Your Own Agent Studio (4 Custom Slots)
- **4 Standard Coaches ($5 Pro Tier)**:
  - **Drill Sergeant** (`drill`) — Zero tolerance for drift, blunt tactical urgency.
  - **Coach Core** (`core`) — Firm, warm, classic mentor guidance.
  - **Builder** (`builder`) — Systems-minded engineering focus where every block ships an artifact.
  - **Zen Guide** (`zen`) — Calm, deep-focus clarity over noise.
- **Build Your Own Agent Studio ($10/mo · $100/yr Max Tier)**:
  - Engineer up to **4 additional custom AI persona & accountability coaches** (`custom_slot_1` through `custom_slot_4`), such as a **Workout & Strength Coach**, **Goal-Setting Strategist**, **Deep Work Sprint Lead**, or **Nutrition & Recovery Guard**.
  - Customize specialty, coaching style, strictness/accountability protocol, signature check-in phrase, default intensity (1–5), and accent color.

### 2. Pocket Buzz & Web Push Accountability Loop (`/public/sw.js` + `/src/lib/pushNotifications.ts`)
- **Service Worker Push & Actionable Notifications**: Registers `/sw.js` and subscribes via `/api/push/public-key` and `/api/push/subscribe`. Notifications appear in the OS/mobile notification tray with quick actions (**✓ Mark Block Done**, **⏳ Snooze +1h**, **Open Coach**) that directly mutate Firestore sessions when tapped.
- **Intensity-Calibrated Haptic Pocket Vibration**: Uses `navigator.vibrate(pattern)` and Service Worker `vibrate` payloads scaled to the active coach's intensity level:
  - **Level 1**: `[120]` ms (Single Soft Tap)
  - **Level 2**: `[180, 90, 180]` ms (Double Steady Pulse)
  - **Level 3**: `[240, 100, 240, 100, 240]` ms (Triple Firm Cadence)
  - **Level 4**: `[320, 90, 320, 90, 420]` ms (Sharp Urgent Double + Hold)
  - **Level 5**: `[450, 80, 450, 80, 450, 80, 650]` ms (Maximum Zero-Drift Pocket Alarm)
- **Tactile Audio Fallback**: Generates a low-frequency Web Audio pocket pulse for desktop and iOS devices without vibration motors.

### 3. Firebase Backend & Hardened Firestore Security Rules
- **Collections**:
  - `/users/{userId}` — User profile, selected coach persona (standard or `custom_slot_1..4`), intensity level, and execution stats.
  - `/accounts/{userId}` — Membership tier (`starter`, `pro`, `max`), billing cycle (`free`, `monthly`, `annual`), price tuple validation (`$0`, `$5/$50`, `$10/$100`), and annual savings (`$10` on Pro Annual, `$20` on Max Annual).
  - `/users/{userId}/customAgents/{agentId}` — Up to 4 custom coach agents (`slotIndex` 1–4), restricted at the Firestore rules layer to active `max` tier members.
  - `/users/{userId}/goals/{goalId}` — Goals across 6 life areas (`Work`, `Health`, `Learning`, `Finance`, `Creative`, `Relationships`).
  - `/users/{userId}/sessions/{sessionId}` — Scheduled calendar blocks linked to goals and coach personas.
  - `/users/{userId}/checkins/{checkinId}` — Immutable voice and text coaching dispatch history.
  - `/users/{userId}/checkoutIntents/{intentId}` — Immutable Stripe checkout audit log.

### 4. Pre-Wired Stripe Checkout + Instant Sandbox Preview
- Express backend routes in `server.ts` (`/api/stripe/status`, `/api/stripe/create-checkout-session`, `/api/stripe/create-portal-session`, `/api/stripe/webhook`) automatically run in **Sandbox Preview Mode** when `STRIPE_SECRET_KEY` is omitted, allowing immediate testing of tier upgrades in Firebase Firestore, and switch seamlessly to live Stripe Checkout Sessions once `STRIPE_SECRET_KEY` is provided.

---

## Local Development & Scripts

```bash
# Install dependencies
npm install

# Start full-stack Express + Vite development server on port 3000
npm run dev

# Run TypeScript type check
npm run typecheck

# Run ESLint (including @firebase/eslint-plugin-security-rules on firestore.rules)
npm run lint

# Build production bundle
npm run build
```

---

## License

Released under the [MIT License](./LICENSE).
