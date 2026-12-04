/**
 * Security Rules Specification & Verification Matrix for Atelier Builds.
 * Documents the 12 adversarial "Dirty Dozen" cases verified against firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: {
    uid: string;
    email?: string;
    email_verified?: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_SECURITY_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated build creation',
    operation: 'create',
    path: '/builds/unauth_build',
    auth: null,
    payload: { title: 'Injected Site', published: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedUser() && isAdmin()',
  },
  {
    id: 2,
    name: 'Unverified owner email spoofing',
    operation: 'create',
    path: '/builds/spoofed_build',
    auth: { uid: 'attacker', email: 'gamersbroarmysmp@gmail.com', email_verified: false },
    payload: { title: 'Spoofed' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Visitor reading private draft build',
    operation: 'get',
    path: '/builds/private_draft',
    auth: { uid: 'visitor_1', email: 'visitor@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'existing().published == true || isAdmin()',
  },
  {
    id: 4,
    name: 'Unfiltered list query scraping drafts',
    operation: 'list',
    path: '/builds',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'resource.data.published == true || isBootstrappedAdmin()',
  },
  {
    id: 5,
    name: 'Shadow / ghost field injection on create',
    operation: 'create',
    path: '/builds/shadow_test',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { title: 'Valid', isVerified: true, extraSecret: 'injected' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'data.keys().hasOnly([...]) inside isValidBuild()',
  },
  {
    id: 6,
    name: 'Document ID poisoning with invalid characters',
    operation: 'create',
    path: '/builds/bad$id_with_spaces!',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { title: 'Bad ID' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(buildId)',
  },
  {
    id: 7,
    name: 'OwnerId spoofing during creation',
    operation: 'create',
    path: '/builds/spoof_owner',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { ownerId: 'different_uid' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'data.ownerId == request.auth.uid',
  },
  {
    id: 8,
    name: 'Immutable createdAt or ownerId mutation on update',
    operation: 'update',
    path: '/builds/existing_build',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { ownerId: 'hijacked_uid', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt',
  },
  {
    id: 9,
    name: 'Client-forged timestamp bypassing serverTimestamp()',
    operation: 'update',
    path: '/builds/existing_build',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { title: 'Updated', updatedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().updatedAt == request.time',
  },
  {
    id: 10,
    name: 'Array size exhaustion and element type poisoning',
    operation: 'create',
    path: '/builds/array_poison',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { techStack: [123, 456], highlights: new Array(20).fill('spam') },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isValidStringList(data.techStack, 12) && isValidStringList(data.highlights, 8)',
  },
  {
    id: 11,
    name: 'String length overflow and invalid category enum',
    operation: 'update',
    path: '/builds/existing_build',
    auth: { uid: 'owner_uid', email: 'gamersbroarmysmp@gmail.com', email_verified: true },
    payload: { title: 'A'.repeat(500), category: 'invalid-type' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isValidBuild(incoming())',
  },
  {
    id: 12,
    name: 'Privilege escalation on /admins and arbitrary /settings doc creation',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'owner' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedBy: 'isBootstrappedAdmin() only on /admins/{userId}',
  },
];
