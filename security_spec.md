# Hower Commerce Firestore Security Specification

## 1. Data Invariants
1. **User Isolation (PII Protection)**: Every `/users/{userId}` document and its `/users/{userId}/savedPackages/{packageId}` subcollection can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`, or read by an authorized admin.
2. **Inquiry Ownership**: Every `/inquiries/{inquiryId}` document must have `ownerUid == request.auth.uid` on creation, initial `status == 'new'`, `createdAt == request.time`, and `updatedAt == request.time`. Only the inquiry owner (`resource.data.ownerUid == request.auth.uid`) or an admin may read or list it.
3. **Immutable Audit & Ownership Fields**: `uid`, `ownerUid`, `createdBy`, and `createdAt` can never be mutated after creation.
4. **Role & Admin Integrity**: Admin privileges require either `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or verified email matching the bootstrapped agency owner email (`howercommerce@gmail.com` with `email_verified == true`). No client may write to `/admins/{adminUid}`.
5. **Terminal State Locking**: Once an inquiry reaches `closed` or `cancelled`, non-admin owners cannot perform any further updates. Admins retain an override hatch to correct records.
6. **Public Portfolio Read / Admin Write**: `/portfolioItems/{itemId}` is publicly readable to display agency work, while create/update/delete operations strictly require `isAdmin()`.
7. **Volumetric Bounds & No Shadow Fields**: Every string enforces `size()` bounds, every document ID matches `^[a-zA-Z0-9_\-]+$`, and every `create` uses `hasAll()` + `hasOnly()`. Every `update` invokes its `isValid[Entity]()` blueprint first and restricts mutations via `affectedKeys().hasOnly(...)`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on Inquiry Create**: Verified user A submits `/inquiries/inq1` with `ownerUid: "userB"`. Expected: `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: User signs in with `email: "howercommerce@gmail.com"` and `email_verified: false` attempts to list all inquiries. Expected: `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Regular user attempts `create` on `/admins/{ownUid}`. Expected: `PERMISSION_DENIED`.
4. **Shadow Field Injection**: User creates `/users/{uid}` with extra field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
5. **PII Cross-Read**: Regular user A calls `get` on `/users/{userB}` or `/inquiries/{userB_inquiry}`. Expected: `PERMISSION_DENIED`.
6. **Unbounded List Query**: Regular user calls `list` on `/inquiries` without `where('ownerUid', '==', auth.uid)`. Expected: `PERMISSION_DENIED`.
7. **State Shortcutting on Create**: User submits `/inquiries/inq2` with `status: "contacted"` or `adminNote: "Approved"`. Expected: `PERMISSION_DENIED`.
8. **Terminal State Bypass**: Owner tries to edit `clientNote` on an inquiry where `status == 'cancelled'`. Expected: `PERMISSION_DENIED`.
9. **Value Poisoning on Update**: Owner updates `clientNote` with a 5,000-character string or a boolean value. Expected: `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: User submits `createdAt` set to a past date instead of `request.time`. Expected: `PERMISSION_DENIED`.
11. **Path ID Poisoning**: User writes to `/users/{uid}/savedPackages/` with a 200-char ID containing `$` or spaces. Expected: `PERMISSION_DENIED`.
12. **Unauthorized Portfolio Write**: Non-admin authenticated user attempts to create/delete `/portfolioItems/sample1`. Expected: `PERMISSION_DENIED`.
