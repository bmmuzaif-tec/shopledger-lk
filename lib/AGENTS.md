# Repository Guidelines

## Project Structure & Module Organization

This repository is a small CommonJS Node.js/Express shop ledger. The application entry point and configuration are `server.js` and `config.js`; request handlers live in `routes/`; business logic modules are in `lib/` (pricing, inventory, invoices, orders, taxes, and related operations). Static browser assets are under `public/`, persistent JSON data is under `data/`, project notes are in `docs/`, and automated tests are in `test/`.

## Build, Test, and Development Commands

Run commands from the repository root (the parent of `lib/`).

- `npm start` starts the Express server with `node server.js`.
- `node --check lib/invoice.js` checks a JavaScript file for syntax errors; substitute the file you changed.
- `npm test` is currently a placeholder that exits with an error because no test runner is configured. Run the existing test directly with `node test/invoice.test.js`.

## Coding Style & Naming Conventions

Use the existing CommonJS style (`require`, `module.exports`/`exports`) and match surrounding files. Use two spaces for indentation, semicolons, and single quotes. Keep module filenames lowercase and descriptive (for example, `inventory.js`); use camelCase for functions and variables. Keep route handling, business logic, and data access in their existing directories. Avoid adding dependencies or changing persisted JSON shape without documenting the effect.

## Testing Guidelines

Tests use Node's built-in `assert` style in `test/`; name files `*.test.js` and group related checks by module or behavior. Run `node test/invoice.test.js` after invoice changes. For other changes, run relevant existing test scripts and manually exercise the affected route or workflow; do not rely on `npm test` until its placeholder is replaced by a configured runner.

## Commit & Pull Request Guidelines

This checkout has no accessible Git history, so repository-specific commit conventions could not be confirmed. Use short, imperative commit subjects, such as `Fix invoice rounding`. Pull requests should explain the user-visible change, list verification performed, link related issues when applicable, and include screenshots for UI changes.

## Security & Configuration Tips

Review `config.js` and `.gitignore` before changing configuration or data handling. Keep credentials and local secrets out of commits, and avoid editing live JSON records as part of unrelated code changes.
