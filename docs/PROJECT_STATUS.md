# ShopLedger Project Status

Status reviewed: 2026-12-19

## Completed work

- POS flow with product search/categories, coupon-aware cart preview, order placement, and invoice links.
- Inventory stock checks and cancellation restoration, including malformed-item guards and duplicate-cancellation protection.
- Customer Khata charging and settlement handling with numeric validation and two-decimal normalization.
- Dashboard, inventory summary, GST reconciliation, and audit logging.
- Dotenv loads before configuration. Admin export uses a timing-safe comparison of the `x-admin-key` header and fails closed when `ADMIN_KEY` is missing.
- Dashboard request failures now show an unavailable state and an alert instead of leaving zero placeholders as if they were real totals.
- Project documentation created in the root README and AGENTS guide; this status report added.

## Tests and verification

Previously reported code verification (not rerun during this documentation review):

- `node --test`: 37 passed, 0 failed.
- `node test/invoice.test.js`: 5 passed, 0 failed.
- `node --check` passed for the modified JavaScript files in the preceding application/security work.
- Ignore rules cover local secret configuration and the live data store. Tests use synthetic fixtures; documentation work did not touch live data.

## Known issues and limitations

- `npm test` remains a placeholder; run `node --test` directly.
- Persistence is synchronous JSON file I/O without transaction isolation or robust concurrent-write handling.
- Normal staff routes have no account/session or role-based access control. Admin export is protected by one shared key and should remain on a trusted network or behind HTTPS.
- The active runtime cause of any API request failure cannot be established without observing the running browser/server; the UI now reports the failure rather than presenting stale zero values.
- The README and root agent guidance now document setup, but there is no checked-in safe example environment template.

## Next milestones

1. Configure the package test script and add CI to run the full suite.
2. Add broader route and browser-level tests for success, validation, and network/API failure states.
3. Define staff authentication and authorization before exposing the app to multiple users or untrusted networks.
4. Evaluate transactional persistence if concurrent use increases; plan and approve any migration separately, with verified backups.
5. Add a sanitized environment-variable template and setup walkthrough without sample secrets.
