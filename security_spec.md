# Skope Payment & Order Security Specification

## 1. Data Invariants
1. Every `/orders/{orderId}` document MUST match `^SKP-[0-9]{5}$`, lock `amountUsd` to the exact canonical price for `planId`, begin in `status == 'pending_verification'`, use server timestamps (`request.time`), and atomically create both `/paymentRefs/{refHash}` and `/orders/{orderId}/private/details`.
2. Every `/paymentRefs/{refHash}` document MUST be keyed by a 64-character lowercase SHA-256 hex digest, reference an existing/pending order with matching `referenceHash`, and be permanently immutable (`update` and `delete` always denied).
3. Submitting the same normalized TRX/STAN/RRN reference ID a second time targets the same `/paymentRefs/{refHash}` document, which resolves as an `update` and is rejected by Firestore rules.
4. Client PII (`clientName`, `contact`, `projectNotes`, `rawReferenceId`) is isolated inside `/orders/{orderId}/private/details`, which is strictly readable only by verified administrators (`isAdmin()`).
5. Public users may fetch a single order status strictly by exact `orderId` (`get`), never `list`, never `update`, and never `delete`.
6. Only a verified administrator (`email == 'linksundas981@gmail.com'` with `email_verified == true`, or a document in `/admins/{uid}`) may list orders, read private details, read `paymentRefs`, or advance order status.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Self-Verification Attack**: Creating `/orders/SKP-12345` with `"status": "verified"`. Expected: `PERMISSION_DENIED`.
2. **Price Tampering Attack**: Creating `/orders/SKP-12346` with `"planId": "supreme"` and `"amountUsd": 4.99`. Expected: `PERMISSION_DENIED`.
3. **Duplicate Reference Replay**: Submitting a second batch targeting an existing `/paymentRefs/{sameHash}`. Expected: `PERMISSION_DENIED`.
4. **Orphan Order Without Lock**: Creating `/orders/SKP-12347` without creating `/paymentRefs/{refHash}` in the same batch. Expected: `PERMISSION_DENIED`.
5. **Orphan Order Without Private Details**: Creating `/orders/SKP-12348` without `/orders/SKP-12348/private/details`. Expected: `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Creating `/orders/SKP-12349` with extra field `"isAdminOverride": true`. Expected: `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Creating `/orders/` with a 1.5KB garbage document ID. Expected: `PERMISSION_DENIED`.
8. **Timestamp Forgery**: Creating `/orders/SKP-12350` with a client-supplied past timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
9. **Public Order Scraping**: Calling `list` on `/orders` without admin auth. Expected: `PERMISSION_DENIED`.
10. **PII Leak Attempt**: Calling `get` on `/orders/SKP-48219/private/details` as a non-admin. Expected: `PERMISSION_DENIED`.
11. **Reference Probing**: Calling `get` or `list` on `/paymentRefs` as a non-admin. Expected: `PERMISSION_DENIED`.
12. **Email Spoofing**: Updating order status with `request.auth.token.email == 'linksundas981@gmail.com'` while `email_verified == false`. Expected: `PERMISSION_DENIED`.
