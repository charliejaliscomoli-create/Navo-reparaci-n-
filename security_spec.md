# ELECTROFIX ASSISTANT — Security Specification (Phase 0)

## 1. Data Invariants
1. **User PII Isolation**: A `users/{userId}` document contains email and profile data and can only be read or written by the authenticated owner (`request.auth.uid == userId`) or a verified admin. Users cannot self-assign `role: "admin"` on create or mutate `role`, `uid`, or `createdAt` on update.
2. **Verified Email Requirement**: All standard writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Owner-Scoped Private Workspaces**: `chatSessions`, `chatSessions/{sessionId}/messages`, `diagnostics`, and `boardAnalyses` are strictly private to `ownerId == request.auth.uid`.
4. **Master Gate on Chat Messages**: A `ChatMessage` in `chatSessions/{sessionId}/messages/{messageId}` can only be read or created if the parent `chatSessions/{sessionId}` exists and has `ownerId == request.auth.uid`.
5. **Immutable Ownership & Temporal Integrity**: `ownerId` / `uid` and `createdAt` are immutable once written; `createdAt == request.time` on create and `updatedAt == request.time` on update.
6. **Public-Flagged Knowledge Isolation**: `devices`, `schematics`, and `knowledgeArticles` enforce `allow list` against `resource.data.isPublic == true || resource.data.ownerId == request.auth.uid || isAdmin()`.
7. **ID & Payload Bounds**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars) and every string/list enforces strict `.size()` caps.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Privilege Escalation on Signup**: `users/{uid}` create with `{ role: "admin", ... }` by non-admin user -> DENIED.
2. **Shadow Ghost Field Injection**: `diagnostics/{id}` create with extra `{ isApproved: true }` -> DENIED via `keys().hasOnly(...)`.
3. **Cross-User PII Read**: Authenticated user A attempts `get` on `users/{userB}` -> DENIED.
4. **Spoofed Owner Creation**: User A creates `boardAnalyses/{id}` with `{ ownerId: "userB", ... }` -> DENIED.
5. **Orphaned Message Creation**: User A creates `chatSessions/sessionOfB/messages/m1` with `{ ownerId: "userA" }` -> DENIED via Master Gate `get()` on parent session.
6. **Client Timestamp Forgery**: `devices/{id}` create with `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` (`request.time`) -> DENIED.
7. **Immutable Owner Mutation**: Update `schematics/{id}` changing `ownerId` -> DENIED.
8. **Unverified Email Write**: Token with `email == "charliejaliscomoli@gmail.com"` and `email_verified == false` -> DENIED.
9. **Path ID Poisoning**: Document ID `../../etc/passwd` or 200-char string -> DENIED by `isValidId()`.
10. **Denial-of-Wallet Oversized String**: `knowledgeArticles/{id}` with `content` > 20,000 chars -> DENIED.
11. **Unbounded Array Injection**: `devices/{id}` with `modelNumbers` array > 12 items -> DENIED.
12. **Blanket Unscoped List Scraping**: Querying `chatSessions` without `where('ownerId', '==', uid)` -> DENIED by `allow list`.
