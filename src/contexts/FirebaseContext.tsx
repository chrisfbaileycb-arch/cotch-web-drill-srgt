import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  clampInteger,
  createSafeId,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  truncateString,
} from '@/lib/firebase';
import {
  buildCoachReply,
  CUSTOM_TIER_STANDARD_COPY,
  getPricingTuple,
  getTierSpec,
  isBuiltInPersonaId,
  type BillingCycle,
  type CoachPersonaId,
  type CustomAgentAccentColor,
  type CustomAgentAvatarPreset,
  type CustomAgentSpecialty,
  type CustomAgentStyle,
  type DayPart,
  type GoalHorizon,
  type LifeArea,
  type MembershipTier,
} from '@/lib/membership';
import {
  getRuntimeOwnerModeConfig,
  isEmailAllowlisted,
  isSafeCustomAvatarDataUrl,
  loadCustomAvatarPortrait,
  resolveEffectiveEntitlements,
  saveCustomAvatarPortrait,
  type EffectiveEntitlements,
} from '@/lib/ownerMode';
import { buildSampleOnboardingBundle } from '@/lib/sampleOnboarding';

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  photoURL?: string;
  selectedPersona: CoachPersonaId;
  intensityLevel: number;
  dailyTargetSessions: number;
  onboardingCompleted: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserPrivateAccountDoc {
  uid: string;
  email: string;
  tier: MembershipTier;
  billingCycle: BillingCycle;
  subscriptionStatus: 'active' | 'trialing' | 'past_due' | 'canceled' | 'pending_stripe';
  priceCents: number;
  annualSavingsCents: number;
  stripeMode: 'sandbox_preview' | 'live_stripe';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodEndIso?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CustomAgentDoc {
  agentId: string;
  userId: string;
  slotIndex: number; // 1 to 4
  name: string;
  specialty: CustomAgentSpecialty;
  tagline: string;
  coachingStyle: CustomAgentStyle;
  accountabilityProtocol: string;
  signaturePhrase: string;
  accentColor: CustomAgentAccentColor;
  defaultIntensity: number;
  avatarPreset?: CustomAgentAvatarPreset;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface GoalDoc {
  goalId: string;
  userId: string;
  title: string;
  notes?: string;
  lifeArea: LifeArea;
  horizon: GoalHorizon;
  targetSessions: number;
  completedSessions: number;
  scheduledSessions: number;
  status: 'active' | 'paused' | 'completed';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CoachingSessionDoc {
  sessionId: string;
  userId: string;
  title: string;
  scheduledDate: string;
  startHour: number;
  durationMinutes: number;
  dayPart: DayPart;
  goalId?: string;
  coachPersona: CoachPersonaId;
  snoozeCount: number;
  status: 'scheduled' | 'snoozed' | 'completed';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CoachCheckinDoc {
  checkinId: string;
  userId: string;
  prompt: string;
  coachReply: string;
  persona: CoachPersonaId;
  intensityLevel: number;
  channel: 'voice' | 'text';
  createdAt?: Timestamp;
}

export interface CheckoutIntentDoc {
  intentId: string;
  userId: string;
  tier: MembershipTier;
  billingCycle: BillingCycle;
  amountCents: number;
  savingsCents: number;
  checkoutMode: 'sandbox_preview' | 'live_stripe';
  stripeSessionId?: string;
  status: 'initiated' | 'activated' | 'canceled';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StripeStatusInfo {
  configured: boolean;
  mode: 'sandbox_preview' | 'live_stripe';
  webhookConfigured: boolean;
}

export interface PendingCheckoutPreview {
  intentId: string;
  sessionId: string;
  tier: MembershipTier;
  billingCycle: 'monthly' | 'annual';
  amountCents: number;
  savingsCents: number;
  planName: string;
  planDescription: string;
  message: string;
}

export interface SaveCustomAgentInput {
  slotIndex: number; // 1 to 4
  name: string;
  specialty: CustomAgentSpecialty;
  tagline: string;
  coachingStyle: CustomAgentStyle;
  accountabilityProtocol: string;
  signaturePhrase: string;
  accentColor: CustomAgentAccentColor;
  defaultIntensity: number;
  avatarPreset?: CustomAgentAvatarPreset;
  customAvatarDataUrl?: string | null;
}

export interface SeedWorkspaceResult {
  seededGoalCount: number;
  seededSessionCount: number;
  armedSessionTitle: string;
  armedSessionId: string;
  armedStartHour: number;
}

interface LocalWorkspaceSnapshot {
  profile: UserProfileDoc;
  account: UserPrivateAccountDoc;
  customAgents: CustomAgentDoc[];
  goals: GoalDoc[];
  sessions: CoachingSessionDoc[];
  checkins: CoachCheckinDoc[];
}

const LOCAL_WORKSPACE_PREFIX = 'heycoach_local_workspace_v2';

function loadLocalWorkspace(scope: string): LocalWorkspaceSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${LOCAL_WORKSPACE_PREFIX}:${scope}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalWorkspaceSnapshot>;
    if (!parsed || !parsed.profile || !parsed.account) return null;
    return {
      profile: parsed.profile,
      account: parsed.account,
      customAgents: Array.isArray(parsed.customAgents) ? parsed.customAgents : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      checkins: Array.isArray(parsed.checkins) ? parsed.checkins : [],
    };
  } catch {
    return null;
  }
}

function saveLocalWorkspace(scope: string, snapshot: LocalWorkspaceSnapshot) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${LOCAL_WORKSPACE_PREFIX}:${scope}`, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota issues silently
  }
}

function createDefaultLocalWorkspace(scope: 'owner' | 'preview'): LocalWorkspaceSnapshot {
  const uid = scope === 'owner' ? 'owner_local' : 'preview_local';
  const isOwner = scope === 'owner';
  return {
    profile: {
      uid,
      displayName: isOwner ? 'Private Owner' : 'Demo Member',
      selectedPersona: isOwner ? 'drift' : 'core',
      intensityLevel: isOwner ? 4 : 2,
      dailyTargetSessions: 4,
      onboardingCompleted: true,
    },
    account: {
      uid,
      email: isOwner ? 'owner@private.local' : 'demo@heycoach.local',
      tier: isOwner ? 'max' : 'starter',
      billingCycle: isOwner ? 'annual' : 'free',
      subscriptionStatus: 'active',
      priceCents: 0,
      annualSavingsCents: 0,
      stripeMode: 'sandbox_preview',
    },
    customAgents: [],
    goals: [],
    sessions: [],
    checkins: [],
  };
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  dataLoading: boolean;
  authError: string | null;
  profile: UserProfileDoc | null;
  account: UserPrivateAccountDoc | null;
  customAgents: CustomAgentDoc[];
  customAvatarMap: Record<string, string>;
  goals: GoalDoc[];
  sessions: CoachingSessionDoc[];
  checkins: CoachCheckinDoc[];
  checkoutIntents: CheckoutIntentDoc[];
  stripeStatus: StripeStatusInfo;
  privateOwnerMode: boolean;
  ownerEmailConfigured: boolean;
  passphraseConfigured: boolean;
  isAuthorizedOwner: boolean;
  ownerAccessDeniedReason: string | null;
  hasWorkspaceAccess: boolean;
  isLocalWorkspaceMode: boolean;
  entitlements: EffectiveEntitlements;
  checkoutModalState: {
    open: boolean;
    tier: MembershipTier;
    cycle: 'monthly' | 'annual';
  };
  openCheckoutModal: (tier: MembershipTier, cycle?: 'monthly' | 'annual') => void;
  closeCheckoutModal: () => void;
  signInWithGoogle: () => Promise<User | null>;
  unlockWithOwnerPassphrase: (passphrase: string) => Promise<boolean>;
  startLocalPreviewSession: () => void;
  signOutUser: () => Promise<void>;
  updateCoachSettings: (updates: {
    selectedPersona?: CoachPersonaId;
    intensityLevel?: number;
    dailyTargetSessions?: number;
    displayName?: string;
  }) => Promise<void>;
  saveCustomAgent: (input: SaveCustomAgentInput) => Promise<string>;
  deleteCustomAgent: (agentId: string) => Promise<void>;
  createGoal: (input: {
    title: string;
    notes?: string;
    lifeArea: LifeArea;
    horizon: GoalHorizon;
    targetSessions: number;
  }) => Promise<string>;
  completeGoal: (goalId: string) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;
  createSession: (input: {
    title: string;
    scheduledDate: string;
    startHour: number;
    durationMinutes: number;
    goalId?: string;
  }) => Promise<void>;
  completeSession: (session: CoachingSessionDoc) => Promise<void>;
  snoozeSession: (session: CoachingSessionDoc) => Promise<void>;
  deleteSession: (session: CoachingSessionDoc) => Promise<void>;
  submitCoachCheckin: (prompt: string, channel: 'voice' | 'text') => Promise<CoachCheckinDoc>;
  startPlanCheckout: (
    tier: MembershipTier,
    cycle: 'monthly' | 'annual'
  ) => Promise<PendingCheckoutPreview | 'redirecting' | 'activated_free'>;
  confirmSandboxPlanActivation: (preview: PendingCheckoutPreview) => Promise<void>;
  seedStarterWorkspace: () => Promise<SeedWorkspaceResult | null>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

function hourToDayPart(hour: number): DayPart {
  if (hour < 12) return 'morning';
  if (hour < 17) return 'midday';
  return 'evening';
}

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const initialOwnerCfg = useMemo(() => getRuntimeOwnerModeConfig(), []);
  const [privateOwnerMode, setPrivateOwnerMode] = useState<boolean>(initialOwnerCfg.privateOwnerMode);
  const [ownerEmailConfigured, setOwnerEmailConfigured] = useState<boolean>(
    initialOwnerCfg.ownerEmails.length > 0
  );
  const [passphraseConfigured, setPassphraseConfigured] = useState<boolean>(
    initialOwnerCfg.hasClientPassphraseHint
  );
  const [ownerPassphraseToken, setOwnerPassphraseToken] = useState<string | null>(null);
  const [ownerAccessDeniedReason, setOwnerAccessDeniedReason] = useState<string | null>(null);
  const [localPreviewActive, setLocalPreviewActive] = useState<boolean>(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [account, setAccount] = useState<UserPrivateAccountDoc | null>(null);
  const [customAgents, setCustomAgents] = useState<CustomAgentDoc[]>([]);
  const [customAvatarMap, setCustomAvatarMap] = useState<Record<string, string>>({});
  const [goals, setGoals] = useState<GoalDoc[]>([]);
  const [sessions, setSessions] = useState<CoachingSessionDoc[]>([]);
  const [checkins, setCheckins] = useState<CoachCheckinDoc[]>([]);
  const [checkoutIntents, setCheckoutIntents] = useState<CheckoutIntentDoc[]>([]);

  const [stripeStatus, setStripeStatus] = useState<StripeStatusInfo>({
    configured: false,
    mode: 'sandbox_preview',
    webhookConfigured: false,
  });

  const [checkoutModalState, setCheckoutModalState] = useState<{
    open: boolean;
    tier: MembershipTier;
    cycle: 'monthly' | 'annual';
  }>({
    open: false,
    tier: 'max',
    cycle: 'annual',
  });

  const ownerPassphraseUnlocked = Boolean(privateOwnerMode && ownerPassphraseToken);
  const isGoogleOwnerAllowed = Boolean(
    privateOwnerMode && user && isEmailAllowlisted(user.email, initialOwnerCfg.ownerEmails)
  );
  const isAuthorizedOwner = Boolean(privateOwnerMode && (isGoogleOwnerAllowed || ownerPassphraseUnlocked));

  const isLocalWorkspaceMode = Boolean(
    !user && (ownerPassphraseUnlocked || (!privateOwnerMode && localPreviewActive))
  );
  const localScope: 'owner' | 'preview' = ownerPassphraseUnlocked ? 'owner' : 'preview';

  const hasWorkspaceAccess = privateOwnerMode
    ? isAuthorizedOwner
    : Boolean(user || localPreviewActive);

  const activeUid = user?.uid ?? (ownerPassphraseUnlocked ? 'owner_local' : localPreviewActive ? 'preview_local' : null);

  const entitlements = useMemo<EffectiveEntitlements>(
    () =>
      resolveEffectiveEntitlements({
        privateOwnerMode,
        isOwnerAuthorized: isAuthorizedOwner,
        accountTier: account?.tier ?? 'starter',
      }),
    [privateOwnerMode, isAuthorizedOwner, account?.tier]
  );

  // Persist local workspace whenever running in local passphrase or public preview mode
  const persistLocalSnapshot = useCallback(
    (next: {
      profile?: UserProfileDoc | null;
      account?: UserPrivateAccountDoc | null;
      customAgents?: CustomAgentDoc[];
      goals?: GoalDoc[];
      sessions?: CoachingSessionDoc[];
      checkins?: CoachCheckinDoc[];
    }) => {
      if (!isLocalWorkspaceMode) return;
      const snapshot: LocalWorkspaceSnapshot = {
        profile: next.profile ?? profile ?? createDefaultLocalWorkspace(localScope).profile,
        account: next.account ?? account ?? createDefaultLocalWorkspace(localScope).account,
        customAgents: next.customAgents ?? customAgents,
        goals: next.goals ?? goals,
        sessions: next.sessions ?? sessions,
        checkins: next.checkins ?? checkins,
      };
      saveLocalWorkspace(localScope, snapshot);
    },
    [isLocalWorkspaceMode, localScope, profile, account, customAgents, goals, sessions, checkins]
  );

  const openCheckoutModal = useCallback(
    (tier: MembershipTier, cycle: 'monthly' | 'annual' = 'annual') => {
      if (entitlements.bypassBilling) return;
      setCheckoutModalState({ open: true, tier, cycle });
    },
    [entitlements.bypassBilling]
  );

  const closeCheckoutModal = useCallback(() => {
    setCheckoutModalState((prev) => ({ ...prev, open: false }));
  }, []);

  // Sync Stripe status & Private Owner Mode server capabilities
  useEffect(() => {
    fetch('/api/stripe/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.configured === 'boolean') {
          setStripeStatus({
            configured: data.configured,
            mode: data.mode === 'live_stripe' ? 'live_stripe' : 'sandbox_preview',
            webhookConfigured: Boolean(data.webhookConfigured),
          });
        }
      })
      .catch(() => {
        // Fallback silently if offline
      });

    fetch('/api/owner/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.privateOwnerMode === 'boolean') {
          setPrivateOwnerMode(initialOwnerCfg.privateOwnerMode || data.privateOwnerMode);
          setOwnerEmailConfigured(
            initialOwnerCfg.ownerEmails.length > 0 || Boolean(data.ownerEmailConfigured)
          );
          setPassphraseConfigured(
            initialOwnerCfg.hasClientPassphraseHint || Boolean(data.passphraseConfigured)
          );
        }
      })
      .catch(() => {
        // Fallback silently if offline
      });
  }, [initialOwnerCfg]);

  // Load any saved custom portraits for active user/custom agents
  useEffect(() => {
    if (!activeUid) {
      setCustomAvatarMap({});
      return;
    }
    const nextMap: Record<string, string> = {};
    for (let slot = 1; slot <= 4; slot++) {
      const agentId = `custom_slot_${slot}`;
      const stored = loadCustomAvatarPortrait(activeUid, agentId);
      if (stored) {
        nextMap[agentId] = stored;
      }
    }
    for (const agent of customAgents) {
      const stored = loadCustomAvatarPortrait(activeUid, agent.agentId);
      if (stored) {
        nextMap[agent.agentId] = stored;
      }
    }
    setCustomAvatarMap(nextMap);
  }, [activeUid, customAgents]);

  const bootstrapPromisesRef = useRef<Map<string, Promise<void>>>(new Map());

  const ensureUserBootstrap = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const existingPromise = bootstrapPromisesRef.current.get(uid);
    if (existingPromise) {
      return existingPromise;
    }

    const userPath = `users/${uid}`;
    const userRef = doc(db, 'users', uid);
    const privRef = doc(db, 'users', uid, 'private', 'account');

    const run = (async () => {
      try {
        await runTransaction(db, async (tx) => {
          const [userSnap, privSnap] = await Promise.all([
            tx.get(userRef),
            tx.get(privRef),
          ]);

          if (!userSnap.exists()) {
            const payload: Record<string, unknown> = {
              uid,
              displayName: truncateString(
                firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Coach Member',
                80,
                'Coach Member'
              ),
              selectedPersona: 'core',
              intensityLevel: 2,
              dailyTargetSessions: 4,
              onboardingCompleted: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            if (firebaseUser.photoURL) {
              payload.photoURL = firebaseUser.photoURL.slice(0, 500);
            }
            tx.set(userRef, payload);
          }

          if (!privSnap.exists() && firebaseUser.email) {
            tx.set(privRef, {
              uid,
              email: firebaseUser.email.slice(0, 254),
              tier: 'starter',
              billingCycle: 'free',
              subscriptionStatus: 'active',
              priceCents: 0,
              annualSavingsCents: 0,
              stripeMode: 'sandbox_preview',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }
    })();

    bootstrapPromisesRef.current.set(uid, run);
    try {
      await run;
    } finally {
      if (bootstrapPromisesRef.current.get(uid) === run) {
        bootstrapPromisesRef.current.delete(uid);
      }
    }
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && privateOwnerMode) {
        const allowed = isEmailAllowlisted(currentUser.email, initialOwnerCfg.ownerEmails);
        if (!allowed) {
          setOwnerAccessDeniedReason(
            `Access restricted: "${currentUser.email || 'This account'}" is not on the Private Owner allowlist.`
          );
          setUser(null);
          setAuthReady(true);
          setDataLoading(false);
          await signOut(auth).catch(() => {});
          return;
        }
        setOwnerAccessDeniedReason(null);
      }

      setUser(currentUser);
      if (currentUser) {
        setLocalPreviewActive(false);
        setDataLoading(true);
        try {
          await ensureUserBootstrap(currentUser);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Failed to initialize account';
          setAuthError(msg);
        } finally {
          setAuthReady(true);
          setDataLoading(false);
        }
      } else {
        if (!ownerPassphraseToken && !localPreviewActive) {
          setProfile(null);
          setAccount(null);
          setCustomAgents([]);
          setGoals([]);
          setSessions([]);
          setCheckins([]);
          setCheckoutIntents([]);
        }
        setAuthReady(true);
        setDataLoading(false);
      }
    });
    return () => unsubAuth();
  }, [ensureUserBootstrap, privateOwnerMode, initialOwnerCfg.ownerEmails, ownerPassphraseToken, localPreviewActive]);

  // Hydrate local workspace state whenever local mode activates
  useEffect(() => {
    if (!isLocalWorkspaceMode) return;
    const stored = loadLocalWorkspace(localScope) ?? createDefaultLocalWorkspace(localScope);
    setProfile(stored.profile);
    setAccount(stored.account);
    setCustomAgents(stored.customAgents);
    setGoals(stored.goals);
    setSessions(stored.sessions);
    setCheckins(stored.checkins);
    setCheckoutIntents([]);
    saveLocalWorkspace(localScope, stored);
  }, [isLocalWorkspaceMode, localScope]);

  // Firestore real-time listeners for signed-in Firebase users
  useEffect(() => {
    if (!authReady || !user) return;
    if (privateOwnerMode && !isGoogleOwnerAllowed) return;

    const uid = user.uid;

    const unsubProfile = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfileDoc);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const unsubAccount = onSnapshot(
      doc(db, 'users', uid, 'private', 'account'),
      (snap) => {
        if (snap.exists()) {
          setAccount(snap.data() as UserPrivateAccountDoc);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}/private/account`)
    );

    const unsubCustomAgents = onSnapshot(
      query(collection(db, 'users', uid, 'customAgents'), where('userId', '==', uid)),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as CustomAgentDoc);
        items.sort((a, b) => a.slotIndex - b.slotIndex);
        setCustomAgents(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/customAgents`)
    );

    const unsubGoals = onSnapshot(
      query(collection(db, 'users', uid, 'goals'), where('userId', '==', uid)),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as GoalDoc);
        items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setGoals(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/goals`)
    );

    const unsubSessions = onSnapshot(
      query(collection(db, 'users', uid, 'sessions'), where('userId', '==', uid)),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as CoachingSessionDoc);
        items.sort((a, b) => {
          if (a.scheduledDate !== b.scheduledDate) {
            return a.scheduledDate.localeCompare(b.scheduledDate);
          }
          return a.startHour - b.startHour;
        });
        setSessions(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/sessions`)
    );

    const unsubCheckins = onSnapshot(
      query(collection(db, 'users', uid, 'checkins'), where('userId', '==', uid)),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as CoachCheckinDoc);
        items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setCheckins(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/checkins`)
    );

    const unsubIntents = onSnapshot(
      query(collection(db, 'users', uid, 'checkoutIntents'), where('userId', '==', uid)),
      (snap) => {
        const items = snap.docs.map((d) => d.data() as CheckoutIntentDoc);
        items.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
        setCheckoutIntents(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/checkoutIntents`)
    );

    return () => {
      unsubProfile();
      unsubAccount();
      unsubCustomAgents();
      unsubGoals();
      unsubSessions();
      unsubCheckins();
      unsubIntents();
    };
  }, [authReady, user, privateOwnerMode, isGoogleOwnerAllowed]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    setOwnerAccessDeniedReason(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (privateOwnerMode && !isEmailAllowlisted(cred.user.email, initialOwnerCfg.ownerEmails)) {
        await signOut(auth);
        const deniedMsg = `Private Owner Instance: "${cred.user.email || 'This account'}" is not authorized to access this workspace.`;
        setOwnerAccessDeniedReason(deniedMsg);
        return null;
      }
      await ensureUserBootstrap(cred.user);
      return cred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed';
      setAuthError(msg);
      return null;
    }
  }, [ensureUserBootstrap, privateOwnerMode, initialOwnerCfg.ownerEmails]);

  const unlockWithOwnerPassphrase = useCallback(async (passphrase: string): Promise<boolean> => {
    setOwnerAccessDeniedReason(null);
    setAuthError(null);
    const trimmed = passphrase.trim();
    if (!trimmed) {
      setOwnerAccessDeniedReason('Please enter your owner passphrase.');
      return false;
    }
    try {
      const res = await fetch('/api/owner/verify-passphrase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passphrase: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.verified || !data?.token) {
        setOwnerAccessDeniedReason(data?.error || 'Invalid owner passphrase.');
        return false;
      }
      setOwnerPassphraseToken(String(data.token));
      return true;
    } catch {
      setOwnerAccessDeniedReason('Could not reach the owner verification server.');
      return false;
    }
  }, []);

  const startLocalPreviewSession = useCallback(() => {
    if (privateOwnerMode) return;
    setAuthError(null);
    setLocalPreviewActive(true);
  }, [privateOwnerMode]);

  const signOutUser = useCallback(async () => {
    if (ownerPassphraseToken) {
      await fetch('/api/owner/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${ownerPassphraseToken}` },
      }).catch(() => {});
      setOwnerPassphraseToken(null);
    }
    setLocalPreviewActive(false);
    setProfile(null);
    setAccount(null);
    setCustomAgents([]);
    setGoals([]);
    setSessions([]);
    setCheckins([]);
    setCheckoutIntents([]);
    if (user) {
      await signOut(auth);
    }
  }, [ownerPassphraseToken, user]);

  const updateCoachSettings = useCallback(
    async (updates: {
      selectedPersona?: CoachPersonaId;
      intensityLevel?: number;
      dailyTargetSessions?: number;
      displayName?: string;
    }) => {
      if (isLocalWorkspaceMode) {
        const base = profile ?? createDefaultLocalWorkspace(localScope).profile;
        const nextProfile: UserProfileDoc = {
          ...base,
          ...(updates.selectedPersona ? { selectedPersona: updates.selectedPersona } : {}),
          ...(typeof updates.intensityLevel === 'number'
            ? { intensityLevel: clampInteger(updates.intensityLevel, 1, 5) }
            : {}),
          ...(typeof updates.dailyTargetSessions === 'number'
            ? { dailyTargetSessions: clampInteger(updates.dailyTargetSessions, 1, 20) }
            : {}),
          ...(typeof updates.displayName === 'string'
            ? { displayName: truncateString(updates.displayName, 80, 'Coach Member') }
            : {}),
        };
        setProfile(nextProfile);
        persistLocalSnapshot({ profile: nextProfile });
        return;
      }

      if (!user) return;
      const path = `users/${user.uid}`;
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (updates.selectedPersona) {
        payload.selectedPersona = updates.selectedPersona;
      }
      if (typeof updates.intensityLevel === 'number') {
        payload.intensityLevel = clampInteger(updates.intensityLevel, 1, 5);
      }
      if (typeof updates.dailyTargetSessions === 'number') {
        payload.dailyTargetSessions = clampInteger(updates.dailyTargetSessions, 1, 20);
      }
      if (typeof updates.displayName === 'string') {
        payload.displayName = truncateString(updates.displayName, 80, 'Coach Member');
      }

      try {
        await updateDoc(doc(db, 'users', user.uid), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, isLocalWorkspaceMode, profile, localScope, persistLocalSnapshot]
  );

  const saveCustomAgent = useCallback(
    async (input: SaveCustomAgentInput): Promise<string> => {
      if (!activeUid) throw new Error('Please sign in first.');
      if (entitlements.maxCustomAgents === 0) {
        openCheckoutModal('max', 'annual');
        throw new Error(
          `Agent Studio (${CUSTOM_TIER_STANDARD_COPY}) is unlocked on the $10/mo ($100/yr · Save $20) Max tier.`
        );
      }

      const safeSlot = clampInteger(input.slotIndex, 1, 4);
      const agentId = `custom_slot_${safeSlot}`;
      const avatarPreset: CustomAgentAvatarPreset = input.avatarPreset ?? 'core';

      // Handle custom uploaded character portrait safely in localStorage (never raw base64 blobs in Firestore)
      if (input.customAvatarDataUrl && isSafeCustomAvatarDataUrl(input.customAvatarDataUrl)) {
        saveCustomAvatarPortrait(activeUid, agentId, input.customAvatarDataUrl);
        setCustomAvatarMap((prev) => ({ ...prev, [agentId]: input.customAvatarDataUrl as string }));
      } else if (input.customAvatarDataUrl === null) {
        saveCustomAvatarPortrait(activeUid, agentId, null);
        setCustomAvatarMap((prev) => {
          const next = { ...prev };
          delete next[agentId];
          return next;
        });
      }

      if (isLocalWorkspaceMode) {
        const nextDoc: CustomAgentDoc = {
          agentId,
          userId: activeUid,
          slotIndex: safeSlot,
          name: truncateString(input.name, 60, `Custom Coach #${safeSlot}`),
          specialty: input.specialty,
          tagline: truncateString(input.tagline, 100, 'Custom accountability partner.'),
          coachingStyle: input.coachingStyle,
          accountabilityProtocol: truncateString(
            input.accountabilityProtocol,
            300,
            'Enforce daily scheduled blocks and verify completion.'
          ),
          signaturePhrase: truncateString(
            input.signaturePhrase,
            160,
            'Time to execute your next scheduled block.'
          ),
          accentColor: input.accentColor,
          defaultIntensity: clampInteger(input.defaultIntensity, 1, 5),
          avatarPreset,
        };
        const nextAgents = [
          ...customAgents.filter((a) => a.agentId !== agentId),
          nextDoc,
        ].sort((a, b) => a.slotIndex - b.slotIndex);
        setCustomAgents(nextAgents);
        const nextProfile: UserProfileDoc = {
          ...(profile ?? createDefaultLocalWorkspace(localScope).profile),
          selectedPersona: agentId,
          intensityLevel: clampInteger(input.defaultIntensity, 1, 5),
        };
        setProfile(nextProfile);
        persistLocalSnapshot({ customAgents: nextAgents, profile: nextProfile });
        return agentId;
      }

      if (!user) throw new Error('Please sign in first.');
      const path = `users/${user.uid}/customAgents/${agentId}`;
      const existingSlotDoc = customAgents.find((a) => a.agentId === agentId);

      const baseFields = {
        name: truncateString(input.name, 60, `Custom Coach #${safeSlot}`),
        specialty: input.specialty,
        tagline: truncateString(input.tagline, 100, 'Custom accountability partner.'),
        coachingStyle: input.coachingStyle,
        accountabilityProtocol: truncateString(
          input.accountabilityProtocol,
          300,
          'Enforce daily scheduled blocks and verify completion.'
        ),
        signaturePhrase: truncateString(
          input.signaturePhrase,
          160,
          'Time to execute your next scheduled block.'
        ),
        accentColor: input.accentColor,
        defaultIntensity: clampInteger(input.defaultIntensity, 1, 5),
        avatarPreset,
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingSlotDoc) {
          await updateDoc(doc(db, 'users', user.uid, 'customAgents', agentId), baseFields);
        } else {
          await setDoc(doc(db, 'users', user.uid, 'customAgents', agentId), {
            agentId,
            userId: user.uid,
            slotIndex: safeSlot,
            ...baseFields,
            createdAt: serverTimestamp(),
          });
        }
        await updateCoachSettings({
          selectedPersona: agentId,
          intensityLevel: clampInteger(input.defaultIntensity, 1, 5),
        });
        return agentId;
      } catch (err) {
        handleFirestoreError(
          err,
          existingSlotDoc ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      }
    },
    [
      activeUid,
      entitlements.maxCustomAgents,
      openCheckoutModal,
      isLocalWorkspaceMode,
      customAgents,
      profile,
      localScope,
      persistLocalSnapshot,
      user,
      updateCoachSettings,
    ]
  );

  const deleteCustomAgent = useCallback(
    async (agentId: string) => {
      if (!activeUid) return;
      saveCustomAvatarPortrait(activeUid, agentId, null);
      setCustomAvatarMap((prev) => {
        const next = { ...prev };
        delete next[agentId];
        return next;
      });

      if (isLocalWorkspaceMode) {
        const nextAgents = customAgents.filter((a) => a.agentId !== agentId);
        const nextSessions = sessions.map((s) =>
          s.coachPersona === agentId && s.status !== 'completed' ? { ...s, coachPersona: 'core' } : s
        );
        const nextProfile =
          profile && profile.selectedPersona === agentId
            ? { ...profile, selectedPersona: 'core' }
            : profile;
        setCustomAgents(nextAgents);
        setSessions(nextSessions);
        if (nextProfile) setProfile(nextProfile);
        persistLocalSnapshot({
          customAgents: nextAgents,
          sessions: nextSessions,
          profile: nextProfile,
        });
        return;
      }

      if (!user) return;
      if (profile?.selectedPersona === agentId) {
        await updateCoachSettings({ selectedPersona: 'core' });
      }
      const linkedSessions = sessions.filter(
        (s) => s.coachPersona === agentId && s.status !== 'completed'
      );
      for (const sess of linkedSessions) {
        const sPath = `users/${user.uid}/sessions/${sess.sessionId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'sessions', sess.sessionId), {
            coachPersona: 'core',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, sPath);
        }
      }

      const path = `users/${user.uid}/customAgents/${agentId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'customAgents', agentId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [
      activeUid,
      isLocalWorkspaceMode,
      customAgents,
      sessions,
      profile,
      persistLocalSnapshot,
      user,
      updateCoachSettings,
    ]
  );

  const createGoal = useCallback(
    async (input: {
      title: string;
      notes?: string;
      lifeArea: LifeArea;
      horizon: GoalHorizon;
      targetSessions: number;
    }): Promise<string> => {
      if (!activeUid) throw new Error('Please sign in first.');
      const activeGoalsCount = goals.filter((g) => g.status === 'active').length;
      if (entitlements.maxActiveGoals !== null && activeGoalsCount >= entitlements.maxActiveGoals) {
        openCheckoutModal('pro', 'annual');
        throw new Error(
          `Starter tier supports up to ${entitlements.maxActiveGoals} active goals. Upgrade to Pro ($5/mo) or Max ($10/mo · ${CUSTOM_TIER_STANDARD_COPY}) for unlimited goals.`
        );
      }

      const goalId = createSafeId('goal');

      if (isLocalWorkspaceMode) {
        const nextGoal: GoalDoc = {
          goalId,
          userId: activeUid,
          title: truncateString(input.title, 120, 'New Goal'),
          ...(input.notes?.trim() ? { notes: input.notes.trim().slice(0, 500) } : {}),
          lifeArea: input.lifeArea,
          horizon: input.horizon,
          targetSessions: clampInteger(input.targetSessions, 1, 50),
          completedSessions: 0,
          scheduledSessions: 0,
          status: 'active',
        };
        const nextGoals = [nextGoal, ...goals];
        setGoals(nextGoals);
        persistLocalSnapshot({ goals: nextGoals });
        return goalId;
      }

      if (!user) throw new Error('Please sign in first.');
      const path = `users/${user.uid}/goals/${goalId}`;
      const payload: Record<string, unknown> = {
        goalId,
        userId: user.uid,
        title: truncateString(input.title, 120, 'New Goal'),
        lifeArea: input.lifeArea,
        horizon: input.horizon,
        targetSessions: clampInteger(input.targetSessions, 1, 50),
        completedSessions: 0,
        scheduledSessions: 0,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.notes && input.notes.trim()) {
        payload.notes = input.notes.trim().slice(0, 500);
      }

      try {
        await setDoc(doc(db, 'users', user.uid, 'goals', goalId), payload);
        return goalId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [activeUid, goals, entitlements.maxActiveGoals, openCheckoutModal, isLocalWorkspaceMode, persistLocalSnapshot, user]
  );

  const completeGoal = useCallback(
    async (goalId: string) => {
      const target = goals.find((g) => g.goalId === goalId);
      if (!target || target.status === 'completed') return;

      if (isLocalWorkspaceMode) {
        const nextGoals = goals.map((g) =>
          g.goalId === goalId ? { ...g, status: 'completed' as const } : g
        );
        setGoals(nextGoals);
        persistLocalSnapshot({ goals: nextGoals });
        return;
      }

      if (!user) return;
      const path = `users/${user.uid}/goals/${goalId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'goals', goalId), {
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, goals, isLocalWorkspaceMode, persistLocalSnapshot]
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      if (isLocalWorkspaceMode) {
        const nextGoals = goals.filter((g) => g.goalId !== goalId);
        const nextSessions = sessions.map((s) =>
          s.goalId === goalId && s.status !== 'completed' ? { ...s, goalId: undefined } : s
        );
        setGoals(nextGoals);
        setSessions(nextSessions);
        persistLocalSnapshot({ goals: nextGoals, sessions: nextSessions });
        return;
      }

      if (!user) return;
      const linkedSessions = sessions.filter(
        (s) => s.goalId === goalId && s.status !== 'completed'
      );
      for (const sess of linkedSessions) {
        const sPath = `users/${user.uid}/sessions/${sess.sessionId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'sessions', sess.sessionId), {
            goalId: deleteField(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, sPath);
        }
      }

      const path = `users/${user.uid}/goals/${goalId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'goals', goalId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, goals, sessions, isLocalWorkspaceMode, persistLocalSnapshot]
  );

  const createSession = useCallback(
    async (input: {
      title: string;
      scheduledDate: string;
      startHour: number;
      durationMinutes: number;
      goalId?: string;
    }) => {
      if (!activeUid) return;
      const sessionId = createSafeId('sess');
      const safeHour = clampInteger(input.startHour, 0, 23);
      const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(input.scheduledDate)
        ? input.scheduledDate
        : getLocalDateString();

      const activePersona = profile?.selectedPersona ?? 'core';
      const isValidActivePersona =
        isBuiltInPersonaId(activePersona) ||
        customAgents.some((a) => a.agentId === activePersona);

      const validGoal =
        input.goalId && goals.find((g) => g.goalId === input.goalId)
          ? goals.find((g) => g.goalId === input.goalId)
          : undefined;

      if (isLocalWorkspaceMode) {
        const nextSess: CoachingSessionDoc = {
          sessionId,
          userId: activeUid,
          title: truncateString(input.title, 120, 'Focus Session'),
          scheduledDate: safeDate,
          startHour: safeHour,
          durationMinutes: clampInteger(input.durationMinutes, 15, 240),
          dayPart: hourToDayPart(safeHour),
          ...(validGoal ? { goalId: validGoal.goalId } : {}),
          coachPersona: isValidActivePersona ? activePersona : 'core',
          snoozeCount: 0,
          status: 'scheduled',
        };
        const nextSessions = [...sessions, nextSess].sort((a, b) =>
          a.scheduledDate !== b.scheduledDate
            ? a.scheduledDate.localeCompare(b.scheduledDate)
            : a.startHour - b.startHour
        );
        const nextGoals = validGoal
          ? goals.map((g) =>
              g.goalId === validGoal.goalId
                ? { ...g, scheduledSessions: clampInteger(g.scheduledSessions + 1, 0, 500) }
                : g
            )
          : goals;
        setSessions(nextSessions);
        setGoals(nextGoals);
        persistLocalSnapshot({ sessions: nextSessions, goals: nextGoals });
        return;
      }

      if (!user) return;
      const path = `users/${user.uid}/sessions/${sessionId}`;
      const payload: Record<string, unknown> = {
        sessionId,
        userId: user.uid,
        title: truncateString(input.title, 120, 'Focus Session'),
        scheduledDate: safeDate,
        startHour: safeHour,
        durationMinutes: clampInteger(input.durationMinutes, 15, 240),
        dayPart: hourToDayPart(safeHour),
        coachPersona: isValidActivePersona ? activePersona : 'core',
        snoozeCount: 0,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (validGoal) {
        payload.goalId = validGoal.goalId;
      }

      try {
        await setDoc(doc(db, 'users', user.uid, 'sessions', sessionId), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }

      if (validGoal && validGoal.status !== 'completed') {
        const gPath = `users/${user.uid}/goals/${validGoal.goalId}`;
        try {
          await updateDoc(doc(db, 'users', user.uid, 'goals', validGoal.goalId), {
            scheduledSessions: clampInteger(validGoal.scheduledSessions + 1, 0, 500),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, gPath);
        }
      }
    },
    [activeUid, profile, customAgents, goals, sessions, isLocalWorkspaceMode, persistLocalSnapshot, user]
  );

  const completeSession = useCallback(
    async (session: CoachingSessionDoc) => {
      if (session.status === 'completed') return;

      if (isLocalWorkspaceMode) {
        const nextSessions = sessions.map((s) =>
          s.sessionId === session.sessionId ? { ...s, status: 'completed' as const } : s
        );
        const nextGoals = session.goalId
          ? goals.map((g) => {
              if (g.goalId !== session.goalId || g.status === 'completed') return g;
              const nextCompleted = clampInteger(g.completedSessions + 1, 0, 500);
              return {
                ...g,
                completedSessions: nextCompleted,
                status: nextCompleted >= g.targetSessions ? ('completed' as const) : g.status,
              };
            })
          : goals;
        setSessions(nextSessions);
        setGoals(nextGoals);
        persistLocalSnapshot({ sessions: nextSessions, goals: nextGoals });
        return;
      }

      if (!user) return;
      const path = `users/${user.uid}/sessions/${session.sessionId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'sessions', session.sessionId), {
          status: 'completed',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }

      if (session.goalId) {
        const linkedGoal = goals.find((g) => g.goalId === session.goalId);
        if (linkedGoal && linkedGoal.status !== 'completed') {
          const nextCompleted = clampInteger(linkedGoal.completedSessions + 1, 0, 500);
          const gPath = `users/${user.uid}/goals/${linkedGoal.goalId}`;
          try {
            await updateDoc(doc(db, 'users', user.uid, 'goals', linkedGoal.goalId), {
              completedSessions: nextCompleted,
              status: nextCompleted >= linkedGoal.targetSessions ? 'completed' : linkedGoal.status,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, gPath);
          }
        }
      }
    },
    [user, goals, sessions, isLocalWorkspaceMode, persistLocalSnapshot]
  );

  const snoozeSession = useCallback(
    async (session: CoachingSessionDoc) => {
      if (session.status === 'completed') return;
      let nextHour = session.startHour + 1;
      let nextDate = session.scheduledDate;
      if (nextHour > 23) {
        nextHour = 8;
        const parsed = new Date(`${session.scheduledDate}T12:00:00`);
        parsed.setDate(parsed.getDate() + 1);
        nextDate = getLocalDateString(parsed);
      }

      if (isLocalWorkspaceMode) {
        const nextSessions = sessions
          .map((s) =>
            s.sessionId === session.sessionId
              ? {
                  ...s,
                  status: 'snoozed' as const,
                  snoozeCount: clampInteger(s.snoozeCount + 1, 0, 20),
                  scheduledDate: nextDate,
                  startHour: nextHour,
                  dayPart: hourToDayPart(nextHour),
                }
              : s
          )
          .sort((a, b) =>
            a.scheduledDate !== b.scheduledDate
              ? a.scheduledDate.localeCompare(b.scheduledDate)
              : a.startHour - b.startHour
          );
        setSessions(nextSessions);
        persistLocalSnapshot({ sessions: nextSessions });
        return;
      }

      if (!user) return;
      const path = `users/${user.uid}/sessions/${session.sessionId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'sessions', session.sessionId), {
          status: 'snoozed',
          snoozeCount: clampInteger(session.snoozeCount + 1, 0, 20),
          scheduledDate: nextDate,
          startHour: nextHour,
          dayPart: hourToDayPart(nextHour),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, sessions, isLocalWorkspaceMode, persistLocalSnapshot]
  );

  const deleteSession = useCallback(
    async (session: CoachingSessionDoc) => {
      if (isLocalWorkspaceMode) {
        const nextSessions = sessions.filter((s) => s.sessionId !== session.sessionId);
        setSessions(nextSessions);
        persistLocalSnapshot({ sessions: nextSessions });
        return;
      }

      if (!user) return;
      const path = `users/${user.uid}/sessions/${session.sessionId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'sessions', session.sessionId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, sessions, isLocalWorkspaceMode, persistLocalSnapshot]
  );

  const submitCoachCheckin = useCallback(
    async (promptText: string, channel: 'voice' | 'text'): Promise<CoachCheckinDoc> => {
      if (!activeUid) throw new Error('Please sign in first.');
      const todayStr = getLocalDateString();
      const todaySessions = sessions.filter((s) => s.scheduledDate === todayStr);
      const todayCompleted = todaySessions.filter((s) => s.status === 'completed').length;
      const nextSession = todaySessions.find((s) => s.status !== 'completed');
      const unscheduledGoals = goals
        .filter((g) => g.status === 'active' && g.scheduledSessions === 0)
        .map((g) => g.title);

      const rawPersona = profile?.selectedPersona ?? 'core';
      const matchedCustomAgent = customAgents.find((a) => a.agentId === rawPersona);
      const activePersona =
        matchedCustomAgent || isBuiltInPersonaId(rawPersona)
          ? rawPersona
          : 'core';
      const activeIntensity = profile?.intensityLevel ?? 2;
      const cleanPrompt = truncateString(promptText, 400, "What's on my agenda?");

      const reply = truncateString(
        buildCoachReply({
          prompt: cleanPrompt,
          persona: activePersona,
          intensity: activeIntensity,
          todayTotal: todaySessions.length,
          todayCompleted,
          unscheduledGoals,
          nextSessionTitle: nextSession?.title,
          customAgent: matchedCustomAgent,
        }),
        1000,
        'Stay locked on your next scheduled block.'
      );

      const checkinId = createSafeId('chk');
      const record: CoachCheckinDoc = {
        checkinId,
        userId: activeUid,
        prompt: cleanPrompt,
        coachReply: reply,
        persona: activePersona,
        intensityLevel: activeIntensity,
        channel,
      };

      if (isLocalWorkspaceMode) {
        const nextCheckins = [record, ...checkins];
        setCheckins(nextCheckins);
        persistLocalSnapshot({ checkins: nextCheckins });
        return record;
      }

      if (!user) throw new Error('Please sign in first.');
      const path = `users/${user.uid}/checkins/${checkinId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'checkins', checkinId), {
          ...record,
          createdAt: serverTimestamp(),
        });
        return record;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [activeUid, sessions, goals, profile, customAgents, checkins, isLocalWorkspaceMode, persistLocalSnapshot, user]
  );

  const startPlanCheckout = useCallback(
    async (
      tier: MembershipTier,
      cycle: 'monthly' | 'annual'
    ): Promise<PendingCheckoutPreview | 'redirecting' | 'activated_free'> => {
      if (entitlements.bypassBilling) {
        return 'activated_free';
      }

      let currentUser = user;
      if (!currentUser) {
        currentUser = await signInWithGoogle();
        if (!currentUser) {
          throw new Error('Sign in with Google is required to link your membership.');
        }
      }

      const uid = currentUser.uid;

      if (tier === 'starter') {
        const privPath = `users/${uid}/private/account`;
        try {
          await updateDoc(doc(db, 'users', uid, 'private', 'account'), {
            tier: 'starter',
            billingCycle: 'free',
            subscriptionStatus: 'active',
            priceCents: 0,
            annualSavingsCents: 0,
            stripeMode: stripeStatus.mode,
            updatedAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'users', uid), {
            selectedPersona: 'core',
            intensityLevel: Math.min(profile?.intensityLevel ?? 2, 2),
            updatedAt: serverTimestamp(),
          });
          return 'activated_free';
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, privPath);
        }
      }

      const tuple = getPricingTuple(tier, cycle);
      const intentId = createSafeId('intent');
      const intentPath = `users/${uid}/checkoutIntents/${intentId}`;

      try {
        await setDoc(doc(db, 'users', uid, 'checkoutIntents', intentId), {
          intentId,
          userId: uid,
          tier,
          billingCycle: tuple.billingCycle,
          amountCents: tuple.priceCents,
          savingsCents: tuple.annualSavingsCents,
          checkoutMode: stripeStatus.mode,
          status: 'initiated',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, intentPath);
      }

      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tier,
          billingCycle: cycle,
          userId: uid,
          email: currentUser.email,
          intentId,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to initialize membership checkout');
      }

      const data = await response.json();

      if (data.mode === 'live_stripe' && data.url) {
        try {
          await updateDoc(doc(db, 'users', uid, 'checkoutIntents', intentId), {
            stripeSessionId: String(data.sessionId || '').slice(0, 128),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, intentPath);
        }
        window.location.assign(data.url);
        return 'redirecting';
      }

      return {
        intentId,
        sessionId: String(data.sessionId || `cs_preview_${Date.now()}`).slice(0, 128),
        tier,
        billingCycle: cycle,
        amountCents: tuple.priceCents,
        savingsCents: tuple.annualSavingsCents,
        planName: data.plan?.name || `HeyCoach ${tier.toUpperCase()}`,
        planDescription: data.plan?.description || '',
        message:
          data.message ||
          'Stripe secret key is not yet set on the server. Activate in Firebase Sandbox Preview to test all tier capabilities immediately.',
      };
    },
    [entitlements.bypassBilling, user, signInWithGoogle, stripeStatus.mode, profile?.intensityLevel]
  );

  const confirmSandboxPlanActivation = useCallback(
    async (preview: PendingCheckoutPreview) => {
      if (entitlements.bypassBilling || !user) return;
      const uid = user.uid;
      const intentPath = `users/${uid}/checkoutIntents/${preview.intentId}`;
      const privPath = `users/${uid}/private/account`;

      const nextRenewal = new Date();
      if (preview.billingCycle === 'annual') {
        nextRenewal.setFullYear(nextRenewal.getFullYear() + 1);
      } else {
        nextRenewal.setMonth(nextRenewal.getMonth() + 1);
      }

      try {
        await updateDoc(doc(db, 'users', uid, 'checkoutIntents', preview.intentId), {
          status: 'activated',
          stripeSessionId: preview.sessionId.slice(0, 128),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, intentPath);
      }

      try {
        await updateDoc(doc(db, 'users', uid, 'private', 'account'), {
          tier: preview.tier,
          billingCycle: preview.billingCycle,
          subscriptionStatus: 'active',
          priceCents: preview.amountCents,
          annualSavingsCents: preview.savingsCents,
          stripeMode: 'sandbox_preview',
          stripeSubscriptionId: preview.sessionId.slice(0, 128),
          currentPeriodEndIso: nextRenewal.toISOString().slice(0, 40),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, privPath);
      }

      if (
        preview.tier === 'pro' &&
        profile?.selectedPersona &&
        !isBuiltInPersonaId(profile.selectedPersona)
      ) {
        await updateCoachSettings({
          selectedPersona: 'core',
          intensityLevel: Math.min(profile.intensityLevel ?? 3, 4),
        });
      }
    },
    [entitlements.bypassBilling, user, profile?.selectedPersona, profile?.intensityLevel, updateCoachSettings]
  );

  /**
   * One-Click Empty-State Sample Onboarding:
   * Simultaneously injects the 3 sample goals (Morning Mobility & Workout,
   * 90-Minute Deep Work Block, Evening Wind-Down & Device Cutoff) AND their
   * 3 corresponding linked calendar blocks onto today's 7-day grid, with the
   * Deep Work block armed at the current hour for an immediate Pocket Buzz test.
   */
  const seedStarterWorkspace = useCallback(async (): Promise<SeedWorkspaceResult | null> => {
    if (!activeUid) return null;
    const todayStr = getLocalDateString();
    const bundle = buildSampleOnboardingBundle(todayStr, new Date().getHours());

    const activePersona = profile?.selectedPersona ?? 'core';
    const validPersona =
      isBuiltInPersonaId(activePersona) ||
      customAgents.some((a) => a.agentId === activePersona)
        ? activePersona
        : 'core';

    const goalIdByKey: Record<string, string> = {};
    const newGoalDocs: GoalDoc[] = bundle.goals.map((tmpl) => {
      const goalId = createSafeId('goal');
      goalIdByKey[tmpl.key] = goalId;
      return {
        goalId,
        userId: activeUid,
        title: tmpl.title,
        notes: tmpl.notes,
        lifeArea: tmpl.lifeArea,
        horizon: tmpl.horizon,
        targetSessions: tmpl.targetSessions,
        completedSessions: 0,
        scheduledSessions: 1,
        status: 'active',
      };
    });

    let armedSessionId = '';
    const newSessionDocs: CoachingSessionDoc[] = bundle.sessions.map((sessTmpl) => {
      const sessionId = createSafeId('sess');
      if (sessTmpl.armedForImmediatePocketBuzz) {
        armedSessionId = sessionId;
      }
      return {
        sessionId,
        userId: activeUid,
        title: sessTmpl.title,
        scheduledDate: sessTmpl.scheduledDate,
        startHour: sessTmpl.startHour,
        durationMinutes: sessTmpl.durationMinutes,
        dayPart: hourToDayPart(sessTmpl.startHour),
        goalId: goalIdByKey[sessTmpl.goalKey],
        coachPersona: validPersona,
        snoozeCount: 0,
        status: 'scheduled',
      };
    });

    if (isLocalWorkspaceMode) {
      const nextGoals = [...newGoalDocs, ...goals];
      const nextSessions = [...sessions, ...newSessionDocs].sort((a, b) =>
        a.scheduledDate !== b.scheduledDate
          ? a.scheduledDate.localeCompare(b.scheduledDate)
          : a.startHour - b.startHour
      );
      setGoals(nextGoals);
      setSessions(nextSessions);
      persistLocalSnapshot({ goals: nextGoals, sessions: nextSessions });
      return {
        seededGoalCount: newGoalDocs.length,
        seededSessionCount: newSessionDocs.length,
        armedSessionTitle: bundle.armedSessionTitle,
        armedSessionId,
        armedStartHour: bundle.armedSessionHour,
      };
    }

    if (!user) return null;

    // Directly write the 3 linked goals (with scheduledSessions: 1) & 3 linked sessions
    // without waiting for React state to catch up from onSnapshot.
    for (const g of newGoalDocs) {
      const gPath = `users/${user.uid}/goals/${g.goalId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'goals', g.goalId), {
          ...g,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, gPath);
      }
    }

    for (const s of newSessionDocs) {
      const sPath = `users/${user.uid}/sessions/${s.sessionId}`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'sessions', s.sessionId), {
          ...s,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, sPath);
      }
    }

    return {
      seededGoalCount: newGoalDocs.length,
      seededSessionCount: newSessionDocs.length,
      armedSessionTitle: bundle.armedSessionTitle,
      armedSessionId,
      armedStartHour: bundle.armedSessionHour,
    };
  }, [activeUid, profile?.selectedPersona, customAgents, isLocalWorkspaceMode, goals, sessions, persistLocalSnapshot, user]);

  // Keep getTierSpec referenced for callers if needed
  void getTierSpec;

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      dataLoading,
      authError,
      profile,
      account,
      customAgents,
      customAvatarMap,
      goals,
      sessions,
      checkins,
      checkoutIntents,
      stripeStatus,
      privateOwnerMode,
      ownerEmailConfigured,
      passphraseConfigured,
      isAuthorizedOwner,
      ownerAccessDeniedReason,
      hasWorkspaceAccess,
      isLocalWorkspaceMode,
      entitlements,
      checkoutModalState,
      openCheckoutModal,
      closeCheckoutModal,
      signInWithGoogle,
      unlockWithOwnerPassphrase,
      startLocalPreviewSession,
      signOutUser,
      updateCoachSettings,
      saveCustomAgent,
      deleteCustomAgent,
      createGoal,
      completeGoal,
      deleteGoal,
      createSession,
      completeSession,
      snoozeSession,
      deleteSession,
      submitCoachCheckin,
      startPlanCheckout,
      confirmSandboxPlanActivation,
      seedStarterWorkspace,
    }),
    [
      user,
      authReady,
      dataLoading,
      authError,
      profile,
      account,
      customAgents,
      customAvatarMap,
      goals,
      sessions,
      checkins,
      checkoutIntents,
      stripeStatus,
      privateOwnerMode,
      ownerEmailConfigured,
      passphraseConfigured,
      isAuthorizedOwner,
      ownerAccessDeniedReason,
      hasWorkspaceAccess,
      isLocalWorkspaceMode,
      entitlements,
      checkoutModalState,
      openCheckoutModal,
      closeCheckoutModal,
      signInWithGoogle,
      unlockWithOwnerPassphrase,
      startLocalPreviewSession,
      signOutUser,
      updateCoachSettings,
      saveCustomAgent,
      deleteCustomAgent,
      createGoal,
      completeGoal,
      deleteGoal,
      createSession,
      completeSession,
      snoozeSession,
      deleteSession,
      submitCoachCheckin,
      startPlanCheckout,
      confirmSandboxPlanActivation,
      seedStarterWorkspace,
    ]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
