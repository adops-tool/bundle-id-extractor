# Contributing to Bundle IDs Parser

## Introduction

Thank you for your interest in contributing to Bundle IDs Parser. Contributions that improve extraction accuracy, accessibility, localization, documentation, tests, or the dependency-free browser experience are welcome.

Before contributing, read this guide and the [Code of Conduct](CODE_OF_CONDUCT.md). By participating in the repository, you agree to follow both documents.

This project is a static, browser-native parser rather than a server-side package. It intentionally has no framework, package manifest, runtime dependencies, or build step. Preserve that architecture unless an accepted design proposal explicitly authorizes a toolchain change.

## I Have a Question

The GitHub issue tracker is reserved for:

- Reproducible defects;
- Confirmed documentation defects; and
- Concrete feature or architectural proposals.

Do **not** open an issue for general usage questions, debugging a private integration, or requests for support with third-party store markup. Search [Stack Overflow's `javascript` questions](https://stackoverflow.com/questions/tagged/javascript) and ask a minimal, self-contained question there if an existing answer does not resolve the problem. Remove proprietary HTML, credentials, personal data, and unrelated application code before posting.

GitHub Discussions and a dedicated real-time community channel are not currently enabled for this repository. If a maintainer enables an official support channel later, prefer the channel linked from the repository's GitHub page.

Security vulnerabilities and Code of Conduct incidents must never be posted as public questions or issues. Use the private channels defined in [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Reporting Bugs

A useful bug report is reproducible, narrowly scoped, and safe for maintainers to investigate.

### 1. Search for Duplicates

Search [open and closed issues](https://github.com/adops-tool/Google-Play-bundle-IDs/issues) before filing a report. Add relevant evidence to an existing issue when it describes the same behavior; do not create a duplicate solely to increase visibility.

### 2. Verify the Current Revision

Reproduce the problem against the latest `main` branch or the current production deployment. Clear stale browser caches where relevant. If the defect no longer occurs on `main`, do not report it as current.

### 3. Record the Environment

Include all information required to reproduce the failure:

- Operating system and version;
- Browser name and exact version;
- Node.js version when the failure involves tests or direct module imports;
- Application revision, commit SHA, release identifier, or production URL;
- Input method: paste, Clipboard API, file picker, drag-and-drop, sample, or direct module call;
- Selected language, theme, export format, filter, and sort mode when relevant;
- Whether storage, clipboard, or other browser permissions are blocked;
- Static server and version used for local reproduction; and
- Relevant console errors and failed network requests.

The repository has no framework runtime. Do not report an `npm`, React, Vue, or server framework version unless your downstream integration is directly relevant to the defect.

### 4. Provide Steps to Reproduce

Write a deterministic, numbered algorithm starting from a clean page load. For example:

1. Serve the repository with `python3 -m http.server 8000`.
2. Open `http://localhost:8000/` in Firefox 132.
3. Select **Google Play sample**.
4. Enter `alpha` in the Google Play filter.
5. Choose **JSON** and select **Download**.
6. Observe the downloaded content.

Include the smallest HTML fixture that triggers an extraction defect. Replace private values with synthetic equivalents while preserving the exact URL structure, escaping, whitespace, and casing needed to reproduce the bug. Do not attach an entire proprietary page when a three-line fixture is sufficient.

### 5. Describe Expected and Actual Behavior

State both outcomes precisely:

- **Expected behavior:** the result, count, order, status, or file content that should occur.
- **Actual behavior:** the result that occurs, including exact output and error text.

Screenshots can supplement a report but cannot replace copyable input, output, logs, and reproduction steps.

### 6. Supply Additional Evidence

When applicable, include:

- A minimal repository or executable test case;
- A failing `node:test` test;
- Browser console output as text;
- The response status and content type for failed locale or module requests; and
- A regression range or last known working commit.

Do not include API keys, access tokens, private source documents, personal data, or sensitive URLs. Follow [SECURITY.md](SECURITY.md) if sanitizing the report would conceal a security impact.

## Suggesting Enhancements

Search existing issues before proposing an enhancement. Open one focused proposal per independently reviewable change.

A high-quality proposal must include:

1. **Problem statement:** Describe the concrete limitation or workflow failure. Explain who encounters it and how frequently.
2. **Justification:** Explain why the problem belongs in this project rather than in a downstream integration, browser extension, CLI wrapper, or third-party API.
3. **Use cases:** Provide realistic examples with representative inputs and expected outputs.
4. **Proposed behavior:** Define user-visible behavior, module contracts, failure modes, accessibility effects, and localization requirements.
5. **Alternatives considered:** Explain existing workarounds and why they are insufficient.
6. **Compatibility impact:** Identify changes to regex behavior, count semantics, output ordering, browser support, static hosting, storage keys, or public exports.
7. **Privacy and security impact:** Describe any new network request, external service, permission, storage operation, or handling of untrusted input.
8. **Validation plan:** State the unit, integration, and manual tests needed to prove the change.

Discuss architectural changes before implementing them. In particular, adding a package manager, framework, build system, analytics, telemetry, server-side processing, or third-party runtime dependency changes core project guarantees and requires explicit maintainer approval.

## Local Development / Setup

### Prerequisites

- Git;
- An evergreen browser;
- Node.js 18 or newer to run tests; and
- Python 3.7 or newer, or another static file server, to serve the application locally.

There are no npm, Python, or other third-party project dependencies to install.

### Fork and Clone

1. Fork [`adops-tool/Google-Play-bundle-IDs`](https://github.com/adops-tool/Google-Play-bundle-IDs) through GitHub.
2. Clone your fork and enter the repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/Google-Play-bundle-IDs.git
   cd Google-Play-bundle-IDs
   ```

3. Register the canonical repository as `upstream`:

   ```bash
   git remote add upstream https://github.com/adops-tool/Google-Play-bundle-IDs.git
   git remote -v
   ```

### Dependencies

Do **not** run `npm install` or `pip install -r requirements.txt`. The repository has no `package.json`, lockfile, `requirements.txt`, or dependency installation step. Creating dependency metadata in an unrelated pull request adds review noise and violates the zero-dependency contract.

Verify the test runtime:

```bash
node --version
# Node.js >= 18 is required; current LTS is recommended.
```

### Environment Variables

No environment variables are read by the application. There is no `.env.example`, and contributors must not create `.env` solely to run the project. All browser resources are relative and same-origin.

If a downstream experiment requires credentials, keep them outside the repository, never expose them in fixtures or screenshots, and do not commit local configuration.

### Running Locally

Opening `index.html` through `file://` is unsupported because browser ES module and `fetch()` restrictions prevent correct loading. Serve the repository root over HTTP:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

Alternative temporary servers are acceptable, but must serve the repository root and use correct MIME types:

```bash
npx --yes serve . -l 8000
# or
npx --yes http-server . -p 8000
```

These `npx` commands download transient development tools; they are not project dependencies and must not generate committed manifests or lockfiles.

Confirm the baseline before editing:

```bash
node --test
```

## Pull Request Process

### 1. Create a Focused Branch

Create the branch from the latest upstream `main`. Use lowercase kebab-case and one of these prefixes:

| Change type | Pattern | Example |
| --- | --- | --- |
| Feature | `feature/<short-description>` | `feature/add-marketplace-detector` |
| Bug fix | `bugfix/<issue-number>-<short-description>` | `bugfix/42-fix-escaped-query` |
| Documentation | `docs/<short-description>` | `docs/parser-api-examples` |
| Tests | `test/<short-description>` | `test/app-store-edge-cases` |
| Maintenance | `chore/<short-description>` | `chore/update-browser-matrix` |

```bash
git fetch upstream
git switch main
git pull --ff-only upstream main
git switch -c bugfix/42-fix-escaped-query
```

Do not mix refactors, generated files, formatting sweeps, and behavioral changes in one branch.

### 2. Implement and Validate

- Preserve DOM-free parser logic in `assets/js/parser.js`.
- Keep untrusted pasted HTML out of `innerHTML`; render it only through safe text operations.
- Add or update locale keys in every supported locale when UI copy changes.
- Preserve first-seen deduplication and documented raw-count semantics unless the proposal explicitly changes the contract.
- Add tests before or with the implementation.
- Run the complete automated suite and the relevant manual browser checks.

### 3. Write Conventional Commits

Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/). Use an imperative, lowercase description without a trailing period.

```text
feat(parser): add marketplace URL extraction
fix(parser): stop package capture at fragment delimiter
test(parser): cover escaped query parameters
docs(contributing): clarify local server setup
```

Use `!` and a `BREAKING CHANGE:` footer for intentional incompatible changes:

```text
feat(parser)!: return typed source records

BREAKING CHANGE: parseAll no longer returns separate gp and as properties.
```

Reference issues in the footer when applicable:

```text
Fixes #42
```

### 4. Synchronize with Upstream

Immediately before opening or updating a pull request, incorporate current `upstream/main` and resolve conflicts locally:

```bash
git fetch upstream
git rebase upstream/main
node --test
git push --force-with-lease origin YOUR-BRANCH
```

Use `--force-with-lease`, never an unguarded `--force`, after rebasing a published contribution branch.

### 5. Open the Pull Request

The pull request title must also follow Conventional Commits. The description must include:

- A concise summary of the change;
- The problem and relevant design context;
- Links to related issues, using `Fixes #<number>` only when merge should close the issue;
- A change-type declaration and compatibility assessment;
- Test additions and exact commands executed;
- Test output or other proof of passing coverage;
- Manual verification steps and tested browsers for UI changes;
- Before/after screenshots for visible changes;
- Localization, accessibility, privacy, and security impact assessments;
- Any deferred work or known limitations; and
- A checklist confirming that no secrets, private HTML, generated dependencies, or unrelated changes are included.

Draft pull requests are appropriate for early design feedback. Mark the pull request ready only when it is complete, self-reviewed, synchronized, documented, and passing locally.

Keep the diff reviewable. Maintainers may ask for a large pull request to be split into independently testable changes.

## Styleguides

### JavaScript

Follow the style already established under `assets/js/`:

- Use standard ES modules with explicit named imports and exports.
- Use two-space indentation, single-quoted strings, semicolons, and trailing commas in multiline lists and calls.
- Prefer `const`; use `let` only for reassignment.
- Use descriptive `camelCase` names for functions and variables and `UPPER_SNAKE_CASE` for constants.
- Keep extraction functions pure and synchronous.
- Return new arrays from filters and sort operations; do not mutate stored parser results.
- Keep browser effects in UI or adapter modules rather than in `parser.js`.
- Guard optional browser storage and permission APIs so failure degrades safely.
- Avoid `innerHTML`, `eval`, dynamic code execution, and unsafe injection of pasted content.
- Comment rationale and non-obvious invariants, not line-by-line mechanics.

### HTML and Accessibility

- Use semantic HTML and two-space indentation.
- Preserve associated labels, keyboard access, visible focus treatment, and live-region behavior.
- Every interactive control must have an accessible name and usable keyboard behavior.
- Keep element IDs synchronized with references in `app.js` and `ui.js`.
- Use `textContent` for untrusted or derived text.

### CSS

- Use the design tokens in `assets/css/tokens.css` rather than duplicating colors or spacing constants.
- Use kebab-case class names and two-space indentation.
- Preserve light and dark theme support, responsive behavior, and visible focus indicators.
- Avoid introducing preprocessors, generated CSS, or a utility framework without prior approval.

### Localization

- Treat `locales/en.json` as the source dictionary.
- Keep translation keys identical across `en`, `ru`, and `uk`.
- Preserve interpolation placeholders such as `{count}`, `{sources}`, and `{file}` exactly.
- Use valid, two-space-indented JSON with a final newline.
- Verify that no raw translation key is visible after switching languages.

### Linters and Formatters

The repository intentionally has **no configured linter or formatter**. ESLint, Prettier, StandardJS, Biome, Black, Flake8, and similar tools are not part of the current project toolchain. Do not claim automated formatting compliance or add tool configuration as a side effect of another change.

Contributors are responsible for matching the surrounding style and reviewing diffs for accidental whitespace churn. A proposal to add a linter or formatter must be submitted as an isolated architectural change and account for the project's no-install, zero-build guarantees.

### Architectural Conventions

The codebase follows a functional-core/imperative-shell split:

- `parser.js` contains deterministic extraction and detection logic and has no DOM dependencies.
- `utils.js` contains shared pure helpers plus narrowly scoped browser adapters.
- `app.js` is the composition root and event orchestrator.
- `ui.js` owns result presentation and browser theme state.
- `i18n.js` owns locale loading, fallback, interpolation, and language persistence.
- `samples.js` contains static demonstration fixtures.

Imports must remain acyclic. Do not make `parser.js` depend on the DOM, UI state, storage, clipboard APIs, or network access.

## Testing

Every bug fix and behavioral change must include a regression test. Every new parser capability must include positive, negative, duplicate, boundary, and mixed-source cases where applicable. Documentation-only changes should still run the existing suite.

Run the complete suite from the repository root:

```bash
node --test
```

Run the parser suite explicitly:

```bash
node --test tests/parser.test.mjs
```

Use the spec reporter for readable local output:

```bash
node --test --test-reporter=spec
```

Run a focused case while developing:

```bash
node --test --test-name-pattern="escaped ampersands"
```

Automated tests currently cover parser behavior. Changes to the UI, localization, clipboard, file loading, download flow, theme, and accessibility also require manual browser verification. At minimum:

1. Load both built-in samples and verify raw and unique counts.
2. Exercise filter and all sort modes without losing source order.
3. Export non-empty results as TXT, CSV, and JSON.
4. Verify empty-list copy and download behavior.
5. Switch among English, Russian, and Ukrainian and check fallback behavior.
6. Toggle light and dark themes and reload to verify persistence.
7. Test keyboard-only parsing with `Ctrl+Enter` or `Cmd+Enter`.
8. Test file selection and drag-and-drop, including the 10 MB rejection path when relevant.
9. Confirm the browser console contains no errors and locale/module requests succeed.

Record the tested browsers and outcomes in the pull request. Never weaken or delete a test merely to make an implementation pass without explaining and obtaining approval for the contract change.

## Code Review Process

After a pull request is marked ready:

1. Automated and maintainer-requested checks must pass.
2. A project maintainer reviews correctness, architecture, privacy, security, accessibility, localization, documentation, and test coverage.
3. At least **one approving review from a project maintainer** is required before merge. Authors cannot approve their own pull requests. Maintainers may require additional domain review for security-sensitive, architectural, or high-impact changes.
4. Review comments must be resolved through code changes, tests, documentation, or a clear technical explanation. Do not dismiss or resolve another reviewer's unresolved thread without agreement.
5. Push requested updates as focused commits while review is active. Rebase or squash only when requested or when preparing the final history.
6. After addressing feedback, summarize the changes and explicitly request re-review from the reviewers who requested them.
7. Re-run `node --test` after the final rebase and report any materially changed manual-test results.

Approval can be dismissed when new commits materially change the reviewed behavior. A maintainer may close stale, unsafe, out-of-scope, or persistently non-compliant pull requests after explaining the reason. Meeting the checklist does not guarantee merge; maintainers retain responsibility for project scope, compatibility, and long-term maintenance.

Maintainers choose the final merge strategy. Unless history preservation is specifically valuable, a focused Conventional Commit title is suitable for squash merging.
