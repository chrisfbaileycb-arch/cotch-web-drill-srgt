import { getTierSpec, type BuiltInPersonaId, type MembershipTier } from './membership';

export interface OwnerModeEnv {
  VITE_PRIVATE_OWNER_MODE?: string;
  VITE_OWNER_EMAIL?: string;
  VITE_OWNER_PASSPHRASE?: string;
}

export interface OwnerModeConfig {
  privateOwnerMode: boolean;
  ownerEmails: string[];
  hasClientPassphraseHint: boolean;
}

export interface EffectiveEntitlements {
  effectiveTier: MembershipTier;
  bypassBilling: boolean;
  isPrivateOwnerUnlocked: boolean;
  maxActiveGoals: number | null;
  allowedPersonas: BuiltInPersonaId[];
  maxCustomAgents: number;
  maxIntensityLevel: number;
  voiceCoachingIncluded: boolean;
  driftAlertsIncluded: boolean;
}

const ALL_BUILTIN_PERSONAS: BuiltInPersonaId[] = ['core', 'drift', 'drill', 'builder'];

export function parseOwnerModeConfig(env: OwnerModeEnv): OwnerModeConfig {
  const rawToggle = String(env.VITE_PRIVATE_OWNER_MODE ?? '').trim().toLowerCase();
  const privateOwnerMode = rawToggle === 'true' || rawToggle === '1';

  const rawEmails = String(env.VITE_OWNER_EMAIL ?? '').trim();
  const ownerEmails = rawEmails
    ? rawEmails
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.length >= 3 && e.includes('@'))
    : [];

  const hasClientPassphraseHint = Boolean(String(env.VITE_OWNER_PASSPHRASE ?? '').trim());

  return {
    privateOwnerMode,
    ownerEmails,
    hasClientPassphraseHint,
  };
}

export function getRuntimeOwnerModeConfig(): OwnerModeConfig {
  const metaEnv = (import.meta as unknown as { env?: OwnerModeEnv }).env ?? {};
  return parseOwnerModeConfig(metaEnv);
}

export function isEmailAllowlisted(
  email: string | null | undefined,
  allowlist: string[]
): boolean {
  if (!email || typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (allowlist.length === 0) return false;
  return allowlist.includes(normalized);
}

export function resolveEffectiveEntitlements(params: {
  privateOwnerMode: boolean;
  isOwnerAuthorized: boolean;
  accountTier: MembershipTier;
}): EffectiveEntitlements {
  if (params.privateOwnerMode && params.isOwnerAuthorized) {
    return {
      effectiveTier: 'max',
      bypassBilling: true,
      isPrivateOwnerUnlocked: true,
      maxActiveGoals: null,
      allowedPersonas: ALL_BUILTIN_PERSONAS,
      maxCustomAgents: 4,
      maxIntensityLevel: 5,
      voiceCoachingIncluded: true,
      driftAlertsIncluded: true,
    };
  }

  const spec = getTierSpec(params.accountTier);
  return {
    effectiveTier: params.accountTier,
    bypassBilling: false,
    isPrivateOwnerUnlocked: false,
    maxActiveGoals: spec.maxActiveGoals,
    allowedPersonas: spec.allowedPersonas,
    maxCustomAgents: spec.maxCustomAgents,
    maxIntensityLevel: spec.maxIntensityLevel,
    voiceCoachingIncluded: spec.voiceCoachingIncluded,
    driftAlertsIncluded: spec.driftAlertsIncluded,
  };
}

// ---------------------------------------------------------------------------
// Safe Custom Portrait Storage Helpers (localStorage, never raw SVG/JS URLs)
// ---------------------------------------------------------------------------
const CUSTOM_AVATAR_STORAGE_PREFIX = 'heycoach_custom_avatar_v1';
const ALLOWED_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

export function isSafeCustomAvatarDataUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;
  if (url.length > 320_000) return false; // Cap ~240KB base64 image
  return ALLOWED_DATA_IMAGE_REGEX.test(url.trim());
}

export function getCustomAvatarStorageKey(userId: string, agentId: string): string {
  const safeUid = userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'local';
  const safeAgent = agentId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'custom_slot_1';
  return `${CUSTOM_AVATAR_STORAGE_PREFIX}:${safeUid}:${safeAgent}`;
}

export function loadCustomAvatarPortrait(userId: string, agentId: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getCustomAvatarStorageKey(userId, agentId));
    return isSafeCustomAvatarDataUrl(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveCustomAvatarPortrait(
  userId: string,
  agentId: string,
  dataUrl: string | null
): boolean {
  if (typeof window === 'undefined') return false;
  const key = getCustomAvatarStorageKey(userId, agentId);
  try {
    if (!dataUrl) {
      window.localStorage.removeItem(key);
      return true;
    }
    if (!isSafeCustomAvatarDataUrl(dataUrl)) {
      return false;
    }
    window.localStorage.setItem(key, dataUrl);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resizes an uploaded image File to a crisp 256x256 square WebP/JPEG data URL
 * so custom character portraits stay fast, sharp, and lightweight.
 */
export async function processUploadedPortraitFile(file: File): Promise<string> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Please upload a PNG, JPG, WebP, or GIF character portrait.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image must be smaller than 8 MB.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering unavailable.'));
          return;
        }
        // Center-crop square
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

        let dataUrl = canvas.toDataURL('image/webp', 0.86);
        if (!isSafeCustomAvatarDataUrl(dataUrl)) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        }
        if (!isSafeCustomAvatarDataUrl(dataUrl)) {
          reject(new Error('Portrait could not be encoded safely.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
