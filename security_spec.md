# JanSetu Security Specification (Phase 0)

## 1. Data Invariants
1. A citizen user document in `/users/{userId}` can only be created by the authenticated owner (`request.auth.uid == userId`) and MUST start with `role == 'citizen'`.
2. User PII (`email`) is strictly isolated in `/users/{userId}/private/info` and is readable/writable only by the owner or a verified admin.
3. A civic report in `/reports/{reportId}` can only be created by a verified signed-in user with `reporterId == request.auth.uid`, initial `status == 'Reported'`, `upvotesCount == 0`, `commentsCount == 0`, and `createdAt == request.time`.
4. Only verified admins (listed in `/admins/{uid}` or bootstrapped verified admin email) can transition a report's `status` (`Reported` -> `Acknowledged` -> `In Progress` -> `Fixed`) or attach `afterPhotoUrl`.
5. Once a report reaches terminal status `'Fixed'`, non-admin users cannot edit its description or complaint letter.
6. An upvote `/upvotes/{userId}_{reportId}` can only be created by `request.auth.uid == userId` for an existing report, enforcing one upvote per user per report.
7. A comment `/comments/{commentId}` can only be created by `request.auth.uid` for an existing report, and `isOfficial` may only be `true` if `isAdmin()`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Role Self-Escalation**: Creating `/users/u1` with `{ role: "admin" }` as non-admin -> DENIED.
2. **PII Snooping**: Reading `/users/u2/private/info` as `u1` -> DENIED.
3. **Report Identity Spoofing**: Creating `/reports/r1` with `reporterId: "other_uid"` -> DENIED.
4. **Status Shortcutting**: Creating `/reports/r1` with `status: "Fixed"` as citizen -> DENIED.
5. **Non-Admin Status Hijack**: Updating `/reports/r1` `{ status: "Fixed" }` as regular citizen -> DENIED.
6. **Shadow Field Injection**: Updating `/reports/r1` with `{ ghostVerified: true }` -> DENIED by `hasOnly`.
7. **ID Poisoning**: Creating `/reports/` with 500-char or invalid-char ID `bad/id$123` -> DENIED by `isValidId`.
8. **Timestamp Forgery**: Creating `/reports/r1` with backdated `createdAt` != `request.time` -> DENIED.
9. **Immutable Owner Tampering**: Updating `/reports/r1` to change `reporterId` -> DENIED.
10. **Duplicate Upvote Key Bypass**: Creating `/upvotes/arbitrary_id` not matching `{uid}_{reportId}` -> DENIED.
11. **Official Comment Spoofing**: Creating `/comments/c1` with `isOfficial: true` as citizen -> DENIED.
12. **Unverified Admin Email Spoof**: Request with admin email claim where `email_verified == false` -> DENIED.
