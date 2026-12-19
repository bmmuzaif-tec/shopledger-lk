# ShopLedger

ShopLedger is a small internal point-of-sale and shop ledger for retail and wholesale sales. It calculates GST and discounts, tracks inventory and orders, supports customer credit (Khata) settlements, and produces printable invoices and reconciliation reports.

## Features

- Product catalog, category/search filters, cart preview, and coupon validation.
- Order creation, filtering, cancellation, inventory updates, and printable invoices.
- Khata customer balances and settlement history.
- Dashboard, stock audit, GST reconciliation, and audit log.
- JSON file persistence for products, orders, customers, settlements, and audit events.

## Technology

Node.js with CommonJS, Express 4, `body-parser`, and `dotenv`; browser UI in plain HTML, CSS, and JavaScript. Tests use Node's built-in `node:test` and `assert` modules.

## Project layout

- `server.js`, `config.js`: Express bootstrap, environment settings, and shop/tax configuration.
- `routes/` — API handlers for products, orders, customers, and reports.
- `lib/` — Business logic for persistence, pricing, coupons, inventory, tax, invoices, orders, dates, ledger, and reports.
- `public/` — Static UI, styles, and browser code.
- `data/` — Local business data; handle as private information.
- `test/` — Automated regression tests.
- `docs/` — Architecture and project notes.

## Windows 11 setup

1. Install a current Node.js LTS release and open PowerShell in the project root.
2. Install the locked dependencies:

   ```powershell
   npm ci
   ```

3. Dotenv loads its default `.env` file from the Node.js process working directory. If you use that file, start Node from the project root. Configure `PORT` and `ADMIN_KEY` there or in the process environment before application startup. `PORT` defaults to `3000`:

   ```powershell
   $env:PORT = "3000"
   ```

4. To enable the admin export, set a private, high-entropy `ADMIN_KEY` before starting the application. The export route is disabled if it is unset. Keep the value out of command history, URLs, logs, screenshots, and version control.
5. Start ShopLedger:

   ```powershell
   npm start
   ```

   Open `http://localhost:3000` (or the configured port). Keep the application on a trusted machine/network; use HTTPS if it is exposed beyond localhost.

## Admin export security

`GET /api/admin/export` returns the complete stored business dataset. It requires the `x-admin-key` HTTP header to match `ADMIN_KEY`; the key is not accepted as a query parameter. Do not share exported data or the key. Normal POS and reporting routes do not provide user or role authentication, so restrict network access.

## Backups and privacy

The JSON store contains private business records. Stop the application before making a backup, keep backups encrypted and access-controlled, and establish a retention policy. Do not paste real records into issues, documentation, tests, or logs; use synthetic fixtures. The current `.gitignore` excludes the local dotenv configuration (`.env`) and `data/db.json`, but it does not guarantee that every possible secret file is ignored. Review new configuration files before staging them.

## Tests

Run the full suite from the project root:

```powershell
node --test
```

Run the invoice regression test directly with `node test/invoice.test.js`. Check changed JavaScript syntax with `node --check path\to\file.js`. The `npm test` script is still a placeholder and exits with an error; use `node --test` until that script is configured.

## Limitations and future work

Persistence uses synchronous whole-file JSON reads and writes; it is suitable for a small local workflow but does not provide transaction isolation for concurrent users. Staff routes have no user accounts or role-based permissions, and the admin export uses one shared key. Potential next steps are a configured test script/CI, broader API and browser integration tests, access control for staff, and a transactional datastore if concurrent use grows.
