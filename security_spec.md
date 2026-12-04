# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants

1. **Public Read Isolation**: Only documents in `/builds/{buildId}` with `published == true` and the singleton `/settings/profile` document are readable by unauthenticated visitors or non-admin users. Draft builds (`published == false`) are strictly invisible to non-admins on both `get` and `list`.
2. **Owner-Only Mutations**: Every `create`, `update`, and `delete` operation across `/builds/{buildId}`, `/settings/profile`, and `/admins/{userId}` requires an authenticated user with `request.auth.token.email_verified == true` who is either the bootstrapped verified owner (`gamersbroarmysmp@gmail.com`) or listed in `/admins/{uid}`.
3. **Strict Schema & No Ghost Fields**: Every write must pass `isValidBuild(incoming())` or `isValidSiteProfile(incoming())` enforcing `hasAll(...)` + `hasOnly(...)`, exact types, string `.size()` bounds, regex guards on IDs/years/URLs, and bounded array lengths (`techStack <= 12`, `highlights <= 8`).
4. **Immutable Audit & Ownership Fields**: `ownerId` and `createdAt` must match `request.auth.uid` and `request.time` on `create`, and must remain identical to `existing()` on every `update`. `updatedAt` must always equal `request.time`.
5. **Action-Scoped Updates**: Every `update` rule partitions permitted field mutations with explicit `affectedKeys().hasOnly(...)` allowlists (content edit, ordering change, visibility/featured/hero pin toggle).
6. **Zero Privilege Escalation**: `/admins/{userId}` cannot be read or written by non-admins; users cannot self-register as admins.
7. **Zero Client Query Delegation**: `allow list` on `/builds/{buildId}` strictly enforces `resource.data.published == true || isBootstrappedAdmin() || (isVerifiedUser() && resource.data.ownerId == request.auth.uid)` with zero `get()`/`exists()` calls.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)

1. **Unauthenticated Build Creation**: Anonymous visitor sends `CREATE /builds/evil_build` with valid build fields -> **DENIED**.
2. **Email Spoofing Without Verification**: Attacker authenticates with `email: "gamersbroarmysmp@gmail.com"` and `email_verified: false` -> **DENIED**.
3. **Non-Admin Draft Read (`get`)**: Signed-in non-owner tries `GET /builds/draft_1` where `published: false` -> **DENIED**.
4. **Non-Admin Unrestricted List Scraping (`list`)**: Visitor queries `/builds` without `where('published', '==', true)` -> **DENIED**.
5. **Shadow / Ghost Field Injection**: Owner sends `CREATE /builds/b1` with an extra undocumented field `isVerified: true` -> **DENIED**.
6. **ID Poisoning Attack**: Owner attempts `CREATE /builds/bad$id/../../../overflow` (invalid chars or >128 chars) -> **DENIED**.
7. **OwnerId Spoofing on Create**: Owner sets `ownerId: "someone_else_uid"` instead of `request.auth.uid` -> **DENIED**.
8. **Immutable Field Tampering on Update**: Owner tries to alter `createdAt` or `ownerId` during `UPDATE /builds/b1` -> **DENIED**.
9. **Client Timestamp Forgery**: Owner sends a backdated `updatedAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> **DENIED**.
10. **Array Exhaustion & Type Poisoning**: Owner sends `techStack` with 25 entries or `[12345]` (non-string element) -> **DENIED**.
11. **Value Poisoning & Denial-of-Wallet String Overflow**: Owner sends `title` of 5,000 characters or `category: "malware"` -> **DENIED**.
12. **Self-Admin Escalation & Arbitrary Settings Path**: Signed-in non-owner tries `CREATE /admins/{theirUid}` or `CREATE /settings/arbitraryDoc` -> **DENIED**.
