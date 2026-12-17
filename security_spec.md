# Security Specification — Smart Storefront & Admin

## 1. Data Invariants
1. Every product document in `/products/{productId}` must match the strict `Product` schema with validated types, bounded strings, valid `category` and `condition` enums, non-negative numeric `price`, and server timestamps (`request.time`).
2. Public visitors (`request.auth == null` or non-admin users) can only `get` or `list` products where `resource.data.visible == true`. Hidden products (`visible == false`) are strictly restricted to verified admins.
3. Only verified admins (`isAdmin()` with `email_verified == true`) can create, update, or delete `/products/{productId}` or update `/settings/store`.
4. Store owner records in `/admins/{adminUid}` are readable only by the matching user (`request.auth.uid == adminUid`) or verified admins, and writable only by verified `owner` admins (or the initial bootstrap developer email prior to ownership transfer).
5. Once `/system/ownership` is written with `transferred == true` (referencing an existing `owner` record in `/admins/{ownerUid}`), bootstrap developer email privileges are permanently revoked at the rule layer and `/system/ownership` is immutable.

## 2. The "Dirty Dozen" Payloads
1. Unauthenticated client creates a product in `/products/p1` -> `PERMISSION_DENIED`.
2. Signed-in non-admin user creates or updates a product in `/products/p1` -> `PERMISSION_DENIED`.
3. Signed-in user with `email_verified: false` claiming admin email tries to write `/products/p1` -> `PERMISSION_DENIED`.
4. Admin sends a "shadow field" (`extraHack: true`) on `/products/p1` -> `PERMISSION_DENIED`.
5. Admin sends an oversized string (`name` > 140 chars) or negative price (`price: -10`) -> `PERMISSION_DENIED`.
6. Admin tries to forge `createdAt` or `updatedAt` with a client timestamp != `request.time` -> `PERMISSION_DENIED`.
7. Public user attempts `list` on `/products` without `where('visible', '==', true)` when hidden products exist -> `PERMISSION_DENIED`.
8. Non-admin user attempts `list` on `/admins` -> `PERMISSION_DENIED`.
9. Non-admin user attempts to self-assign `role: "owner"` by creating `/admins/{theirUid}` -> `PERMISSION_DENIED`.
10. Regular `admin` (not `owner`) attempts to delete an `owner` or transfer ownership -> `PERMISSION_DENIED`.
11. Unauthenticated or non-admin user attempts to update `/settings/store` -> `PERMISSION_DENIED`.
12. Bootstrap developer attempts to delete or overwrite `/system/ownership` after ownership transfer -> `PERMISSION_DENIED`.
