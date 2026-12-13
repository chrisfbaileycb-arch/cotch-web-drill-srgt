import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_PERSONA_IDS,
  CUSTOM_TIER_STANDARD_COPY,
  MEMBERSHIP_TIERS,
  PERSONA_MAP,
  normalizeBuiltInPersonaId,
  resolvePersonaInfo,
} from './membership';
import { buildSampleOnboardingBundle } from './sampleOnboarding';
import {
  isEmailAllowlisted,
  isSafeCustomAvatarDataUrl,
  parseOwnerModeConfig,
  resolveEffectiveEntitlements,
} from './ownerMode';
import { resolveAvatarPresetKey } from '../components/ui/CoachCharacterSvgs';

test('Pricing & tier copy consistency uses exact standardized phrasing', () => {
  assert.equal(CUSTOM_TIER_STANDARD_COPY, '4 Custom Coach Slots (8 Total Coaches)');
  const maxTier = MEMBERSHIP_TIERS.find((t) => t.tier === 'max');
  assert.ok(maxTier, 'Max tier must exist');
  assert.equal(maxTier.maxCustomAgents, 4);
  assert.equal(
    maxTier.features.some((f) => f.includes('4 Custom Coach Slots (8 Total Coaches)')),
    true,
    'Max tier features must include exact standardized copy'
  );
  assert.equal(
    maxTier.tagline.includes('4 Custom Coach Slots (8 Total Coaches)'),
    true,
    'Max tier tagline must include exact standardized copy'
  );
});

test('Sample onboarding bundle produces 3 exact goals and 3 non-colliding blocks with 1 Pocket Buzz armed across all 24 hours', () => {
  for (let hour = 0; hour <= 23; hour++) {
    const bundle = buildSampleOnboardingBundle('2026-12-12', hour);
    assert.equal(bundle.goals.length, 3, `hour ${hour}: expected 3 goals`);
    assert.equal(bundle.sessions.length, 3, `hour ${hour}: expected 3 sessions`);

    assert.deepEqual(
      bundle.goals.map((g) => g.title),
      [
        'Morning Mobility & Workout',
        '90-Minute Deep Work Block',
        'Evening Wind-Down & Device Cutoff',
      ]
    );
    assert.deepEqual(
      bundle.goals.map((g) => g.pillarLabel),
      ['Physical Discipline', 'Execution Focus', 'Recovery']
    );

    const hours = bundle.sessions.map((s) => s.startHour);
    assert.equal(new Set(hours).size, 3, `hour ${hour}: sessions must occupy 3 distinct hours`);
    for (const h of hours) {
      assert.ok(h >= 0 && h <= 23, `hour ${hour}: startHour ${h} out of 0..23`);
    }

    const armed = bundle.sessions.filter((s) => s.armedForImmediatePocketBuzz);
    assert.equal(armed.length, 1, `hour ${hour}: expected exactly 1 Pocket Buzz armed block`);
    assert.equal(armed[0].title, '90-Minute Deep Work Block');
    assert.equal(armed[0].scheduledDate, '2026-12-12');
    assert.equal(armed[0].startHour, Math.max(6, Math.min(22, Math.round(hour))));
  }
});

test('Built-in 3D coach roster resolves 4 coaches plus legacy zen alias and custom agents', () => {
  assert.deepEqual(BUILTIN_PERSONA_IDS, ['core', 'drift', 'drill', 'builder']);
  assert.equal(normalizeBuiltInPersonaId('zen'), 'drift');
  assert.equal(normalizeBuiltInPersonaId('drift'), 'drift');
  assert.equal(PERSONA_MAP.drift.name, 'Drift Breaker');
  assert.equal(PERSONA_MAP.drill.name, 'Iron Rule');
  assert.equal(PERSONA_MAP.core.name, 'Coach Core');
  assert.equal(PERSONA_MAP.builder.name, 'Builder');

  assert.equal(resolveAvatarPresetKey('zen'), 'drift');
  assert.equal(resolveAvatarPresetKey('core'), 'core');
  assert.equal(resolveAvatarPresetKey('drill'), 'drill');
  assert.equal(resolveAvatarPresetKey('builder'), 'builder');

  const resolvedCustom = resolvePersonaInfo('custom_slot_1', [
    {
      agentId: 'custom_slot_1',
      slotIndex: 1,
      name: 'Tempo Runner',
      specialty: 'Workout & Fitness',
      tagline: 'Never skip speed work.',
      coachingStyle: 'High-Energy Athletic',
      accountabilityProtocol: 'Log every interval before 9 AM.',
      signaturePhrase: 'Lace up now.',
      accentColor: '#F59E0B',
      defaultIntensity: 4,
      avatarPreset: 'drill',
    },
  ]);
  assert.equal(resolvedCustom.isCustom, true);
  assert.equal(resolvedCustom.name, 'Tempo Runner');
  assert.equal(resolvedCustom.avatarPreset, 'drill');
});

test('Private Owner Mode config, email allowlist, and entitlements bypass billing and unlock all 8 coaches & 5 intensity levels', () => {
  const cfg = parseOwnerModeConfig({
    VITE_PRIVATE_OWNER_MODE: 'true',
    VITE_OWNER_EMAIL: 'Owner@Example.com, co-owner@example.com',
    VITE_OWNER_PASSPHRASE: 'secret-pass',
  });
  assert.equal(cfg.privateOwnerMode, true);
  assert.deepEqual(cfg.ownerEmails, ['owner@example.com', 'co-owner@example.com']);
  assert.equal(cfg.hasClientPassphraseHint, true);

  assert.equal(isEmailAllowlisted('OWNER@example.com', cfg.ownerEmails), true);
  assert.equal(isEmailAllowlisted('intruder@example.com', cfg.ownerEmails), false);
  assert.equal(isEmailAllowlisted(null, cfg.ownerEmails), false);

  const ownerEntitlements = resolveEffectiveEntitlements({
    privateOwnerMode: true,
    isOwnerAuthorized: true,
    accountTier: 'starter',
  });
  assert.equal(ownerEntitlements.bypassBilling, true);
  assert.equal(ownerEntitlements.effectiveTier, 'max');
  assert.equal(ownerEntitlements.allowedPersonas.length, 4);
  assert.equal(ownerEntitlements.maxCustomAgents, 4);
  assert.equal(ownerEntitlements.allowedPersonas.length + ownerEntitlements.maxCustomAgents, 8);
  assert.equal(ownerEntitlements.maxIntensityLevel, 5);
  assert.equal(ownerEntitlements.voiceCoachingIncluded, true);
  assert.equal(ownerEntitlements.maxActiveGoals, null);

  const publicStarter = resolveEffectiveEntitlements({
    privateOwnerMode: false,
    isOwnerAuthorized: false,
    accountTier: 'starter',
  });
  assert.equal(publicStarter.bypassBilling, false);
  assert.equal(publicStarter.maxCustomAgents, 0);
  assert.equal(publicStarter.maxIntensityLevel, 2);
  assert.equal(publicStarter.voiceCoachingIncluded, false);
  assert.equal(publicStarter.maxActiveGoals, 5);

  const publicMax = resolveEffectiveEntitlements({
    privateOwnerMode: false,
    isOwnerAuthorized: false,
    accountTier: 'max',
  });
  assert.equal(publicMax.bypassBilling, false);
  assert.equal(publicMax.allowedPersonas.length, 4);
  assert.equal(publicMax.maxCustomAgents, 4);
  assert.equal(publicMax.maxIntensityLevel, 5);
  assert.equal(publicMax.voiceCoachingIncluded, true);
});

test('Custom portrait data URL validation blocks SVG, scripts, and oversized blobs while allowing safe raster images', () => {
  const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  assert.equal(isSafeCustomAvatarDataUrl(validPng), true);
  assert.equal(isSafeCustomAvatarDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeCustomAvatarDataUrl('javascript:alert(1)'), false);
  assert.equal(isSafeCustomAvatarDataUrl('https://evil.example/img.png'), false);
  const oversized = `data:image/jpeg;base64,${'A'.repeat(350_000)}`;
  assert.equal(isSafeCustomAvatarDataUrl(oversized), false);
});
