/**
 * Security Rules Verification Suite (Dirty Dozen Payloads)
 * Reference assertions for Smart Firestore rules.
 */
export const dirtyDozenSecuritySpec = [
  {
    name: '1. Unauthenticated product create must fail',
    collection: 'products/p1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Signed-in non-admin product write must fail',
    collection: 'products/p1',
    auth: { uid: 'visitor-1', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified email spoofing bootstrap admin must fail',
    collection: 'products/p1',
    auth: { uid: 'spoof-1', email: 'samuelnetolopesdecarvalho@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Shadow field injection on product create must fail',
    collection: 'products/p1',
    payloadExtra: { shadowFlag: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Negative price or oversized product name must fail',
    collection: 'products/p1',
    payloadExtra: { price: -50 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Client-forged timestamp != request.time must fail',
    collection: 'products/p1',
    payloadExtra: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Public list without visible == true constraint must fail when hidden items exist',
    collection: 'products',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Non-admin list on /admins must fail',
    collection: 'admins',
    auth: { uid: 'visitor-1', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Non-owner self-promotion in /admins must fail',
    collection: 'admins/visitor-1',
    auth: { uid: 'visitor-1', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Regular admin attempting ownership transfer must fail',
    collection: 'system/ownership',
    auth: { uid: 'staff-admin', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Non-admin updating /settings/store must fail',
    collection: 'settings/store',
    auth: { uid: 'visitor-1', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Modifying or deleting /system/ownership post-transfer must fail',
    collection: 'system/ownership',
    expected: 'PERMISSION_DENIED',
  },
];
