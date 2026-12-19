# Repository Guidelines

## Architecture

This is a CommonJS Node.js/Express application. `server.js` loads dotenv before `config.js`, serves `public/`, and mounts the routers under `/api`. Keep HTTP handling in `routes/`, business rules in `lib/`, and browser behavior in `public/`. `lib/store.js` owns synchronous JSON persistence. Preserve the existing data shape unless a separately approved migration is planned.

## Coding conventions

- Match the existing JavaScript style: CommonJS, two-space indentation, semicolons, and single quotes in application code.
- Use descriptive lowercase filenames and camelCase functions/variables.
- Keep route, business-logic, and persistence responsibilities in their current modules. Avoid new dependencies for small changes.
- Keep UI text and API response shapes consistent with existing callers.

## Testing requirements

- Add focused regression tests in `test/*.test.js` using Node's built-in `node:test` and `assert/strict`.
- Use synthetic in-memory data; tests must not read, print, or write real customer/business records.
- Run `node --test`, `node test/invoice.test.js`, and `node --check` on every modified JavaScript file. `npm test` is not configured yet.

## Security and data handling

- Load dotenv before importing configuration. Never hard-code secrets or print them.
- Admin export uses the `x-admin-key` header and `ADMIN_KEY`; fail closed when the key is missing. Never put credentials in query strings, logs, examples, or documentation.
- Keep private local environment configuration and business data out of version control. Do not inspect, modify, overwrite, or include live records in documentation or test output.
- Back up private data before any authorized operation that could alter it. Ask for approval before destructive work or data migration.
- Do not deploy, commit, or push unless the user explicitly asks.

## Instructions for Codex agents

Inspect the relevant modules, routes, tests, and existing guidance before editing. Confirm behavior from source instead of assuming data is empty. Make only changes needed for the request, preserve existing features and data structure, and report exact files and test results. For documentation, describe implemented behavior and clearly label limitations or proposals. Do not expose secrets or private records.
